// #/buscar — Búsqueda con lista y mapa interactivo (HU-06, HU-07, HU-08, HU-09, HU-11, HU-12). Dueño: Dev 2.
// El usuario elige una casa, un departamento o un terreno con clic en el mapa; la lista y los pines están sincronizados
// y los filtros viven en la URL (adenda A-5): operacion, tipo, ciudad, q, precioMin, precioMax, moneda (USD|BOB), dorm, orden.
import { buscar, precioUSD, TIPO_CAMBIO, OPERACIONES, TIPOS } from '../data/store.js';
import { CIUDADES } from '../data/ciudades.js';
import {
  propertyCard, thumbnail, specs, formatPrecio, formatPrecioAlterno, esc, h,
  TIPO_LABEL, OPERACION_LABEL,
} from '../components/ui.js';
import { createMapa, TIPO_COLOR, TIPO_ICONO } from '../components/mapa.js';
import '../styles/buscar.css';

const ORDENES = { recientes: 'Más recientes', 'precio-asc': 'Menor precio', 'precio-desc': 'Mayor precio', superficie: 'Mayor superficie' };
const DORMS = ['', '1', '2', '3', '4'];
const MOVIL = '(max-width: 768px)';
const DEBOUNCE_MS = 300;

/** Lee el estado de los filtros desde los parámetros de la URL, descartando valores inválidos. */
function leerEstado(query) {
  const g = (k) => (query.get(k) ?? '').trim();
  const num = (k) => { const n = Number(g(k).replace(',', '.')); return g(k) && Number.isFinite(n) && n > 0 ? String(n) : ''; };
  const operacion = OPERACIONES.includes(g('operacion')) ? g('operacion') : '';
  const tipo = TIPOS.includes(g('tipo')) ? g('tipo') : '';
  const ciudad = CIUDADES.some((c) => c.nombre === g('ciudad')) ? g('ciudad') : '';
  return {
    operacion,
    tipo,
    ciudad,
    q: g('q').slice(0, 80),
    precioMin: num('precioMin'),
    precioMax: num('precioMax'),
    moneda: g('moneda') === 'BOB' ? 'BOB' : 'USD',
    dorm: DORMS.includes(g('dorm')) ? g('dorm') : '',
    orden: ORDENES[g('orden')] ? g('orden') : 'recientes',
  };
}

/** Parámetros de URL solo con los filtros llenos (moneda solo si hay precio; orden solo si no es el de defecto). */
function aParams(e) {
  const qs = new URLSearchParams();
  for (const k of ['operacion', 'tipo', 'ciudad', 'q', 'precioMin', 'precioMax', 'dorm']) if (e[k]) qs.set(k, e[k]);
  if ((e.precioMin || e.precioMax) && e.moneda === 'BOB') qs.set('moneda', 'BOB');
  if (e.orden !== 'recientes') qs.set('orden', e.orden);
  return qs;
}

function aFiltros(e, bounds) {
  const aUSD = (v) => (v ? (e.moneda === 'BOB' ? Number(v) / TIPO_CAMBIO : Number(v)) : undefined);
  return {
    operacion: e.operacion || undefined,
    tipo: e.tipo || undefined,
    ciudad: e.ciudad || undefined,
    q: e.q || undefined,
    precioMin: aUSD(e.precioMin),
    precioMax: aUSD(e.precioMax),
    dormitorios: e.dorm ? Number(e.dorm) : undefined,
    bounds: bounds || undefined,
  };
}

function ordenar(lista, orden) {
  const sup = (p) => p.caracteristicas?.m2Construidos || p.caracteristicas?.m2Terreno || 0;
  const cmp = {
    recientes: (a, b) => new Date(b.fechaPublicacion) - new Date(a.fechaPublicacion),
    'precio-asc': (a, b) => precioUSD(a.precio) - precioUSD(b.precio),
    'precio-desc': (a, b) => precioUSD(b.precio) - precioUSD(a.precio),
    superficie: (a, b) => sup(b) - sup(a),
  }[orden];
  return [...lista].sort(cmp);
}

const filtrosActivos = (e) => ['operacion', 'tipo', 'ciudad', 'q', 'precioMin', 'precioMax', 'dorm'].filter((k) => e[k]).length;

