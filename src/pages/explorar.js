// «Elige tu inmueble en 3D» (épica E9, Dev 1): asistente tipo → estilo → ciudad y operación → mapa.
// HU-50 (asistente con estado en la URL), HU-51, HU-52, HU-53, HU-54, HU-56 (entornos), HU-57 (Sorpréndeme), HU-60 (2D).
import '../styles/explorar.css';
import { buscar, getPropiedades, TIPOS } from '../data/store.js';
import { CIUDADES } from '../data/ciudades.js';
import { TIPO_LABEL, esc, h } from '../components/ui.js';
import { supportsWebGL, prefersReducedMotion } from '../three/webgl.js';

// Mapeo de variantes → filtros de buscar() (tabla de E9 en el backlog)
const VARIANTES = {
  casa: [
    { id: 'campo', label: 'Casa de campo', f: {} },
    { id: '2-plantas', label: 'Casa de 2 plantas', f: { q: '2 plantas' } },
    { id: 'condominio', label: 'Condominio', f: { q: 'condominio' } },
    { id: 'piscina', label: 'Residencia con piscina', f: { q: 'piscina' } },
  ],
  departamento: [
    { id: 'monoambiente', label: 'Monoambiente', f: { q: 'monoambiente' } },
    { id: '2-dormitorios', label: '2 dormitorios', f: { dormitorios: 2 } },
    { id: 'penthouse', label: 'Penthouse', f: { q: 'penthouse' } },
  ],
  terreno: [
    { id: 'urbano', label: 'Urbano', f: {} },
    { id: 'urbanizacion', label: 'En urbanización', f: { q: 'urbanización' } },
    { id: 'agricola', label: 'Agrícola', f: {} },
  ],
};
const OPERACIONES = [
  { id: 'venta', label: 'Comprar', frase: 'en venta' },
  { id: 'alquiler', label: 'Alquilar', frase: 'en alquiler' },
  { id: 'anticretico', label: 'Anticrético', frase: 'en anticrético' },
  { id: 'remate', label: 'Remate', frase: 'en remate' },
  { id: 'proyecto', label: 'Proyecto nuevo', frase: 'en proyectos nuevos' },
];
const PLURAL = { casa: 'casas', departamento: 'departamentos', terreno: 'terrenos', local: 'locales comerciales', oficina: 'oficinas' };
const SINGULAR = { casa: 'casa', departamento: 'departamento', terreno: 'terreno', local: 'local comercial', oficina: 'oficina' };
const PASOS = ['Tipo', 'Estilo', 'Ciudad y operación', 'Resultados'];

const ICONOS = {
  casa: '<path d="M8 30 L32 10 L56 30"/><path d="M14 26 V54 H50 V26"/><path d="M28 54 V40 H36 V54"/>',
  departamento: '<rect x="18" y="8" width="28" height="46" rx="2"/><path d="M25 16h4M35 16h4M25 25h4M35 25h4M25 34h4M35 34h4M29 54v-9h6v9"/>',
  terreno: '<path d="M8 44 L20 30 L56 30 L44 44 Z"/><path d="M20 30v-8M56 30v-8M8 44v-8M44 44v-8"/><path d="M46 22h8v6h-8z"/>',
  local: '<path d="M10 24h44v30H10z"/><path d="M8 24l6-12h36l6 12"/><path d="M16 34h14v20H16zM36 34h12v10H36z"/>',
  oficina: '<rect x="20" y="6" width="24" height="48"/><path d="M20 16h24M20 26h24M20 36h24M20 46h24M32 6v48"/>',
};
const icono = (tipo) => `<svg class="exp-ic" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${ICONOS[tipo] || ICONOS.casa}</g></svg>`;

const conVariantes = (tipo) => !!VARIANTES[tipo];
const varianteDe = (tipo, id) => VARIANTES[tipo]?.find((v) => v.id === id) || null;

function leerEstado(query) {
  const g = (k) => (query.get(k) ?? '').trim();
  const tipo = TIPOS.includes(g('tipo')) ? g('tipo') : '';
  const variante = tipo && varianteDe(tipo, g('variante')) ? g('variante') : '';
  const ciudad = CIUDADES.some((c) => c.nombre === g('ciudad')) ? g('ciudad') : '';
  let operacion = OPERACIONES.some((o) => o.id === g('operacion')) ? g('operacion') : 'venta';
  if (tipo === 'terreno' && operacion === 'anticretico') operacion = 'venta';
  let paso = Math.max(1, Math.min(3, Number(g('paso')) || 1));
  // un parámetro inválido vuelve al último paso válido
  if (paso >= 2 && !tipo) paso = 1;
  if (paso === 2 && !conVariantes(tipo)) paso = 3;
  return { paso, tipo, variante, ciudad, operacion };
}

