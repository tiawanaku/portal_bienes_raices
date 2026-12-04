// Mapa reutilizable de Inmobo (Leaflet + mapas base de ESRI/ArcGIS). Dueño: Dev 2.
// CONTRATO (adenda A-3 del Sprint 1):
//   createMapa(container, { centro?: {lat,lng}, zoom?, propiedades, onSelect?(p), claseDePin?(p) })
//     → { map, setPropiedades(lista), resaltar(id | null), ajustar(), dispose() }
// Extensiones opcionales y aditivas (no rompen el contrato):
//   opciones.onHover?(p | null)  → el mouse entra o sale de un pin (sincroniza la lista)
//   opciones.popup?(p)           → HTMLElement | string; si existe, el clic en el pin abre un popup con ese contenido
//   opciones.agrupar = true      → con muchos pines (> UMBRAL_AGRUPAR) se agrupan por cuadrícula según el zoom
//   opciones.leaflet             → opciones extra para L.map (p. ej. { scrollWheelZoom: false })
//   opciones.basemap = 'calles'  → mapa base inicial de ESRI: 'calles' | 'satelite' | 'topografico' (adenda A-6.2)
//   opciones.selectorBasemap = true → control Calles / Satélite / Topográfico
//   api.abrirPopup(id), api.cerrarPopup(), api.setBasemap(id)
import L from 'leaflet';
import { formatPrecioCorto, TIPO_LABEL, OPERACION_LABEL } from './ui.js';
import { getConstructora } from '../data/store.js';
import { agregarBasemapEsri } from './basemapEsri.js';
import '../styles/mapa.css';

const BOLIVIA = { lat: -16.29, lng: -63.59 };
const UMBRAL_AGRUPAR = 40;   // a partir de cuántos pines se agrupa
const CELDA_PX = 64;         // tamaño de la cuadrícula de agrupación
const ZOOM_SIN_AGRUPAR = 15; // desde este zoom siempre se muestran los pines individuales
const ZOOM_COMPACTO = 11;    // por debajo, los pines individuales se muestran compactos (sin precio)

/** Color por tipo de inmueble (también lo usa la leyenda de la búsqueda). */
export const TIPO_COLOR = {
  casa: '#d6452f',
  departamento: '#2463b3',
  terreno: '#3d8b37',
  local: '#b3651f',
  oficina: '#6c4ba6',
};

/** Ícono SVG (16×16, currentColor) por tipo de inmueble. */
export const TIPO_ICONO = {
  casa: '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 1.5 1 7.4l1 1.2 1-.8V14h4v-4h2v4h4V7.8l1 .8 1-1.2z" fill="currentColor"/></svg>',
  departamento: '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 1h10v14H9v-3H7v3H3zm2 2v2h2V3zm4 0v2h2V3zM5 7v2h2V7zm4 0v2h2V7z" fill="currentColor" fill-rule="evenodd"/></svg>',
  terreno: '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M1 14h14v1H1zM2 12l3-5 2.5 3L10 5l4 7z" fill="currentColor"/></svg>',
  local: '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M1.5 2h13l1 4a2 2 0 0 1-3 1.7A2 2 0 0 1 10.3 8 2 2 0 0 1 8 7.7 2 2 0 0 1 5.7 8 2 2 0 0 1 3.5 7.7 2 2 0 0 1 .5 6zM2 9h12v6H9v-4H7v4H2z" fill="currentColor"/></svg>',
  oficina: '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M6 1h4a1 1 0 0 1 1 1v2h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3V2a1 1 0 0 1 1-1zm0 3h4V2.5H6z" fill="currentColor" fill-rule="evenodd"/></svg>',
};

/** Color del borde según la operación: remate en rojo, proyecto con el color de su constructora. */
export function bordePorOperacion(p) {
  if (p.operacion === 'remate') return '#c62828';
  if (p.operacion === 'proyecto') return getConstructora(p.proyecto?.constructoraId)?.color || '#2463b3';
  return null;
}

const token = (s) => String(s ?? '').replace(/[^\w-]/g, '');
const tieneCoords = (p) => Number.isFinite(p?.ubicacion?.lat) && Number.isFinite(p?.ubicacion?.lng);
const latLngDe = (p) => L.latLng(p.ubicacion.lat, p.ubicacion.lng);

function descripcionPin(p) {
  const tipo = TIPO_LABEL[p.tipo] || p.tipo;
  const op = OPERACION_LABEL[p.operacion] || p.operacion;
  return `${tipo} en ${op.toLowerCase()}, ${formatPrecioCorto(p.precio)}, ${p.ubicacion?.zona ?? ''}`;
}

