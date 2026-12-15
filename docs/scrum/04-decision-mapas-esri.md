# 04 — Decisión técnica: mapas base de ESRI (ArcGIS)

> Autor: Scrum Master · Fecha: 2026-12-04 · Estado: **Aprobada e implementada** (PO de acuerdo) · Sprint 1
> Destinatarios: **Dev 2** (dueño de `mapa.js`), **Dev 3** (`publicar.js`, `remates.js`), Dev 1 (solo para conocimiento).
> Relacionado: adenda A-3 de `02-sprint-1-planning.md` (`createMapa`), riesgo R-12, DoD-2 y DoD-4 de `03-ceremonias.md`.

---

## 1. Revisión previa del incremento (SM)

Antes de mandar el cambio se revisó el estado de la rama:

| Verificación | Resultado |
|---|---|
| `npm run build` | ✅ En verde (solo el aviso conocido del tamaño del chunk de Three.js) |
| 12 rutas a 1280×800 y 375×667 (`#/`, `#/explorar`, `#/buscar`, `#/buscar?tipo=terreno`, `#/propiedad/p1`, `#/remates`, `#/marketplace`, `#/publicar`, `#/constructoras`, `#/constructora/c1`, `#/herramientas`, `#/favoritos`) | ✅ Sin errores propios en consola y sin scroll horizontal a 375 px |
| Mapas en uso | `createMapa` (Dev 2) en `#/buscar`, mini mapa de `#/propiedad/:id` y vista mapa de `#/remates` (Dev 3); **mapa Leaflet propio** en el paso 2 de `#/publicar` (Dev 3) |
| Origen de los tiles | `tile.openstreetmap.org` **en dos lugares** (`mapa.js` y `publicar.js`), sin capa satelital |

**Problema detectado:** los servidores de OpenStreetMap tienen una política de uso que **no permite** su uso intensivo en producción (riesgo R-12), no hay vista satelital (clave para **terrenos** y para que quien publica ubique su lote) y la URL del tile está duplicada en dos archivos de dueños distintos.

---

## 2. Decisión

