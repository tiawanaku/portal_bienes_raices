// Bienes en remate (HU-20) — Dev 3 · Marketplaces.
// Parámetros de URL (adenda A-5): ?tipo=judicial|bancario&ciudad=<nombre exacto>&inmueble=<tipo>&vista=lista|mapa
import '../styles/remates.css';
import { buscar, TIPO_CAMBIO } from '../data/store.js';
import { CIUDADES } from '../data/ciudades.js';
import { esc, h, thumbnail, formatPrecio, formatFecha, cuentaRegresiva, TIPO_LABEL } from '../components/ui.js';

// mapa.js (Dev 2, adenda A-3) se carga de forma diferida: solo hace falta en la vista "Mapa"
// y, si todavía no existe en la rama, la página sigue funcionando con la vista de lista.
const mapaLoaders = import.meta.glob('../components/mapa.js');
const cargarMapa = mapaLoaders['../components/mapa.js'];

const TIPOS_REMATE = { judicial: 'Judicial', bancario: 'Bancario' };
const VISTAS = ['lista', 'mapa'];
const nf = new Intl.NumberFormat('es-BO', { maximumFractionDigits: 0 });

const otraMoneda = (monto, moneda) => (moneda === 'USD'
  ? `Bs ${nf.format(monto * TIPO_CAMBIO)}`
  : `$us ${nf.format(monto / TIPO_CAMBIO)}`);

function leerFiltros(query) {
  const tipo = query.get('tipo');
  const ciudad = query.get('ciudad');
  const inmueble = query.get('inmueble');
  const vista = query.get('vista');
  return {
    tipo: TIPOS_REMATE[tipo] ? tipo : '',
    ciudad: CIUDADES.some((c) => c.nombre === ciudad) ? ciudad : '',
    inmueble: TIPO_LABEL[inmueble] ? inmueble : '',
    vista: VISTAS.includes(vista) ? vista : 'lista',
  };
}

function escribirURL(f) {
  const q = new URLSearchParams();
  if (f.tipo) q.set('tipo', f.tipo);
  if (f.ciudad) q.set('ciudad', f.ciudad);
  if (f.inmueble) q.set('inmueble', f.inmueble);
  if (f.vista !== 'lista') q.set('vista', f.vista);
  const s = q.toString();
  // replaceState no dispara hashchange: el router no vuelve a montar la página.
  history.replaceState(history.state, '', `#/remates${s ? `?${s}` : ''}`);
}

/** Remates filtrados: próximos por fecha ascendente y los finalizados al final (el más reciente primero). */
function obtenerRemates(f, ahora = Date.now()) {
  const lista = buscar({ operacion: 'remate', ciudad: f.ciudad || undefined, tipo: f.inmueble || undefined })
    .filter((p) => p.remate && (!f.tipo || p.remate.tipoRemate === f.tipo));
  const t = (p) => new Date(p.remate.fecha).getTime();
  const proximos = lista.filter((p) => t(p) > ahora).sort((a, b) => t(a) - t(b));
  const finalizados = lista.filter((p) => t(p) <= ahora).sort((a, b) => t(b) - t(a));
  return { proximos, finalizados };
}

function descuento(p) {
  const ref = p.precio?.monto;
  if (!ref || !p.remate.precioBase || p.remate.precioBase >= ref) return 0;
  return Math.round((1 - p.remate.precioBase / ref) * 100);
}