function iconoPin(p, extra = '') {
  const color = TIPO_COLOR[p.tipo] || '#1d2327';
  const borde = bordePorOperacion(p);
  const estilo = `--pin-color:${color};${borde ? `--pin-borde:${borde};` : ''}`;
  const clases = ['mapa-pin', `mapa-pin--${token(p.tipo)}`, `mapa-pin--op-${token(p.operacion)}`, borde ? 'mapa-pin--borde' : '',
    ...String(extra).split(/\s+/).map(token)]
    .filter(Boolean).join(' ');
  // El HTML solo lleva el precio formateado (numérico) y el ícono: no contiene texto ingresado por usuarios.
  return L.divIcon({
    className: 'mapa-pin-ancla',
    iconSize: null,
    html: `<span class="${clases}" style="${estilo}"><span class="mapa-pin-icono">${TIPO_ICONO[p.tipo] || ''}</span><span class="mapa-pin-precio">${formatPrecioCorto(p.precio)}</span></span>`,
  });
}

function iconoGrupo(cantidad) {
  const tam = cantidad >= 50 ? 'xl' : cantidad >= 15 ? 'lg' : 'md';
  return L.divIcon({
    className: 'mapa-pin-ancla',
    iconSize: null,
    html: `<span class="mapa-grupo mapa-grupo--${tam}"><span>${cantidad}</span></span>`,
  });
}

