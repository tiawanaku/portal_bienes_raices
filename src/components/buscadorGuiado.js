// Buscador guiado del inicio (HU-63). Dueño: Dev 2.
// Va de lo general a lo particular: 1) operación (viene de los tiles del hero), 2) ciudad, 3) los resultados de esa
// ciudad agrupados por tipo de inmueble y zona (con cantidades), más dormitorios y precio. Cada cifra es un conteo
// "facetado": cuenta con todos los demás filtros aplicados, para que nunca se llegue a una búsqueda vacía.
//   createBuscadorGuiado(container, { operacion?, ciudad?, filtros?, modo?, alCambiar?, alElegirCiudad? })
//     → { setOperacion(op, { enfocar }), dispose() }
// `modo` reparte los pasos entre páginas:
//   'completo'   (por defecto) los tres pasos juntos.
//   'pasos'      solo 1) operación y 2) ciudad; al elegir ciudad llama a alElegirCiudad(estado) (página #/encontrar).
//   'resultados' solo 3) filtros y resultados de la ciudad (página #/encontrar/resultados).
// alCambiar(estado) avisa cada cambio de operación o filtro, para reflejarlo en la URL.
import { getPropiedades, precioUSD, TIPO_CAMBIO } from '../data/store.js';
import { getAnunciosTemporales, TIPOS_TEMPORAL, NOMBRE_TEMPORAL } from '../data/temporal.js';
import { FOTOS_CIUDADES } from '../data/fotosCiudades.js';
import { CIUDADES } from '../data/ciudades.js';
import { propertyCard, TIPO_LABEL, esc } from './ui.js';
import { tarjetaTemporal } from './tarjetaTemporal.js';

const nf = new Intl.NumberFormat('es-BO');
const LS_CIUDAD = 'inmobo.ciudad';

const prop = (p, precio) => ({
  id: p.id, tipo: p.tipo, ciudad: p.ubicacion.ciudad, zona: p.ubicacion.zona,
  dorm: p.caracteristicas?.dormitorios || 0, precio, tarjeta: () => propertyCard(p),
});

/** Cada operación sabe de dónde salen sus avisos, cómo se agrupan, sus rangos de precio y a dónde lleva. */
export const OPERACIONES_INICIO = {
  venta: {
    titulo: 'Comprar', texto: 'Casas, departamentos y terrenos', tipos: TIPO_LABEL,
    items: () => getPropiedades().filter((p) => p.operacion === 'venta').map((p) => prop(p, precioUSD(p.precio))),
    precios: { moneda: '$us', topes: [50000, 80000, 120000, 200000, 350000] },
    destino: (f) => ruta('#/buscar', { operacion: 'venta', ciudad: f.ciudad, tipo: f.tipo, q: f.zona, dorm: f.dorm, precioMax: f.precioMax }),
  },
  anticretico: {
    titulo: 'Anticrético', texto: 'Vive sin pagar alquiler', tipos: TIPO_LABEL,
    items: () => getPropiedades().filter((p) => p.operacion === 'anticretico').map((p) => prop(p, precioUSD(p.precio))),
    precios: { moneda: '$us', topes: [10000, 20000, 30000, 50000, 80000] },
    destino: (f) => ruta('#/buscar', { operacion: 'anticretico', ciudad: f.ciudad, tipo: f.tipo, q: f.zona, dorm: f.dorm, precioMax: f.precioMax }),
  },
  alquiler: {
    titulo: 'Alquiler', texto: 'Alquileres mensuales', tipos: TIPO_LABEL,
    items: () => getPropiedades().filter((p) => p.operacion === 'alquiler')
      .map((p) => prop(p, p.precio.moneda === 'BOB' ? p.precio.monto : p.precio.monto * TIPO_CAMBIO)),
    precios: { moneda: 'Bs', sufijo: '/mes', topes: [1500, 2500, 3500, 5000, 8000] },
    destino: (f) => ruta('#/buscar', { operacion: 'alquiler', ciudad: f.ciudad, tipo: f.tipo, q: f.zona, dorm: f.dorm, precioMax: f.precioMax, moneda: f.precioMax ? 'BOB' : '' }),
  },
  remate: {
    titulo: 'Remates judiciales', texto: 'Con precio base y fecha de audiencia', tipos: TIPO_LABEL, sinDorm: true,
    items: () => getPropiedades().filter((p) => p.operacion === 'remate' && p.remate?.tipoRemate === 'judicial'
      && new Date(p.remate.fecha).getTime() > Date.now()).map((p) => prop(p, precioUSD(p.precio))),
    precios: null,
    destino: (f) => ruta('#/remates', { tipo: 'judicial', ciudad: f.ciudad, inmueble: f.tipo }),
  },
  temporal: {
    titulo: NOMBRE_TEMPORAL, texto: 'Por noches, pago directo en USDT', tipos: TIPOS_TEMPORAL,
    items: () => getAnunciosTemporales().map((a) => ({
      id: a.id, tipo: a.tipo, ciudad: a.ubicacion.ciudad, zona: a.ubicacion.zona, dorm: a.dormitorios, precio: a.precioNoche,
      tarjeta: () => tarjetaTemporal(a),
    })),
    precios: { moneda: 'USDT', sufijo: '/noche', despues: true, topes: [20, 35, 50, 80] },
    destino: (f) => ruta('#/temporal', { ciudad: f.ciudad, tipo: f.tipo, zona: f.zona, dorm: f.dorm, precioMax: f.precioMax }),
  },
};
export const ORDEN_OPERACIONES = ['venta', 'anticretico', 'alquiler', 'remate', 'temporal'];