function aUrl(s) {
  const qs = new URLSearchParams();
  qs.set('paso', String(s.paso));
  if (s.tipo) qs.set('tipo', s.tipo);
  if (s.variante) qs.set('variante', s.variante);
  if (s.ciudad) qs.set('ciudad', s.ciudad);
  if (s.paso >= 3) qs.set('operacion', s.operacion);
  return `#/explorar?${qs.toString().replace(/\+/g, '%20')}`;
}

function filtros(s, { sinVariante = false, sinCiudad = false } = {}) {
  const f = { tipo: s.tipo || undefined, operacion: s.operacion || undefined };
  if (s.ciudad && !sinCiudad) f.ciudad = s.ciudad;
  if (!sinVariante) Object.assign(f, varianteDe(s.tipo, s.variante)?.f || {});
  return f;
}

function urlResultado(s) {
  const qs = new URLSearchParams();
  let ruta = '#/buscar';
  if (s.operacion === 'remate') {
    ruta = '#/remates';
    if (s.ciudad) qs.set('ciudad', s.ciudad);
    if (s.tipo) qs.set('inmueble', s.tipo);
  } else {
    const f = filtros(s);
    qs.set('operacion', s.operacion);
    if (f.tipo) qs.set('tipo', f.tipo);
    if (f.ciudad) qs.set('ciudad', f.ciudad);
    if (f.q) qs.set('q', f.q);
    if (f.dormitorios) qs.set('dorm', String(f.dormitorios)); // #/buscar lee "dorm" (adenda A-5)
  }
  const t = qs.toString().replace(/\+/g, '%20');
  return t ? `${ruta}?${t}` : ruta;
}

const plural = (tipo, n) => (n === 1 ? SINGULAR[tipo] : PLURAL[tipo]) || 'inmuebles';

