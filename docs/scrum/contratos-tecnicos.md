# Contratos técnicos entre equipos (Sprint 1)

Stack: **Vite + JavaScript ES modules + Three.js + Leaflet con mapas base de ESRI (Esri Leaflet)**, sin framework. Las URLs de tiles viven solo en `src/components/basemapEsri.js` (adenda A-6). Router por hash en `src/main.js`.

## Páginas (`src/pages/*.js`)
```js
export function render(container, { path, query }) { /* ... */ return () => { /* cleanup opcional */ } }
```
| Ruta | Archivo | Equipo |
|---|---|---|
| `#/` | `home.js` | Dev 1 (Three.js) |
| `#/favoritos` | `favoritos.js` | Dev 1 |
| `#/buscar?operacion=&tipo=&ciudad=&q=` | `buscar.js` | Dev 2 (Mapa y búsqueda) |
| `#/propiedad/:id` | `propiedad.js` | Dev 2 |
| `#/remates` | `remates.js` | Dev 3 (Marketplaces) |
| `#/marketplace` | `marketplace.js` | Dev 3 |
| `#/publicar` | `publicar.js` | Dev 3 |
| `#/constructoras`, `#/constructora/:id` | `constructoras.js`, `constructora.js` | Dev 3 |
| `#/herramientas` | `herramientas.js` | Dev 3 |

## Datos — `src/data/store.js` (dueño: Scrum Master; los cambios deben ser aditivos)
`getPropiedades, getPropiedad(id), buscar(filtros), publicar(datos), getMisPublicaciones, eliminarPublicacion, getConstructoras, getConstructora(id), getProyectos(constructoraId?), getFavoritos, toggleFavorito(id), agendarVisita(...), precioUSD(precio), TIPO_CAMBIO, CIUDADES (en ciudades.js)`

## UI compartida — `src/components/ui.js`
`propertyCard(p), thumbnail(p), badges(p), specs(p), formatPrecio, formatPrecioAlterno, formatFecha, esc, h(html), toast(msg), openModal(content) → {el, close}, OPERACION_LABEL, TIPO_LABEL`

## Módulos Three.js (`src/three/`, dueño: Dev 1)
```js
// Tour 360°: foto equirectangular (url) o panorama procedural (seed) o video 360 (videoUrl)
createViewer360(container, { panorama: { titulo, seed?, url?, videoUrl? } })
  → { setPanorama(panorama), dispose() }

// Edificio volumétrico de un proyecto de constructora (unidades clicables)
createBuilding3D(container, { pisos, unidadesPorPiso = 4, vendidas: Set<string> /* "piso-unidad" */, color, onSelect(unidad: {piso, unidad, id, vendida}) })
  → { dispose() }

// Ciudad low-poly con scrollytelling (hero de la home)
createCityHero(canvasContainer, { onReady? }) → { setStep(index), dispose() }
```
Reglas Three.js: `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))`, resize con `ResizeObserver`, pausar con `IntersectionObserver` fuera de pantalla, y `dispose()` libera geometrías, materiales, texturas, el renderer y los listeners.

## Estilos
Tokens en `src/styles/base.css`. Cada página importa su propio CSS (`src/styles/<pagina>.css`) para evitar conflictos de merge.