function tarjetaRemate(p, { compacta = false } = {}) {
  const r = p.remate;
  const moneda = p.precio.moneda;
  const cr = cuentaRegresiva(r.fecha);
  const dto = descuento(p);
  const garantiaMonto = Math.round((r.garantia / 100) * r.precioBase);
  const tipoLbl = TIPOS_REMATE[r.tipoRemate] ?? 'Remate';
  const fecha = formatFecha(r.fecha, { dateStyle: 'medium', timeStyle: 'short' });
  const el = h(`
    <article class="card remate-card ${cr.vencido ? 'is-finalizado' : ''} ${compacta ? 'is-compacta' : ''}" data-id="${esc(p.id)}">
      <a class="remate-media" href="#/propiedad/${esc(p.id)}" tabindex="-1" aria-hidden="true">
        <img src="${thumbnail(p)}" alt="" loading="lazy" />
        <span class="remate-tipo remate-tipo-${esc(r.tipoRemate)}">Remate ${esc(tipoLbl.toLowerCase())}</span>
        ${dto > 0 ? `<span class="remate-dto" aria-hidden="true">−${dto}%</span>` : ''}
      </a>
      <div class="remate-body">
        <p class="remate-kicker">${esc(TIPO_LABEL[p.tipo] ?? p.tipo)} · ${esc(p.ubicacion.zona)}, ${esc(p.ubicacion.ciudad)}</p>
        <h3 class="remate-titulo"><a href="#/propiedad/${esc(p.id)}">${esc(p.titulo)}</a></h3>
        <div class="remate-precios">
          <div>
            <span class="remate-lbl">Precio base</span>
            <strong class="remate-base">${formatPrecio({ monto: r.precioBase, moneda })}</strong>
            <span class="remate-alt">≈ ${otraMoneda(r.precioBase, moneda)}</span>
          </div>
          <div class="remate-ref">
            <span class="remate-lbl">Valor comercial</span>
            <s aria-label="Valor comercial referencial ${esc(formatPrecio({ monto: p.precio.monto, moneda }))}">${formatPrecio({ monto: p.precio.monto, moneda })}</s>
            ${dto > 0 ? `<span class="remate-ahorro">${dto}% menos</span>` : ''}
          </div>
        </div>
        <dl class="remate-datos">
          <div><dt>${r.tipoRemate === 'judicial' ? 'Juzgado' : 'Entidad'}</dt><dd>${esc(r.entidad)}</dd></div>
          <div><dt>Expediente</dt><dd>${esc(r.expediente)}</dd></div>
          <div><dt>Fecha y hora</dt><dd><time datetime="${esc(r.fecha)}">${esc(fecha)}</time></dd></div>
          <div><dt>Garantía (${esc(r.garantia)}%)</dt><dd>${formatPrecio({ monto: garantiaMonto, moneda })} <span class="muted">≈ ${otraMoneda(garantiaMonto, moneda)}</span></dd></div>
        </dl>
        <p class="remate-countdown ${cr.vencido ? 'is-vencido' : ''}" data-countdown="${esc(r.fecha)}">
          <span aria-hidden="true">${cr.vencido ? '■' : '⏱'}</span>
          <span class="remate-countdown-txt">${cr.vencido ? 'Finalizado' : esc(cr.texto)}</span>
        </p>
        <a class="btn btn-sm remate-ver" href="#/propiedad/${esc(p.id)}">Ver detalle del remate</a>
      </div>
    </article>`);
  return el;
}

const PASOS_HTML = `
  <ol class="remate-pasos">
    <li><strong>Revisa el edicto o aviso.</strong> El remate judicial se anuncia por edicto (prensa y tablero del juzgado); el bancario, en la web y las agencias de la entidad. Anota el precio base, la fecha, la hora y el lugar.</li>
    <li><strong>Estudia el expediente y el folio real.</strong> Pide en Derechos Reales un informe del folio real para ver gravámenes, anotaciones y si hay ocupantes o inquilinos.</li>
    <li><strong>Visita el inmueble</strong> (cuando el juzgado o la entidad lo permitan) y estima los gastos de saneamiento, deudas de impuestos y servicios.</li>
    <li><strong>Deposita la garantía.</strong> Normalmente es el 10 % del precio base, en la cuenta de depósitos judiciales o en la cuenta que indique la entidad. Guarda la boleta original.</li>
    <li><strong>Inscríbete como postor</strong> antes de la hora indicada, con tu cédula de identidad y la boleta de depósito.</li>
    <li><strong>Participa en la puja.</strong> Si te adjudicas el bien, pagas el saldo en el plazo que fije el juez o la entidad; si no, te devuelven la garantía.</li>
    <li><strong>Formaliza la transferencia:</strong> auto o minuta de adjudicación, pago de impuestos de transferencia e inscripción a tu nombre en Derechos Reales.</li>
  </ol>`;

const REQUISITOS_HTML = `
  <ul class="remate-req">
    <li>Cédula de identidad vigente (o pasaporte para extranjeros).</li>
    <li>Boleta del depósito de la garantía.</li>
    <li>Poder notarial específico si participas en nombre de otra persona.</li>
    <li>Empresas: NIT, testimonio de constitución y poder del representante legal.</li>
    <li>Fondos disponibles para pagar el saldo en plazo (o un crédito preaprobado).</li>
  </ul>`;

