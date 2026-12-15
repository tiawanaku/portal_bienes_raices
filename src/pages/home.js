// Home (Dev 1), página 1 de 3: solo el hero con carrusel de fotos de las ciudades y 5 tiles de operación (HU-62).
// Cada tile lleva a la página 2, el buscador guiado (#/encontrar, HU-63); elegir ciudad lleva a la 3 (#/encontrar/resultados).
import '../styles/home.css';
import { esc, h } from '../components/ui.js';
import { createHeroCarrusel } from '../components/heroCarrusel.js';
import { OPERACIONES_INICIO, ORDEN_OPERACIONES } from '../components/buscadorGuiado.js';
import { FOTOS_CIUDADES } from '../data/fotosCiudades.js';

/** Íconos de los tiles (24×24, currentColor). */
const ICONOS = {
  venta: '<path d="M12 3 2 11h3v9h6v-6h2v6h6v-9h3z"/>',
  anticretico: '<path d="M4 7h16v10H4z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="2.6"/><path d="M2 19h20v2H2z"/>',
  alquiler: '<path d="M7 2h2v2h6V2h2v2h3v17H4V4h3zm-1 7v10h12V9zm2 2h3v3H8z"/>',
  remate: '<path d="m14.5 2 7.1 7.1-2.8 2.8-1.4-1.4-2.9 2.9 6.4 6.4-2 2-6.4-6.4-2.9 2.9 1.4 1.4-2.8 2.8L1.1 14.5 3.9 11.7l1.4 1.4 7.1-7.1-1.4-1.4z"/>',
  temporal: '<path d="M9 2h6v3h5v15H4V5h5zm2 0v3h2V2zM6 7v11h12V7zm2 2h2v7H8zm6 0h2v7h-2z"/>',
};

const nf = new Intl.NumberFormat('es-BO', { maximumFractionDigits: 0 });

export function render(container) {
  const limpiezas = [];

  const cuenta = Object.fromEntries(ORDEN_OPERACIONES.map((id) => [id, OPERACIONES_INICIO[id].items().length]));

  const el = h(`
    <div class="home">
      <section class="hero" aria-labelledby="hero-t">
        <div class="hero-contenido container">
          <p class="hero-kicker">Bienes raíces en las 10 capitales de Bolivia</p>
          <h1 id="hero-t">Tu próximo lugar en Bolivia empieza aquí</h1>
          <p class="hero-sub">Compra, vive en anticrético, alquila, participa en remates judiciales o reserva por noches.</p>
          <ul class="hero-tiles" role="list">
            ${ORDEN_OPERACIONES.map((id, k) => `
              <li style="--k:${k}">
                <a class="hero-tile" href="#/encontrar?operacion=${id}">
                  <svg class="hero-tile-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">${ICONOS[id]}</svg>
                  <span class="hero-tile-t">${esc(OPERACIONES_INICIO[id].titulo)}</span>
                  <span class="hero-tile-d">${esc(OPERACIONES_INICIO[id].texto)}</span>
                  <span class="hero-tile-n">${nf.format(cuenta[id])} ${cuenta[id] === 1 ? 'aviso' : 'avisos'} <span aria-hidden="true">→</span></span>
                </a>
              </li>`).join('')}
          </ul>
        </div>
      </section>
    </div>`);
  container.appendChild(el);

  // ---------- Hero (HU-62): los tiles son enlaces a #/encontrar?operacion=…
  const carrusel = createHeroCarrusel(el.querySelector('.hero'), { fotos: FOTOS_CIUDADES });
  limpiezas.push(() => carrusel.dispose());

  return () => { limpiezas.forEach((f) => { try { f(); } catch (e) { console.error(e); } }); };
}
