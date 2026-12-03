// Home (Dev 1): hero 3D con scrollytelling (HU-01), buscador (HU-02), fallback (HU-04) y secciones destacadas (HU-03).
import '../styles/home.css';
import { getPropiedades, getConstructoras, precioUSD } from '../data/store.js';
import { CIUDADES } from '../data/ciudades.js';
import { propertyCard, TIPO_LABEL, formatFecha, esc, h } from '../components/ui.js';
import { supportsWebGL, prefersReducedMotion } from '../three/webgl.js';

const PESTANAS = [
  { id: 'venta', label: 'Comprar', ayuda: 'Casas, departamentos y terrenos en venta' },
  { id: 'alquiler', label: 'Alquilar', ayuda: 'Alquileres mensuales en Bs' },
  { id: 'anticretico', label: 'Anticrético', ayuda: 'Vive sin pagar alquiler y recupera tu dinero' },
  { id: 'proyecto', label: 'Proyectos', ayuda: 'Departamentos en preventa de constructoras' },
  { id: 'remate', label: 'Remates', ayuda: 'Remates judiciales y bancarios' },
];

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

// Silueta estática (fallback sin WebGL y póster mientras carga el 3D)
const SILUETA = `
<svg class="home-silueta" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="hs-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f4ef"/><stop offset="1" stop-color="#efe7da"/></linearGradient>
  </defs>
  <rect width="1200" height="600" fill="url(#hs-cielo)"/>
  <path class="sv-illimani" d="M260 330 L420 150 L470 205 L540 120 L610 200 L660 160 L860 330 Z" fill="#c9cfd8"/>
  <path d="M420 150 L455 190 L440 200 L470 205 L540 120 L575 165 L555 170 L610 200 L660 160 L690 185 L650 190 L610 205 L540 150 L470 220 L430 175 Z" fill="#ffffff"/>
  <path d="M0 360 C120 300 220 320 300 345 C420 380 520 330 640 350 C760 370 880 300 1000 320 C1080 333 1150 320 1200 330 L1200 600 L0 600 Z" fill="#dcc3a0"/>
  <g fill="#e6dfd2">
    <rect x="60" y="420" width="70" height="120"/><rect x="140" y="390" width="56" height="150"/><rect x="330" y="400" width="60" height="140"/>
    <rect x="610" y="380" width="64" height="160"/><rect x="760" y="430" width="80" height="110"/><rect x="1000" y="410" width="70" height="130"/><rect x="1080" y="440" width="80" height="100"/>
  </g>
  <g fill="#c58a68"><rect x="400" y="450" width="60" height="90"/><rect x="900" y="455" width="56" height="85"/><rect x="200" y="460" width="50" height="80"/></g>
  <g class="sv-foco sv-comprar"><rect x="250" y="470" width="80" height="70"/><path d="M240 470 L290 430 L340 470 Z"/></g>
  <g class="sv-foco sv-alquilar"><rect x="480" y="340" width="70" height="200"/></g>
  <g class="sv-foco sv-remates"><rect x="690" y="420" width="62" height="120"/><rect x="684" y="388" width="74" height="24"/></g>
  <g class="sv-foco sv-constructoras"><rect x="860" y="360" width="60" height="180"/><rect x="935" y="250" width="6" height="290"/><rect x="840" y="250" width="140" height="6"/></g>
  <g class="sv-foco sv-publicar"><rect x="1100" y="520" width="90" height="20"/><rect x="1110" y="500" width="4" height="22"/><rect x="1180" y="500" width="4" height="22"/></g>
  <rect y="540" width="1200" height="60" fill="#e7e1d5"/>
</svg>`;

