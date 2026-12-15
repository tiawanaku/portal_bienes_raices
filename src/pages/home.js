// Home (Dev 1): hero con carrusel de fotos de las ciudades y 5 tiles de operación (HU-62), buscador guiado
// operación → ciudad → filtros (HU-63, Dev 2), el mercado en números y secciones destacadas (HU-03).
import '../styles/home.css';
import { getPropiedades, getConstructoras, precioUSD } from '../data/store.js';
import { propertyCard, formatFecha, esc, h } from '../components/ui.js';
import { prefersReducedMotion } from '../three/webgl.js';
import { createHeroCarrusel } from '../components/heroCarrusel.js';
import { createBuscadorGuiado, OPERACIONES_INICIO, ORDEN_OPERACIONES } from '../components/buscadorGuiado.js';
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

function estadisticas(props) {
  const ahora = Date.now();
  const prom = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
  const por = (op) => props.filter((p) => p.operacion === op);
  const venta = por('venta').filter((p) => p.tipo !== 'terreno');
  const alquiler = por('alquiler');
  const anticretico = por('anticretico');
  const remates = por('remate').filter((p) => p.remate && new Date(p.remate.fecha).getTime() > ahora);
  const proyectos = por('proyecto');
  const m2 = venta.filter((p) => p.caracteristicas?.m2Construidos > 0);
  const ciudades = new Map();
  props.forEach((p) => ciudades.set(p.ubicacion.ciudad, (ciudades.get(p.ubicacion.ciudad) || 0) + 1));
  const conTour = props.filter((p) => p.media?.panoramas360?.length).length;
  return {
    total: props.length,
    venta: por('venta').length,
    alquilerN: alquiler.length,
    anticreticoN: anticretico.length,
    rematesN: remates.length,
    proyectosN: proyectos.length,
    precioM2: Math.round(prom(m2.map((p) => precioUSD(p.precio) / p.caracteristicas.m2Construidos))),
    alquilerProm: Math.round(prom(alquiler.filter((p) => p.precio.moneda === 'BOB').map((p) => p.precio.monto)) / 50) * 50,
    anticreticoProm: Math.round(prom(anticretico.map((p) => precioUSD(p.precio))) / 500) * 500,
    tour: props.length ? Math.round((conTour / props.length) * 100) : 0,
    ciudades: [...ciudades.entries()].sort((a, b) => b[1] - a[1]),
    remates,
    proyectos,
  };
}

