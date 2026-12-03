// Componentes UI compartidos. CONTRATO: usar estos helpers en todas las páginas.
import { getFavoritos, toggleFavorito, TIPO_CAMBIO } from '../data/store.js';

export const OPERACION_LABEL = { venta: 'Venta', alquiler: 'Alquiler', anticretico: 'Anticrético', remate: 'Remate', proyecto: 'Proyecto' };
export const TIPO_LABEL = { casa: 'Casa', departamento: 'Departamento', terreno: 'Terreno', local: 'Local comercial', oficina: 'Oficina' };

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function formatPrecio(precio) {
  const n = new Intl.NumberFormat('es-BO', { maximumFractionDigits: 0 }).format(precio.monto);
  const s = precio.moneda === 'USD' ? `$us ${n}` : `Bs ${n}`;
  return precio.periodo ? `${s} / ${precio.periodo}` : s;
}
export function formatPrecioAlterno(precio) {
  const otro = precio.moneda === 'USD' ? { monto: precio.monto * TIPO_CAMBIO, moneda: 'BOB' } : { monto: precio.monto / TIPO_CAMBIO, moneda: 'USD' };
  return `≈ ${formatPrecio({ ...otro, periodo: precio.periodo })}`;
}
export const formatFecha = (iso, opts = { dateStyle: 'medium' }) => new Intl.DateTimeFormat('es-BO', opts).format(new Date(iso));

/** Crea un elemento desde un string HTML. */
export function h(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

export function toast(msg, ms = 2600) {
  const el = h(`<div class="toast" role="status">${esc(msg)}</div>`);
  document.body.appendChild(el);
  setTimeout(() => el.remove(), ms);
}

/** Abre un modal; devuelve {el, close}. content puede ser string HTML o HTMLElement. */
export function openModal(content, { onClose } = {}) {
  const back = h(`<div class="modal-backdrop" role="dialog" aria-modal="true"><div class="modal"><button class="btn btn-sm modal-close" aria-label="Cerrar">✕</button></div></div>`);
  const modal = back.querySelector('.modal');
  typeof content === 'string' ? modal.insertAdjacentHTML('beforeend', content) : modal.appendChild(content);
  const close = () => { back.remove(); document.removeEventListener('keydown', onKey); onClose?.(); };
  const onKey = (e) => e.key === 'Escape' && close();
  back.addEventListener('click', (e) => e.target === back && close());
  back.querySelector('.modal-close').addEventListener('click', close);
  document.addEventListener('keydown', onKey);
  document.body.appendChild(back);
  return { el: modal, close };
}

// Imagen procedural (sin fotos reales en el MVP): fachada simple dibujada en canvas, cacheada por id.
const thumbCache = new Map();
export function thumbnail(p, w = 480, hgt = 360) {
  const key = `${p.id}-${w}`;
  if (thumbCache.has(key)) return thumbCache.get(key);
  if (p.media?.fotos?.[0]) return p.media.fotos[0];
  const c = document.createElement('canvas');
  c.width = w; c.height = hgt;
  const g = c.getContext('2d');
  let seed = [...p.id].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7);
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const sky = g.createLinearGradient(0, 0, 0, hgt);
  sky.addColorStop(0, ['#8ec5e8', '#f6c28b', '#b7d3e9'][Math.floor(r() * 3)]);
  sky.addColorStop(1, '#f6f4ef');
  g.fillStyle = sky; g.fillRect(0, 0, w, hgt);
  // montañas (Illimani / serranías)
  g.fillStyle = '#c9cfd4';
  g.beginPath(); g.moveTo(0, hgt * .55);
  for (let x = 0; x <= w; x += w / 8) g.lineTo(x, hgt * (.3 + r() * .25));
  g.lineTo(w, hgt); g.lineTo(0, hgt); g.fill();
  g.fillStyle = '#9fbf7a'; g.fillRect(0, hgt * .78, w, hgt * .22);
  const palette = ['#d6452f', '#e9d8b4', '#f2b134', '#7fa7c9', '#c98b5b', '#ffffff'];
  if (p.tipo === 'terreno') {
    g.strokeStyle = '#6b4f2c'; g.lineWidth = 3; g.setLineDash([10, 6]);
    g.strokeRect(w * .15, hgt * .72, w * .7, hgt * .2);
  } else if (p.tipo === 'departamento' || p.tipo === 'oficina') {
    const floors = 5 + Math.floor(r() * 8);
    const bw = w * .3, fh = (hgt * .6) / floors;
    const x0 = w * .35, y0 = hgt * .82;
    g.fillStyle = palette[Math.floor(r() * palette.length)]; g.fillRect(x0, y0 - floors * fh, bw, floors * fh);
    g.fillStyle = 'rgba(30,50,70,.55)';
    for (let f = 0; f < floors; f++) for (let k = 0; k < 4; k++) g.fillRect(x0 + 6 + k * (bw - 12) / 4, y0 - (f + 1) * fh + fh * .25, (bw - 12) / 4 - 6, fh * .5);
  } else {
    const x0 = w * .25, bw = w * .5, bh = hgt * .3, y0 = hgt * .82;
    g.fillStyle = palette[Math.floor(r() * palette.length)]; g.fillRect(x0, y0 - bh, bw, bh);
    g.fillStyle = '#8a3b2a';
    g.beginPath(); g.moveTo(x0 - 15, y0 - bh); g.lineTo(x0 + bw / 2, y0 - bh - hgt * .18); g.lineTo(x0 + bw + 15, y0 - bh); g.fill();
    g.fillStyle = '#5a3a22'; g.fillRect(x0 + bw * .42, y0 - bh * .55, bw * .16, bh * .55);
    g.fillStyle = 'rgba(30,50,70,.55)'; g.fillRect(x0 + bw * .1, y0 - bh * .7, bw * .2, bh * .3); g.fillRect(x0 + bw * .7, y0 - bh * .7, bw * .2, bh * .3);
  }
  const url = c.toDataURL('image/jpeg', 0.8);
  thumbCache.set(key, url);
  return url;
}

