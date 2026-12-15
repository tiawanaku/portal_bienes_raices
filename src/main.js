// Punto de entrada + router por hash.
// CONTRATO de páginas: cada módulo en src/pages exporta
//   export function render(container: HTMLElement, params: {path: string[], query: URLSearchParams}): (void | () => void)
// Si devuelve una función, se invoca al salir de la página (limpieza de Three.js, listeners, etc.).
import 'leaflet/dist/leaflet.css';
import './styles/base.css';

const routes = {
  '': () => import('./pages/home.js'),
  encontrar: () => import('./pages/encontrar.js'),
  buscar: () => import('./pages/buscar.js'),
  propiedad: () => import('./pages/propiedad.js'),
  remates: () => import('./pages/remates.js'),
  marketplace: () => import('./pages/marketplace.js'),
  publicar: () => import('./pages/publicar.js'),
  constructoras: () => import('./pages/constructoras.js'),
  constructora: () => import('./pages/constructora.js'),
  herramientas: () => import('./pages/herramientas.js'),
  favoritos: () => import('./pages/favoritos.js'),
  explorar: () => import('./pages/explorar.js'),
  temporal: () => import('./pages/temporal.js'),
  creadores: () => import('./pages/creadores.js'),
};

const app = document.getElementById('app');
let cleanup = null;

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [pathStr, queryStr = ''] = raw.split('?');
  const path = pathStr.split('/').filter(Boolean).map(decodeURIComponent);
  return { path, query: new URLSearchParams(queryStr) };
}

async function navigate() {
  const { path, query } = parseHash();
  const key = path[0] ?? '';
  const loader = routes[key];
  if (typeof cleanup === 'function') { try { cleanup(); } catch (e) { console.error(e); } }
  cleanup = null;
  app.innerHTML = '<div class="page-loading">Cargando…</div>';
  document.body.dataset.route = key || 'home';
  const op = query.get('operacion');
  document.querySelectorAll('.main-nav a').forEach((a) => {
    const [base, qs = ''] = a.getAttribute('href').split('?');
    const linkOp = new URLSearchParams(qs).get('operacion');
    a.classList.toggle('active', key !== '' && base === `#/${key}` && (!linkOp || linkOp === op));
  });
  try {
    if (!loader) throw new Error('404');
    const mod = await loader();
    app.innerHTML = '';
    cleanup = mod.render(app, { path: path.slice(1), query }) || null;
  } catch (err) {
    console.error(err);
    app.innerHTML = `<section class="container section"><h1>Página no encontrada</h1><p>La sección que buscas no existe. <a href="#/">Volver al inicio</a></p></section>`;
  }
  window.scrollTo(0, 0);
  closeMenu();
}

const toggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.main-nav');
function closeMenu() { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});

// Ciudad elegida en el inicio (HU-61): chip en el header para cambiarla desde cualquier página.
const chipCiudad = document.createElement('a');
chipCiudad.className = 'nav-ciudad';
chipCiudad.href = '#/encontrar';
document.querySelector('.header-inner')?.insertBefore(chipCiudad, toggle);
function pintarCiudad(nombre) {
  let c = nombre;
  if (c === undefined) { try { c = localStorage.getItem('inmobo.ciudad'); } catch { c = null; } }
  chipCiudad.hidden = !c;
  chipCiudad.textContent = (c || '').replace(' de la Sierra', ''); // nombre corto en el chip
  chipCiudad.setAttribute('aria-label', c ? `Ciudad: ${c}. Cambiar ciudad` : 'Elegir ciudad');
  chipCiudad.title = 'Cambiar ciudad';
}
pintarCiudad();
window.addEventListener('inmobo:ciudad', (e) => pintarCiudad(e.detail));

// Versión del build en el pie (la inyecta vite.config.js)
const versionEl = document.querySelector('.app-version');
if (versionEl) {
  const fecha = new Intl.DateTimeFormat('es-BO', { dateStyle: 'medium' }).format(new Date(__APP_FECHA__));
  versionEl.textContent = ` · Versión ${__APP_VERSION__}${__APP_COMMIT__ ? ` (${__APP_COMMIT__})` : ''} · ${fecha}`;
}

window.addEventListener('hashchange', navigate);
navigate();
