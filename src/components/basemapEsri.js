// Mapas base de ESRI (ArcGIS) para Leaflet, vía Esri Leaflet. Dueño: Dev 2.
// CONTRATO (adenda A-6.1, docs/scrum/04-decision-mapas-esri.md):
//   agregarBasemapEsri(map, { inicial = 'calles', selector = true }) → { setBasemap(id), getBasemap(), dispose() }
// Es el ÚNICO lugar del proyecto con URLs de tiles. La atribución "Powered by Esri" la agrega Esri Leaflet
// y no se debe ocultar (DoD-8 bis). En producción se usa la API key de ArcGIS Location Platform desde
// VITE_ARCGIS_API_KEY (.env.local, nunca commiteada); sin key, los servicios raster funcionan igual.
import L from 'leaflet';
import { tiledMapLayer, Util as EsriUtil } from 'esri-leaflet';
import '../styles/mapa.css'; // estilos del selector .mapa-basemaps

const ARCGIS = 'https://services.arcgisonline.com/ArcGIS/rest/services/';
const API_KEY = import.meta.env?.VITE_ARCGIS_API_KEY || undefined;

/** Mapas base disponibles (id → nombre visible y servicios ArcGIS). */
export const BASEMAPS_ESRI = {
  calles: { nombre: 'Calles', servicios: ['World_Street_Map'] },
  satelite: { nombre: 'Satélite', servicios: ['World_Imagery', 'Reference/World_Boundaries_and_Places'] },
  topografico: { nombre: 'Topográfico', servicios: ['World_Topo_Map'] },
};

const idValido = (id) => (Object.hasOwn(BASEMAPS_ESRI, id) ? id : 'calles');

function crearGrupo(id) {
  const capas = BASEMAPS_ESRI[id].servicios.map((servicio, i) => tiledMapLayer({
    url: `${ARCGIS}${servicio}/MapServer`,
    maxZoom: 19,
    maxNativeZoom: id === 'topografico' ? 18 : 19,
    // la segunda capa del satélite son solo etiquetas: se dibuja encima
    pane: i === 0 ? 'tilePane' : 'overlayPane',
    ...(API_KEY ? { token: API_KEY } : {}),
  }));
  // tiledMapLayer solo agrega el copyright del servicio (si carga sus metadatos); "Powered by Esri" lo pone el
  // grupo para que se vea siempre, también sin conexión, y se va con el mapa base al cambiarlo.
  return L.layerGroup(capas, { attribution: EsriUtil.getEsriAttributionHtmlString() });
}

export function agregarBasemapEsri(map, { inicial = 'calles', selector = true } = {}) {
  const grupos = Object.fromEntries(Object.keys(BASEMAPS_ESRI).map((id) => [id, crearGrupo(id)]));
  let actual = idValido(inicial);
  grupos[actual].addTo(map);

  const onCambio = (e) => {
    const id = Object.keys(grupos).find((k) => grupos[k] === e.layer);
    if (id) actual = id;
  };
  map.on('baselayerchange', onCambio);

  let control = null;
  if (selector) {
    const opciones = Object.fromEntries(Object.entries(grupos).map(([id, g]) => [BASEMAPS_ESRI[id].nombre, g]));
    control = L.control.layers(opciones, null, { position: 'topleft' /* debajo del zoom: arriba a la derecha están la leyenda y los controles de #/buscar */, collapsed: true }).addTo(map);
    const el = control.getContainer();
    el.classList.add('mapa-basemaps');
    const toggle = el.querySelector('.leaflet-control-layers-toggle');
    if (toggle) {
      toggle.setAttribute('aria-label', 'Cambiar mapa base: calles, satélite o topográfico');
      toggle.setAttribute('title', 'Mapa base');
    }
  }

  return {
    setBasemap(id) {
      const nuevo = idValido(id);
      if (nuevo === actual) return;
      map.removeLayer(grupos[actual]);
      grupos[nuevo].addTo(map);
      actual = nuevo;
    },
    getBasemap: () => actual,
    dispose() {
      map.off('baselayerchange', onCambio);
      control?.remove();
      Object.values(grupos).forEach((g) => map.removeLayer(g));
    },
  };
}
