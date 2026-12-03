// Perfil de constructora (HU-31) + vista 3D del edificio (HU-32, integración)
// + avance y plan de pagos (HU-33) + cotización (HU-34) — Dev 3.
// Ruta: #/constructora/:id?proyecto=<id de propiedad>
import '../styles/constructoras.css';
import '../styles/constructora.css';
import { getConstructora, getProyectos, getPropiedad, agendarVisita, TIPO_CAMBIO } from '../data/store.js';
import { esc, h, thumbnail, toast, openModal, waLink, normalizarCelularBO } from '../components/ui.js';
import { createBuilding3D } from '../three/building3d.js';
import { supportsWebGL } from '../three/webgl.js';
import { ETAPAS, iniciales, precioDesde } from './constructoras.js';

// visitaModal.js (Dev 2) es opcional aquí: si existe, se ofrece "Agendar visita" a la sala de ventas.
const visitaLoaders = import.meta.glob('../components/visitaModal.js');
const cargarVisita = visitaLoaders['../components/visitaModal.js'];

const UNIDADES_POR_PISO = 4;
const ESTADOS = {
  disponible: { label: 'Disponible', icono: '✓', corto: 'Libre' },
  reservada: { label: 'Reservada', icono: '◐', corto: 'Reserv.' },
  vendida: { label: 'Vendida', icono: '✕', corto: 'Vendida' },
};
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const nf = new Intl.NumberFormat('es-BO', { maximumFractionDigits: 0 });
const usd = (n) => `$us ${nf.format(n)}`;
const bs = (n) => `Bs ${nf.format(n * TIPO_CAMBIO)}`;
const letra = (u) => String.fromCharCode(64 + u); // 1 → A
const codigoUnidad = (piso, unidad) => `${piso}${letra(unidad)}`;

// ---------- Generación determinista (HU-32) ----------
function hashStr(s) {
  let x = 2166136261;
  for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); }
  return x >>> 0;
}
function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Estado, tipología, m² y precio de cada unidad, siempre iguales para el mismo id de proyecto.
 * La proporción de vendidas crece con el avance de obra.
 */
export function generarUnidades(p) {
  const { pisos, avanceObra = 0, tipologias = [], etapa } = p.proyecto;
  const rnd = mulberry32(hashStr(p.id));
  // Distribución por posición en la planta (índices de tipologías: 0 = 1 dorm., 1 = 2 dorm., 2 = 3 dorm.).
  const plantillas = [[2, 0, 1, 2], [2, 1, 0, 1], [1, 0, 0, 1], [2, 1, 1, 2]];
  const plantilla = plantillas[Math.floor(rnd() * plantillas.length)];
  const unidades = [];
  for (let piso = 1; piso <= pisos; piso++) {
    for (let u = 1; u <= UNIDADES_POR_PISO; u++) {
      let ti = plantilla[u - 1];
      if (rnd() < 0.15) ti = Math.max(0, Math.min(tipologias.length - 1, ti + (rnd() < 0.5 ? -1 : 1)));
      if (piso === pisos && pisos >= 8 && (u === 1 || u === 4)) ti = tipologias.length - 1; // esquinas del último piso
      const t = tipologias[ti] ?? tipologias[0];
      // Prima de 1 % por piso sobre el precio "desde", redondeada a $us 500.
      const precio = Math.round((t.desde * (1 + 0.01 * (piso - 1))) / 500) * 500;
      unidades.push({ id: `${piso}-${u}`, piso, unidad: u, codigo: codigoUnidad(piso, u), tipologia: t, etiqueta: t.nombre, m2: t.m2, precio, estado: 'disponible' });
    }
  }
  let ratioVend = 0.08 + 0.72 * (avanceObra / 100);
  if (etapa === 'entrega inmediata') ratioVend = Math.max(ratioVend, 0.6);
  ratioVend = Math.min(ratioVend, 0.88);
  const ratioRes = 0.06 + rnd() * 0.08;
  // Orden determinista con sesgo: los pisos intermedios y las unidades más baratas se venden antes.
  const orden = unidades
    .map((x) => ({ x, k: rnd() + (x.tipologia === tipologias[0] ? -0.15 : 0) + Math.abs(x.piso / pisos - 0.45) * 0.3 }))
    .sort((a, b) => a.k - b.k)
    .map((o) => o.x);
  const nVend = Math.round(unidades.length * ratioVend);
  const nRes = Math.min(unidades.length - nVend, Math.round(unidades.length * ratioRes));
  orden.slice(0, nVend).forEach((x) => { x.estado = 'vendida'; });
  orden.slice(nVend, nVend + nRes).forEach((x) => { x.estado = 'reservada'; });
  return unidades;
}

