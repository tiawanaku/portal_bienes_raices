// Home (Dev 1): selector de ciudad con fotos reales (HU-50, reemplaza el hero 3D por pedido del cliente),
// el mercado en números y secciones destacadas (HU-03).
import '../styles/home.css';
import { getPropiedades, getConstructoras, precioUSD } from '../data/store.js';
import { propertyCard, formatFecha, esc, h } from '../components/ui.js';
import { prefersReducedMotion } from '../three/webgl.js';
import { createSelectorCiudad } from '../components/selectorCiudad.js';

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

  const el = h(`
    <div class="home">
      <div class="home-ciudades"></div>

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

      <section class="home-accesos container section" aria-labelledby="home-accesos-t">
        <div class="home-sec-head"><p class="home-kicker">Todo en un solo lugar</p><h2 id="home-accesos-t">¿Qué estás buscando?</h2></div>
        <div class="home-acceso-grid">
          ${[
            ['#/buscar?operacion=venta', 'Comprar', `${st.venta} en venta`, 'C'],
            ['#/buscar?operacion=alquiler', 'Alquilar', `${st.alquilerN} alquileres`, 'A'],
            ['#/buscar?operacion=anticretico', 'Anticrético', `${st.anticreticoN} anticréticos`, 'Ac'],
            ['#/remates', 'Remates', `${st.rematesN} próximos`, 'R'],
            ['#/constructoras', 'Constructoras', `${st.proyectosN} proyectos`, 'P'],
            ['#/marketplace', 'Marketplace', 'De particular a particular', 'M'],
            ['#/herramientas', 'Herramientas', 'Crédito, anticrético y Bs ↔ $us', 'H'],
            ['#/publicar', 'Publicar gratis', 'Tu aviso en minutos', '+'],
          ].map(([href, t, d, ic]) => `
            <a class="home-acceso" href="${href}">
              <span class="home-acceso-ic" aria-hidden="true">${esc(ic)}</span>
              <span class="home-acceso-t">${esc(t)}</span>
              <span class="home-acceso-d muted">${esc(d)}</span>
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
          <div><h2>Publica tu inmueble gratis</h2><p>Venta, alquiler o anticrético. Llega a compradores de las 10 capitales con tu aviso en el mapa.</p></div>
          <a class="btn btn-primary" href="#/publicar">Publicar ahora</a>
        </div>
      </section>
    </div>`);
  container.appendChild(el);

  // ---------- Selector de ciudad (HU-50): primera pantalla del portal
  const conteos = new Map();
  for (const p of props) {
    const c = p.ubicacion?.ciudad;
    if (!c) continue;
    if (!conteos.has(c)) conteos.set(c, { total: 0, venta: 0, alquiler: 0, anticretico: 0 });
    const x = conteos.get(c);
    if (['venta', 'alquiler', 'anticretico'].includes(p.operacion)) { x[p.operacion] += 1; x.total += 1; }
  }
  const selector = createSelectorCiudad(el.querySelector('.home-ciudades'), { conteos });
  limpiezas.push(() => selector.dispose());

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