/** Resumen del inmueble (popup del pin y hoja inferior en móvil). Todo el texto dinámico pasa por esc(). */
function resumenInmueble(p) {
  return h(`
    <article class="buscar-resumen" aria-label="${esc(p.titulo)}">
      <img class="buscar-resumen-foto" src="${thumbnail(p)}" alt="${esc(p.titulo)}" width="480" height="360" />
      <div class="buscar-resumen-body">
        <div class="buscar-resumen-tags">
          <span class="buscar-resumen-tipo" style="--tipo-color:${TIPO_COLOR[p.tipo] || '#1d2327'}">${esc(TIPO_LABEL[p.tipo] || p.tipo)}</span>
          <span class="badge badge-${esc(p.operacion)}">${esc(OPERACION_LABEL[p.operacion] || p.operacion)}</span>
        </div>
        <div class="buscar-resumen-precio">${esc(formatPrecio(p.precio))}</div>
        <div class="buscar-resumen-alt muted">${esc(formatPrecioAlterno(p.precio))}</div>
        <div class="buscar-resumen-titulo">${esc(p.titulo)}</div>
        <div class="muted">${esc(p.ubicacion.zona)}, ${esc(p.ubicacion.ciudad)}</div>
        <div class="buscar-resumen-specs">${specs(p)}</div>
        <a class="btn btn-primary btn-sm buscar-resumen-cta" href="#/propiedad/${encodeURIComponent(p.id)}">Ver ficha</a>
      </div>
    </article>`);
}