/** Meses desde hoy hasta la entrega ("Marzo 2027") para el plan de pagos. */
function mesesHastaEntrega(entrega) {
  const m = /([a-záéíóú]+)\s+(\d{4})/i.exec(entrega ?? '');
  if (!m) return 12;
  const mes = MESES.indexOf(m[1].toLowerCase());
  const anio = Number(m[2]);
  const hoy = new Date();
  const n = (anio - hoy.getFullYear()) * 12 + ((mes < 0 ? 11 : mes) - hoy.getMonth());
  return Math.max(1, n);
}

// ---------- Página ----------
export function render(container, { path, query }) {
  const cid = path[0];
  const c = getConstructora(cid);
  if (!c) {
    container.appendChild(h(`
      <section class="container section cst-404">
        <h1>Constructora no encontrada</h1>
        <p class="muted">Es posible que el enlace esté incompleto o que la constructora ya no publique en Inmobo.</p>
        <a class="btn btn-primary" href="#/constructoras">Ver todas las constructoras</a>
      </section>`));
    return undefined;
  }

  const proyectos = getProyectos(c.id).sort((a, b) => precioDesde(a) - precioDesde(b));
  const anios = new Date().getFullYear() - c.fundada;
  let detalle = null; // { dispose }

  const root = h(`
    <section class="cons-perfil container section" style="--c-emp:${esc(c.color)}">
      <nav class="cst-migas" aria-label="Ruta"><a href="#/constructoras">Constructoras</a> <span aria-hidden="true">›</span> <span aria-current="page">${esc(c.nombre)}</span></nav>
      <header class="cst-head card">
        <span class="cons-logo cst-logo" aria-hidden="true" style="--c-emp:${esc(c.color)}">${esc(iniciales(c.nombre))}</span>
        <div class="cst-head-txt">
          <h1>${esc(c.nombre)}</h1>
          <p class="muted">${esc(c.ciudad)} · fundada en ${esc(c.fundada)}</p>
          <p>${esc(c.descripcion)}</p>
        </div>
        <dl class="cst-kpis">
          <div><dt>Años en el mercado</dt><dd>${anios}</dd></div>
          <div><dt>Proyectos entregados</dt><dd>${esc(c.proyectosEntregados)}</dd></div>
          <div><dt>Proyectos activos</dt><dd>${proyectos.length}</dd></div>
        </dl>
      </header>

      <div class="cst-detalle-slot"></div>

      <section aria-labelledby="cst-proy-titulo">
        <h2 id="cst-proy-titulo">Proyectos de ${esc(c.nombre)}</h2>
        <div class="cst-proyectos"></div>
      </section>
    </section>`);
  container.appendChild(root);

  const $slot = root.querySelector('.cst-detalle-slot');
  const $lista = root.querySelector('.cst-proyectos');

  function pintarLista(seleccionado) {
    $lista.innerHTML = '';
    if (!proyectos.length) {
      $lista.appendChild(h('<p class="empty card">Esta constructora no tiene proyectos activos en este momento.</p>'));
      return;
    }
    proyectos.forEach((p) => {
      const etapa = ETAPAS.find((e) => e.id === p.proyecto.etapa);
      const desde = precioDesde(p);
      const avance = Math.max(0, Math.min(100, p.proyecto.avanceObra));
      const activo = p.id === seleccionado;
      $lista.appendChild(h(`
        <article class="card cst-proy ${activo ? 'is-activo' : ''}">
          <img src="${thumbnail(p)}" alt="" loading="lazy" />
          <div class="cst-proy-body">
            <span class="cons-etapa cst-etapa cons-etapa-${esc(p.proyecto.etapa.replace(/\s+/g, '-'))}"><span aria-hidden="true">${etapa?.icono ?? ''}</span> ${esc(etapa?.label ?? p.proyecto.etapa)}</span>
            <h3>${esc(p.titulo)}</h3>
            <p class="muted">${esc(p.ubicacion.zona)}, ${esc(p.ubicacion.ciudad)} · ${esc(p.proyecto.pisos)} pisos · entrega ${esc(p.proyecto.entrega)}</p>
            <p class="cst-proy-precio"><span class="muted">Desde</span> <strong>${usd(desde)}</strong> <span class="muted">≈ ${bs(desde)}</span></p>
            <div class="cons-avance">
              <div class="cons-avance-top"><span>Avance de obra</span><strong>${avance}%</strong></div>
              <div class="cons-avance-barra" role="progressbar" aria-label="Avance de obra de ${esc(p.titulo)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${avance}"><span style="width:${avance}%"></span></div>
            </div>
            <div class="cst-proy-acciones">
              <a class="btn btn-primary btn-sm" href="#/constructora/${esc(c.id)}?proyecto=${encodeURIComponent(p.id)}" data-abrir="${esc(p.id)}" ${activo ? 'aria-current="true"' : ''}>${activo ? 'Viendo el edificio 3D' : 'Ver edificio 3D y unidades'}</a>
              <a class="btn btn-sm" href="#/propiedad/${esc(p.id)}">Ver ficha</a>
            </div>
          </div>
        </article>`));
    });
  }

  function cerrarDetalle({ actualizarURL = true } = {}) {
    detalle?.dispose();
    detalle = null;
    $slot.innerHTML = '';
    pintarLista(null);
    if (actualizarURL) history.pushState(null, '', `#/constructora/${encodeURIComponent(c.id)}`);
  }

  function abrirDetalle(pid, { actualizarURL = true, enfocar = true } = {}) {
    detalle?.dispose();
    detalle = null;
    $slot.innerHTML = '';
    const p = getPropiedad(pid);
    if (!p || p.operacion !== 'proyecto') {
      $slot.appendChild(h('<p class="cst-aviso card" role="alert">No encontramos ese proyecto. Elige uno de la lista.</p>'));
      pintarLista(null);
      return;
    }
    if (p.proyecto.constructoraId !== c.id) {
      const otra = getConstructora(p.proyecto.constructoraId);
      $slot.appendChild(h(`<p class="cst-aviso card" role="alert">Ese proyecto pertenece a <a href="#/constructora/${esc(otra?.id ?? '')}?proyecto=${encodeURIComponent(p.id)}">${esc(otra?.nombre ?? 'otra constructora')}</a>.</p>`));
      pintarLista(null);
      return;
    }
    if (actualizarURL) history.pushState(null, '', `#/constructora/${encodeURIComponent(c.id)}?proyecto=${encodeURIComponent(p.id)}`);
    pintarLista(p.id);
    detalle = montarDetalle($slot, p, c, { onCerrar: () => cerrarDetalle() });
    if (enfocar) {
      const t = $slot.querySelector('.cst-det-titulo');
      t?.scrollIntoView({ block: 'start', behavior: 'smooth' });
      t?.focus({ preventScroll: true });
    }
  }

  $lista.addEventListener('click', (e) => {
    const a = e.target.closest('[data-abrir]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    abrirDetalle(a.dataset.abrir);
  });

  const inicial = query.get('proyecto');
  if (inicial) abrirDetalle(inicial, { actualizarURL: false, enfocar: true });
  else pintarLista(null);

  return () => { detalle?.dispose(); detalle = null; };
}

// ---------- Detalle del proyecto con el edificio 3D ----------
function montarDetalle(slot, p, c, { onCerrar }) {
  const unidades = generarUnidades(p);
  const porId = new Map(unidades.map((u) => [u.id, u]));
  const vendidas = new Set(unidades.filter((u) => u.estado === 'vendida').map((u) => u.id));
  const reservadas = new Set(unidades.filter((u) => u.estado === 'reservada').map((u) => u.id));
  const etiquetas = new Map(unidades.map((u) => [u.id, u.etiqueta]));
  const { pisos, avanceObra, etapa, entrega, tipologias } = p.proyecto;
  const etapaInfo = ETAPAS.find((e) => e.id === etapa);
  const avance = Math.max(0, Math.min(100, avanceObra));
  const cuenta = (est) => unidades.filter((u) => u.estado === est).length;
  const conWebGL = supportsWebGL();
  const filtro = { tipologia: '', soloDisponibles: false };
  let seleccion = null;
  let building = null;
  let destruido = false;

  const tipCards = tipologias.map((t, i) => {
    const disp = unidades.filter((u) => u.tipologia === t && u.estado === 'disponible').length;
    return `<li class="cst-tip">
      <strong>${esc(t.nombre)}</strong>
      <span>${esc(t.m2)} m²</span>
      <span>Desde <strong>${usd(t.desde)}</strong></span>
      <span class="muted">≈ ${bs(t.desde)}</span>
      <span class="cst-tip-disp">${disp} disponible${disp === 1 ? '' : 's'}</span>
      <button type="button" class="btn btn-sm" data-tip-filtro="${i}">Ver en el edificio</button>
    </li>`;
  }).join('');

  const filas = [];
  for (let piso = pisos; piso >= 1; piso--) {
    const celdas = [];
    for (let u = 1; u <= UNIDADES_POR_PISO; u++) {
      const x = porId.get(`${piso}-${u}`);
      const est = ESTADOS[x.estado];
      celdas.push(`<td><button type="button" class="cst-cel is-${x.estado}" data-unidad="${x.id}" aria-pressed="false"
        aria-label="Piso ${piso}, departamento ${x.codigo}, ${esc(x.etiqueta)}, ${est.label.toLowerCase()}">
        <span class="cst-cel-ico" aria-hidden="true">${est.icono}</span><span class="cst-cel-tip" aria-hidden="true">${esc(x.etiqueta.replace(/ dormitorios?/, 'D'))}</span></button></td>`);
    }
    filas.push(`<tr><th scope="row">Piso ${piso}</th>${celdas.join('')}</tr>`);
  }

  const el = h(`
    <section class="cst-detalle card" aria-labelledby="cst-det-titulo">
      <header class="cst-det-head">
        <div>
          <p class="cst-det-kicker">${esc(p.ubicacion.zona)}, ${esc(p.ubicacion.ciudad)} · ${pisos} pisos · ${pisos * UNIDADES_POR_PISO} unidades</p>
          <h2 id="cst-det-titulo" class="cst-det-titulo" tabindex="-1">${esc(p.titulo)}</h2>
        </div>
        <div class="cst-det-acciones">
          <a class="btn btn-sm" href="#/propiedad/${esc(p.id)}">Ver ficha del proyecto</a>
          <button type="button" class="btn btn-sm cst-cerrar" aria-label="Cerrar la vista del edificio">✕ Cerrar</button>
        </div>
      </header>

      <div class="cst-obra">
        <div class="cst-obra-etapa"><span class="cst-obra-ico" aria-hidden="true">${etapaInfo?.icono ?? '🏗️'}</span><div><span class="muted">Etapa</span><strong>${esc(etapaInfo?.label ?? etapa)}</strong></div></div>
        <div class="cst-obra-avance cons-avance">
          <div class="cons-avance-top"><span>Avance de obra</span><strong>${avance}%</strong></div>
          <div class="cons-avance-barra" role="progressbar" aria-label="Avance de obra" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${avance}"><span style="width:${avance}%"></span></div>
        </div>
        <div class="cst-obra-entrega"><span class="cst-obra-ico" aria-hidden="true">📅</span><div><span class="muted">Entrega</span><strong>${esc(entrega)}</strong></div></div>
        <div class="cst-obra-stock"><span class="muted">Disponibles</span><strong>${cuenta('disponible')} de ${unidades.length}</strong></div>
      </div>

      <div class="cst-filtros">
        <div class="cst-filtro-tip" role="group" aria-label="Filtrar unidades por tipología">
          <button type="button" class="chip" data-tip="" aria-pressed="true">Todas</button>
          ${tipologias.map((t) => `<button type="button" class="chip" data-tip="${esc(t.nombre)}" aria-pressed="false">${esc(t.nombre)}</button>`).join('')}
        </div>
        <label class="cst-solo"><input type="checkbox" class="cst-solo-disp" /> Solo disponibles</label>
      </div>

      <div class="cst-layout">
        <div class="cst-visor-col">
          <div class="cst-visor" aria-label="Vista 3D del edificio: arrastra para girar y haz clic en una unidad. También puedes usar la tabla de unidades." role="region"></div>
          <ul class="cst-leyenda" aria-label="Leyenda de estados">
            <li><span class="cst-sw is-disponible" aria-hidden="true">${ESTADOS.disponible.icono}</span> Disponible (${cuenta('disponible')})</li>
            <li><span class="cst-sw is-reservada" aria-hidden="true">${ESTADOS.reservada.icono}</span> Reservada (${cuenta('reservada')})</li>
            <li><span class="cst-sw is-vendida" aria-hidden="true">${ESTADOS.vendida.icono}</span> Vendida (${cuenta('vendida')})</li>
          </ul>
          ${conWebGL ? '' : '<p class="cst-sin3d" role="note">Tu dispositivo no muestra la vista 3D: usa la tabla de unidades de abajo para elegir tu departamento.</p>'}
        </div>
        <aside class="cst-panel" aria-live="polite" aria-label="Unidad seleccionada"></aside>
      </div>

      <section class="cst-tips" aria-labelledby="cst-tips-titulo">
        <h3 id="cst-tips-titulo">Tipologías</h3>
        <ul class="cst-tips-lista">${tipCards}</ul>
      </section>

      <section class="cst-tabla-wrap" aria-labelledby="cst-tabla-titulo">
        <h3 id="cst-tabla-titulo">Unidades por piso</h3>
        <p class="muted cst-tabla-nota">${ESTADOS.disponible.icono} disponible · ${ESTADOS.reservada.icono} reservada · ${ESTADOS.vendida.icono} vendida · 1D, 2D, 3D = dormitorios. Elige una unidad para ver su detalle.</p>
        <div class="cst-tabla-scroll" tabindex="0" role="region" aria-labelledby="cst-tabla-titulo">
          <table class="cst-tabla">
            <caption class="cst-sr">Estado de las ${unidades.length} unidades del edificio, del piso más alto al más bajo</caption>
            <thead><tr><th scope="col">Piso</th>${Array.from({ length: UNIDADES_POR_PISO }, (_, i) => `<th scope="col">Dpto. ${letra(i + 1)}</th>`).join('')}</tr></thead>
            <tbody>${filas.join('')}</tbody>
          </table>
        </div>
      </section>

      <section class="cst-plan" aria-labelledby="cst-plan-titulo"></section>
    </section>`);
  slot.appendChild(el);

  const $visor = el.querySelector('.cst-visor');
  const $panel = el.querySelector('.cst-panel');
  const $plan = el.querySelector('.cst-plan');

  // Predicado tolerante: el motor puede pasar el objeto de la unidad o su id "piso-unidad".
  const cumple = (u) => {
    const id = typeof u === 'string' ? u : (u?.id ?? `${u?.piso}-${u?.unidad}`);
    const x = porId.get(id);
    if (!x) return true;
    if (filtro.tipologia && x.etiqueta !== filtro.tipologia) return false;
    if (filtro.soloDisponibles && x.estado !== 'disponible') return false;
    return true;
  };

  function aplicarFiltro() {
    const activo = filtro.tipologia || filtro.soloDisponibles;
    try { building?.setFiltro?.(activo ? cumple : null); } catch (err) { console.error(err); }
    el.querySelectorAll('.cst-cel').forEach((b) => b.classList.toggle('is-atenuada', !!activo && !cumple(b.dataset.unidad)));
    el.querySelectorAll('[data-tip]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tip === filtro.tipologia)));
  }

  function pintarPlan(u) {
    const t = u?.tipologia ?? tipologias.reduce((a, b) => (a.desde <= b.desde ? a : b));
    const base = u?.precio ?? t.desde;
    const meses = etapa === 'entrega inmediata' ? 0 : mesesHastaEntrega(entrega);
    const ini = base * 0.3;
    const obra = base * 0.4;
    const fin = base * 0.3;
    const cuota = meses ? obra / meses : 0;
    $plan.innerHTML = `
      <h3 id="cst-plan-titulo">Plan de pagos referencial</h3>
      <p class="muted">Sobre ${u ? `el departamento ${esc(u.codigo)} (${esc(u.etiqueta)})` : `la tipología más económica (${esc(t.nombre)})`}: <strong>${usd(base)}</strong> ≈ ${bs(base)}.</p>
      <ol class="cst-plan-pasos">
        <li><span class="cst-plan-pct">30 %</span><span>Cuota inicial al firmar</span><strong>${usd(ini)}</strong><span class="muted">≈ ${bs(ini)}</span></li>
        <li><span class="cst-plan-pct">40 %</span><span>${meses ? `Durante la obra: ${meses} cuota${meses === 1 ? '' : 's'} de ${usd(cuota)}` : 'Durante la obra'}</span><strong>${usd(obra)}</strong><span class="muted">≈ ${bs(obra)}</span></li>
        <li><span class="cst-plan-pct">30 %</span><span>Contra entrega (${esc(entrega)}), con ahorro o crédito</span><strong>${usd(fin)}</strong><span class="muted">≈ ${bs(fin)}</span></li>
      </ol>
      <p class="cst-plan-nota">Plan referencial: las condiciones finales las define la constructora. <a href="#/herramientas?h=credito&amp;precio=${Math.round(fin)}&amp;moneda=USD">Simular un crédito por el 30 % final</a>.</p>`;
  }

  function pintarPanel(u) {
    if (!u) {
      $panel.innerHTML = `<div class="cst-panel-vacio">
        <p><strong>Elige una unidad</strong></p>
        <p class="muted">Haz clic en un departamento del edificio 3D o en la tabla de unidades para ver su tipología, superficie y precio.</p>
      </div>`;
      return;
    }
    const est = ESTADOS[u.estado];
    const msj = `Hola, me interesa el departamento ${u.codigo} (piso ${u.piso}, ${u.etiqueta}) del proyecto "${p.titulo}" que vi en Inmobo.bo. ¿Me pueden enviar una cotización?`;
    const tel = p.publicador?.telefono;
    const similares = u.estado === 'disponible' ? [] : unidades.filter((x) => x.estado === 'disponible' && x.etiqueta === u.etiqueta).slice(0, 3);
    $panel.innerHTML = `
      <div class="cst-unidad">
        <p class="cst-unidad-estado is-${u.estado}"><span aria-hidden="true">${est.icono}</span> ${est.label}</p>
        <h3>Departamento ${esc(u.codigo)}</h3>
        <dl class="cst-unidad-datos">
          <div><dt>Piso</dt><dd>${u.piso}</dd></div>
          <div><dt>Unidad</dt><dd>${letra(u.unidad)}</dd></div>
          <div><dt>Tipología</dt><dd>${esc(u.etiqueta)}</dd></div>
          <div><dt>Superficie</dt><dd>${esc(u.m2)} m²</dd></div>
        </dl>
        <p class="cst-unidad-precio"><span class="muted">Precio referencial</span><strong>${usd(u.precio)}</strong><span class="muted">≈ ${bs(u.precio)} · ${usd(Math.round(u.precio / u.m2))}/m²</span></p>
        <p class="muted cst-unidad-desde">Tipología desde ${usd(u.tipologia.desde)} (≈ ${bs(u.tipologia.desde)})</p>
        ${u.estado === 'vendida' ? `<p class="cst-unidad-nota">Esta unidad ya fue vendida.${similares.length ? ' Otras de la misma tipología disponibles:' : ''}</p>
          ${similares.length ? `<div class="cst-similares">${similares.map((x) => `<button type="button" class="btn btn-sm" data-ir-unidad="${x.id}">Dpto. ${esc(x.codigo)}</button>`).join('')}</div>` : ''}` : ''}
        ${u.estado === 'reservada' ? '<p class="cst-unidad-nota">Está reservada. Si la reserva se cae, la constructora te puede avisar.</p>' : ''}
        <div class="cst-unidad-acciones">
          ${u.estado !== 'vendida' ? `<button type="button" class="btn btn-primary" data-cotizar>${u.estado === 'disponible' ? 'Cotizar' : 'Avísame si se libera'}</button>` : ''}
          ${tel ? `<a class="btn btn-secondary" href="${esc(waLink(tel, msj))}" target="_blank" rel="noopener">WhatsApp</a>` : ''}
          ${cargarVisita ? '<button type="button" class="btn" data-visita>Agendar visita</button>' : ''}
        </div>
      </div>`;
  }

  function seleccionar(id, { desde3D = false } = {}) {
    const u = porId.get(id);
    if (!u) return;
    seleccion = u;
    el.querySelectorAll('.cst-cel').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.unidad === id)));
    pintarPanel(u);
    pintarPlan(u);
    if (!desde3D && window.matchMedia('(max-width: 900px)').matches) $panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function abrirCotizacion(u) {
    const opener = document.activeElement;
    const manana = new Date(); manana.setDate(manana.getDate() + 1);
    const max = new Date(); max.setDate(max.getDate() + 30);
    const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const msj = `Hola, quiero una cotización del departamento ${u.codigo} (piso ${u.piso}, ${u.etiqueta}, ${u.m2} m²) del proyecto "${p.titulo}".`;
    const tel = p.publicador?.telefono;
    const form = h(`
      <form class="cst-cot" novalidate>
        <h2 id="cst-cot-titulo">Solicitar cotización</h2>
        <p class="cst-cot-unidad"><strong>${esc(p.titulo)}</strong><br>Departamento ${esc(u.codigo)} · piso ${u.piso} · ${esc(u.etiqueta)} · ${esc(u.m2)} m² · ${usd(u.precio)}</p>
        <div class="field"><label for="cot-nombre">Nombre</label><input id="cot-nombre" autocomplete="name" maxlength="60" /><p class="cst-err" id="cot-nombre-err" hidden></p></div>
        <div class="field"><label for="cot-cel">Celular (WhatsApp)</label><input id="cot-cel" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="7xxxxxxx" maxlength="20" /><p class="cst-err" id="cot-cel-err" hidden></p></div>
        <div class="field"><label for="cot-fecha">¿Cuándo prefieres que te contacten?</label><input id="cot-fecha" type="date" min="${iso(manana)}" max="${iso(max)}" value="${iso(manana)}" /><p class="cst-err" id="cot-fecha-err" hidden></p></div>
        <div class="cst-cot-acciones">
          <button type="submit" class="btn btn-primary">Enviar solicitud</button>
          ${tel ? `<a class="btn btn-secondary" href="${esc(waLink(tel, msj))}" target="_blank" rel="noopener">Escribir por WhatsApp</a>` : ''}
        </div>
      </form>`);
    const modal = openModal(form, { onClose: () => opener?.focus?.() });
    modal.el.closest('.modal-backdrop')?.setAttribute('aria-labelledby', 'cst-cot-titulo');
    form.querySelector('#cot-nombre').focus();
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nombre = form.querySelector('#cot-nombre').value.trim();
      const telefono = normalizarCelularBO(form.querySelector('#cot-cel').value);
      const fecha = form.querySelector('#cot-fecha').value;
      const errores = [];
      if (nombre.length < 2) errores.push(['cot-nombre', 'Ingresa tu nombre.']);
      if (!telefono) errores.push(['cot-cel', 'Ingresa un celular válido: 8 dígitos que empiecen con 6 o 7.']);
      if (!fecha || fecha < iso(manana) || fecha > iso(max)) errores.push(['cot-fecha', 'Elige una fecha entre mañana y los próximos 30 días.']);
      form.querySelectorAll('[aria-invalid]').forEach((x) => x.removeAttribute('aria-invalid'));
      form.querySelectorAll('.cst-err').forEach((x) => { x.hidden = true; });
      if (errores.length) {
        errores.forEach(([id, msg]) => {
          const inp = form.querySelector(`#${id}`);
          inp.setAttribute('aria-invalid', 'true');
          inp.setAttribute('aria-describedby', `${id}-err`);
          const er = form.querySelector(`#${id}-err`);
          er.textContent = msg; er.hidden = false;
        });
        form.querySelector(`#${errores[0][0]}`).focus();
        return;
      }
      agendarVisita({ propiedadId: p.id, nombre, telefono, fecha, modalidad: 'cotizacion' });
      modal.close();
      toast('La constructora te contactará por WhatsApp');
    });
  }

  // Eventos
  el.querySelector('.cst-cerrar').addEventListener('click', onCerrar);
  el.addEventListener('click', (e) => {
    const cel = e.target.closest('[data-unidad]');
    if (cel) { seleccionar(cel.dataset.unidad); return; }
    const tip = e.target.closest('[data-tip]');
    if (tip) { filtro.tipologia = tip.dataset.tip; aplicarFiltro(); return; }
    const tf = e.target.closest('[data-tip-filtro]');
    if (tf) {
      filtro.tipologia = tipologias[Number(tf.dataset.tipFiltro)].nombre;
      aplicarFiltro();
      $visor.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }
    const ir = e.target.closest('[data-ir-unidad]');
    if (ir) { seleccionar(ir.dataset.irUnidad); el.querySelector(`[data-unidad="${ir.dataset.irUnidad}"]`)?.focus(); return; }
    if (e.target.closest('[data-cotizar]') && seleccion) { abrirCotizacion(seleccion); return; }
    if (e.target.closest('[data-visita]') && cargarVisita) {
      cargarVisita().then((m) => !destruido && m.abrirAgendarVisita?.(p)).catch((err) => console.error(err));
    }
  });
  el.querySelector('.cst-solo-disp').addEventListener('change', (e) => { filtro.soloDisponibles = e.target.checked; aplicarFiltro(); });

  // Edificio 3D (Dev 1, adenda A-2). Sin WebGL el módulo pinta su propio fallback.
  try {
    building = createBuilding3D($visor, {
      pisos,
      unidadesPorPiso: UNIDADES_POR_PISO,
      vendidas,
      reservadas,
      etiquetas,
      color: c.color,
      avanceObra: avance,
      enConstruccion: etapa === 'en construcción',
      onSelect: (sel) => { if (!destruido && sel?.id) seleccionar(sel.id, { desde3D: true }); },
    });
  } catch (err) {
    console.error(err);
    $visor.innerHTML = '<p class="cst-sin3d">No pudimos cargar la vista 3D. Usa la tabla de unidades.</p>';
  }

  pintarPanel(null);
  pintarPlan(null);

  return {
    dispose() {
      destruido = true;
      try { building?.dispose?.(); } catch (err) { console.error(err); }
      building = null;
    },
  };
}
