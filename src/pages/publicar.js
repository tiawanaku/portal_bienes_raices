// Asistente para publicar un aviso de particular (HU-25 + HU-26) — Dev 3.
// Parámetro de URL: ?operacion=venta|alquiler|anticretico (preselecciona el paso 1).
// El mapa del paso 2 es Leaflet directo (no depende de mapa.js, ver D-5 del planning).
import '../styles/publicar.css';
import L from 'leaflet';
import { agregarBasemapEsri } from '../components/basemapEsri.js';
import { publicar, TIPO_CAMBIO } from '../data/store.js';
import { CIUDADES } from '../data/ciudades.js';
import {
  esc, h, toast, propertyCard, formatPrecio, formatPrecioAlterno, normalizarCelularBO, TIPO_LABEL, OPERACION_LABEL,
} from '../components/ui.js';

const OPERACIONES = [
  { id: 'venta', label: 'Venta', desc: 'Vendes el inmueble.' },
  { id: 'alquiler', label: 'Alquiler', desc: 'Cobras un monto mensual.' },
  { id: 'anticretico', label: 'Anticrético', desc: 'Recibes un monto que devuelves al final del contrato.' },
];
const TIPOS = Object.keys(TIPO_LABEL); // casa, departamento, terreno, local, oficina
const ICONO_TIPO = { casa: '🏠', departamento: '🏢', terreno: '🌳', local: '🏪', oficina: '💼' };
const AMENITIES = ['Seguridad 24h', 'Gas domiciliario', 'Churrasquera', 'Ascensor', 'Piscina', 'Gimnasio', 'Áreas verdes', 'Amoblado', 'Lavandería', 'Baulera'];
const PASOS = ['Operación y tipo', 'Ubicación', 'Características y precio', 'Fotos, contacto y vista previa'];

// Qué características aplican a cada tipo (las demás se ocultan y se guardan en 0).
const CAMPOS_TIPO = {
  casa: ['dormitorios', 'banos', 'm2Construidos', 'm2Terreno', 'parqueos', 'antiguedad'],
  departamento: ['dormitorios', 'banos', 'm2Construidos', 'parqueos', 'antiguedad'],
  terreno: ['m2Terreno'],
  local: ['banos', 'm2Construidos', 'parqueos', 'antiguedad'],
  oficina: ['banos', 'm2Construidos', 'parqueos', 'antiguedad'],
};
const CAMPO_LABEL = {
  dormitorios: 'Dormitorios', banos: 'Baños', m2Construidos: 'Superficie construida (m²)', m2Terreno: 'Superficie del terreno (m²)',
  parqueos: 'Parqueos', antiguedad: 'Antigüedad (años)',
};

// Límites de medios (HU-28 adelantada en parte): se comprimen en el navegador.
const MAX_FOTOS = 6;
const MAX_PANORAMAS = 2;
const LADO_FOTO = 1280;
const ANCHO_PANORAMA = 2048;
const MAX_VIDEO_BYTES = 2.5 * 1024 * 1024;
// localStorage suele permitir ~5 millones de caracteres por origen. Dejamos margen para el resto del aviso.
const CUOTA_LS = 5_000_000;
const MARGEN_LS = 60_000;

const BOLIVIA = { lat: -16.6, lng: -64.7, zoom: 5 };
const enBolivia = (lat, lng) => lat <= -9.6 && lat >= -22.95 && lng >= -69.7 && lng <= -57.4;
const nf = new Intl.NumberFormat('es-BO', { maximumFractionDigits: 1 });
const nf0 = new Intl.NumberFormat('es-BO', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const mb = (chars) => (chars < 1_000_000 ? `${nf0.format(Math.max(1, chars / 1000))} KB` : `${nf.format(chars / 1_000_000)} MB`);

function usoLocalStorage() {
  try {
    let n = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      n += k.length + (localStorage.getItem(k) || '').length;
    }
    return n;
  } catch { return 0; }
}

function cargarImagen(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('imagen')); };
    img.src = url;
  });
}

/** Redimensiona por canvas y devuelve un dataURL JPEG. */
function comprimir(img, maxAncho, maxAlto, calidad) {
  const k = Math.min(1, maxAncho / img.naturalWidth, maxAlto / img.naturalHeight);
  const w = Math.max(1, Math.round(img.naturalWidth * k));
  const hh = Math.max(1, Math.round(img.naturalHeight * k));
  const c = document.createElement('canvas');
  c.width = w; c.height = hh;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, w, hh);
  g.drawImage(img, 0, 0, w, hh);
  return c.toDataURL('image/jpeg', calidad);
}