**Los mapas de Inmobo.bo usan los mapas base de ESRI (ArcGIS) a través de [Esri Leaflet](https://developers.arcgis.com/esri-leaflet/)**, el plugin oficial de Esri para Leaflet.

- Se **mantiene Leaflet**: el contrato A-3 (`createMapa → { map, … }`, con `map` = `L.Map`) **no cambia**, ni los pines `L.divIcon`, ni el agrupamiento, ni `dispose()`.
- Se agrega la dependencia `esri-leaflet` (`^3.0.19`) y se reemplaza **solo la capa de tiles**.
- Toda la configuración de ESRI vive en **un único módulo nuevo** `src/components/basemapEsri.js` (dueño: **Dev 2**), que consumen `mapa.js` y `publicar.js`. No vuelve a aparecer una URL de tiles fuera de ese módulo.

### 2.1 Mapas base disponibles

| Id | Servicio ArcGIS (MapServer) | Uso recomendado |
|---|---|---|
| `calles` (por defecto) | `World_Street_Map` | Búsqueda general, ficha, remates |
| `satelite` | `World_Imagery` + etiquetas `Reference/World_Boundaries_and_Places` | **Terrenos**, ubicar el lote al publicar |
| `topografico` | `World_Topo_Map` | Terrenos rurales y zonas de pendiente (La Paz, Cochabamba) |

El usuario cambia de mapa base con el control de capas de Leaflet (arriba a la izquierda, debajo del zoom: arriba a la derecha ya están la leyenda y "Buscar al mover el mapa" de `#/buscar`), con nombres en español: **Calles · Satélite · Topográfico**.

### 2.2 Alternativas evaluadas

| Alternativa | Por qué no (por ahora) |
|---|---|
| **ArcGIS Maps SDK for JavaScript** (`@arcgis/core`) | Reescribe `mapa.js`, rompe el contrato A-3 (`map` deja de ser `L.Map`) y obliga a Dev 3 a rehacer remates y publicar a 2 semanas de la Review. Pesa varios MB. Queda como candidata para la vista 3D de ciudad en sprints futuros. |
| **Esri Leaflet Vector** (`esri-leaflet-vector`, mapas base vectoriales) | Exige API key de ArcGIS desde el primer request. Se planifica para el Sprint 2 (HU nueva, ver sección 6). |
| Seguir con OpenStreetMap | Política de uso de los tiles públicos, sin satélite. |

### 2.3 Licencia, atribución y API key

- La atribución **"Powered by Esri"** la agrega `basemapEsri.js` (Esri Leaflet solo agrega el copyright de cada servicio cuando carga sus metadatos). **Está prohibido ocultarla** (CSS o `attributionControl: false`). Se revisa en el PR (nuevo punto de DoD-8 bis, sección 5).
- En desarrollo y en la demo los servicios raster de `services.arcgisonline.com` funcionan **sin key**.
- Para **producción** se necesita una cuenta de **ArcGIS Location Platform** y una API key con permiso de *basemaps*. El módulo la lee de `import.meta.env.VITE_ARCGIS_API_KEY` (archivo `.env.local`, **nunca** commiteado). Si no existe, funciona igual sin key. Acción del PO: crear la cuenta antes del lanzamiento (Sprint 3).

---

## 3. Adenda de contratos A-6 (aditiva, aprobada por el SM)

### A-6.1 · Módulo nuevo `src/components/basemapEsri.js` (Dev 2 provee → Dev 2 y Dev 3 consumen)
```js
export const BASEMAPS_ESRI   // { calles: { nombre, … }, satelite: { … }, topografico: { … } }

agregarBasemapEsri(map /* L.Map */, {
  inicial = 'calles',   // 'calles' | 'satelite' | 'topografico'
  selector = true,      // agrega L.control.layers con los 3 mapas base en español
}) → { setBasemap(id), getBasemap() → id, dispose() }
```
- `dispose()` saca las capas y el control; `map.remove()` sigue siendo responsabilidad de quien creó el mapa.
- Un id desconocido cae a `calles` (nunca lanza error).

### A-6.2 · Extensión aditiva de `createMapa` (Dev 2)
```js
createMapa(container, {
  …contrato A-3…,
  basemap = 'calles',        // + opcional: mapa base inicial
  selectorBasemap = true,    // + opcional: mostrar el control Calles/Satélite/Topográfico
}) → { …API de A-3…, setBasemap(id) }   // + setBasemap
```
Un llamador que no pasa estas opciones obtiene el mapa de calles de ESRI con el selector: **ningún consumidor está obligado a cambiar**.

---

## 4. Tareas por dev

### Dev 2 — Mapa y búsqueda (3 SP, prioridad alta: es dependencia de Dev 3)
- [x] `npm i esri-leaflet@^3.0.19` (el cambio de `package.json` va en el mismo PR, con etiqueta `contrato`).
- [x] Crear `src/components/basemapEsri.js` con la firma de A-6.1 (`tiledMapLayer` de Esri Leaflet; etiquetas sobre el satélite; `token` si hay `VITE_ARCGIS_API_KEY`).
- [x] `mapa.js`: quitar `TILE_URL`/`ATRIBUCION` de OSM y usar `agregarBasemapEsri`; opciones `basemap` y `selectorBasemap`; `setBasemap` en la API; `dispose()` libera el basemap.
- [x] `buscar.js`: con el filtro `tipo=terreno`, el mapa base inicial es **Satélite**.
- [x] `propiedad.js`: en la ficha de un **terreno**, el mini mapa abre en **Satélite**.
- [x] Control de capas usable con teclado y de al menos 44×44 px en móvil (DoD-3/DoD-7).

### Dev 3 — Marketplaces (1 SP, depende de A-6.1)
- [x] `publicar.js`: reemplazar el `L.tileLayer` de OSM por `agregarBasemapEsri(map, { inicial })` con `inicial = 'satelite'` si el tipo es terreno y `'calles'` en los demás. Liberar con `dispose()` antes de `map.remove()`.
- [x] `remates.js`: **sin cambios de código** (usa `createMapa`, hereda ESRI). Verificar la vista mapa.

### Corrección encontrada al integrar (Dev 2, `buscar.js`)
- [x] Al salir de `#/buscar` justo después de usar el selector de mapa base, `mapa.dispose()` → `map.stop()` emitía un `moveend` que programaba "buscar en la zona" sobre un mapa ya destruido (`TypeError: … '_leaflet_pos'`). El bug existía antes (cualquier clic en el mapa antes de salir), el selector solo lo hizo visible. Ahora la limpieza marca la página como saliendo antes de destruir el mapa.

### Dev 1 — Three.js
- Sin tareas. Si en el futuro el hero o el selector 3D muestran un mapa, deben usar `basemapEsri.js`.

---

## 5. Criterios de aceptación y DoD

- [x] `grep -rn "openstreetmap" src` no devuelve resultados.
- [x] Las 4 vistas con mapa (`#/buscar`, mini mapa de la ficha, `#/remates?vista=mapa`, paso 2 de `#/publicar`) muestran tiles de ESRI y la atribución **"Powered by Esri"** visible.
- [x] El selector Calles / Satélite / Topográfico funciona en las 4 vistas y con teclado.
- [x] `#/buscar?tipo=terreno` y la ficha de un terreno abren en Satélite.
- [x] DoD-4: navegar 10 veces entre `#/buscar` y `#/propiedad/:id` sin acumular capas ni controles (el heap vuelve a su nivel).
- [x] DoD-2: los errores de red de tiles (sin conexión) no rompen la página; no hay errores propios en consola.
- [x] **DoD-8 bis (nuevo):** ningún PR oculta la atribución de Esri ni commitea una API key.

---

### 5.1 Verificación (SM, 2026-12-04)
| Vista | Mapa base inicial | Servicios ArcGIS pedidos | "Powered by Esri" | Selector |
|---|---|---|:-:|:-:|
| `#/buscar` | Calles | `World_Street_Map` | ✅ | ✅ |
| `#/buscar?tipo=terreno` | Satélite | `World_Imagery` + `World_Boundaries_and_Places` | ✅ | ✅ |
| `#/remates?vista=mapa` | Calles | `World_Street_Map` | ✅ | ✅ |
| Ficha de un terreno (`#/propiedad/p2`) | Satélite | `World_Imagery` + etiquetas | ✅ | ✅ |
| `#/publicar`, paso 2, terreno | Satélite | `World_Imagery` + etiquetas | ✅ | ✅ |
| `#/buscar` → elegir Topográfico | Topográfico | `World_Topo_Map` | ✅ | ✅ |

- `npm run build` en verde; 12 rutas a 1280 y 375 px sin errores propios ni scroll horizontal.
- 10 navegaciones `#/buscar` ↔ ficha: queda 1 solo mapa y 1 solo selector (DoD-4); sin errores en consola.
- `grep -rn openstreetmap src` → sin resultados.
- **Pendiente de validar con red real (demo):** la descarga de los tiles. El entorno de CI no tiene salida a `services.arcgisonline.com`, así que ahí se verificaron las URLs pedidas, no las imágenes.

## 6. Impacto en el backlog y riesgos

- **R-12** (tiles de OSM con límite de uso) → se **cierra** con esta decisión y se reemplaza por **R-13**: *"Servicios de ArcGIS sin key en producción"* · Probabilidad baja · Impacto medio · Mitigación: API key de ArcGIS Location Platform antes del lanzamiento (PO, Sprint 3).
- **HU nueva para el Sprint 2 (PO):** *"Mapas base vectoriales de ESRI con estilo propio de Inmobo"* (`esri-leaflet-vector`, requiere key) y evaluación de capas de catastro municipal publicadas como servicios ArcGIS (La Paz, Santa Cruz).
- Capacidad: 4 SP sobre el sprint; se absorben con el recorte **R4** ya previsto (bottom sheet de HU-07 en móvil → Sprint 2) si el *checkpoint* lo exige.

---

## 7. Mensaje del SM al equipo (canal del equipo)

> **@Dev 2 @Dev 3** — Decisión tomada con el PO: los mapas pasan a **ESRI (ArcGIS) con Esri Leaflet**. No cambiamos Leaflet ni el contrato de `createMapa`; solo la capa base, que se centraliza en `src/components/basemapEsri.js` (adenda **A-6** en `docs/scrum/04-decision-mapas-esri.md`).
> **Dev 2:** creas `basemapEsri.js`, lo conectas en `mapa.js` y pones Satélite por defecto para terrenos en la búsqueda y la ficha. Es dependencia de Dev 3: subilo primero.
> **Dev 3:** cuando esté en `main`, cambias el `L.tileLayer` de OSM del paso 2 de `publicar.js` por `agregarBasemapEsri` (Satélite si es terreno). Remates no se toca.
> Regla nueva: **no se oculta "Powered by Esri" y no se commitean keys**. Dudas en la daily de mañana.