export function render(container, { query }) {
  const f = leerFiltros(query);
  let mapa = null;          // instancia de createMapa
  let mapaToken = 0;        // evita carreras si cambian la vista mientras carga el módulo
  let destruido = false;
  let remates = { proximos: [], finalizados: [] };

  const ciudadesOpts = CIUDADES.map((c) => `<option value="${esc(c.nombre)}" ${c.nombre === f.ciudad ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('');
  const tiposOpts = Object.entries(TIPO_LABEL).map(([k, v]) => `<option value="${k}" ${k === f.inmueble ? 'selected' : ''}>${esc(v)}</option>`).join('');

  const root = h(`
    <section class="remates container section">
      <header class="remates-head">
        <p class="remates-eyebrow">Remates judiciales y bancarios</p>
        <h1>Bienes en remate</h1>
        <p class="remates-lead"><strong>Remate judicial:</strong> lo ordena un juez dentro de un proceso (por ejemplo, una deuda impaga) y se rige por el Código Procesal Civil.<br>
        <strong>Remate bancario:</strong> una entidad financiera regulada por ASFI vende inmuebles que recibió en pago de créditos impagos.</p>
      </header>

      <form class="remates-filtros" aria-label="Filtrar remates">
        <div class="remates-filtro-tipo" role="group" aria-label="Tipo de remate">
          <button type="button" class="chip" data-tipo="" aria-pressed="${!f.tipo}">Todos</button>
          <button type="button" class="chip" data-tipo="judicial" aria-pressed="${f.tipo === 'judicial'}">Judicial</button>
          <button type="button" class="chip" data-tipo="bancario" aria-pressed="${f.tipo === 'bancario'}">Bancario</button>
        </div>
        <div class="remates-selects">
          <div><label for="rem-ciudad">Ciudad</label>
            <select id="rem-ciudad" name="ciudad"><option value="">Todas las ciudades</option>${ciudadesOpts}</select></div>
          <div><label for="rem-inmueble">Inmueble</label>
            <select id="rem-inmueble" name="inmueble"><option value="">Todos los tipos</option>${tiposOpts}</select></div>
        </div>
        <div class="remates-vista" role="group" aria-label="Vista">
          <button type="button" class="chip" data-vista="lista" aria-pressed="${f.vista === 'lista'}">☰ Lista</button>
          <button type="button" class="chip" data-vista="mapa" aria-pressed="${f.vista === 'mapa'}">⌖ Mapa</button>
        </div>
      </form>

      <p class="remates-resumen" aria-live="polite"></p>

      <div class="remates-contenido">
        <div class="remates-lista"></div>
        <div class="remates-mapa-wrap" hidden>
          <div class="remates-mapa" aria-label="Mapa de remates"></div>
          <div class="remates-mapa-sel" aria-live="polite"><p class="muted">Toca un pin rojo para ver el remate.</p></div>
        </div>
      </div>

      <section class="remates-guia card" aria-labelledby="rem-guia-titulo">
        <h2 id="rem-guia-titulo">¿Cómo participar en un remate en Bolivia?</h2>
        <div class="remates-guia-grid">
          <div>
            <h3>Paso a paso</h3>
            ${PASOS_HTML}
          </div>
          <div>
            <h3>Requisitos habituales</h3>
            ${REQUISITOS_HTML}
            <div class="remates-tip">
              <strong>Antes de ofertar</strong>
              <p>Calcula la garantía, el saldo, los impuestos de transferencia y los gastos de desocupación. Un precio base bajo no siempre es una ganga.</p>
              <a class="btn btn-sm" href="#/herramientas?h=credito">Simular un crédito</a>
            </div>
          </div>
        </div>
        <p class="remates-aviso" role="note">Información referencial. Verifique los datos en el juzgado o la entidad financiera antes de participar; los requisitos pueden variar según el proceso.</p>
      </section>
    </section>`);
  container.appendChild(root);

  const $lista = root.querySelector('.remates-lista');
  const $mapaWrap = root.querySelector('.remates-mapa-wrap');
  const $mapa = root.querySelector('.remates-mapa');
  const $sel = root.querySelector('.remates-mapa-sel');
  const $resumen = root.querySelector('.remates-resumen');

  function pintarLista() {
    $lista.innerHTML = '';
    const { proximos, finalizados } = remates;
    if (!proximos.length && !finalizados.length) {
      $lista.appendChild(h(`<div class="empty remates-vacio card">
        <p><strong>No encontramos remates con esos filtros.</strong></p>
        <p>Prueba con otra ciudad o con "Todos" los tipos de remate.</p>
        <button type="button" class="btn btn-sm" data-limpiar>Limpiar filtros</button></div>`));
      return;
    }
    if (proximos.length) {
      const grid = h('<div class="remates-grid"></div>');
      proximos.forEach((p) => grid.appendChild(tarjetaRemate(p)));
      $lista.appendChild(grid);
    }
    if (finalizados.length) {
      $lista.appendChild(h(`<h2 class="remates-sub">Remates finalizados <span class="muted">(${finalizados.length})</span></h2>`));
      const grid = h('<div class="remates-grid"></div>');
      finalizados.forEach((p) => grid.appendChild(tarjetaRemate(p)));
      $lista.appendChild(grid);
    }
  }

  function pintarResumen() {
    const { proximos, finalizados } = remates;
    const partes = [`${proximos.length} ${proximos.length === 1 ? 'remate próximo' : 'remates próximos'}`];
    if (finalizados.length) partes.push(`${finalizados.length} ${finalizados.length === 1 ? 'finalizado' : 'finalizados'}`);
    $resumen.textContent = partes.join(' · ');
  }

  function mostrarSeleccion(p) {
    $sel.innerHTML = '';
    if (!p) { $sel.appendChild(h('<p class="muted">Toca un pin rojo para ver el remate.</p>')); return; }
    $sel.appendChild(tarjetaRemate(p, { compacta: true }));
  }

  async function asegurarMapa() {
    const todos = [...remates.proximos, ...remates.finalizados];
    if (mapa) {
      mapa.setPropiedades(todos);
      centrar(todos);
      mapa.map?.invalidateSize?.();
      return;
    }
    if (!cargarMapa) {
      $mapa.innerHTML = '<p class="empty">El mapa no está disponible en este momento. Usa la vista de lista.</p>';
      return;
    }
    const token = ++mapaToken;
    try {
      const { createMapa } = await cargarMapa();
      if (destruido || token !== mapaToken || f.vista !== 'mapa') return;
      const c = CIUDADES.find((x) => x.nombre === f.ciudad);
      mapa = createMapa($mapa, {
        centro: c ? { lat: c.lat, lng: c.lng } : undefined,
        zoom: c ? 12 : undefined,
        propiedades: todos,
        onSelect: (p) => { mostrarSeleccion(p); mapa?.resaltar?.(p.id); },
        claseDePin: () => 'remate-pin',
      });
      centrar(todos);
    } catch (err) {
      console.error(err);
      $mapa.innerHTML = '<p class="empty">No se pudo cargar el mapa. Usa la vista de lista.</p>';
    }
  }

  function centrar(lista) {
    if (!mapa) return;
    const c = CIUDADES.find((x) => x.nombre === f.ciudad);
    if (c && mapa.map?.setView) mapa.map.setView([c.lat, c.lng], 12);
    else if (lista.length) mapa.ajustar?.();
  }

  function aplicar() {
    remates = obtenerRemates(f);
    pintarResumen();
    const enMapa = f.vista === 'mapa';
    $lista.hidden = enMapa;
    $mapaWrap.hidden = !enMapa;
    if (enMapa) {
      mostrarSeleccion(null);
      asegurarMapa();
    } else {
      pintarLista();
    }
    escribirURL(f);
  }

  root.querySelectorAll('[data-tipo]').forEach((b) => b.addEventListener('click', () => {
    f.tipo = b.dataset.tipo;
    root.querySelectorAll('[data-tipo]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    aplicar();
  }));
  root.querySelectorAll('[data-vista]').forEach((b) => b.addEventListener('click', () => {
    if (f.vista === b.dataset.vista) return;
    f.vista = b.dataset.vista;
    root.querySelectorAll('[data-vista]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    aplicar();
  }));
  root.querySelector('#rem-ciudad').addEventListener('change', (e) => { f.ciudad = e.target.value; aplicar(); });
  root.querySelector('#rem-inmueble').addEventListener('change', (e) => { f.inmueble = e.target.value; aplicar(); });
  root.querySelector('.remates-filtros').addEventListener('submit', (e) => e.preventDefault());
  $lista.addEventListener('click', (e) => {
    if (!e.target.closest('[data-limpiar]')) return;
    Object.assign(f, { tipo: '', ciudad: '', inmueble: '' });
    root.querySelector('#rem-ciudad').value = '';
    root.querySelector('#rem-inmueble').value = '';
    root.querySelectorAll('[data-tipo]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.tipo === '')));
    aplicar();
  });

  aplicar();

  // Cuenta regresiva: se actualiza cada minuto. Si algún remate vence, se reordena el listado.
  const intervalo = setInterval(() => {
    let vencioAlguno = false;
    root.querySelectorAll('[data-countdown]').forEach((el) => {
      const cr = cuentaRegresiva(el.dataset.countdown);
      const txt = el.querySelector('.remate-countdown-txt');
      if (cr.vencido && !el.classList.contains('is-vencido')) vencioAlguno = true;
      txt.textContent = cr.vencido ? 'Finalizado' : cr.texto;
    });
    if (vencioAlguno) aplicar();
  }, 60_000);

  return () => {
    destruido = true;
    clearInterval(intervalo);
    mapa?.dispose?.();
    mapa = null;
  };
}