export function render(container, { query }) {
  let estado = leerEstado(query);
  let bounds = null;            // zona visible (HU-09) cuando el usuario mueve el mapa
  let resultados = [];
  let seleccionado = null;
  let interaccionUsuario = false;
  let timerMover = null;
  let timerTexto = null;
  let encuadrePendiente = null;
  const mq = window.matchMedia(MOVIL);
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const opcionesSelect = (obj, valor, todos) =>
    `<option value="">${todos}</option>` +
    Object.entries(obj).map(([v, t]) => `<option value="${esc(v)}" ${v === valor ? 'selected' : ''}>${esc(t)}</option>`).join('');

  const operaciones = Object.fromEntries(OPERACIONES.map((o) => [o, OPERACION_LABEL[o]]));
  const tipos = Object.fromEntries(TIPOS.map((t) => [t, TIPO_LABEL[t]]));
  const ciudades = Object.fromEntries(CIUDADES.map((c) => [c.nombre, c.nombre]));

  const root = h(`
    <section class="buscar" data-vista="lista">
      <h1 class="buscar-sr">Buscar inmuebles en el mapa</h1>
      <div class="buscar-barra">
        <button type="button" class="btn btn-sm buscar-filtros-toggle" aria-expanded="false" aria-controls="buscar-filtros">
          <span aria-hidden="true">☰</span> Filtros <span class="buscar-filtros-n" hidden></span>
        </button>
        <form id="buscar-filtros" class="buscar-filtros" role="search" aria-label="Filtros de búsqueda" novalidate>
          <div class="buscar-campo buscar-campo--q">
            <label for="bf-q">Zona o palabra clave</label>
            <input id="bf-q" name="q" type="search" placeholder="Ej.: Sopocachi, Equipetrol…" maxlength="80" autocomplete="off" value="${esc(estado.q)}" />
          </div>
          <div class="buscar-campo">
            <label for="bf-operacion">Operación</label>
            <select id="bf-operacion" name="operacion">${opcionesSelect(operaciones, estado.operacion, 'Todas')}</select>
          </div>
          <div class="buscar-campo">
            <label for="bf-tipo">Tipo</label>
            <select id="bf-tipo" name="tipo">${opcionesSelect(tipos, estado.tipo, 'Todos')}</select>
          </div>
          <div class="buscar-campo">
            <label for="bf-ciudad">Ciudad</label>
            <select id="bf-ciudad" name="ciudad">${opcionesSelect(ciudades, estado.ciudad, 'Toda Bolivia')}</select>
          </div>
          <fieldset class="buscar-campo buscar-precio">
            <legend>Precio</legend>
            <div class="buscar-precio-fila">
              <select name="moneda" aria-label="Moneda del precio">
                <option value="USD" ${estado.moneda === 'USD' ? 'selected' : ''}>$us</option>
                <option value="BOB" ${estado.moneda === 'BOB' ? 'selected' : ''}>Bs</option>
              </select>
              <input name="precioMin" type="number" inputmode="numeric" min="0" step="any" placeholder="Mín." aria-label="Precio mínimo" value="${esc(estado.precioMin)}" />
              <input name="precioMax" type="number" inputmode="numeric" min="0" step="any" placeholder="Máx." aria-label="Precio máximo" value="${esc(estado.precioMax)}" />
            </div>
          </fieldset>
          <fieldset class="buscar-campo buscar-dorm">
            <legend>Dormitorios</legend>
            <div class="chip-group" role="group" aria-label="Dormitorios mínimos">
              ${DORMS.map((d) => `<button type="button" class="chip" data-dorm="${d}" aria-pressed="${estado.dorm === d}">${d ? `${d}+` : 'Todos'}</button>`).join('')}
            </div>
          </fieldset>
          <div class="buscar-acciones-form">
            <button type="button" class="btn btn-sm buscar-limpiar">Limpiar filtros</button>
            <button type="button" class="btn btn-sm btn-primary buscar-ver-resultados">Ver resultados</button>
          </div>
        </form>
      </div>

      <div class="buscar-layout">
        <div class="buscar-lista" id="buscar-lista">
          <div class="buscar-cabecera">
            <p class="buscar-contador" role="status" aria-live="polite"></p>
            <div class="buscar-orden">
              <label for="bf-orden">Ordenar por</label>
              <select id="bf-orden">${Object.entries(ORDENES).map(([v, t]) => `<option value="${v}" ${v === estado.orden ? 'selected' : ''}>${t}</option>`).join('')}</select>
            </div>
          </div>
          <div class="buscar-zona-aviso" hidden>
            <span>Mostrando solo la zona visible del mapa.</span>
            <button type="button" class="btn btn-sm buscar-quitar-zona">Ver todos</button>
          </div>
          <div class="buscar-resultados" aria-label="Resultados de la búsqueda"></div>
        </div>

        <div class="buscar-mapa-col" id="buscar-mapa-col">
          <div class="buscar-mapa" role="region" aria-label="Mapa de resultados. Usa Tab para recorrer los pines y Enter para ver el resumen"></div>
          <div class="buscar-mapa-ui">
            <label class="buscar-mover">
              <input type="checkbox" class="buscar-mover-check" />
              <span>Buscar al mover el mapa</span>
            </label>
            <button type="button" class="btn btn-sm btn-primary buscar-en-zona" hidden>Buscar en esta zona</button>
          </div>
          <div class="buscar-leyenda" role="group" aria-label="Leyenda: filtrar por tipo de inmueble">
            <span class="buscar-leyenda-titulo">Tipo de inmueble</span>
            ${TIPOS.map((t) => `
              <button type="button" class="buscar-leyenda-item" data-tipo="${t}" aria-pressed="${estado.tipo === t}" style="--tipo-color:${TIPO_COLOR[t]}">
                <span class="buscar-leyenda-icono">${TIPO_ICONO[t]}</span>${esc(TIPO_LABEL[t])}
              </button>`).join('')}
            <span class="buscar-leyenda-bordes">
              <span><i class="buscar-borde buscar-borde--remate"></i>Remate</span>
              <span><i class="buscar-borde buscar-borde--proyecto"></i>Proyecto</span>
            </span>
          </div>
          <div class="buscar-sheet" role="dialog" aria-modal="false" aria-label="Resumen del inmueble" hidden>
            <button type="button" class="btn btn-sm buscar-sheet-cerrar" aria-label="Cerrar resumen">✕</button>
            <div class="buscar-sheet-body"></div>
          </div>
        </div>
      </div>

      <div class="buscar-conmutador" role="group" aria-label="Vista de resultados">
        <button type="button" data-vista="lista" aria-pressed="true" aria-controls="buscar-lista">☰ Lista</button>
        <button type="button" data-vista="mapa" aria-pressed="false" aria-controls="buscar-mapa-col">🗺 Mapa</button>
      </div>
    </section>`);
  container.appendChild(root);

  const $ = (s) => root.querySelector(s);
  const form = $('.buscar-filtros');
  const listaEl = $('.buscar-resultados');
  const contador = $('.buscar-contador');
  const zonaAviso = $('.buscar-zona-aviso');
  const moverCheck = $('.buscar-mover-check');
  const btnZona = $('.buscar-en-zona');
  const sheet = $('.buscar-sheet');
  const mapaEl = $('.buscar-mapa');
  const togFiltros = $('.buscar-filtros-toggle');

  // ---------- Mapa ----------
  const ciudadInicial = CIUDADES.find((c) => c.nombre === estado.ciudad);
  const mapa = createMapa(mapaEl, {
    centro: ciudadInicial ? { lat: ciudadInicial.lat, lng: ciudadInicial.lng } : undefined,
    zoom: ciudadInicial ? 13 : undefined,
    basemap: estado.tipo === 'terreno' ? 'satelite' : 'calles', // terrenos: imagen satelital de ESRI (A-6.2)
    propiedades: [],
    popup: (p) => (mq.matches ? null : resumenInmueble(p)),
    onSelect: (p) => seleccionar(p, { desdeMapa: true }),
    onHover: (p) => marcarTarjeta(p?.id ?? null, 'is-hover'),
  });
  moverCheck.checked = !mq.matches; // activa por defecto en escritorio (HU-09)

  // ---------- Lista ----------
  const tarjetas = new Map();

  function marcarTarjeta(id, clase) {
    listaEl.querySelectorAll(`.${clase}`).forEach((el) => el.classList.remove(clase));
    if (id) tarjetas.get(id)?.classList.add(clase);
  }

  function pintarLista() {
    listaEl.replaceChildren();
    tarjetas.clear();
    const n = resultados.length;
    contador.textContent = n === 1 ? '1 inmueble encontrado' : `${n.toLocaleString('es-BO')} inmuebles encontrados`;

    if (!n) {
      const sugerencia = bounds
        ? 'Prueba alejar el mapa o ver todos los resultados fuera de esta zona.'
        : (estado.precioMin || estado.precioMax)
          ? 'Prueba ampliar el rango de precio o quitar algún filtro.'
          : 'Prueba quitar algún filtro o buscar en otra ciudad.';
      const vacio = h(`
        <div class="empty buscar-vacio">
          <p class="buscar-vacio-titulo">No encontramos inmuebles con esos filtros</p>
          <p>${sugerencia}</p>
          <button type="button" class="btn btn-sm btn-primary">Limpiar filtros</button>
        </div>`);
      vacio.querySelector('button').addEventListener('click', limpiar);
      listaEl.appendChild(vacio);
      return;
    }

    const frag = document.createDocumentFragment();
    for (const p of resultados) {
      const card = propertyCard(p);
      card.classList.add('buscar-card');
      card.style.setProperty('--tipo-color', TIPO_COLOR[p.tipo] || '#1d2327');
      const entrar = () => mapa.resaltar(p.id);
      const salir = () => mapa.resaltar(seleccionado);
      card.addEventListener('mouseenter', entrar);
      card.addEventListener('mouseleave', salir);
      card.addEventListener('focus', entrar);
      card.addEventListener('blur', salir);
      tarjetas.set(p.id, card);
      frag.appendChild(card);
    }
    listaEl.appendChild(frag);
    if (seleccionado) marcarTarjeta(seleccionado, 'is-activa');
  }

  function seleccionar(p, { desdeMapa = false } = {}) {
    seleccionado = p.id;
    mapa.resaltar(p.id);
    marcarTarjeta(p.id, 'is-activa');
    if (mq.matches) {
      abrirSheet(p);
    } else if (desdeMapa) {
      tarjetas.get(p.id)?.scrollIntoView({ block: 'nearest', behavior: reducido ? 'auto' : 'smooth' });
    }
  }

  // ---------- Hoja inferior (móvil, HU-07) ----------
  function abrirSheet(p) {
    const body = sheet.querySelector('.buscar-sheet-body');
    body.replaceChildren(resumenInmueble(p));
    sheet.hidden = false;
    requestAnimationFrame(() => sheet.classList.add('abierta'));
    sheet.querySelector('.buscar-resumen-cta')?.focus({ preventScroll: true });
  }
  function cerrarSheet() {
    if (sheet.hidden) return;
    sheet.classList.remove('abierta');
    sheet.hidden = true;
    mapa.cerrarPopup();
  }
  sheet.querySelector('.buscar-sheet-cerrar').addEventListener('click', () => {
    cerrarSheet();
    const pin = mapaEl.querySelector(`.mapa-pin-ancla[data-id="${CSS.escape(seleccionado || '')}"]`);
    pin?.focus();
  });

  // ---------- Búsqueda ----------
  function sincronizarURL() {
    const qs = aParams(estado).toString().replace(/\+/g, '%20'); // A-5: espacios como %20
    const destino = `#/buscar${qs ? `?${qs}` : ''}`;
    if (location.hash !== destino) history.replaceState(history.state, '', destino);
  }

  function sincronizarControles() {
    // No se reescribe el campo que el usuario está editando (evita comerle espacios o el cursor).
    const poner = (nombre, valor) => { const el = form.elements[nombre]; if (el !== document.activeElement) el.value = valor; };
    for (const k of ['q', 'operacion', 'tipo', 'ciudad', 'moneda', 'precioMin', 'precioMax']) poner(k, estado[k]);
    form.querySelectorAll('[data-dorm]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dorm === estado.dorm)));
    root.querySelectorAll('.buscar-leyenda-item').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tipo === estado.tipo)));
    $('#bf-orden').value = estado.orden;
    const n = filtrosActivos(estado);
    const badge = root.querySelector('.buscar-filtros-n');
    badge.hidden = !n;
    badge.textContent = n ? `(${n})` : '';
    zonaAviso.hidden = !bounds;
  }

  /** Mueve el mapa: 'ciudad' centra en la ciudad (zoom 13), 'ajustar' hace fitBounds a los resultados.
   *  Si el mapa está oculto (móvil, vista Lista) se deja pendiente hasta que se muestre. */
  function encuadrar(encuadre, opts = {}) {
    if (!encuadre) return;
    if (!mapaEl.clientWidth) { encuadrePendiente = encuadre; return; }
    encuadrePendiente = null;
    const c = encuadre === 'ciudad' && CIUDADES.find((x) => x.nombre === estado.ciudad);
    if (c) mapa.map.setView([c.lat, c.lng], 13, opts);
    else mapa.ajustar(opts);
  }

  /** Ejecuta la búsqueda. `encuadre`: 'ciudad' centra en la ciudad, 'ajustar' hace fitBounds, null no mueve el mapa. */
  function ejecutar({ encuadre = null } = {}) {
    resultados = ordenar(buscar(aFiltros(estado, bounds)), estado.orden);
    if (seleccionado && !resultados.some((p) => p.id === seleccionado)) {
      seleccionado = null;
      mapa.cerrarPopup();
      cerrarSheet();
    }
    mapa.setPropiedades(resultados);
    mapa.resaltar(seleccionado);
    pintarLista();
    sincronizarControles();
    sincronizarURL();

    encuadrar(encuadre);
  }

  /** Cambia filtros. Si cambia la ciudad o se limpian, se descarta la zona visible y se reencuadra. */
  function actualizar(cambios) {
    const antes = estado;
    estado = { ...estado, ...cambios };
    let encuadre = null;
    if ('ciudad' in cambios && cambios.ciudad !== antes.ciudad) {
      bounds = null;
      encuadre = estado.ciudad ? 'ciudad' : 'ajustar';
    } else if (!bounds) {
      encuadre = estado.ciudad ? null : 'ajustar';
    }
    ejecutar({ encuadre });
  }

  function limpiar() {
    bounds = null;
    estado = leerEstado(new URLSearchParams(estado.orden !== 'recientes' ? `orden=${estado.orden}` : ''));
    btnZona.hidden = true;
    ejecutar({ encuadre: 'ajustar' });
  }

  // ---------- Eventos de filtros ----------
  form.addEventListener('submit', (e) => e.preventDefault());
  // Los campos de texto y precio se leen siempre juntos, así un cambio en un select no pisa lo que se está escribiendo.
  const camposTexto = () => ({
    q: form.elements.q.value.trim(),
    precioMin: limpiarNum(form.elements.precioMin.value),
    precioMax: limpiarNum(form.elements.precioMax.value),
  });
  form.addEventListener('change', (e) => {
    const t = e.target;
    if (!['operacion', 'tipo', 'ciudad', 'moneda', 'q', 'precioMin', 'precioMax'].includes(t.name)) return;
    clearTimeout(timerTexto);
    const cambios = camposTexto();
    if (['operacion', 'tipo', 'ciudad', 'moneda'].includes(t.name)) cambios[t.name] = t.value;
    actualizar(cambios);
  });
  form.addEventListener('input', (e) => {
    const t = e.target;
    if (t.name !== 'q' && t.name !== 'precioMin' && t.name !== 'precioMax') return;
    clearTimeout(timerTexto);
    timerTexto = setTimeout(() => actualizar(camposTexto()), DEBOUNCE_MS);
  });
  form.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-dorm]');
    if (chip) actualizar({ dorm: chip.dataset.dorm });
  });
  $('.buscar-limpiar').addEventListener('click', limpiar);
  $('#bf-orden').addEventListener('change', (e) => { estado = { ...estado, orden: e.target.value }; ejecutar(); });
  $('.buscar-quitar-zona').addEventListener('click', () => {
    bounds = null;
    btnZona.hidden = true;
    ejecutar({ encuadre: estado.ciudad ? 'ciudad' : 'ajustar' });
  });

  function limpiarNum(v) {
    const n = Number(String(v).replace(',', '.'));
    return v !== '' && Number.isFinite(n) && n > 0 ? String(n) : '';
  }

  // Filtros plegables en móvil
  togFiltros.addEventListener('click', () => {
    const abierto = form.classList.toggle('abierto');
    togFiltros.setAttribute('aria-expanded', String(abierto));
    if (abierto) form.querySelector('input, select')?.focus();
  });
  $('.buscar-ver-resultados').addEventListener('click', () => {
    form.classList.remove('abierto');
    togFiltros.setAttribute('aria-expanded', 'false');
    togFiltros.focus();
  });

  // Leyenda → filtro por tipo (HU-11)
  root.querySelector('.buscar-leyenda').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tipo]');
    if (b) actualizar({ tipo: estado.tipo === b.dataset.tipo ? '' : b.dataset.tipo });
  });

  // Conmutador Lista / Mapa (móvil)
  root.querySelector('.buscar-conmutador').addEventListener('click', (e) => {
    const b = e.target.closest('[data-vista]');
    if (!b) return;
    cambiarVista(b.dataset.vista);
  });
  function cambiarVista(vista) {
    root.dataset.vista = vista;
    root.querySelectorAll('.buscar-conmutador [data-vista]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.vista === vista)));
    if (vista === 'mapa') {
      mapa.map.invalidateSize({ pan: false });
      encuadrar(encuadrePendiente, { animate: false });
    } else cerrarSheet();
  }

  // ---------- Buscar en la zona visible (HU-09) ----------
  const marcarInteraccion = () => { interaccionUsuario = true; };
  mapaEl.addEventListener('pointerdown', marcarInteraccion);
  mapaEl.addEventListener('wheel', marcarInteraccion, { passive: true });
  mapaEl.addEventListener('keydown', (e) => { if (/^(Arrow|\+|-|=)/.test(e.key)) marcarInteraccion(); });

  function boundsActuales() {
    const b = mapa.map.getBounds();
    return { norte: b.getNorth(), sur: b.getSouth(), este: b.getEast(), oeste: b.getWest() };
  }
  function buscarEnZona() {
    bounds = boundsActuales();
    btnZona.hidden = true;
    ejecutar();
  }
  let saliendo = false; // map.stop() dentro de mapa.dispose() emite un moveend: no debe programar otra búsqueda
  mapa.map.on('moveend', () => {
    if (saliendo || !interaccionUsuario) return; // movimientos programáticos (fitBounds, setView) no disparan la búsqueda
    interaccionUsuario = false;
    clearTimeout(timerMover);
    if (moverCheck.checked) timerMover = setTimeout(buscarEnZona, DEBOUNCE_MS);
    else btnZona.hidden = false;
  });
  moverCheck.addEventListener('change', () => {
    if (moverCheck.checked) { btnZona.hidden = true; }
  });
  btnZona.addEventListener('click', buscarEnZona);
  mapa.map.on('popupclose', () => {
    if (!mq.matches && seleccionado) { seleccionado = null; marcarTarjeta(null, 'is-activa'); mapa.resaltar(null); }
  });

  // Cambio de escritorio ↔ móvil
  const alCambiarMedia = () => {
    cerrarSheet();
    mapa.cerrarPopup();
    if (!mq.matches) cambiarVista('lista');
  };
  mq.addEventListener('change', alCambiarMedia);

  const onKey = (e) => { if (e.key === 'Escape' && !sheet.hidden) cerrarSheet(); };
  document.addEventListener('keydown', onKey);

  // Primera búsqueda: con ciudad, el mapa ya está centrado (zoom 13); sin ciudad, fitBounds a los resultados.
  ejecutar({ encuadre: ciudadInicial ? null : 'ajustar' });

  return () => {
    saliendo = true;
    clearTimeout(timerMover);
    clearTimeout(timerTexto);
    mq.removeEventListener('change', alCambiarMedia);
    document.removeEventListener('keydown', onKey);
    mapa.dispose();
  };
}
