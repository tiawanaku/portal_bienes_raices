// Tarjeta de un anuncio de alquiler temporal (HU-53). Dueño: Dev 3. La usan #/temporal y el buscador del inicio.
import { thumbnail, esc, h } from './ui.js';
import { TIPOS_TEMPORAL, formatUSDT } from '../data/temporal.js';
import '../styles/temporal.css';

export function tarjetaTemporal(a) {
  const img = thumbnail({ id: a.id, tipo: a.tipo === 'casa' || a.tipo === 'cabana' ? 'casa' : 'departamento', media: a.media });
  const nota = a.calificacion ? `<span class="tt-nota" aria-label="Calificación ${a.calificacion} de 5">★ ${a.calificacion.toFixed(1)} <span class="muted">(${a.resenas})</span></span>` : '<span class="tt-nota tt-nuevo">Nuevo</span>';
  return h(`
    <a class="card prop-card tt-card" href="#/temporal/${esc(a.id)}">
      <img class="thumb" src="${img}" alt="${esc(a.titulo)}" loading="lazy" />
      <div class="badges"><span class="badge badge-temporal">${esc(TIPOS_TEMPORAL[a.tipo] || a.tipo)}</span>${a.demo ? '' : '<span class="badge">Tuyo</span>'}</div>
      <div class="body">
        <div class="price">${formatUSDT(a.precioNoche)} <span class="muted tt-noche">/ noche</span></div>
        <div class="title">${esc(a.titulo)}</div>
        <div class="muted">${esc(a.ubicacion.zona)}, ${esc(a.ubicacion.ciudad)}</div>
        <div class="specs"><span>${a.huespedes} huésped${a.huespedes === 1 ? '' : 'es'}</span><span>${a.dormitorios} dorm.</span>${nota}</div>
      </div>
    </a>`);
}