export function badges(p) {
  const b = [`<span class="badge badge-${p.operacion}">${OPERACION_LABEL[p.operacion]}</span>`];
  if (p.media?.panoramas360?.length) b.push('<span class="badge badge-360">360°</span>');
  if (p.media?.videos?.length) b.push('<span class="badge badge-video">▶ Video</span>');
  return b.join('');
}

export function specs(p) {
  const c = p.caracteristicas;
  const s = [];
  if (c.dormitorios) s.push(`🛏 ${c.dormitorios} dorm.`);
  if (c.banos) s.push(`🛁 ${c.banos} baños`);
  if (c.m2Construidos) s.push(`📐 ${c.m2Construidos} m²`);
  if (c.m2Terreno) s.push(`🌳 ${c.m2Terreno} m² terreno`);
  return s.map((x) => `<span>${x}</span>`).join('');
}

/** Tarjeta de propiedad estándar (devuelve HTMLElement con favorito funcional). */
export function propertyCard(p) {
  const fav = getFavoritos().includes(p.id);
  const el = h(`
    <a class="card prop-card" href="#/propiedad/${esc(p.id)}" data-id="${esc(p.id)}">
      <img class="thumb" src="${thumbnail(p)}" alt="${esc(p.titulo)}" loading="lazy" />
      <div class="badges">${badges(p)}</div>
      <button class="fav-btn ${fav ? 'on' : ''}" aria-label="Guardar en favoritos" aria-pressed="${fav}">${fav ? '♥' : '♡'}</button>
      <div class="body">
        <div class="price">${formatPrecio(p.precio)}</div>
        <div class="title">${esc(p.titulo)}</div>
        <div class="muted">${esc(p.ubicacion.zona)}, ${esc(p.ubicacion.ciudad)}</div>
        <div class="specs">${specs(p)}</div>
      </div>
    </a>`);
  el.querySelector('.fav-btn').addEventListener('click', (e) => {
    e.preventDefault(); e.stopPropagation();
    const on = toggleFavorito(p.id);
    e.currentTarget.classList.toggle('on', on);
    e.currentTarget.textContent = on ? '♥' : '♡';
    e.currentTarget.setAttribute('aria-pressed', on);
  });
  return el;
}