export function render(container, { query } = {}) {
  const webgl = supportsWebGL();
  const reduced = prefersReducedMotion();
  let estado = leerEstado(query || new URLSearchParams());
  let sel = 0; // índice resaltado en el carrusel (pasos 1 y 2)
  let selector = null;
  let itemsClave = '';
  const limpiezas = [];

  const el = h(`
    <section class="exp ${webgl ? 'exp-3d' : 'exp-2d'}">
      <div class="container exp-top">
        <div>
          <p class="exp-kicker">Elige tu inmueble</p>
          <h1 class="exp-h1">Elige tu inmueble en 3D</h1>
        </div>
        <button type="button" class="exp-btn exp-btn-sec exp-sorpresa">Sorpréndeme <span aria-hidden="true">🎲</span></button>
        <ol class="exp-progreso" aria-label="Progreso">${PASOS.map((p, i) => `<li data-i="${i + 1}"><span class="exp-prog-n">${i + 1}</span> ${esc(p)}</li>`).join('')}</ol>
      </div>
      <div class="exp-escena" tabindex="0" aria-roledescription="carrusel">
        <div class="exp-canvas"></div>
        <div class="exp-vista2d" aria-hidden="true"></div>
        <button type="button" class="exp-flecha exp-prev" aria-label="Anterior">←</button>
        <button type="button" class="exp-flecha exp-next" aria-label="Siguiente">→</button>
        <p class="exp-rotulo" aria-live="polite"></p>
      </div>
      <div class="container exp-panel">
        <h2 class="exp-titulo"></h2>
        <p class="exp-ayuda muted"></p>
        <div class="exp-miniaturas" role="group"></div>
        <div class="exp-paso3" hidden>
          <fieldset class="exp-grupo"><legend>Ciudad</legend><div class="exp-chips exp-ciudades"></div></fieldset>
          <fieldset class="exp-grupo"><legend>Operación</legend><div class="exp-chips exp-ops"></div><p class="exp-nota muted" hidden>Los terrenos no suelen darse en anticrético.</p></fieldset>
          <p class="exp-contador" aria-live="polite"></p>
          <div class="exp-alternativas" hidden></div>
        </div>
        <div class="exp-acciones">
          <button type="button" class="exp-btn exp-btn-sec exp-volver">← Volver</button>
          <button type="button" class="exp-btn exp-btn-sec exp-cualquiera" hidden>Cualquier estilo</button>
          <button type="button" class="exp-btn exp-btn-pri exp-principal"></button>
        </div>
      </div>
    </section>`);
  container.appendChild(el);

  const $ = (s) => el.querySelector(s);
  const escena = $('.exp-escena'), rotulo = $('.exp-rotulo'), vista2d = $('.exp-vista2d');
  const titulo = $('.exp-titulo'), ayuda = $('.exp-ayuda'), minis = $('.exp-miniaturas');
  const paso3 = $('.exp-paso3'), ciudadesEl = $('.exp-ciudades'), opsEl = $('.exp-ops'), nota = $('.exp-nota');
  const contador = $('.exp-contador'), alternativas = $('.exp-alternativas');
  const btnVolver = $('.exp-volver'), btnCualquiera = $('.exp-cualquiera'), btnPrincipal = $('.exp-principal');
  const btnPrev = $('.exp-prev'), btnNext = $('.exp-next');

  // ---------- opciones del carrusel según el paso
  function opciones() {
    if (estado.paso === 1) {
      return TIPOS.map((t) => ({ id: t, label: TIPO_LABEL[t], n: buscar({ tipo: t }).length, modelo: { tipo: t }, icono: t }));
    }
    if (estado.paso === 2) {
      return (VARIANTES[estado.tipo] || []).map((v) => ({ id: v.id, label: v.label, n: buscar({ tipo: estado.tipo, ...v.f }).length, modelo: { tipo: estado.tipo, variante: v.id }, icono: estado.tipo }));
    }
    const v = varianteDe(estado.tipo, estado.variante);
    return [{ id: estado.tipo, label: v ? v.label : TIPO_LABEL[estado.tipo], n: 0, modelo: { tipo: estado.tipo, variante: estado.variante }, icono: estado.tipo }];
  }
  const avisos = (n) => (n === 1 ? '1 aviso' : `${n} avisos`);

  // ---------- escena 3D (una sola para todo el asistente)
  if (webgl) {
    let cancelado = false;
    import('../three/selectorTipo.js').then(({ createSelectorTipo, ENTORNO_POR_CIUDAD }) => {
      if (cancelado) return;
      try {
        selector = createSelectorTipo($('.exp-canvas'), {
          items: [],
          onSelect: (i) => resaltar(i),
          onConfirm: () => confirmar(),
        });
        selector.entornoDe = (c) => ENTORNO_POR_CIUDAD[c] || 'neutro';
        itemsClave = '';
        pintar();
      } catch (err) {
        console.error(err);
        el.classList.replace('exp-3d', 'exp-2d');
      }
    }).catch((err) => { console.error(err); el.classList.replace('exp-3d', 'exp-2d'); pintar(); });
    limpiezas.push(() => { cancelado = true; selector?.dispose(); selector = null; });
  }

  // ---------- navegación con el estado en la URL
  function ir(nuevo, { reemplazar = false } = {}) {
    estado = { ...estado, ...nuevo };
    const url = aUrl(estado);
    if (location.hash !== url) history[reemplazar ? 'replaceState' : 'pushState'](null, '', url);
    pintar();
  }
  // Atrás/Adelante del navegador dentro del asistente: se restaura el paso sin recrear la escena.
  // (El router escucharía este hashchange y volvería a montar la página; lo interceptamos solo para #/explorar.)
  const onHash = (e) => {
    const raw = location.hash.replace(/^#\/?/, '');
    const [ruta, qs = ''] = raw.split('?');
    if (ruta.split('/')[0] !== 'explorar') return;
    e.stopImmediatePropagation();
    estado = leerEstado(new URLSearchParams(qs));
    pintar();
  };
  window.addEventListener('hashchange', onHash, true);
  limpiezas.push(() => window.removeEventListener('hashchange', onHash, true));

  function resaltar(i) {
    const ops = opciones();
    if (estado.paso > 2 || !ops.length) return;
    sel = (i + ops.length) % ops.length;
    // en el paso 1 la elección provisional queda en la URL (sin crear entradas de historial)
    if (estado.paso === 1) ir({ tipo: ops[sel].id, variante: estado.tipo === ops[sel].id ? estado.variante : '' }, { reemplazar: true });
    else ir({ variante: ops[sel].id }, { reemplazar: true });
  }

  function confirmar() {
    const ops = opciones();
    if (estado.paso === 1) {
      const tipo = ops[sel].id;
      ir({ tipo, paso: conVariantes(tipo) ? 2 : 3, variante: estado.tipo === tipo ? estado.variante : '' });
    } else if (estado.paso === 2) {
      ir({ variante: ops[sel].id, paso: 3 });
    } else {
      if (btnPrincipal.disabled) return;
      location.hash = urlResultado(estado);
    }
  }

  // ---------- pintado de cada paso
  function contar(s = estado, o) { return buscar(filtros(s, o)).length; }
  function textoContador(n) {
    const op = OPERACIONES.find((o) => o.id === estado.operacion);
    return `<strong>${n}</strong> ${esc(plural(estado.tipo, n))} ${esc(op.frase)} en ${esc(estado.ciudad || 'todo Bolivia')}`;
  }

  function pintar() {
    const { paso } = estado;
    el.dataset.paso = String(paso);
    el.querySelectorAll('.exp-progreso li').forEach((li) => {
      const i = Number(li.dataset.i);
      li.classList.toggle('actual', i === paso);
      li.classList.toggle('hecho', i < paso);
      li.classList.toggle('omitido', i === 2 && paso === 3 && !conVariantes(estado.tipo));
      if (i === paso) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    const ops = opciones();
    if (paso === 1) sel = Math.max(0, ops.findIndex((o) => o.id === estado.tipo));
    else if (paso === 2) sel = Math.max(0, ops.findIndex((o) => o.id === estado.variante));
    else sel = 0;

    btnVolver.hidden = paso === 1;
    btnCualquiera.hidden = paso !== 2;
    btnPrev.hidden = btnNext.hidden = paso === 3;
    paso3.hidden = paso !== 3;
    minis.hidden = paso === 3;

    if (paso === 1) {
      titulo.textContent = '¿Qué tipo de inmueble buscas?';
      ayuda.textContent = 'Toca un modelo para traerlo al centro y vuelve a tocarlo (o usa el botón) para elegirlo. También puedes usar las flechas ← → del teclado.';
      btnPrincipal.textContent = 'ELEGIR ESTE TIPO';
    } else if (paso === 2) {
      titulo.textContent = `Elige el estilo de ${SINGULAR[estado.tipo]}`;
      ayuda.textContent = 'Cada estilo agrega un filtro a tu búsqueda. Si te da lo mismo, elige «Cualquier estilo».';
      btnPrincipal.textContent = 'CONFIRMAR';
    } else {
      titulo.textContent = '¿Dónde y para qué?';
      ayuda.textContent = 'Elige la ciudad y la operación. El contador se actualiza al instante.';
    }

    // miniaturas (en 2D son tarjetas grandes con ícono, nombre y cantidad)
    if (paso !== 3) {
      minis.setAttribute('aria-label', paso === 1 ? 'Tipos de inmueble' : 'Estilos');
      minis.innerHTML = ops.map((o, i) => `
        <button type="button" class="exp-mini" data-i="${i}" aria-pressed="${i === sel}">
          ${icono(o.icono)}<span class="exp-mini-t">${esc(o.label)}</span><span class="exp-mini-n">${esc(avisos(o.n))}</span>
        </button>`).join('');
    }

    // paso 3: ciudad, operación y contador
    if (paso === 3) {
      ciudadesEl.innerHTML = [['', 'Todo Bolivia'], ...CIUDADES.map((c) => [c.nombre, c.nombre])]
        .map(([v, l]) => `<button type="button" class="chip" data-ciudad="${esc(v)}" aria-pressed="${estado.ciudad === v}">${esc(l)}</button>`).join('');
      opsEl.innerHTML = OPERACIONES.map((o) => {
        const off = estado.tipo === 'terreno' && o.id === 'anticretico';
        return `<button type="button" class="chip" data-op="${o.id}" aria-pressed="${estado.operacion === o.id}" ${off ? 'disabled aria-describedby="exp-nota-terreno" title="Los terrenos no suelen darse en anticrético"' : ''}>${esc(o.label)}</button>`;
      }).join('');
      nota.id = 'exp-nota-terreno';
      nota.hidden = estado.tipo !== 'terreno';
      const n = contar();
      contador.innerHTML = textoContador(n);
      btnPrincipal.textContent = n ? `VER ${n} ${n === 1 ? 'INMUEBLE' : 'INMUEBLES'} EN EL MAPA` : 'SIN RESULTADOS';
      btnPrincipal.disabled = n === 0;
      // N = 0: alternativas
      const alts = [];
      if (!n) {
        if (estado.variante && contar(estado, { sinVariante: true })) alts.push(`<button type="button" class="exp-btn exp-btn-sec" data-alt="variante">Ver todos los ${esc(PLURAL[estado.tipo])}${estado.ciudad ? ` en ${esc(estado.ciudad)}` : ''}</button>`);
        if (estado.ciudad) alts.push('<button type="button" class="exp-btn exp-btn-sec" data-alt="ciudad">Ver en todo Bolivia</button>');
      }
      alternativas.hidden = !alts.length && n > 0;
      alternativas.innerHTML = n ? '' : `<p class="muted">No hay avisos con esta combinación.${alts.length ? ' Prueba con:' : ' Cambia la operación o la ciudad.'}</p>${alts.join('')}`;
      rotulo.innerHTML = textoContador(n);
    } else {
      btnPrincipal.disabled = false;
      const o = ops[sel];
      rotulo.innerHTML = o ? `<strong>${esc(o.label)}</strong> · ${esc(avisos(o.n))}` : '';
    }

    // vista 2D (sin WebGL): ícono grande del elemento actual
    const actual = ops[sel];
    vista2d.innerHTML = actual ? `${icono(actual.icono)}<span>${esc(actual.label)}</span>` : '';

    // escena 3D
    if (selector) {
      const clave = `${paso}|${estado.tipo}|${paso === 3 ? estado.variante : ''}`;
      const sub = (o) => (paso === 3 ? `${contar()} ${OPERACIONES.find((x) => x.id === estado.operacion).frase}` : avisos(o.n));
      if (clave !== itemsClave) {
        itemsClave = clave;
        selector.setItems(ops.map((o) => ({ label: o.label, sublabel: sub(o), modelo: o.modelo })), sel);
      } else {
        selector.setIndice(sel);
        if (paso === 3) selector.setCartel(0, sub(ops[0]));
      }
      selector.setEntorno(paso === 3 ? selector.entornoDe(estado.ciudad) : 'neutro');
    }
  }

  // ---------- eventos
  minis.addEventListener('click', (e) => {
    const b = e.target.closest('.exp-mini');
    if (!b) return;
    const i = Number(b.dataset.i);
    if (i === sel && !webgl) confirmar(); // en 2D, segundo toque sobre la tarjeta elegida confirma
    else resaltar(i);
    el.querySelector(`.exp-mini[data-i="${sel}"]`)?.focus();
  });
  btnPrev.addEventListener('click', () => resaltar(sel - 1));
  btnNext.addEventListener('click', () => resaltar(sel + 1));
  btnPrincipal.addEventListener('click', confirmar);
  btnVolver.addEventListener('click', () => {
    const atras = estado.paso === 3 && conVariantes(estado.tipo) ? 2 : 1;
    ir({ paso: atras });
  });
  btnCualquiera.addEventListener('click', () => ir({ variante: '', paso: 3 }));
  ciudadesEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ciudad]');
    if (!b) return;
    ir({ ciudad: b.dataset.ciudad }, { reemplazar: true });
    ciudadesEl.querySelector(`[data-ciudad="${CSS.escape(b.dataset.ciudad)}"]`)?.focus();
  });
  opsEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-op]');
    if (!b || b.disabled) return;
    ir({ operacion: b.dataset.op }, { reemplazar: true });
    opsEl.querySelector(`[data-op="${b.dataset.op}"]`)?.focus();
  });
  alternativas.addEventListener('click', (e) => {
    const b = e.target.closest('[data-alt]');
    if (!b) return;
    ir(b.dataset.alt === 'variante' ? { variante: '' } : { ciudad: '' }, { reemplazar: true });
  });
  const onKey = (e) => {
    if (estado.paso === 3) return;
    if (e.target.closest('input, select, textarea, .exp-progreso')) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); resaltar(sel - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); resaltar(sel + 1); }
    else if (e.key === 'Enter' && e.target === escena) { e.preventDefault(); confirmar(); }
  };
  el.addEventListener('keydown', onKey);

  // Sorpréndeme (HU-57): destacado al azar que cumpla lo elegido hasta ahora
  $('.exp-sorpresa').addEventListener('click', () => {
    const todos = getPropiedades().filter((p) => p.destacado);
    const f = estado.paso >= 2 || estado.tipo ? { tipo: estado.tipo, ...(estado.paso === 3 ? { ciudad: estado.ciudad, operacion: estado.operacion } : {}) } : {};
    const ok = todos.filter((p) => (!f.tipo || p.tipo === f.tipo) && (!f.ciudad || p.ubicacion.ciudad === f.ciudad) && (!f.operacion || p.operacion === f.operacion));
    const lista = ok.length ? ok : todos;
    if (!lista.length) return;
    location.hash = `#/propiedad/${encodeURIComponent(lista[Math.floor(Math.random() * lista.length)].id)}`;
  });

  // normalizamos la URL (p. ej. parámetros inválidos) sin crear una entrada de historial
  history.replaceState(null, '', aUrl(estado));
  pintar();
  if (reduced) el.classList.add('exp-reducido');

  return () => { limpiezas.forEach((f) => { try { f(); } catch (err) { console.error(err); } }); el.removeEventListener('keydown', onKey); };
}