function ruta(base, params) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) qs.set(k, v);
  const s = qs.toString().replace(/\+/g, '%20');
  return s ? `${base}?${s}` : base;
}
function formatTope(cfg, n) {
  const v = nf.format(n);
  return cfg.despues ? `${v} ${cfg.moneda}${cfg.sufijo || ''}` : `${cfg.moneda} ${v}${cfg.sufijo || ''}`;
}
const contar = (n, s, p) => `${nf.format(n)} ${n === 1 ? s : p}`;

export function createBuscadorGuiado(container, {
  operacion = 'venta', ciudad = '', filtros = {}, modo = 'completo', alCambiar = null, alElegirCiudad = null,
} = {}) {
  let ciudadGuardada = ciudad;
  if (!ciudadGuardada) { try { ciudadGuardada = localStorage.getItem(LS_CIUDAD); } catch { /* sin almacenamiento */ } }
  const st = {
    op: OPERACIONES_INICIO[operacion] ? operacion : 'venta',
    ciudad: CIUDADES.some((c) => c.nombre === ciudadGuardada) ? ciudadGuardada : '',
    tipo: filtros.tipo || '', zona: filtros.zona || '', dorm: filtros.dorm || '', precioMax: filtros.precioMax || '',
  };
  const soloPasos = modo === 'pasos';
  const soloResultados = modo === 'resultados';
  const avisar = () => alCambiar?.({ ...st });

  const el = document.createElement('section');
  el.className = `bg bg--${modo}`;
  el.id = 'buscador';
  el.setAttribute('aria-labelledby', 'bg-titulo');
  el.innerHTML = `
    <div class="container">
      <header class="bg-cabecera"${soloResultados ? ' hidden' : ''}>
        <p class="bg-kicker">Buscador</p>
        <h2 id="bg-titulo">Encuentra tu inmueble en tres pasos</h2>
        <p class="bg-sub">Primero la ciudad, después lo que necesitas: así cada filtro te muestra solo lo que existe.</p>
      </header>
      <div class="bg-ops" role="radiogroup" aria-label="Paso 1: operación"${soloResultados ? ' hidden' : ''}></div>
      <div class="bg-paso bg-paso-ciudad"${soloResultados ? ' hidden' : ''}>
        <h3 class="bg-paso-t"><span class="bg-num" aria-hidden="true">2</span> Elige la ciudad</h3>
        <div class="bg-ciudades" role="radiogroup" aria-label="Paso 2: ciudad"></div>
      </div>
      <div class="bg-paso bg-paso-filtros" hidden>
        <${soloResultados ? 'h1' : 'h3'} class="bg-paso-t"><span class="bg-num" aria-hidden="true">3</span> <span class="bg-paso3-t"></span></${soloResultados ? 'h1' : 'h3'}>
        <div class="bg-layout">
          <div class="bg-filtros"></div>
          <div class="bg-resultado" aria-live="polite"></div>
        </div>
      </div>
    </div>`;
  container.appendChild(el);

  const $ = (s) => el.querySelector(s);
  const cfg = () => OPERACIONES_INICIO[st.op];
  let cache = { op: null, items: [] };
  const items = () => { if (cache.op !== st.op) cache = { op: st.op, items: cfg().items() }; return cache.items; };

  /** Aplica todos los filtros salvo los indicados en `sin` (para los conteos de cada grupo). */
  function filtrar(sin = []) {
    return items().filter((x) => (!st.ciudad || x.ciudad === st.ciudad)
      && (sin.includes('tipo') || !st.tipo || x.tipo === st.tipo)
      && (sin.includes('zona') || !st.zona || x.zona === st.zona)
      && (sin.includes('dorm') || !st.dorm || x.dorm >= Number(st.dorm))
      && (sin.includes('precio') || !st.precioMax || x.precio <= Number(st.precioMax)));
  }

  function pintarOps() {
    $('.bg-ops').innerHTML = `<span class="bg-paso-t bg-paso-t--inline"><span class="bg-num" aria-hidden="true">1</span> Operación</span>`
      + ORDEN_OPERACIONES.map((id) => `<button type="button" role="radio" class="bg-op" data-op="${id}" aria-checked="${id === st.op}">${esc(OPERACIONES_INICIO[id].titulo)}</button>`).join('');
  }

  function pintarCiudades() {
    const conteo = new Map();
    for (const x of items()) conteo.set(x.ciudad, (conteo.get(x.ciudad) || 0) + 1);
    $('.bg-ciudades').innerHTML = FOTOS_CIUDADES.map((f) => {
      const n = conteo.get(f.nombre) || 0;
      return `<button type="button" role="radio" class="bg-ciudad" data-ciudad="${esc(f.nombre)}" aria-checked="${st.ciudad === f.nombre}" ${n ? '' : 'aria-disabled="true"'}>
        <img src="${f.foto.sm}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" style="object-position:${esc(f.posicion)}" onerror="this.remove()" />
        <span class="bg-ciudad-n">${esc(f.nombre)}</span>
        <span class="bg-ciudad-c">${n ? contar(n, 'aviso', 'avisos') : 'Sin avisos aún'}</span>
      </button>`;
    }).join('');
  }

  function grupo(titulo, clave, opciones, valor) {
    const vis = opciones.filter((o) => o.n > 0 || o.v === valor);
    if (!vis.length) return '';
    return `<fieldset class="bg-grupo"><legend>${titulo}</legend><div class="bg-chips">
      <button type="button" class="bg-chip" data-k="${clave}" data-v="" aria-pressed="${!valor}">Todos</button>
      ${vis.map((o) => `<button type="button" class="bg-chip" data-k="${clave}" data-v="${esc(o.v)}" aria-pressed="${valor === o.v}" ${o.n ? '' : 'disabled'}>${esc(o.l)}${o.n != null ? ` <span class="bg-chip-n">${nf.format(o.n)}</span>` : ''}</button>`).join('')}
    </div></fieldset>`;
  }

  function pintarFiltros() {
    const paso = $('.bg-paso-filtros');
    paso.hidden = soloPasos || !st.ciudad;
    if (paso.hidden) return;
    const c = cfg();
    $('.bg-paso3-t').textContent = `${c.titulo} en ${st.ciudad}: agrupado por tipo y zona`;

    const porTipo = filtrar(['tipo']);
    const tipos = Object.entries(c.tipos).map(([v, l]) => ({ v, l, n: porTipo.filter((x) => x.tipo === v).length }))
      .sort((a, b) => b.n - a.n);
    const porZona = filtrar(['zona']);
    const zonasN = new Map();
    porZona.forEach((x) => zonasN.set(x.zona, (zonasN.get(x.zona) || 0) + 1));
    const zonas = [...zonasN.entries()].sort((a, b) => b[1] - a[1]).map(([v, n]) => ({ v, l: v, n }));
    const porDorm = filtrar(['dorm']);
    const dorms = ['1', '2', '3', '4'].map((v) => ({ v, l: `${v}+`, n: porDorm.filter((x) => x.dorm >= Number(v)).length }));
    const porPrecio = filtrar(['precio']);
    const precios = c.precios ? c.precios.topes.map((t) => ({ v: String(t), l: `Hasta ${formatTope(c.precios, t)}`, n: porPrecio.filter((x) => x.precio <= t).length })) : [];

    const terreno = st.tipo === 'terreno';
    $('.bg-filtros').innerHTML = [
      grupo('Tipo de inmueble', 'tipo', tipos, st.tipo),
      grupo('Zona', 'zona', zonas, st.zona),
      c.sinDorm || terreno ? '' : grupo('Dormitorios', 'dorm', dorms, st.dorm),
      c.precios ? grupo('Precio máximo', 'precioMax', precios, st.precioMax) : '',
    ].join('');
    pintarResultado();
  }

  function pintarResultado() {
    const res = filtrar();
    const c = cfg();
    const caja = $('.bg-resultado');
    const filtros = [st.tipo && (c.tipos[st.tipo] || st.tipo), st.zona, st.dorm && `${st.dorm}+ dorm.`,
      st.precioMax && c.precios && `hasta ${formatTope(c.precios, Number(st.precioMax))}`].filter(Boolean);
    caja.innerHTML = `
      <div class="bg-total">
        <p class="bg-total-n"><strong>${nf.format(res.length)}</strong> ${res.length === 1 ? 'resultado' : 'resultados'}</p>
        <p class="bg-total-d">${esc(c.titulo)} · ${esc(st.ciudad)}${filtros.length ? ` · ${filtros.map(esc).join(' · ')}` : ''}</p>
      </div>
      <div class="bg-preview"></div>
      ${res.length
        ? `<a class="btn btn-primary bg-cta" href="${esc(c.destino({ ciudad: st.ciudad, tipo: st.tipo, zona: st.zona, dorm: st.dorm, precioMax: st.precioMax }))}">${res.length === 1 ? 'Ver el resultado' : `Ver los ${nf.format(res.length)} resultados`} →</a>`
        : `<p class="bg-vacio">No hay avisos con esos filtros. <button type="button" class="bg-limpiar">Quitar filtros</button></p>`}`;
    const prev = caja.querySelector('.bg-preview');
    res.slice(0, 3).forEach((x) => prev.appendChild(x.tarjeta()));
  }

  function pintarTodo() { pintarOps(); pintarCiudades(); pintarFiltros(); }

  function elegirCiudad(nombre) {
    st.ciudad = nombre;
    st.tipo = st.zona = st.dorm = st.precioMax = '';
    try { localStorage.setItem(LS_CIUDAD, nombre); } catch { /* sin almacenamiento */ }
    window.dispatchEvent(new CustomEvent('inmobo:ciudad', { detail: nombre }));
    if (soloPasos) { alElegirCiudad?.({ ...st }); return; }
    pintarCiudades();
    pintarFiltros();
    const paso = $('.bg-paso-filtros');
    paso.classList.remove('bg-entra'); void paso.offsetWidth; paso.classList.add('bg-entra');
    if (window.matchMedia('(max-width: 900px)').matches) paso.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const onClick = (e) => {
    const b = e.target.closest('button');
    if (!b || !el.contains(b)) return;
    if (b.dataset.op) { api.setOperacion(b.dataset.op); avisar(); return; }
    if (b.dataset.ciudad) { if (b.getAttribute('aria-disabled') !== 'true') elegirCiudad(b.dataset.ciudad); return; }
    if (b.dataset.k) {
      st[b.dataset.k] = b.dataset.v;
      if (b.dataset.k === 'tipo' && st.tipo === 'terreno') st.dorm = '';
      pintarFiltros();
      avisar();
      el.querySelector(`.bg-chip[data-k="${b.dataset.k}"][data-v="${CSS.escape(b.dataset.v)}"]`)?.focus();
      return;
    }
    if (b.classList.contains('bg-limpiar')) { st.tipo = st.zona = st.dorm = st.precioMax = ''; pintarFiltros(); avisar(); }
  };
  // Flechas dentro de los radiogroups (operación y ciudad)
  const onKey = (e) => {
    const b = e.target.closest('[role="radio"]');
    if (!b || !['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    const grupo = [...b.parentElement.querySelectorAll('[role="radio"]')];
    const k = grupo.indexOf(b) + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1);
    grupo[(k + grupo.length) % grupo.length].focus();
    e.preventDefault();
  };
  el.addEventListener('click', onClick);
  el.addEventListener('keydown', onKey);
  pintarTodo();

  const api = {
    setOperacion(op, { enfocar = false } = {}) {
      if (!OPERACIONES_INICIO[op]) return;
      if (op !== st.op) { st.op = op; st.tipo = st.zona = st.dorm = st.precioMax = ''; }
      pintarTodo();
      if (enfocar) {
        el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        const destino = st.ciudad ? el.querySelector(`.bg-ciudad[aria-checked="true"]`) : el.querySelector('.bg-ciudad:not([aria-disabled])');
        setTimeout(() => destino?.focus({ preventScroll: true }), 450);
      }
    },
    dispose() { el.removeEventListener('click', onClick); el.removeEventListener('keydown', onKey); el.remove(); },
  };
  return api;
}