function leerComoDataURL(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

const num = (v) => {
  const n = Number(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};
const simbolo = (moneda) => (moneda === 'USD' ? '$us' : 'Bs');
const esQuota = (err) => err && (err.name === 'QuotaExceededError' || err.code === 22 || err.code === 1014 || /quota/i.test(err.message || ''));

export function render(container, { query }) {
  const opInicial = query.get('operacion');
  const draft = {
    operacion: OPERACIONES.some((o) => o.id === opInicial) ? opInicial : '',
    tipo: '',
    ciudad: '', zona: '', zonaOtra: '', direccion: '', lat: null, lng: null,
    dormitorios: '', banos: '', m2Construidos: '', m2Terreno: '', parqueos: '', antiguedad: '', amenities: [],
    monto: '', moneda: '', descripcion: '',
    doc: { folioReal: false, numeroFolio: '', planoAprobado: false, impuestosAlDia: false },
    fotos: [], panoramas: [], videoUrl: '', videoArchivo: '', videoNombre: '', video360: false,
    nombre: '', celular: '', titulo: '',
  };
  let paso = 1;
  let map = null;
  let basemap = null; // mapas base de ESRI del paso 2 (A-6.1)
  let marker = null;
  let destruido = false;

  const root = h(`
    <section class="pub container section">
      <header class="pub-head">
        <p class="pub-eyebrow">Marketplace de particulares · gratis</p>
        <h1>Publica tu inmueble</h1>
        <p class="pub-lead">En 4 pasos: dinos qué ofreces, márcalo en el mapa, describe el inmueble y revisa cómo se verá tu aviso.</p>
      </header>
      <div class="pub-wizard card">
        <div class="pub-progreso">
          <div class="pub-barra" role="progressbar" aria-label="Progreso del aviso" aria-valuemin="1" aria-valuemax="4"><span></span></div>
          <ol class="pub-pasos-nav"></ol>
        </div>
        <form class="pub-form" novalidate>
          <div class="pub-paso"></div>
          <div class="pub-acciones">
            <button type="button" class="btn pub-atras">← Atrás</button>
            <button type="submit" class="btn btn-primary pub-siguiente">Siguiente →</button>
          </div>
        </form>
      </div>
    </section>`);
  container.appendChild(root);

  const $paso = root.querySelector('.pub-paso');
  const $form = root.querySelector('.pub-form');
  const $atras = root.querySelector('.pub-atras');
  const $sig = root.querySelector('.pub-siguiente');
  const $barra = root.querySelector('.pub-barra');
  const $nav = root.querySelector('.pub-pasos-nav');

  // ---------- Helpers de formulario ----------
  const err = (id) => `<p class="pub-error" id="${id}-err" hidden></p>`;
  const campos = () => CAMPOS_TIPO[draft.tipo] ?? [];

  function limpiarErrores() {
    $paso.querySelectorAll('[aria-invalid="true"]').forEach((el) => el.removeAttribute('aria-invalid'));
    $paso.querySelectorAll('.pub-error').forEach((p) => { p.hidden = true; p.textContent = ''; });
    $paso.querySelector('.pub-resumen-errores')?.remove();
  }

  /** errores: [{ id, msg }] — id del control (o del grupo) que tiene `${id}-err`. */
  function mostrarErrores(errores) {
    limpiarErrores();
    if (!errores.length) return true;
    errores.forEach(({ id, msg }) => {
      const ctrl = $paso.querySelector(`#${id}`);
      const p = $paso.querySelector(`#${id}-err`);
      if (p) { p.textContent = msg; p.hidden = false; }
      if (ctrl) {
        ctrl.setAttribute('aria-invalid', 'true');
        const desc = new Set((ctrl.getAttribute('aria-describedby') || '').split(' ').filter(Boolean));
        desc.add(`${id}-err`);
        ctrl.setAttribute('aria-describedby', [...desc].join(' '));
      }
    });
    const resumen = h(`<div class="pub-resumen-errores" role="alert">Revisa ${errores.length === 1 ? 'el campo marcado' : `los ${errores.length} campos marcados`} para continuar.</div>`);
    $paso.prepend(resumen);
    const primero = $paso.querySelector(`#${errores[0].id}`);
    const foco = primero?.matches('[role="radiogroup"]') ? primero.querySelector('input:not([disabled])') : primero;
    foco?.focus();
    foco?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
    return false;
  }

  // ---------- Paso 1 ----------
  function paso1() {
    const ops = OPERACIONES.map((o) => {
      const disabled = o.id === 'anticretico' && draft.tipo === 'terreno';
      return `<label class="pub-opcion ${disabled ? 'is-disabled' : ''}">
        <input type="radio" name="operacion" value="${o.id}" ${draft.operacion === o.id ? 'checked' : ''} ${disabled ? 'disabled' : ''} />
        <span class="pub-opcion-txt"><strong>${o.label}</strong><small>${o.desc}</small></span></label>`;
    }).join('');
    const tipos = TIPOS.map((t) => `<label class="pub-opcion pub-opcion-tipo">
        <input type="radio" name="tipo" value="${t}" ${draft.tipo === t ? 'checked' : ''} />
        <span class="pub-opcion-txt"><span class="pub-ico" aria-hidden="true">${ICONO_TIPO[t]}</span><strong>${esc(TIPO_LABEL[t])}</strong></span></label>`).join('');
    const el = h(`<div>
      <h2 class="pub-paso-titulo" tabindex="-1">1. ¿Qué quieres publicar?</h2>
      <fieldset class="pub-fieldset">
        <legend>Operación</legend>
        <div id="f-operacion" class="pub-opciones" role="radiogroup" aria-label="Operación">${ops}</div>
        <p class="pub-hint" id="f-operacion-nota" ${draft.tipo === 'terreno' ? '' : 'hidden'}>Un terreno no se puede dar en anticrético: el anticrético es para vivir o usar el inmueble.</p>
        ${err('f-operacion')}
      </fieldset>
      <fieldset class="pub-fieldset">
        <legend>Tipo de inmueble</legend>
        <div id="f-tipo" class="pub-opciones pub-opciones-tipo" role="radiogroup" aria-label="Tipo de inmueble">${tipos}</div>
        ${err('f-tipo')}
      </fieldset>
    </div>`);
    el.addEventListener('change', (e) => {
      if (e.target.name === 'operacion') draft.operacion = e.target.value;
      if (e.target.name === 'tipo') {
        draft.tipo = e.target.value;
        const anti = el.querySelector('input[value="anticretico"]');
        const esTerreno = draft.tipo === 'terreno';
        anti.disabled = esTerreno;
        anti.closest('.pub-opcion').classList.toggle('is-disabled', esTerreno);
        el.querySelector('#f-operacion-nota').hidden = !esTerreno;
        if (esTerreno && draft.operacion === 'anticretico') {
          draft.operacion = '';
          anti.checked = false;
          toast('Elige venta o alquiler para un terreno');
        }
      }
    });
    return el;
  }
  function validar1() {
    const e = [];
    if (!draft.operacion) e.push({ id: 'f-operacion', msg: 'Elige si vendes, alquilas o das en anticrético.' });
    if (!draft.tipo) e.push({ id: 'f-tipo', msg: 'Elige el tipo de inmueble.' });
    return e;
  }

  // ---------- Paso 2 ----------
  function opcionesZona() {
    const c = CIUDADES.find((x) => x.nombre === draft.ciudad);
    if (!c) return '<option value="">Primero elige la ciudad</option>';
    return `<option value="">Elige la zona</option>${c.zonas.map((z) => `<option value="${esc(z.nombre)}" ${draft.zona === z.nombre ? 'selected' : ''}>${esc(z.nombre)}</option>`).join('')}
      <option value="__otra" ${draft.zona === '__otra' ? 'selected' : ''}>Otra zona…</option>`;
  }
  function paso2() {
    const ciudades = CIUDADES.map((c) => `<option value="${esc(c.nombre)}" ${draft.ciudad === c.nombre ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('');
    const el = h(`<div>
      <h2 class="pub-paso-titulo" tabindex="-1">2. ¿Dónde está?</h2>
      <div class="pub-grid">
        <div class="field"><label for="f-ciudad">Ciudad</label>
          <select id="f-ciudad"><option value="">Elige la ciudad</option>${ciudades}</select>${err('f-ciudad')}</div>
        <div class="field"><label for="f-zona">Zona</label>
          <select id="f-zona" ${draft.ciudad ? '' : 'disabled'}>${opcionesZona()}</select>${err('f-zona')}</div>
        <div class="field" id="f-zona-otra-wrap" ${draft.zona === '__otra' ? '' : 'hidden'}><label for="f-zona-otra">Nombre de la zona</label>
          <input id="f-zona-otra" maxlength="60" autocomplete="off" value="${esc(draft.zonaOtra)}" placeholder="Ej.: Alto Obrajes" />${err('f-zona-otra')}</div>
        <div class="field pub-col-2"><label for="f-direccion">Dirección <span class="pub-opc">(opcional)</span></label>
          <input id="f-direccion" maxlength="120" autocomplete="street-address" value="${esc(draft.direccion)}" placeholder="Ej.: Calle 21 de Calacoto, n.º 450" />
          <p class="pub-hint">Si prefieres no mostrar el número exacto, escribe solo la calle o una referencia.</p></div>
      </div>
      <div class="field">
        <p class="pub-label" id="f-mapa-lbl">Ubicación en el mapa</p>
        <p class="pub-hint" id="f-mapa-hint">Haz clic (o toca) en el mapa para colocar el marcador. Luego puedes arrastrarlo para afinar.</p>
        <div class="pub-mapa" id="f-mapa" tabindex="0" role="application" aria-labelledby="f-mapa-lbl" aria-describedby="f-mapa-hint f-mapa-estado"></div>
        <div class="pub-mapa-pie">
          <p class="pub-mapa-estado" id="f-mapa-estado" aria-live="polite"></p>
          <button type="button" class="btn btn-sm pub-centrar">Colocar el marcador en el centro de la zona</button>
        </div>
        ${err('f-mapa')}
      </div>
    </div>`);

    const $ciudad = el.querySelector('#f-ciudad');
    const $zona = el.querySelector('#f-zona');
    const $otraWrap = el.querySelector('#f-zona-otra-wrap');
    $ciudad.addEventListener('change', () => {
      draft.ciudad = $ciudad.value;
      draft.zona = '';
      $zona.innerHTML = opcionesZona();
      $zona.disabled = !draft.ciudad;
      $otraWrap.hidden = true;
      const c = CIUDADES.find((x) => x.nombre === draft.ciudad);
      if (c && map) map.setView([c.lat, c.lng], 13);
      // Si el marcador quedó en otra ciudad, se quita para evitar ubicaciones incoherentes.
      if (c && marker && map && map.distance([c.lat, c.lng], marker.getLatLng()) > 40_000) quitarMarcador();
    });
    $zona.addEventListener('change', () => {
      draft.zona = $zona.value;
      $otraWrap.hidden = draft.zona !== '__otra';
      const z = zonaActual();
      if (z && map) map.setView([z.lat, z.lng], 15);
      if (draft.zona === '__otra') el.querySelector('#f-zona-otra').focus();
    });
    el.querySelector('#f-zona-otra').addEventListener('input', (e) => { draft.zonaOtra = e.target.value; });
    el.querySelector('#f-direccion').addEventListener('input', (e) => { draft.direccion = e.target.value; });
    el.querySelector('.pub-centrar').addEventListener('click', () => {
      const z = zonaActual() || CIUDADES.find((x) => x.nombre === draft.ciudad);
      if (!z) { toast('Primero elige la ciudad y la zona'); $ciudad.focus(); return; }
      colocarMarcador(L.latLng(z.lat, z.lng));
      map?.setView([z.lat, z.lng], 16);
    });
    return el;
  }
  function zonaActual() {
    const c = CIUDADES.find((x) => x.nombre === draft.ciudad);
    return c?.zonas.find((z) => z.nombre === draft.zona) ?? null;
  }
  function actualizarEstadoMapa() {
    const p = $paso.querySelector('#f-mapa-estado');
    if (!p) return;
    p.textContent = draft.lat == null
      ? 'Todavía no marcaste la ubicación.'
      : `Marcador en ${draft.lat.toFixed(5)}, ${draft.lng.toFixed(5)}.`;
    p.classList.toggle('is-ok', draft.lat != null);
  }
  function quitarMarcador() {
    marker?.remove();
    marker = null;
    draft.lat = draft.lng = null;
    actualizarEstadoMapa();
  }
  function colocarMarcador(latlng) {
    draft.lat = latlng.lat;
    draft.lng = latlng.lng;
    if (!marker) {
      marker = L.marker(latlng, {
        draggable: true,
        keyboard: true,
        title: 'Ubicación del inmueble (arrastra para mover)',
        alt: 'Ubicación del inmueble',
        icon: L.divIcon({ className: 'pub-pin-wrap', html: '<span class="pub-pin"></span>', iconSize: [30, 42], iconAnchor: [15, 42] }),
      }).addTo(map);
      marker.on('dragend', () => {
        const ll = marker.getLatLng();
        draft.lat = ll.lat; draft.lng = ll.lng;
        actualizarEstadoMapa();
      });
    } else {
      marker.setLatLng(latlng);
    }
    actualizarEstadoMapa();
    const e = $paso.querySelector('#f-mapa-err');
    if (e && !e.hidden && enBolivia(draft.lat, draft.lng)) { e.hidden = true; $paso.querySelector('#f-mapa')?.removeAttribute('aria-invalid'); }
  }
  function montarMapa() {
    const el = $paso.querySelector('#f-mapa');
    if (!el) return;
    const z = zonaActual();
    const c = CIUDADES.find((x) => x.nombre === draft.ciudad);
    const centro = draft.lat != null ? [draft.lat, draft.lng] : z ? [z.lat, z.lng] : c ? [c.lat, c.lng] : [BOLIVIA.lat, BOLIVIA.lng];
    const zoom = draft.lat != null ? 16 : z ? 15 : c ? 13 : BOLIVIA.zoom;
    map = L.map(el, { scrollWheelZoom: false, tap: true }).setView(centro, zoom);
    // Mapas base de ESRI (adenda A-6.1): satélite para terrenos, así quien publica reconoce su lote.
    basemap = agregarBasemapEsri(map, { inicial: draft.tipo === 'terreno' ? 'satelite' : 'calles' });
    map.on('click', (e) => colocarMarcador(e.latlng));
    // La rueda solo hace zoom cuando el mapa tiene el foco (evita “atrapar” el scroll de la página).
    map.on('focus', () => map.scrollWheelZoom.enable());
    map.on('blur', () => map.scrollWheelZoom.disable());
    if (draft.lat != null) {
      const prev = { lat: draft.lat, lng: draft.lng };
      colocarMarcador(L.latLng(prev.lat, prev.lng));
    }
    actualizarEstadoMapa();
    setTimeout(() => !destruido && map?.invalidateSize(), 60);
  }
  function desmontarMapa() {
    if (map) { basemap?.dispose(); basemap = null; map.remove(); map = null; marker = null; }
  }
  function validar2() {
    const e = [];
    if (!draft.ciudad) e.push({ id: 'f-ciudad', msg: 'Elige la ciudad donde está el inmueble.' });
    else if (!draft.zona) e.push({ id: 'f-zona', msg: 'Elige la zona (o “Otra zona…” si no está en la lista).' });
    else if (draft.zona === '__otra' && draft.zonaOtra.trim().length < 3) e.push({ id: 'f-zona-otra', msg: 'Escribe el nombre de la zona (mínimo 3 letras).' });
    if (draft.lat == null) e.push({ id: 'f-mapa', msg: 'Marca la ubicación haciendo clic en el mapa.' });
    else if (!enBolivia(draft.lat, draft.lng)) e.push({ id: 'f-mapa', msg: 'El marcador quedó fuera de Bolivia. Muévelo a la ubicación del inmueble.' });
    return e;
  }

  // ---------- Paso 3 ----------
  function monedaPorDefecto() { return draft.operacion === 'alquiler' ? 'BOB' : 'USD'; }
  function paso3() {
    if (!draft.moneda) draft.moneda = monedaPorDefecto();
    const c = campos();
    const caracts = c.map((k) => `
      <div class="field"><label for="f-${k}">${CAMPO_LABEL[k]}${['m2Construidos', 'm2Terreno'].includes(k) && esM2Obligatorio(k) ? '' : ' <span class="pub-opc">(opcional)</span>'}</label>
        <input id="f-${k}" type="number" inputmode="${k.startsWith('m2') ? 'decimal' : 'numeric'}" min="0" step="${k.startsWith('m2') ? 'any' : 1}" value="${esc(draft[k])}" />${err(`f-${k}`)}</div>`).join('');
    const amen = draft.tipo === 'terreno' ? '' : `
      <fieldset class="pub-fieldset"><legend>Comodidades <span class="pub-opc">(opcional)</span></legend>
        <div class="pub-checks">${AMENITIES.map((a, i) => `<label class="pub-check"><input type="checkbox" name="amenity" value="${esc(a)}" id="f-am-${i}" ${draft.amenities.includes(a) ? 'checked' : ''} /> ${esc(a)}</label>`).join('')}</div>
      </fieldset>`;
    const periodo = draft.operacion === 'alquiler' ? ' por mes' : '';
    const el = h(`<div>
      <h2 class="pub-paso-titulo" tabindex="-1">3. Cuéntanos cómo es</h2>
      <fieldset class="pub-fieldset"><legend>Características de ${esc((TIPO_LABEL[draft.tipo] || 'el inmueble').toLowerCase())}</legend>
        <div class="pub-grid">${caracts}</div></fieldset>
      ${amen}
      <fieldset class="pub-fieldset"><legend>Precio</legend>
        <div class="pub-precio">
          <div class="field pub-precio-monto"><label for="f-monto">Monto${periodo}</label>
            <input id="f-monto" type="number" inputmode="decimal" min="0" step="any" value="${esc(draft.monto)}" aria-describedby="f-monto-alt" />${err('f-monto')}</div>
          <div class="field"><label for="f-moneda">Moneda</label>
            <select id="f-moneda"><option value="USD" ${draft.moneda === 'USD' ? 'selected' : ''}>$us (dólares)</option><option value="BOB" ${draft.moneda === 'BOB' ? 'selected' : ''}>Bs (bolivianos)</option></select></div>
        </div>
        <p class="pub-hint" id="f-monto-alt" aria-live="polite"></p>
        ${draft.operacion === 'anticretico' ? '<p class="pub-hint">En anticrético el monto se devuelve íntegro al terminar el contrato. Lo usual es publicarlo en $us.</p>' : ''}
      </fieldset>
      <fieldset class="pub-fieldset"><legend>Documentación</legend>
        <p class="pub-hint">Los compradores confían más en avisos con papeles en orden. Solo marca lo que puedas respaldar.</p>
        <div class="pub-checks pub-checks-doc">
          <label class="pub-check"><input type="checkbox" id="f-folio" ${draft.doc.folioReal ? 'checked' : ''} /> Tiene folio real en Derechos Reales</label>
          <div class="field pub-folio-num" ${draft.doc.folioReal ? '' : 'hidden'}><label for="f-numfolio">Número de folio real <span class="pub-opc">(opcional)</span></label>
            <input id="f-numfolio" maxlength="40" value="${esc(draft.doc.numeroFolio)}" placeholder="Ej.: 2.01.0.99.0012345" /></div>
          <label class="pub-check"><input type="checkbox" id="f-plano" ${draft.doc.planoAprobado ? 'checked' : ''} /> Plano aprobado por el municipio</label>
          <label class="pub-check"><input type="checkbox" id="f-impuestos" ${draft.doc.impuestosAlDia ? 'checked' : ''} /> Impuestos municipales al día</label>
        </div>
      </fieldset>
      <div class="field"><label for="f-descripcion">Descripción <span class="pub-opc">(opcional: si la dejas vacía, la armamos por ti)</span></label>
        <textarea id="f-descripcion" maxlength="1500" rows="5" placeholder="Ej.: Departamento con mucha luz, a dos cuadras de la avenida…">${esc(draft.descripcion)}</textarea>
        <p class="pub-hint"><span class="pub-contador">${draft.descripcion.length}</span>/1500</p></div>
    </div>`);

    const $monto = el.querySelector('#f-monto');
    const $moneda = el.querySelector('#f-moneda');
    const $alt = el.querySelector('#f-monto-alt');
    const pintarAlterno = () => {
      const m = num(draft.monto);
      $alt.textContent = m > 0
        ? `${formatPrecio(precioDraft())} ${formatPrecioAlterno(precioDraft())} (tipo de cambio Bs ${nf2.format(TIPO_CAMBIO)})`
        : `Ingresa el monto en ${simbolo(draft.moneda)}.`;
    };
    $monto.addEventListener('input', () => { draft.monto = $monto.value; pintarAlterno(); });
    $moneda.addEventListener('change', () => { draft.moneda = $moneda.value; pintarAlterno(); });
    c.forEach((k) => el.querySelector(`#f-${k}`).addEventListener('input', (e) => { draft[k] = e.target.value; }));
    el.querySelectorAll('input[name="amenity"]').forEach((cb) => cb.addEventListener('change', () => {
      draft.amenities = [...el.querySelectorAll('input[name="amenity"]:checked')].map((x) => x.value);
    }));
    el.querySelector('#f-folio').addEventListener('change', (e) => {
      draft.doc.folioReal = e.target.checked;
      el.querySelector('.pub-folio-num').hidden = !e.target.checked;
    });
    el.querySelector('#f-numfolio').addEventListener('input', (e) => { draft.doc.numeroFolio = e.target.value; });
    el.querySelector('#f-plano').addEventListener('change', (e) => { draft.doc.planoAprobado = e.target.checked; });
    el.querySelector('#f-impuestos').addEventListener('change', (e) => { draft.doc.impuestosAlDia = e.target.checked; });
    el.querySelector('#f-descripcion').addEventListener('input', (e) => {
      draft.descripcion = e.target.value;
      el.querySelector('.pub-contador').textContent = e.target.value.length;
    });
    pintarAlterno();
    return el;
  }
  function esM2Obligatorio(k) {
    return draft.tipo === 'terreno' ? k === 'm2Terreno' : k === 'm2Construidos';
  }
  function precioDraft() {
    const p = { monto: num(draft.monto), moneda: draft.moneda || monedaPorDefecto() };
    if (draft.operacion === 'alquiler') p.periodo = 'mes';
    return p;
  }
  function validar3() {
    const e = [];
    const c = campos();
    c.forEach((k) => {
      const v = draft[k];
      if (String(v).trim() === '') return;
      const n = Number(v);
      if (!Number.isFinite(n) || n < 0) e.push({ id: `f-${k}`, msg: 'Ingresa un número igual o mayor a 0.' });
      else if (!k.startsWith('m2') && !Number.isInteger(n)) e.push({ id: `f-${k}`, msg: 'Ingresa un número entero.' });
      else if (k === 'antiguedad' && n > 200) e.push({ id: `f-${k}`, msg: 'Revisa la antigüedad (en años).' });
      else if (['dormitorios', 'banos', 'parqueos'].includes(k) && n > 50) e.push({ id: `f-${k}`, msg: 'Revisa este número: parece demasiado alto.' });
    });
    const m2k = draft.tipo === 'terreno' ? 'm2Terreno' : 'm2Construidos';
    if (!e.some((x) => x.id === `f-${m2k}`) && !(num(draft[m2k]) > 0)) {
      e.push({ id: `f-${m2k}`, msg: draft.tipo === 'terreno' ? 'Ingresa la superficie del terreno en m².' : 'Ingresa la superficie construida en m².' });
    }
    if (!(num(draft.monto) > 0)) e.push({ id: 'f-monto', msg: `Ingresa el precio en ${simbolo(draft.moneda)}${draft.operacion === 'alquiler' ? ' por mes' : ''}.` });
    // El orden de los errores sigue el orden visual del formulario.
    const orden = [...c.map((k) => `f-${k}`), 'f-monto'];
    return e.sort((a, b) => orden.indexOf(a.id) - orden.indexOf(b.id));
  }

  // ---------- Paso 4 ----------
  function pesoMedia() {
    return draft.fotos.reduce((s, u) => s + u.length, 0)
      + draft.panoramas.reduce((s, p) => s + p.url.length, 0)
      + draft.videoArchivo.length;
  }
  function disponibleLS() { return CUOTA_LS - usoLocalStorage() - MARGEN_LS - pesoMedia(); }

  function paso4() {
    const el = h(`<div>
      <h2 class="pub-paso-titulo" tabindex="-1">4. Fotos, contacto y vista previa</h2>
      <fieldset class="pub-fieldset"><legend>Fotos <span class="pub-opc">(hasta ${MAX_FOTOS}, la primera es la portada)</span></legend>
        <label class="pub-file btn"><input type="file" id="f-fotos" accept="image/*" multiple class="pub-file-input" /> + Agregar fotos</label>
        <p class="pub-hint">Se comprimen en tu navegador (máx. ${LADO_FOTO} px). Sin fotos, mostramos una ilustración del inmueble.</p>
        <ul class="pub-thumbs" id="f-fotos-lista" aria-label="Fotos agregadas"></ul>
        ${err('f-fotos')}
      </fieldset>
      <fieldset class="pub-fieldset"><legend>Tour 360° <span class="pub-opc">(opcional, hasta ${MAX_PANORAMAS})</span></legend>
        <label class="pub-file btn"><input type="file" id="f-panos" accept="image/*" multiple class="pub-file-input" /> + Agregar foto 360°</label>
        <p class="pub-hint">Usa una foto panorámica equirectangular (proporción 2:1), como la que toma el modo “Foto esférica” o una cámara 360°.</p>
        <ul class="pub-panos" id="f-panos-lista" aria-label="Panoramas 360° agregados"></ul>
        ${err('f-panos')}
      </fieldset>
      <fieldset class="pub-fieldset"><legend>Video <span class="pub-opc">(opcional)</span></legend>
        <div class="pub-grid">
          <div class="field"><label for="f-video-url">Enlace del video</label>
            <input id="f-video-url" type="url" inputmode="url" placeholder="https://…" value="${esc(draft.videoUrl)}" ${draft.videoArchivo ? 'disabled' : ''} />${err('f-video-url')}</div>
          <div class="field"><span class="pub-label">o sube un archivo corto</span>
            <label class="pub-file btn btn-sm"><input type="file" id="f-video-file" accept="video/*" class="pub-file-input" /> Elegir video (máx. ${nf.format(MAX_VIDEO_BYTES / 1024 / 1024)} MB)</label>
            <p class="pub-hint pub-video-nombre" aria-live="polite"></p>${err('f-video-file')}</div>
        </div>
        <label class="pub-check"><input type="checkbox" id="f-video-360" ${draft.video360 ? 'checked' : ''} /> Es un video 360°</label>
      </fieldset>
      <p class="pub-espacio" aria-live="polite"></p>

      <fieldset class="pub-fieldset"><legend>Tus datos de contacto</legend>
        <div class="pub-grid">
          <div class="field"><label for="f-nombre">Nombre</label>
            <input id="f-nombre" autocomplete="name" maxlength="60" value="${esc(draft.nombre)}" />${err('f-nombre')}</div>
          <div class="field"><label for="f-celular">Celular (WhatsApp)</label>
            <input id="f-celular" type="tel" inputmode="tel" autocomplete="tel-national" maxlength="20" placeholder="7xxxxxxx" value="${esc(draft.celular)}" aria-describedby="f-celular-hint" />
            <p class="pub-hint" id="f-celular-hint">8 dígitos, empieza con 6 o 7. Lo guardamos como +591.</p>${err('f-celular')}</div>
        </div>
        <div class="field"><label for="f-titulo">Título del aviso <span class="pub-opc">(opcional)</span></label>
          <input id="f-titulo" maxlength="90" value="${esc(draft.titulo)}" placeholder="${esc(tituloAuto())}" />
          <p class="pub-hint">Si lo dejas vacío usamos: “${esc(tituloAuto())}”.</p></div>
      </fieldset>

      <section class="pub-preview" aria-labelledby="pub-prev-titulo">
        <h3 id="pub-prev-titulo">Vista previa de tu aviso</h3>
        <div class="pub-preview-grid">
          <div class="pub-preview-card"></div>
          <dl class="pub-preview-resumen"></dl>
        </div>
      </section>
      <div class="pub-publicar-error" role="alert" tabindex="-1" hidden></div>
    </div>`);

    const bind = (id, key) => el.querySelector(`#${id}`).addEventListener('input', (e) => { draft[key] = e.target.value; pintarPreview(); });
    bind('f-nombre', 'nombre');
    bind('f-celular', 'celular');
    bind('f-titulo', 'titulo');
    el.querySelector('#f-celular').addEventListener('blur', (e) => {
      const n = normalizarCelularBO(e.target.value);
      if (n) { e.target.value = n; draft.celular = n; }
    });
    el.querySelector('#f-video-url').addEventListener('input', (e) => { draft.videoUrl = e.target.value.trim(); pintarPreview(); });
    el.querySelector('#f-video-360').addEventListener('change', (e) => { draft.video360 = e.target.checked; });
    el.querySelector('#f-fotos').addEventListener('change', (e) => agregarFotos([...e.target.files], e.target));
    el.querySelector('#f-panos').addEventListener('change', (e) => agregarPanoramas([...e.target.files], e.target));
    el.querySelector('#f-video-file').addEventListener('change', (e) => agregarVideo(e.target.files[0], e.target));
    el.addEventListener('click', (e) => {
      const q = e.target.closest('[data-quitar]');
      if (!q) return;
      const [tipo, i] = q.dataset.quitar.split(':');
      if (tipo === 'foto') draft.fotos.splice(Number(i), 1);
      if (tipo === 'pano') draft.panoramas.splice(Number(i), 1);
      if (tipo === 'portada') { const [f] = draft.fotos.splice(Number(i), 1); draft.fotos.unshift(f); }
      if (tipo === 'video') { draft.videoArchivo = ''; draft.videoNombre = ''; }
      pintarMedios();
      pintarPreview();
      el.querySelector(tipo === 'pano' ? '#f-panos' : tipo === 'video' ? '#f-video-file' : '#f-fotos')?.focus();
    });
    el.addEventListener('input', (e) => {
      if (!e.target.matches('[data-pano-titulo]')) return;
      draft.panoramas[Number(e.target.dataset.panoTitulo)].titulo = e.target.value;
    });
    return el;
  }

  function pintarMedios() {
    const $f = $paso.querySelector('#f-fotos-lista');
    const $p = $paso.querySelector('#f-panos-lista');
    if (!$f) return;
    $f.innerHTML = draft.fotos.map((u, i) => `
      <li class="pub-thumb">
        <img src="${u}" alt="Foto ${i + 1}${i === 0 ? ' (portada)' : ''}" />
        ${i === 0 ? '<span class="pub-portada">Portada</span>' : `<button type="button" class="pub-mini" data-quitar="portada:${i}" aria-label="Usar la foto ${i + 1} como portada">★</button>`}
        <button type="button" class="pub-quitar" data-quitar="foto:${i}" aria-label="Quitar la foto ${i + 1}">✕</button>
      </li>`).join('');
    $p.innerHTML = draft.panoramas.map((pa, i) => `
      <li class="pub-pano">
        <img src="${pa.url}" alt="Panorama 360° ${i + 1}" />
        <div class="field"><label for="f-pano-t-${i}">Ambiente</label>
          <input id="f-pano-t-${i}" data-pano-titulo="${i}" maxlength="40" value="${esc(pa.titulo)}" /></div>
        <button type="button" class="pub-quitar" data-quitar="pano:${i}" aria-label="Quitar el panorama ${i + 1}">✕</button>
      </li>`).join('');
    $paso.querySelector('#f-fotos').closest('.pub-file').classList.toggle('is-disabled', draft.fotos.length >= MAX_FOTOS);
    $paso.querySelector('#f-fotos').disabled = draft.fotos.length >= MAX_FOTOS;
    $paso.querySelector('#f-panos').closest('.pub-file').classList.toggle('is-disabled', draft.panoramas.length >= MAX_PANORAMAS);
    $paso.querySelector('#f-panos').disabled = draft.panoramas.length >= MAX_PANORAMAS;
    const $vn = $paso.querySelector('.pub-video-nombre');
    $vn.innerHTML = draft.videoArchivo
      ? `🎬 ${esc(draft.videoNombre)} <button type="button" class="btn btn-sm" data-quitar="video:0">Quitar video</button>`
      : '';
    const $url = $paso.querySelector('#f-video-url');
    $url.disabled = !!draft.videoArchivo;
    const peso = pesoMedia();
    const libre = Math.max(0, disponibleLS());
    const $esp = $paso.querySelector('.pub-espacio');
    $esp.textContent = peso
      ? `Tus archivos ocupan ${mb(peso)}. Espacio libre aprox. en este navegador: ${mb(libre)}.`
      : '';
    $esp.classList.toggle('is-alerta', peso > 0 && libre < 400_000);
  }

  function errorMedio(id, msg) {
    const p = $paso.querySelector(`#${id}-err`);
    if (!p) return;
    p.textContent = msg;
    p.hidden = !msg;
  }

  /** Comprime y verifica que entre en localStorage; si no entra, reintenta con más compresión. */
  function comprimirQueEntre(img, ancho, alto) {
    const intentos = [[ancho, alto, 0.72], [ancho * 0.75, alto * 0.75, 0.6], [ancho * 0.5, alto * 0.5, 0.5]];
    for (const [w, hh, q] of intentos) {
      const url = comprimir(img, w, hh, q);
      if (url.length < disponibleLS()) return url;
    }
    return null;
  }

  async function agregarFotos(files, input) {
    errorMedio('f-fotos', '');
    const libres = MAX_FOTOS - draft.fotos.length;
    const imgs = files.filter((f) => f.type.startsWith('image/'));
    if (imgs.length < files.length) errorMedio('f-fotos', 'Algunos archivos no son imágenes y se omitieron.');
    if (imgs.length > libres) errorMedio('f-fotos', `Puedes subir hasta ${MAX_FOTOS} fotos; agregamos solo ${Math.max(0, libres)}.`);
    input.disabled = true;
    for (const file of imgs.slice(0, Math.max(0, libres))) {
      try {
        const img = await cargarImagen(file);
        if (destruido) return;
        const url = comprimirQueEntre(img, LADO_FOTO, LADO_FOTO);
        if (!url) { errorMedio('f-fotos', 'Ya no queda espacio en este navegador para más fotos. Quita alguna o publica con las que tienes.'); break; }
        draft.fotos.push(url);
      } catch {
        errorMedio('f-fotos', `No pudimos leer “${file.name}”. Prueba con una foto JPG o PNG.`);
      }
    }
    if (destruido) return;
    input.value = '';
    input.disabled = false;
    pintarMedios();
    pintarPreview();
  }

  async function agregarPanoramas(files, input) {
    errorMedio('f-panos', '');
    const libres = MAX_PANORAMAS - draft.panoramas.length;
    const imgs = files.filter((f) => f.type.startsWith('image/')).slice(0, Math.max(0, libres));
    if (files.length > libres) errorMedio('f-panos', `Puedes subir hasta ${MAX_PANORAMAS} panoramas 360°.`);
    input.disabled = true;
    for (const file of imgs) {
      try {
        const img = await cargarImagen(file);
        if (destruido) return;
        const ratio = img.naturalWidth / img.naturalHeight;
        if (ratio < 1.8 || ratio > 2.2) {
          errorMedio('f-panos', `“${file.name}” no parece una foto 360° (debe ser el doble de ancha que de alta, 2:1). Igual la agregamos; revísala en la ficha.`);
        }
        const url = comprimirQueEntre(img, ANCHO_PANORAMA, ANCHO_PANORAMA / 2);
        if (!url) { errorMedio('f-panos', 'No queda espacio en este navegador para otro panorama. Quita alguna foto e intenta de nuevo.'); break; }
        const sugeridos = ['Sala', 'Dormitorio', 'Cocina'];
        draft.panoramas.push({ titulo: sugeridos[draft.panoramas.length] ?? `Ambiente ${draft.panoramas.length + 1}`, url });
      } catch {
        errorMedio('f-panos', `No pudimos leer “${file.name}”.`);
      }
    }
    if (destruido) return;
    input.value = '';
    input.disabled = false;
    pintarMedios();
    pintarPreview();
  }

  async function agregarVideo(file, input) {
    errorMedio('f-video-file', '');
    if (!file) return;
    if (!file.type.startsWith('video/')) { errorMedio('f-video-file', 'El archivo no es un video.'); input.value = ''; return; }
    if (file.size > MAX_VIDEO_BYTES) {
      errorMedio('f-video-file', `El video pesa ${mb(file.size)} y el máximo es ${mb(MAX_VIDEO_BYTES)}. Súbelo a YouTube o Facebook y pega el enlace.`);
      input.value = '';
      return;
    }
    try {
      const url = await leerComoDataURL(file);
      if (destruido) return;
      if (url.length > disponibleLS()) {
        errorMedio('f-video-file', 'No queda espacio en este navegador para el video. Usa un enlace en su lugar.');
      } else {
        draft.videoArchivo = url;
        draft.videoNombre = file.name;
        draft.videoUrl = '';
        const $u = $paso.querySelector('#f-video-url');
        if ($u) $u.value = '';
      }
    } catch {
      errorMedio('f-video-file', 'No pudimos leer el video.');
    }
    input.value = '';
    pintarMedios();
    pintarPreview();
  }

  function zonaNombre() { return draft.zona === '__otra' ? draft.zonaOtra.trim() : draft.zona; }
  function tituloAuto() {
    const tipo = TIPO_LABEL[draft.tipo] ?? 'Inmueble';
    const op = { venta: 'en venta', alquiler: 'en alquiler', anticretico: 'en anticrético' }[draft.operacion] ?? '';
    const dorm = CAMPOS_TIPO[draft.tipo]?.includes('dormitorios') && num(draft.dormitorios) > 0 ? ` de ${num(draft.dormitorios)} dorm.` : '';
    return `${tipo}${dorm} ${op}${zonaNombre() ? ` en ${zonaNombre()}` : ''}`.replace(/\s+/g, ' ').trim();
  }
  function descripcionAuto() {
    const c = campos();
    const partes = [];
    const tipo = (TIPO_LABEL[draft.tipo] ?? 'Inmueble');
    const det = [];
    if (c.includes('dormitorios') && num(draft.dormitorios)) det.push(`${num(draft.dormitorios)} dormitorio${num(draft.dormitorios) === 1 ? '' : 's'}`);
    if (c.includes('banos') && num(draft.banos)) det.push(`${num(draft.banos)} baño${num(draft.banos) === 1 ? '' : 's'}`);
    if (c.includes('m2Construidos') && num(draft.m2Construidos)) det.push(`${nf.format(num(draft.m2Construidos))} m² construidos`);
    if (c.includes('m2Terreno') && num(draft.m2Terreno)) det.push(`${nf.format(num(draft.m2Terreno))} m² de terreno`);
    if (c.includes('parqueos') && num(draft.parqueos)) det.push(`${num(draft.parqueos)} parqueo${num(draft.parqueos) === 1 ? '' : 's'}`);
    partes.push(`${tipo}${det.length ? ` con ${det.join(', ')}` : ''}, ubicado en la zona ${zonaNombre()} de ${draft.ciudad}.`);
    if (draft.amenities.length) partes.push(`Cuenta con: ${draft.amenities.join(', ').toLowerCase()}.`);
    const doc = [];
    if (draft.doc.folioReal) doc.push('folio real en Derechos Reales');
    if (draft.doc.planoAprobado) doc.push('plano aprobado');
    if (draft.doc.impuestosAlDia) doc.push('impuestos al día');
    if (doc.length) partes.push(`Documentación: ${doc.join(', ')}.`);
    partes.push('Trato directo con el propietario, sin comisión.');
    return partes.join(' ');
  }

  /** Arma el objeto Propiedad completo (contrato de publicar()). */
  function construirDatos({ sinMedios = false } = {}) {
    const c = campos();
    const ciudad = CIUDADES.find((x) => x.nombre === draft.ciudad);
    const val = (k) => (c.includes(k) ? Math.max(0, num(draft[k])) : 0);
    const documentacion = {
      folioReal: draft.doc.folioReal,
      planoAprobado: draft.doc.planoAprobado,
      impuestosAlDia: draft.doc.impuestosAlDia,
    };
    if (draft.doc.folioReal && draft.doc.numeroFolio.trim()) documentacion.numeroFolio = draft.doc.numeroFolio.trim();
    const videos = [];
    if (!sinMedios && (draft.videoArchivo || /^https?:\/\//i.test(draft.videoUrl))) {
      videos.push({ titulo: 'Video del inmueble', url: draft.videoArchivo || draft.videoUrl, ...(draft.video360 ? { tipo: '360' } : {}) });
    }
    return {
      titulo: draft.titulo.trim() || tituloAuto(),
      descripcion: draft.descripcion.trim() || descripcionAuto(),
      operacion: draft.operacion,
      tipo: draft.tipo,
      precio: precioDraft(),
      ubicacion: {
        departamento: ciudad?.departamento ?? '',
        ciudad: draft.ciudad,
        zona: zonaNombre(),
        direccion: draft.direccion.trim(),
        lat: draft.lat,
        lng: draft.lng,
      },
      caracteristicas: {
        dormitorios: val('dormitorios'),
        banos: val('banos'),
        m2Construidos: val('m2Construidos'),
        m2Terreno: val('m2Terreno'),
        parqueos: val('parqueos'),
        antiguedad: val('antiguedad'),
        amenities: draft.tipo === 'terreno' ? [] : [...draft.amenities],
      },
      media: {
        fotos: sinMedios ? [] : [...draft.fotos],
        panoramas360: sinMedios ? [] : draft.panoramas.map((p, i) => ({ titulo: p.titulo.trim() || `Ambiente ${i + 1}`, url: p.url })),
        videos,
      },
      publicador: { tipo: 'particular', nombre: draft.nombre.trim(), telefono: normalizarCelularBO(draft.celular) ?? '' },
      documentacion,
    };
  }

  function pintarPreview() {
    const $card = $paso.querySelector('.pub-preview-card');
    const $res = $paso.querySelector('.pub-preview-resumen');
    if (!$card) return;
    const d = construirDatos();
    // id estable: thumbnail() cachea la ilustración por id (solo cuando no hay fotos).
    const p = { ...d, id: d.media.fotos.length ? 'preview-foto' : `preview-${d.tipo}` };
    const card = propertyCard(p);
    // La tarjeta de vista previa no navega ni guarda favoritos.
    card.removeAttribute('href');
    card.setAttribute('aria-label', `Vista previa: ${d.titulo}`);
    card.querySelector('.fav-btn')?.remove();
    card.classList.add('pub-card-preview');
    $card.replaceChildren(card);
    const docs = [d.documentacion.folioReal && `Folio real${d.documentacion.numeroFolio ? ` n.º ${d.documentacion.numeroFolio}` : ''}`, d.documentacion.planoAprobado && 'Plano aprobado', d.documentacion.impuestosAlDia && 'Impuestos al día'].filter(Boolean);
    const filas = [
      ['Operación', `${OPERACION_LABEL[d.operacion]} · ${TIPO_LABEL[d.tipo]}`],
      ['Precio', `${formatPrecio(d.precio)} (${formatPrecioAlterno(d.precio)})`],
      ['Ubicación', [d.ubicacion.direccion, d.ubicacion.zona, `${d.ubicacion.ciudad} (${d.ubicacion.departamento})`].filter(Boolean).join(', ')],
      ['Documentación', docs.length ? docs.join(' · ') : 'Sin datos (se mostrará “A confirmar con el propietario”)'],
      ['Multimedia', `${d.media.fotos.length} foto(s) · ${d.media.panoramas360.length} panorama(s) 360° · ${d.media.videos.length ? 'con video' : 'sin video'}`],
      ['Contacto', `${d.publicador.nombre || '—'} · ${d.publicador.telefono || 'celular pendiente'}`],
      ['Descripción', d.descripcion],
    ];
    $res.innerHTML = filas.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  }

  function validar4() {
    const e = [];
    if (draft.nombre.trim().length < 2) e.push({ id: 'f-nombre', msg: 'Ingresa tu nombre para que te puedan contactar.' });
    if (!draft.celular.trim()) e.push({ id: 'f-celular', msg: 'Ingresa tu celular (8 dígitos, empieza con 6 o 7).' });
    else if (!normalizarCelularBO(draft.celular)) e.push({ id: 'f-celular', msg: 'Ese celular no es válido: deben ser 8 dígitos que empiecen con 6 o 7.' });
    if (draft.videoUrl && !draft.videoArchivo && !/^https?:\/\/\S+\.\S+/i.test(draft.videoUrl)) e.push({ id: 'f-video-url', msg: 'El enlace del video debe empezar con https://' });
    const orden = ['f-video-url', 'f-nombre', 'f-celular'];
    return e.sort((a, b) => orden.indexOf(a.id) - orden.indexOf(b.id));
  }

  function hacerPublicar({ sinMedios = false } = {}) {
    const $err = $paso.querySelector('.pub-publicar-error');
    try {
      const p = publicar(construirDatos({ sinMedios }));
      toast('¡Tu aviso fue publicado!');
      location.hash = `#/propiedad/${encodeURIComponent(p.id)}`;
    } catch (error) {
      if (!esQuota(error)) { console.error(error); }
      $err.hidden = false;
      $err.innerHTML = esQuota(error)
        ? `<p><strong>No hay espacio suficiente en este navegador para guardar tu aviso con sus fotos y videos.</strong> Tu borrador sigue aquí: quita algunas fotos o el video, o publícalo sin archivos y agrégalos después.</p>
           <button type="button" class="btn btn-sm" data-sin-medios>Publicar sin fotos ni videos</button>`
        : '<p><strong>No pudimos publicar tu aviso.</strong> Tu borrador sigue aquí; intenta de nuevo en unos segundos.</p>';
      $err.querySelector('[data-sin-medios]')?.addEventListener('click', () => hacerPublicar({ sinMedios: true }));
      $err.focus?.();
    }
  }

  // ---------- Navegación del asistente ----------
  const VISTAS = [null, paso1, paso2, paso3, paso4];
  const VALIDAR = [null, validar1, validar2, validar3, validar4];

  function pintarProgreso() {
    $barra.setAttribute('aria-valuenow', String(paso));
    $barra.setAttribute('aria-valuetext', `Paso ${paso} de 4: ${PASOS[paso - 1]}`);
    $barra.querySelector('span').style.width = `${(paso / 4) * 100}%`;
    $nav.innerHTML = PASOS.map((t, i) => {
      const n = i + 1;
      const estado = n < paso ? 'hecho' : n === paso ? 'actual' : 'pendiente';
      return `<li class="pub-nav-item is-${estado}" ${n === paso ? 'aria-current="step"' : ''}><span class="pub-nav-num" aria-hidden="true">${n < paso ? '✓' : n}</span><span class="pub-nav-txt">${t}</span></li>`;
    }).join('');
  }

  function irA(n, { foco = true } = {}) {
    desmontarMapa();
    paso = n;
    $paso.replaceChildren(VISTAS[n]());
    pintarProgreso();
    $atras.hidden = n === 1;
    $sig.textContent = n === 4 ? 'Publicar aviso' : 'Siguiente →';
    $sig.classList.toggle('pub-btn-publicar', n === 4);
    if (n === 2) montarMapa();
    if (n === 4) { pintarMedios(); pintarPreview(); }
    if (foco) {
      root.querySelector('.pub-wizard').scrollIntoView({ block: 'start', behavior: 'smooth' });
      $paso.querySelector('.pub-paso-titulo')?.focus({ preventScroll: true });
    }
  }

  $form.addEventListener('submit', (e) => {
    e.preventDefault();
    const ok = mostrarErrores(VALIDAR[paso]());
    if (!ok) return;
    if (paso < 4) irA(paso + 1);
    else hacerPublicar();
  });
  $atras.addEventListener('click', () => paso > 1 && irA(paso - 1));

  irA(1, { foco: false });

  return () => {
    destruido = true;
    desmontarMapa();
  };
}