export function render(container) {
  const props = getPropiedades();
  const st = estadisticas(props);
  const reduced = prefersReducedMotion();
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
                <button type="button" class="hero-tile" data-op="${id}">
                  <svg class="hero-tile-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">${ICONOS[id]}</svg>
                  <span class="hero-tile-t">${esc(OPERACIONES_INICIO[id].titulo)}</span>
                  <span class="hero-tile-d">${esc(OPERACIONES_INICIO[id].texto)}</span>
                  <span class="hero-tile-n">${nf.format(cuenta[id])} ${cuenta[id] === 1 ? 'aviso' : 'avisos'} <span aria-hidden="true">→</span></span>
                </button>
              </li>`).join('')}
          </ul>
        </div>
      </section>
      <div class="home-buscador"></div>

      <section class="home-stats container section" aria-labelledby="home-stats-t">
        <div class="home-sec-head">
          <p class="home-kicker">El mercado en números</p>
          <h2 id="home-stats-t">Así se mueve el mercado inmobiliario</h2>
          <p class="muted">Calculado en tiempo real con los avisos publicados en Inmobo.bo. Precios referenciales, tipo de cambio Bs 6,96 por dólar.</p>
        </div>
        <div class="home-stat-grid">
          <div class="home-stat"><span class="home-stat-num" data-count="${st.total}">0</span><span class="home-stat-lbl">avisos activos</span></div>
          <div class="home-stat"><span class="home-stat-num" data-count="${st.precioM2}" data-pre="$us ">0</span><span class="home-stat-lbl">precio promedio por m² construido (venta)</span></div>
          <div class="home-stat"><span class="home-stat-num" data-count="${st.alquilerProm}" data-pre="Bs ">0</span><span class="home-stat-lbl">alquiler promedio al mes</span></div>
          <div class="home-stat"><span class="home-stat-num" data-count="${st.anticreticoProm}" data-pre="$us ">0</span><span class="home-stat-lbl">anticrético promedio</span></div>
          <div class="home-stat"><span class="home-stat-num" data-count="${st.rematesN}">0</span><span class="home-stat-lbl">remates próximos</span></div>
          <div class="home-stat"><span class="home-stat-num" data-count="${st.tour}" data-suf=" %">0</span><span class="home-stat-lbl">de los avisos tiene tour 360°</span></div>
        </div>
        <div class="home-barras" aria-label="Avisos por ciudad">
          <h3>Avisos por ciudad</h3>
          ${st.ciudades.slice(0, 6).map(([c, n]) => `
            <a class="home-barra" href="#/buscar?ciudad=${encodeURIComponent(c)}">
              <span class="home-barra-lbl">${esc(c)}</span>
              <span class="home-barra-track"><span class="home-barra-fill" style="--v:${(n / st.ciudades[0][1]).toFixed(3)}"></span></span>
              <span class="home-barra-n">${n}</span>
            </a>`).join('')}
        </div>
      </section>

      <section class="home-lista container section" data-lista="destacados" aria-labelledby="home-dest-t">
        <div class="home-sec-head home-sec-row"><div><p class="home-kicker">Selección</p><h2 id="home-dest-t">Inmuebles destacados</h2></div><a class="home-ver" href="#/buscar">Ver todos →</a></div>
        <div class="grid-cards"></div>
      </section>
      <section class="home-lista container section" data-lista="remates" aria-labelledby="home-rem-t">
        <div class="home-sec-head home-sec-row"><div><p class="home-kicker">Agenda</p><h2 id="home-rem-t">Remates que se vienen</h2></div><a class="home-ver" href="#/remates">Ver todos →</a></div>
        <div class="grid-cards"></div>
      </section>
      <section class="home-lista container section" data-lista="proyectos" aria-labelledby="home-proy-t">
        <div class="home-sec-head home-sec-row"><div><p class="home-kicker">Preventa</p><h2 id="home-proy-t">Proyectos en preventa</h2></div><a class="home-ver" href="#/constructoras">Ver todos →</a></div>
        <div class="grid-cards"></div>
      </section>

      <section class="container section">
        <div class="home-cta-final">
          <div><h2>Publica tu inmueble gratis</h2><p>Venta, alquiler o anticrético. Llega a compradores de las 10 capitales con tu aviso en el mapa. ¿Alquilas por noches? Publica en ${esc(OPERACIONES_INICIO.temporal.titulo.toLowerCase())}.</p></div>
          <div class="home-cta-btns"><a class="btn btn-primary" href="#/publicar">Publicar ahora</a><a class="btn" href="#/temporal/publicar">Publicar por noches</a></div>
        </div>
      </section>
    </div>`);
  container.appendChild(el);

  // ---------- Hero (HU-62) y buscador guiado (HU-63)
  const hero = el.querySelector('.hero');
  const carrusel = createHeroCarrusel(hero, { fotos: FOTOS_CIUDADES });
  const buscador = createBuscadorGuiado(el.querySelector('.home-buscador'));
  const onTile = (e) => {
    const t = e.target.closest('.hero-tile');
    if (t) buscador.setOperacion(t.dataset.op, { enfocar: true });
  };
  hero.addEventListener('click', onTile);
  limpiezas.push(() => { hero.removeEventListener('click', onTile); carrusel.dispose(); buscador.dispose(); });

  // ---------- Listas (HU-03)
  const llenar = (nombre, lista, extra) => {
    const sec = el.querySelector(`[data-lista="${nombre}"]`);
    const grid = sec.querySelector('.grid-cards');
    if (!lista.length) { sec.hidden = true; return; }
    lista.forEach((p) => {
      const card = propertyCard(p);
      const x = extra?.(p);
      if (x) card.querySelector('.body')?.appendChild(h(`<div class="home-card-extra">${x}</div>`));
      grid.appendChild(card);
    });
  };
  llenar('destacados', props.filter((p) => p.destacado).slice(0, 8));
  llenar('remates', [...st.remates].sort((a, b) => new Date(a.remate.fecha) - new Date(b.remate.fecha)).slice(0, 4),
    (p) => `Remate ${esc(p.remate.tipoRemate)}: <strong>${esc(formatFecha(p.remate.fecha, { dateStyle: 'medium', timeStyle: 'short' }))}</strong>`);
  const constructoras = new Map(getConstructoras().map((c) => [c.id, c]));
  llenar('proyectos', st.proyectos.filter((p) => p.proyecto?.etapa === 'preventa').slice(0, 4),
    (p) => `${esc(constructoras.get(p.proyecto.constructoraId)?.nombre ?? p.publicador?.nombre ?? '')} · Entrega ${esc(p.proyecto.entrega)}`);

  // ---------- Contadores animados
  const nums = [...el.querySelectorAll('.home-stat-num')];
  const rafs = new Set();
  const pintarNum = (n, v) => { n.textContent = `${n.dataset.pre || ''}${nf.format(v)}${n.dataset.suf || ''}`; };
  const ioStats = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      ioStats.unobserve(en.target);
      const n = en.target, meta = Number(n.dataset.count) || 0;
      if (reduced) { pintarNum(n, meta); return; }
      const t0 = performance.now(), dur = 1300;
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / dur);
        pintarNum(n, Math.round(meta * (1 - Math.pow(1 - k, 3))));
        if (k < 1) { const id = requestAnimationFrame(tick); rafs.add(id); }
      };
      rafs.add(requestAnimationFrame(tick));
    });
  }, { threshold: 0.4 });
  nums.forEach((n) => ioStats.observe(n));
  const barras = el.querySelector('.home-barras');
  const ioBarras = new IntersectionObserver(([en]) => { if (en.isIntersecting) { barras.classList.add('visible'); ioBarras.disconnect(); } }, { threshold: 0.3 });
  ioBarras.observe(barras);
  limpiezas.push(() => { ioStats.disconnect(); ioBarras.disconnect(); rafs.forEach(cancelAnimationFrame); rafs.clear(); });

  return () => { limpiezas.forEach((f) => { try { f(); } catch (e) { console.error(e); } }); };
}
