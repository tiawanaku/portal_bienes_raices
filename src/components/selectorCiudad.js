// Selector de ciudad de la pantalla de inicio (HU-50). Dueño: Dev 1.
// Tiles con fotos reales de cada ciudad; al elegir una, la foto se expande a pantalla completa (View Transitions
// con fallback FLIP) y el usuario elige la operación: Comprar, Alquilar o Anticrético → #/buscar?ciudad=&operacion=.
//
// CONTRATO:
//   createSelectorCiudad(container, { conteos?: Map<ciudad, {venta, alquiler, anticretico, total}> })
//     → { dispose() }
//   getCiudadElegida() → string | null   ·   setCiudadElegida(nombre)   (localStorage 'inmobo.ciudad')
import { FOTOS_CIUDADES } from '../data/fotosCiudades.js';
import { esc } from './ui.js';
import '../styles/selectorCiudad.css';

const CLAVE = 'inmobo.ciudad';
const nf = new Intl.NumberFormat('es-BO');
const avisos = (n) => (n === 0 ? 'Sin avisos aún' : `${nf.format(n)} ${n === 1 ? 'aviso' : 'avisos'}`);

export function getCiudadElegida() {
  try { return localStorage.getItem(CLAVE); } catch { return null; }
}
export function setCiudadElegida(nombre) {
  try { localStorage.setItem(CLAVE, nombre); } catch { /* sin almacenamiento: no pasa nada */ }
  window.dispatchEvent(new CustomEvent('inmobo:ciudad', { detail: nombre }));
}

const OPERACIONES = [
  { id: 'venta', titulo: 'Comprar', texto: 'Casas, departamentos y terrenos en venta' },
  { id: 'alquiler', titulo: 'Alquilar', texto: 'Alquileres mensuales' },
  { id: 'anticretico', titulo: 'Anticrético', texto: 'Vive sin pagar alquiler y recupera tu dinero' },
];

const reducido = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');

function srcset(f) {
  return `${f.foto.sm} 960w, ${f.foto.lg} 1920w`;
}