export function createMapa(container, opciones = {}) {
  const {
    centro,
    zoom,
    propiedades = [],
    onSelect,
    claseDePin,
    onHover,
    popup,
    agrupar = true,
    leaflet: opcionesLeaflet = {},
    basemap: basemapInicial = 'calles',
    selectorBasemap = true,
  } = opciones;

  container.classList.add('mapa');
  const map = L.map(container, {
    center: centro ? [centro.lat, centro.lng] : [BOLIVIA.lat, BOLIVIA.lng],
    zoom: zoom ?? (centro ? 13 : 6),
    zoomControl: true,
    keyboard: true,
    ...opcionesLeaflet,
  });
  map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
  const basemap = agregarBasemapEsri(map, { inicial: basemapInicial, selector: selectorBasemap });

  const capa = L.layerGroup().addTo(map);
  let lista = [];
  let marcadores = new Map(); // id → L.Marker (solo los visibles como pin individual)
  let grupoDe = new Map();    // id → L.Marker del grupo que lo contiene
  let resaltado = null;
  let elResaltado = null;
  let destruido = false;

  function seleccionar(p, marcador) {
    if (popup) {
      const contenido = popup(p);
      if (contenido) {
        L.popup({ maxWidth: 280, minWidth: 220, className: 'mapa-popup', autoPanPadding: [24, 24] })
          .setLatLng(marcador ? marcador.getLatLng() : latLngDe(p))
          .setContent(contenido)
          .openOn(map);
      }
    }
    onSelect?.(p);
  }

  function crearMarcadorPin(p) {
    const clase = claseDePin?.(p) || '';
    const m = L.marker(latLngDe(p), {
      icon: iconoPin(p, clase),
      keyboard: true,
      title: descripcionPin(p),
      alt: descripcionPin(p),
      riseOnHover: true,
    });
    m.on('click', () => seleccionar(p, m));
    m.on('keydown', (e) => {
      const k = e.originalEvent?.key;
      if (k === 'Enter' || k === ' ') { e.originalEvent.preventDefault(); seleccionar(p, m); }
    });
    m.on('mouseover', () => onHover?.(p));
    m.on('mouseout', () => onHover?.(null));
    m.on('add', () => {
      const el = m.getElement();
      if (el) {
        el.setAttribute('aria-label', `${descripcionPin(p)}. Presiona Enter para ver el resumen`);
        el.dataset.id = p.id;
      }
    });
    return m;
  }

  function crearMarcadorGrupo(miembros) {
    const bounds = L.latLngBounds(miembros.map(latLngDe));
    const m = L.marker(bounds.getCenter(), {
      icon: iconoGrupo(miembros.length),
      keyboard: true,
      title: `${miembros.length} inmuebles en esta zona. Acercar`,
      zIndexOffset: 500,
    });
    const acercar = () => {
      const zMax = Math.min(map.getMaxZoom(), ZOOM_SIN_AGRUPAR);
      if (bounds.getNorthEast().equals(bounds.getSouthWest())) map.setView(bounds.getCenter(), zMax);
      else map.fitBounds(bounds.pad(0.3), { maxZoom: zMax });
    };
    m.on('click', acercar);
    m.on('keydown', (e) => {
      const k = e.originalEvent?.key;
      if (k === 'Enter' || k === ' ') { e.originalEvent.preventDefault(); acercar(); }
    });
    m.on('add', () => m.getElement()?.setAttribute('aria-label', `Grupo de ${miembros.length} inmuebles. Presiona Enter para acercar`));
    return m;
  }

  /** Redibuja los marcadores según la lista y el zoom (agrupación por cuadrícula en píxeles globales). */
  function dibujar() {
    if (destruido) return;
    capa.clearLayers();
    marcadores = new Map();
    grupoDe = new Map();
    elResaltado = null;
    const z = map.getZoom();
    container.classList.toggle('mapa--compacto', z < ZOOM_COMPACTO);
    const conCoords = lista.filter(tieneCoords);
    const debeAgrupar = agrupar && conCoords.length > UMBRAL_AGRUPAR && z < ZOOM_SIN_AGRUPAR;

    if (!debeAgrupar) {
      for (const p of conCoords) {
        const m = crearMarcadorPin(p);
        marcadores.set(p.id, m);
        capa.addLayer(m);
      }
    } else {
      const celdas = new Map();
      for (const p of conCoords) {
        const pt = map.project(latLngDe(p), z);
        const clave = `${Math.floor(pt.x / CELDA_PX)}:${Math.floor(pt.y / CELDA_PX)}`;
        if (!celdas.has(clave)) celdas.set(clave, []);
        celdas.get(clave).push(p);
      }
      for (const miembros of celdas.values()) {
        if (miembros.length === 1) {
          const m = crearMarcadorPin(miembros[0]);
          marcadores.set(miembros[0].id, m);
          capa.addLayer(m);
        } else {
          const g = crearMarcadorGrupo(miembros);
          miembros.forEach((p) => grupoDe.set(p.id, g));
          capa.addLayer(g);
        }
      }
    }
    if (resaltado) aplicarResaltado(resaltado);
  }

  function aplicarResaltado(id) {
    if (elResaltado) {
      elResaltado.el.classList.remove('active');
      elResaltado.m.setZIndexOffset(elResaltado.zBase);
      elResaltado = null;
    }
    if (!id) return;
    const m = marcadores.get(id) || grupoDe.get(id);
    const el = m?.getElement()?.firstElementChild;
    if (!m || !el) return;
    const zBase = m.options.zIndexOffset || 0;
    el.classList.add('active');
    m.setZIndexOffset(10000);
    elResaltado = { m, el, zBase };
  }

  map.on('zoomend', dibujar);

  // Si el contenedor cambia de tamaño (pestañas, conmutador Lista/Mapa en móvil), Leaflet debe recalcular.
  const ro = typeof ResizeObserver !== 'undefined'
    ? new ResizeObserver(() => { if (!destruido) map.invalidateSize({ pan: false }); })
    : null;
  ro?.observe(container);

  const api = {
    map,
    setPropiedades(nueva = []) {
      lista = Array.isArray(nueva) ? nueva : [];
      if (resaltado && !lista.some((p) => p.id === resaltado)) resaltado = null;
      dibujar();
    },
    resaltar(id) {
      resaltado = id ?? null;
      aplicarResaltado(resaltado);
    },
    ajustar(opts = {}) {
      const puntos = lista.filter(tieneCoords).map(latLngDe);
      if (!puntos.length) return;
      if (puntos.length === 1) { map.setView(puntos[0], Math.max(map.getZoom(), 15), opts); return; }
      map.fitBounds(L.latLngBounds(puntos), { padding: [36, 36], maxZoom: 15, ...opts });
    },
    abrirPopup(id) {
      const p = lista.find((x) => x.id === id);
      if (p) seleccionar(p, marcadores.get(id));
    },
    cerrarPopup() { map.closePopup(); },
    setBasemap(id) { if (!destruido) basemap.setBasemap(id); },
    dispose() {
      if (destruido) return;
      destruido = true;
      ro?.disconnect();
      map.stop();
      // Leaflet deja programado _onZoomTransitionEnd (setTimeout de 250 ms) si se sale de la página en plena animación
      // de zoom; con _animatingZoom = false ese callback termina sin tocar el DOM ya eliminado.
      map._animatingZoom = false;
      clearTimeout(map._sizeTimer);
      basemap.dispose();
      map.remove();
      container.classList.remove('mapa', 'mapa--compacto');
    },
  };

  api.setPropiedades(propiedades);
  return api;
}
