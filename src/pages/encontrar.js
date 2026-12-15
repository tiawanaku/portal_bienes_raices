// Buscador guiado en dos páginas (HU-63), separado de la portada:
//   #/encontrar?operacion=venta                      → pasos 1 y 2: operación y ciudad.
//   #/encontrar/resultados?operacion=venta&ciudad=…  → paso 3: filtros por tipo, zona, dormitorios y precio, con resultados.
// La selección vive en la URL (se puede compartir o recargar); los filtros del paso 3 también se guardan ahí.
import '../styles/home.css';
import { createBuscadorGuiado, OPERACIONES_INICIO } from '../components/buscadorGuiado.js';
import { CIUDADES } from '../data/ciudades.js';
import { esc } from '../components/ui.js';

const FILTROS = ['tipo', 'zona', 'dorm', 'precioMax'];

function hashCon(base, params) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) qs.set(k, v);
  const s = qs.toString().replace(/\+/g, '%20');
  return s ? `${base}?${s}` : base;
}
const urlPasos = (operacion) => hashCon('#/encontrar', { operacion });
const urlResultados = (st) => hashCon('#/encontrar/resultados', {
  operacion: st.op, ciudad: st.ciudad, tipo: st.tipo, zona: st.zona, dorm: st.dorm, precioMax: st.precioMax,
});
/** Cambia la URL sin volver a pintar la página (no dispara hashchange). */
const reemplazar = (hash) => history.replaceState(history.state, '', hash);

export function render(container, { path, query }) {
  const operacion = OPERACIONES_INICIO[query.get('operacion')] ? query.get('operacion') : 'venta';
  const resultados = path[0] === 'resultados';

  if (resultados) {
    const ciudad = query.get('ciudad') || '';
    if (!CIUDADES.some((c) => c.nombre === ciudad)) { location.replace(urlPasos(operacion)); return undefined; }
    const filtros = Object.fromEntries(FILTROS.map((k) => [k, query.get(k) || '']));
    const titulo = OPERACIONES_INICIO[operacion].titulo;
    const migas = document.createElement('nav');
    migas.className = 'container bg-migas';
    migas.setAttribute('aria-label', 'Ruta de búsqueda');
    migas.innerHTML = `
      <a href="#/">Inicio</a> <span aria-hidden="true">›</span>
      <a href="${esc(urlPasos(operacion))}">${esc(titulo)}</a> <span aria-hidden="true">›</span>
      <span aria-current="page">${esc(ciudad)}</span>
      <a class="bg-migas-cambiar" href="${esc(urlPasos(operacion))}">Cambiar operación o ciudad</a>`;
    container.appendChild(migas);
    const buscador = createBuscadorGuiado(container, {
      operacion, ciudad, filtros, modo: 'resultados',
      alCambiar: (st) => reemplazar(urlResultados(st)),
    });
    return () => { buscador.dispose(); migas.remove(); };
  }

  const buscador = createBuscadorGuiado(container, {
    operacion, modo: 'pasos',
    alCambiar: (st) => reemplazar(urlPasos(st.op)),
    alElegirCiudad: (st) => { location.hash = urlResultados(st); },
  });
  return () => buscador.dispose();
}