export function createSelectorCiudad(container, { conteos = new Map() } = {}) {
  const elegida = getCiudadElegida();
  const recordada = FOTOS_CIUDADES.find((f) => f.nombre === elegida);

  const tiles = FOTOS_CIUDADES.map((f, i) => {
    const n = conteos.get(f.nombre)?.total ?? 0;
    return `
      <li class="sc-item sc-item--${esc(f.tamano || 'normal')}" style="--i:${i}">
        <button type="button" class="sc-tile" data-ciudad="${esc(f.nombre)}" data-slug="${slug(f.nombre)}"
          aria-label="${esc(f.nombre)}: ${esc(f.lugar)}. ${avisos(n)}. Elegir ciudad">
          <span class="sc-foto-wrap">
            <img class="sc-foto" referrerpolicy="no-referrer" onerror="this.closest('.sc-tile').classList.add('sc-tile--sin-foto')" src="${f.foto.sm}" srcset="${srcset(f)}" sizes="(max-width: 560px) 100vw, (max-width: 900px) 50vw, ${f.tamano === 'grande' ? '50vw' : '25vw'}"
              alt="" width="960" height="640" style="object-position:${esc(f.posicion || '50% 50%')}"
              loading="${i < 4 ? 'eager' : 'lazy'}" decoding="async" ${i === 0 ? 'fetchpriority="high"' : ''} />
          </span>
          <span class="sc-velo" aria-hidden="true"></span>
          <span class="sc-texto" aria-hidden="true">
            <span class="sc-depto">${esc(f.departamento)}</span>
            <span class="sc-nombre">${esc(f.nombre)}</span>
            <span class="sc-lugar">${esc(f.lugar)}</span>
            <span class="sc-meta"><span>${avisos(n)}</span><span class="sc-flecha">Elegir</span></span>
          </span>
        </button>
      </li>`;
  }).join('');

  const el = document.createElement('section');
  el.className = 'sc';
  el.setAttribute('aria-labelledby', 'sc-titulo');
  el.innerHTML = `
    <div class="sc-cabecera container">
      <div>
        <p class="sc-kicker">Bienes raíces en las 10 capitales de Bolivia</p>
        <h1 id="sc-titulo">¿En qué ciudad buscas?</h1>
        <p class="sc-sub">Elige la ciudad y luego si quieres comprar, alquilar o vivir en anticrético.</p>
      </div>
      ${recordada ? `<button type="button" class="sc-seguir" data-ciudad="${esc(recordada.nombre)}" data-slug="${slug(recordada.nombre)}">
        <span>Seguir en</span> <strong>${esc(recordada.nombre)}</strong> <span aria-hidden="true">→</span></button>` : ''}
    </div>
    <ul class="sc-grid container" role="list">${tiles}</ul>
    <details class="sc-creditos container">
      <summary>Créditos de las fotografías</summary>
      <ul>${FOTOS_CIUDADES.map((f) => `<li><strong>${esc(f.nombre)}</strong> — ${esc(f.lugar)}. Foto: ${esc(f.credito.autor)},
        <a href="${esc(f.credito.licenciaUrl)}" target="_blank" rel="noopener">${esc(f.credito.licencia)}</a>,
        <a href="${esc(f.credito.fuente)}" target="_blank" rel="noopener">Wikimedia Commons</a>.</li>`).join('')}</ul>
    </details>`;
  container.appendChild(el);

  // Revelado escalonado al entrar en pantalla
  requestAnimationFrame(() => el.classList.add('sc--visible'));

  // ---------- Escena de la ciudad (diálogo a pantalla completa) ----------
  let escena = null;
  let origen = null;

  function contenidoEscena(f) {
    const c = conteos.get(f.nombre) || {};
    const ciudadQ = encodeURIComponent(f.nombre);
    return `
      <div class="sc-escena-foto"><img referrerpolicy="no-referrer" src="${f.foto.lg}" srcset="${srcset(f)}" sizes="100vw" alt="${esc(f.alt)}" style="object-position:${esc(f.posicion || '50% 50%')}" /></div>
      <div class="sc-escena-velo" aria-hidden="true"></div>
      <div class="sc-escena-cuerpo container">
        <button type="button" class="sc-volver"><span aria-hidden="true">←</span> Cambiar ciudad</button>
        <div class="sc-escena-titulo">
          <p class="sc-depto">${esc(f.departamento)} · ${esc(f.lugar)}</p>
          <h2 id="sc-escena-t">${esc(f.nombre)}</h2>
          <p class="sc-escena-sub">¿Qué quieres hacer en ${esc(f.nombre)}?</p>
        </div>
        <ul class="sc-ops" role="list">
          ${OPERACIONES.map((o, i) => `
            <li style="--j:${i}">
              <a class="sc-op" href="#/buscar?ciudad=${ciudadQ}&operacion=${o.id}" data-ciudad="${esc(f.nombre)}">
                <span class="sc-op-t">${o.titulo}</span>
                <span class="sc-op-d">${esc(o.texto)}</span>
                <span class="sc-op-n">${avisos(c[o.id] || 0)} <span aria-hidden="true">→</span></span>
              </a>
            </li>`).join('')}
        </ul>
        <p class="sc-otros">También en ${esc(f.nombre)}:
          <a href="#/remates?ciudad=${ciudadQ}" data-ciudad="${esc(f.nombre)}">remates</a> ·
          <a href="#/buscar?ciudad=${ciudadQ}&operacion=proyecto" data-ciudad="${esc(f.nombre)}">proyectos en preventa</a> ·
          <a href="#/publicar" data-ciudad="${esc(f.nombre)}">publicar un inmueble</a>
        </p>
        <p class="sc-credito">Foto: ${esc(f.credito.autor)} · ${esc(f.credito.licencia)}</p>
      </div>`;
  }

  function abrir(boton) {
    const f = FOTOS_CIUDADES.find((x) => x.nombre === boton.dataset.ciudad);
    if (!f || escena) return;
    origen = boton;
    const tile = el.querySelector(`.sc-tile[data-ciudad="${CSS.escape(f.nombre)}"]`) || boton;
    const img = tile.querySelector('.sc-foto');

    escena = document.createElement('div');
    escena.className = 'sc-escena';
    escena.setAttribute('role', 'dialog');
    escena.setAttribute('aria-modal', 'true');
    escena.setAttribute('aria-labelledby', 'sc-escena-t');
    escena.innerHTML = contenidoEscena(f);

    const montar = () => {
      document.body.appendChild(escena);
      document.body.classList.add('sc-bloqueo');
      escena.querySelector('.sc-volver').addEventListener('click', cerrar);
      escena.addEventListener('click', alElegir);
      escena.querySelector('.sc-op')?.focus({ preventScroll: true });
    };

    if (reducido()) { montar(); escena.classList.add('sc-escena--lista'); return; }

    if (document.startViewTransition && img) {
      img.style.viewTransitionName = 'sc-foto';
      const vt = document.startViewTransition(() => {
        img.style.viewTransitionName = '';
        montar();
        escena.querySelector('.sc-escena-foto img').style.viewTransitionName = 'sc-foto';
      });
      vt.finished.finally(() => {
        const im = escena?.querySelector('.sc-escena-foto img');
        if (im) im.style.viewTransitionName = '';
        escena?.classList.add('sc-escena--lista');
      });
      return;
    }

    // Fallback FLIP: la foto de la escena parte del rectángulo del tile
    montar();
    const r = (img || tile).getBoundingClientRect();
    const capa = escena.querySelector('.sc-escena-foto');
    const W = window.innerWidth, H = window.innerHeight;
    capa.animate([
      { clipPath: `inset(${r.top}px ${W - r.right}px ${H - r.bottom}px ${r.left}px round 18px)` },
      { clipPath: 'inset(0 0 0 0 round 0)' },
    ], { duration: 650, easing: 'cubic-bezier(.7,0,.2,1)' });
    escena.classList.add('sc-escena--lista');
  }

  function cerrar() {
    if (!escena) return;
    const actual = escena;
    const quitar = () => {
      actual.remove();
      document.body.classList.remove('sc-bloqueo');
      if (escena === actual) escena = null;
    };
    const destino = origen?.classList.contains('sc-tile') ? origen : el.querySelector(`.sc-tile[data-ciudad="${CSS.escape(origen?.dataset.ciudad || '')}"]`);
    if (!reducido() && document.startViewTransition && destino) {
      actual.querySelector('.sc-escena-foto img').style.viewTransitionName = 'sc-foto';
      document.startViewTransition(() => {
        quitar();
        destino.querySelector('.sc-foto').style.viewTransitionName = 'sc-foto';
      }).finished.finally(() => { destino.querySelector('.sc-foto').style.viewTransitionName = ''; });
    } else if (!reducido()) {
      actual.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, easing: 'ease-in' }).finished.then(quitar, quitar);
    } else quitar();
    origen?.focus({ preventScroll: true });
  }

  function alElegir(e) {
    const a = e.target.closest('a[data-ciudad]');
    if (!a) return;
    setCiudadElegida(a.dataset.ciudad);
    // La navegación la hace el router por el hash; se quita la escena sin animación para no tapar la página nueva.
    escena?.remove();
    escena = null;
    document.body.classList.remove('sc-bloqueo');
  }

  const onClick = (e) => {
    const b = e.target.closest('.sc-tile, .sc-seguir');
    if (b) abrir(b);
  };
  const onKey = (e) => {
    if (!escena) return;
    if (e.key === 'Escape') { e.preventDefault(); cerrar(); return; }
    if (e.key === 'Tab') { // foco atrapado dentro del diálogo
      const f = [...escena.querySelectorAll('a[href], button')];
      if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  };
  el.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);

  return {
    dispose() {
      el.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
      escena?.remove();
      escena = null;
      document.body.classList.remove('sc-bloqueo');
      el.remove();
    },
  };
}