export function render(container) {
  const props = getPropiedades();
  const st = estadisticas(props);
  const reduced = prefersReducedMotion();
  const webgl = supportsWebGL();
  const limpiezas = [];

  const opcionesTipo = Object.entries(TIPO_LABEL).map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('');
  const opcionesCiudad = CIUDADES.map((c) => `<option value="${esc(c.nombre)}">${esc(c.nombre)}</option>`).join('');

  const pasos = [
    {
      kicker: 'Comprar', titulo: 'Tu casa propia, sin vueltas',
      texto: `${nf.format(st.venta)} casas, departamentos y terrenos en venta, con precio en $us y Bs, ubicación en el mapa y tour 360°.`,
      ctas: [{ href: '#/buscar?operacion=venta', label: 'Ver inmuebles en venta' }],
    },
    {
      kicker: 'Alquilar o Anticrético', titulo: 'Alquila o vive en anticrético',
      texto: `Entregas un monto por uno o dos años, vives sin pagar alquiler y al final recuperas todo tu dinero. Hoy hay ${nf.format(st.anticreticoN)} anticréticos y ${nf.format(st.alquilerN)} alquileres publicados.`,
      ctas: [{ href: '#/buscar?operacion=anticretico', label: 'Ver anticréticos' }, { href: '#/buscar?operacion=alquiler', label: 'Ver alquileres', sec: true }],
    },
    {
      kicker: 'Remates', titulo: 'Bienes en remate judicial y bancario',
      texto: `${nf.format(st.rematesN)} remates próximos con precio base, fecha, juzgado o entidad y número de expediente. Oportunidades desde un 30 % por debajo del mercado.`,
      ctas: [{ href: '#/remates', label: 'Ver remates' }],
    },
    {
      kicker: 'Constructoras', titulo: 'Proyectos nuevos, piso por piso',
      texto: `${nf.format(st.proyectosN)} proyectos de ${getConstructoras().length} constructoras. Recorre el edificio en 3D, mira qué unidades siguen disponibles y el avance de obra.`,
      ctas: [{ href: '#/constructoras', label: 'Ver constructoras' }],
    },
    {
      kicker: 'Publicar', titulo: '¿Tienes un inmueble? Publícalo gratis',
      texto: 'Vende, alquila o da en anticrético tu casa, departamento o terreno. Marca la ubicación en el mapa y recibe consultas por WhatsApp.',
      ctas: [{ href: '#/publicar', label: 'Publicar gratis' }],
    },
  ];

  const el = h(`
    <div class="home">
      <section class="home-story" aria-label="Descubre Inmobo">
        <div class="home-stage" data-paso="0">
          ${SILUETA}
          <div class="home-canvas"></div>
          <ol class="home-dots" aria-hidden="true">${['Inicio', ...pasos.map((p) => p.kicker)].map((k, i) => `<li data-i="${i}" title="${esc(k)}"></li>`).join('')}</ol>
        </div>
        <div class="home-steps">
          <article class="home-step home-step-intro" data-step="0">
            <div class="home-card home-card-intro">
              <p class="home-kicker">El portal inmobiliario de Bolivia</p>
              <h1>Encuentra tu lugar en <span class="home-acento">Bolivia</span></h1>
              <p class="home-lead">Compra, alquila o da en anticrético. Remates judiciales y bancarios y proyectos de constructoras en las 10 capitales del país.</p>
              <div class="home-buscador">
                <div class="home-tabs" role="tablist" aria-label="Tipo de operación">
                  ${PESTANAS.map((t, i) => `<button type="button" role="tab" id="home-tab-${t.id}" class="home-tab" data-op="${t.id}" aria-selected="${i === 0}" aria-controls="home-panel" tabindex="${i === 0 ? 0 : -1}">${esc(t.label)}</button>`).join('')}
                </div>
                <form class="home-form" id="home-panel" role="tabpanel" aria-labelledby="home-tab-venta">
                  <div class="home-field">
                    <label for="home-tipo">Tipo</label>
                    <select id="home-tipo" name="tipo"><option value="">Todos</option>${opcionesTipo}</select>
                  </div>
                  <div class="home-field">
                    <label for="home-ciudad">Ciudad</label>
                    <select id="home-ciudad" name="ciudad"><option value="">Todas las ciudades</option>${opcionesCiudad}</select>
                  </div>
                  <div class="home-field home-field-q">
                    <label for="home-q">Zona o palabra clave</label>
                    <input id="home-q" name="q" type="search" placeholder="Ej.: Calacoto, Equipetrol" autocomplete="off" />
                  </div>
                  <button class="btn btn-primary home-buscar" type="submit">Buscar</button>
                  <p class="home-ayuda muted" aria-live="polite">${esc(PESTANAS[0].ayuda)}</p>
                </form>
                <p class="home-explorar-txt">¿No sabes qué buscar? <a href="#/explorar">Explora en 3D</a></p>
              </div>
              <a class="home-cta-3d" href="#/explorar"><span class="home-cta-3d-ic" aria-hidden="true">▲</span><span><strong>Elige tu inmueble en 3D</strong><small>Casa, departamento, terreno… con un clic</small></span><span aria-hidden="true">→</span></a>
              <a class="home-scroll" href="#home-paso-1" aria-label="Recorrer la ciudad">Desliza para recorrer la ciudad <span aria-hidden="true">↓</span></a>
            </div>
          </article>
          ${pasos.map((p, i) => `
          <article class="home-step ${i % 2 ? 'home-step-der' : ''}" data-step="${i + 1}" id="home-paso-${i + 1}">
            <div class="home-card">
              <p class="home-kicker"><span class="home-num">0${i + 1}</span> ${esc(p.kicker)}</p>
              <h2>${esc(p.titulo)}</h2>
              <p>${esc(p.texto)}</p>
              <div class="home-ctas">${p.ctas.map((c) => `<a class="btn ${c.sec ? '' : 'btn-primary'}" href="${c.href}">${esc(c.label)} →</a>`).join('')}</div>
            </div>
          </article>`).join('')}
        </div>
      </section>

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
            ['#/explorar', 'Explorar en 3D', 'Elige tu inmueble con un clic', '3D'],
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

  // ---------- Buscador (HU-02)
  const tabs = [...el.querySelectorAll('.home-tab')];
  const form = el.querySelector('.home-form');
  const ayuda = el.querySelector('.home-ayuda');
  const btnBuscar = el.querySelector('.home-buscar');
  let op = 'venta';
  function activarTab(t, foco = false) {
    tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; });
    op = t.dataset.op;
    form.setAttribute('aria-labelledby', t.id);
    const info = PESTANAS.find((p) => p.id === op);
    ayuda.textContent = info.ayuda;
    btnBuscar.textContent = op === 'proyecto' ? 'Ver proyectos' : op === 'remate' ? 'Ver remates' : 'Buscar';
    if (foco) t.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => activarTab(t));
    t.addEventListener('keydown', (e) => {
      let n = null;
      if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); activarTab(tabs[n], true); }
    });
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const tipo = String(fd.get('tipo') || ''), ciudad = String(fd.get('ciudad') || ''), q = String(fd.get('q') || '').trim();
    const qs = new URLSearchParams();
    let ruta = '#/buscar';
    if (op === 'proyecto') ruta = '#/constructoras';
    else if (op === 'remate') {
      ruta = '#/remates';
      if (ciudad) qs.set('ciudad', ciudad);
      if (tipo) qs.set('inmueble', tipo);
    } else {
      qs.set('operacion', op);
      if (tipo) qs.set('tipo', tipo);
      if (ciudad) qs.set('ciudad', ciudad);
      if (q) qs.set('q', q);
    }
    const s = qs.toString().replace(/\+/g, '%20');
    location.hash = s ? `${ruta}?${s}` : ruta;
  });

  // ---------- Hero 3D + scrollytelling (HU-01 / HU-04)
  const stage = el.querySelector('.home-stage');
  const dots = [...el.querySelectorAll('.home-dots li')];
  let hero = null;
  if (webgl) {
    stage.classList.add('con-3d');
    // carga diferida del módulo 3D para no bloquear el primer pintado
    let cancelado = false;
    import('../three/cityHero.js').then(({ createCityHero }) => {
      if (cancelado) return;
      try {
        hero = createCityHero(el.querySelector('.home-canvas'), { onReady: () => stage.classList.add('listo') });
        hero.setStep(pasoActual);
      } catch (err) {
        console.error(err);
        stage.classList.remove('con-3d');
      }
    }).catch((err) => { console.error(err); stage.classList.remove('con-3d'); });
    limpiezas.push(() => { cancelado = true; hero?.dispose(); hero = null; });
  } else {
    stage.classList.add('sin-3d');
  }

  let pasoActual = 0;
  const steps = [...el.querySelectorAll('.home-step')];
  function irA(i) {
    pasoActual = i;
    stage.dataset.paso = String(i);
    steps.forEach((s) => s.classList.toggle('activo', Number(s.dataset.step) === i));
    dots.forEach((d) => d.classList.toggle('on', Number(d.dataset.i) === i));
    hero?.setStep(i);
  }
  const ioPasos = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) irA(Number(en.target.dataset.step)); });
  }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
  steps.forEach((s) => ioPasos.observe(s));
  irA(0);
  limpiezas.push(() => ioPasos.disconnect());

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

  // enlace "Desliza" sin cambiar el hash del router
  const scrollLink = el.querySelector('.home-scroll');
  const onScrollLink = (e) => { e.preventDefault(); el.querySelector('#home-paso-1')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }); };
  scrollLink.addEventListener('click', onScrollLink);
  limpiezas.push(() => scrollLink.removeEventListener('click', onScrollLink));

  return () => { limpiezas.forEach((f) => { try { f(); } catch (e) { console.error(e); } }); };
}
