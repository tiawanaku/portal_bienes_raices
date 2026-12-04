# 02 — Sprint 1 Planning: Inmobo.bo

> Autor: Scrum Master · Fecha: 2026-12-03 · Sprint 1: **lunes 2026-12-07 → viernes 2026-12-18** (10 días hábiles)
> Entradas: `docs/01-investigacion.md`, `docs/scrum/00-vision-producto.md`, `docs/scrum/01-product-backlog.md` (PO), `docs/scrum/contratos-tecnicos.md` (obligatorio).
> Ceremonias, Definition of Done técnica y convenciones de Git: `docs/scrum/03-ceremonias.md`.
>
> **Días del sprint:** D1 lun 7 · D2 mar 8 · D3 mié 9 · D4 jue 10 · D5 vie 11 · D6 lun 14 · D7 mar 15 · D8 mié 16 · D9 jue 17 (*code freeze* 18:00) · D10 vie 18 (Review y Retro, solo correcciones).

---

## 1. Objetivo del Sprint (Sprint Goal)

> **"MVP navegable completo".** Al cierre del sprint, con datos mock y sin backend, un usuario puede recorrer Inmobo.bo de punta a punta: entra por un home con hero 3D, elige una casa, un departamento o un terreno **con clic en el mapa**, ve su ficha con **tour 360° y video**, explora **remates** judiciales y bancarios, **publica** su inmueble (venta, alquiler o anticrético), recorre las **constructoras** y el **edificio 3D** de sus proyectos, usa el simulador de crédito y la calculadora de anticrético, guarda favoritos y agenda una visita.

Se considera cumplido si en la Sprint Review se demuestran los **6 requisitos del cliente** de la matriz del backlog (sección 5) sobre `main`, con `npm run build` en verde y sin errores en la consola en las 10 rutas.

---

## 2. Capacidad y compromiso

| Concepto | Valor |
|---|---|
| Equipo | 3 devs (Dev 1 Three.js, Dev 2 Mapa y búsqueda, Dev 3 Marketplaces) + PO + SM |
| Días hábiles | 10 (7–18 de diciembre de 2026) |
| Tiempo en ceremonias y revisión de PRs | ≈ 1 día por dev |
| Capacidad estimada | 9 días × 3 devs × ~3 SP/día (referencia del backlog: 3 SP ≈ 1 día-persona) ≈ **81 SP** |
| Compromiso pedido por el PO (Must S1) | **99 SP** |
| Stretch (Should S1) | **12 SP** |

**Alerta del SM (transparencia):** el backlog suponía 3 *parejas* de desarrollo y el equipo real es de **3 devs**. El compromiso de 99 SP supera la capacidad estimada en ~18 SP. Se acuerda con el PO lo siguiente:

1. El **Sprint Goal** se mantiene; el compromiso es el objetivo, no cada detalle de cada historia.
2. Las 12 SP de stretch **no se tocan** hasta que todas las Must del dev estén en `main` (ver sección 7).
3. **Plan de recorte dentro de las Must**, preacordado y aplicado solo si el *checkpoint* del día 5 (viernes 11) lo exige. Ninguno rompe el Sprint Goal:

| # | Recorte (en este orden) | SP liberados | Dev |
|---|---|:-:|---|
| R1 | HU-01 sin *scrollytelling* por bloques: una sola escena con órbita lenta y los 4 bloques de texto con CTA (lo que el PO ya había previsto) | 3 | Dev 1 |
| R2 | HU-32: la grúa y los pisos en *wireframe* pasan al Sprint 2 (se mantienen los estados y el clic) | 1 | Dev 1 |
| R3 | HU-20: la vista "Mapa" de remates pasa al Sprint 2 (queda la lista) | 1 | Dev 3 |
| R4 | HU-07: en móvil se usa el mismo popup en vez de la *bottom sheet* | 1 | Dev 2 |
| R5 | HU-16: la "filmación" mock pasa a ser un recorrido animado más simple (fundido entre ambientes con paneo); el modo 360° se mantiene | 1 | Dev 1 |
| R6 | HU-36: la tabla de amortización y el gráfico pasan al Sprint 2 (se mantienen el cálculo y los presets) | 1 | Dev 3 |

4. **Traspaso de un paquete completo** (sin coedición): si en el *checkpoint* del día 6 (lunes 14) Dev 3 va atrasado y Dev 1 va adelantado, `src/pages/herramientas.js` (HU-36, HU-37, HU-38: 9 SP sin dependencias con nadie) **pasa entero** a Dev 1. El SM lo registra en el tablero y desde ese momento Dev 3 ya no toca ese archivo.

---

## 3. Reglas de trabajo en paralelo (no negociables)

1. **Propiedad de archivos.** Cada archivo tiene un único dueño (tabla de la sección 4). **Nadie edita archivos de otro equipo**, ni siquiera "un cambio chiquito". Si necesitas algo de otro archivo, lo pides en la daily o por el canal del equipo y el dueño lo hace.
2. **Los contratos de `contratos-tecnicos.md` se respetan tal cual.** No se cambian nombres ni firmas. Las extensiones de la sección 5 de este documento son **opcionales y aditivas**: un llamador que use solo el contrato original sigue funcionando.
3. **`src/data/store.js` y `src/components/ui.js` son del SM.** Solo se aceptan cambios **aditivos** (funciones o exportaciones **nuevas**); nunca se modifica ni se borra una función existente. Todo PR que toque estos archivos lleva la etiqueta `contrato` y necesita la aprobación del SM.
4. **`src/main.js`, `index.html` y `src/styles/base.css` son del SM** y no se tocan en este sprint (no hace falta: el router y las rutas ya existen). Si alguien necesita un token de estilo nuevo, lo define en el CSS de su página.
5. **CSS por página o módulo:** cada dev importa su propio `src/styles/<archivo>.css` desde su módulo. Las clases nuevas llevan el prefijo de la página (`.buscar-…`, `.remate-…`, `.v360-…`) para evitar choques.
6. **Stub primero:** todo módulo que otro dev consume se publica en `main` el **día 1** con la firma real y un comportamiento mínimo (placeholder) para que el consumidor integre desde el primer día. Después se mejora por dentro sin cambiar la firma.
7. **Integración continua:** cada dev hace *rebase* sobre `main` al menos una vez al día y mergea PRs pequeños (≤ 400 líneas). `main` siempre compila.

---

## 4. Propiedad de archivos

| Dev | Archivos que le pertenecen (crea y edita) |
|---|---|
| **Dev 1 — Three.js** | `src/three/viewer360.js`, `src/three/building3d.js`, `src/three/cityHero.js`, `src/three/webgl.js` (nuevo), `src/three/filmacion.js` (nuevo), `src/pages/home.js`, `src/pages/favoritos.js`, `src/styles/home.css`, `src/styles/favoritos.css`, `src/styles/viewer360.css`, `src/styles/building3d.css` |
| **Dev 2 — Mapa y búsqueda** | `src/pages/buscar.js`, `src/pages/propiedad.js`, `src/components/mapa.js` (nuevo), `src/components/visitaModal.js` (nuevo), `src/styles/buscar.css`, `src/styles/propiedad.css`, `src/styles/mapa.css` |
| **Dev 3 — Marketplaces** | `src/pages/remates.js`, `src/pages/marketplace.js`, `src/pages/publicar.js`, `src/pages/constructoras.js`, `src/pages/constructora.js`, `src/pages/herramientas.js`, `src/styles/` de cada una (`remates.css`, `marketplace.css`, `publicar.css`, `constructoras.css`, `constructora.css`, `herramientas.css`) |
| **SM** | `src/data/store.js`, `src/data/ciudades.js`, `src/components/ui.js`, `src/main.js`, `index.html`, `src/styles/base.css`, `docs/scrum/*` |

> **Nota de consistencia:** el backlog sugería los nombres `heroCity.js` y `buildingView.js` con una función genérica `create()`. **Mandan los contratos técnicos:** `cityHero.js` → `createCityHero`, `building3d.js` → `createBuilding3D`, `viewer360.js` → `createViewer360`.

---

## 5. Adenda de contratos (extensiones aditivas aprobadas en esta Planning)

Las historias piden cosas que el contrato original no cubre (hotspots, video 360° desde un stream, unidades reservadas, filtro por tipología, fallback sin WebGL, un mapa reutilizable). Para no bloquear a nadie, se aprueban estas **extensiones opcionales**. Ninguna cambia una firma existente.

### A-1 · `createViewer360` (Dev 1 provee → Dev 2 consume)
```js
createViewer360(container, {
  panorama: { titulo, seed?, url?, videoUrl?, videoEl? },  // + videoEl: HTMLVideoElement ya reproduciendo (stream de canvas)
  autoRotate = true,          // + opcional; se fuerza a false con prefers-reduced-motion
  onHotspot,                  // + opcional: () => void. Se llama al hacer clic en la flecha de la puerta
}) → { setPanorama(panorama), dispose() }
```
- Prioridad de la fuente: `videoEl` > `videoUrl` > `url` > `seed` (procedural).
- `setPanorama` hace el fundido (≤ 400 ms) y libera la textura anterior. El **selector de ambientes lo dibuja la página** (Dev 2), que decide cuál es el "siguiente" ambiente cuando llega `onHotspot`.
- Sin WebGL: el módulo pinta dentro de `container` el mensaje "Tu dispositivo no soporta la vista 3D" y devuelve la misma API sin efecto (`setPanorama` y `dispose` no fallan).

### A-2 · `createBuilding3D` (Dev 1 provee → Dev 3 consume)
```js
createBuilding3D(container, {
  pisos, unidadesPorPiso = 4, vendidas /* Set<"piso-unidad"> */, color, onSelect,
  reservadas,      // + opcional: Set<"piso-unidad">
  avanceObra,      // + opcional: 0–100
  enConstruccion,  // + opcional: boolean → pisos sobre el avance en wireframe + grúa
  etiquetas,       // + opcional: Map<"piso-unidad", string> con la tipología (p. ej. "2 dormitorios")
}) → { dispose(), setFiltro(predicado | null) }   // + setFiltro: las unidades que no cumplen quedan translúcidas
```
- **Ids:** `"${piso}-${unidad}"`, con `piso` de 1 a `pisos` y `unidad` de 1 a `unidadesPorPiso`.
- `onSelect` recibe `{ piso, unidad, id, vendida }` **más** `estado: 'disponible' | 'reservada' | 'vendida'` y `etiqueta`.
- El cálculo determinista de vendidas, reservadas y tipologías lo hace **la página** (Dev 3), no el módulo ni el store.
- Sin WebGL: el módulo pinta el mensaje de fallback y devuelve la API sin efecto; la tabla de unidades la dibuja siempre la página (también es la alternativa accesible).

### A-3 · Módulos nuevos
| Módulo | Dueño | Firma | Consumidores |
|---|---|---|---|
| `src/three/webgl.js` | Dev 1 | `supportsWebGL() → boolean` (devuelve `false` si `?nowebgl=1` está en `location.search` o en la query del hash) · `prefersReducedMotion() → boolean` | Dev 1, Dev 2, Dev 3 |
| `src/three/filmacion.js` | Dev 1 | `createFilmacion({ seed, ambientes: string[] }) → { video: HTMLVideoElement, play(), pause(), dispose() }` — canvas animado → `canvas.captureStream()` → `video.srcObject`, sin sonido | Dev 2 (pestaña Video y `videoEl` del visor) |
| `src/components/mapa.js` | Dev 2 | `createMapa(container, { centro?: {lat,lng}, zoom?, propiedades, onSelect?(p), claseDePin?(p) }) → { map, setPropiedades(lista), resaltar(id \| null), ajustar(), dispose() }` — pines `L.divIcon` con precio corto; `dispose()` llama a `map.remove()` | Dev 2, Dev 3 (vista mapa de remates) |
| `src/components/visitaModal.js` | Dev 2 | `abrirAgendarVisita(propiedad) → void` — modal de HU-41 completo | Dev 2 (ficha), Dev 3 (botón "Agendar visita" del edificio si HU-34 no entra) |

### A-4 · Funciones nuevas en `src/components/ui.js` (SM, PR #0, día 1)
Se agregan para evitar que dos devs escriban la misma lógica en paralelo. Son **solo aditivas**:
```js
normalizarCelularBO(texto) → '+591 7xxxxxxx' | null   // 8 dígitos que empiezan con 6 o 7 (HU-26, HU-41, HU-34)
waLink(telefono, mensaje) → 'https://wa.me/591XXXXXXXX?text=…'  // sin espacios ni '+', mensaje con encodeURIComponent
cuentaRegresiva(iso, ahora = Date.now()) → { texto: 'Faltan 3 d 04 h 12 min', vencido: boolean }  // HU-20, HU-21
formatPrecioCorto(precio) → '$us 95k' | 'Bs 3.500/mes'                                    // pines HU-06
```
`store.js` **no cambia** en el Sprint 1 (`getVisitas()` de HU-42 queda para el Sprint 2).

### A-6 · Mapas base de ESRI (agregada el 2026-12-04)
Ver `docs/scrum/04-decision-mapas-esri.md`: módulo nuevo `src/components/basemapEsri.js` (Dev 2) con `agregarBasemapEsri(map, { inicial, selector }) → { setBasemap, getBasemap, dispose }` y opciones aditivas `basemap` y `selectorBasemap` en `createMapa` (+ `api.setBasemap`). Reemplaza los tiles de OpenStreetMap en `mapa.js` y `publicar.js`.

### A-5 · Datos y parámetros de URL entre páginas
- **Campo nuevo opcional en las publicaciones** (lo escribe Dev 3 vía `publicar()`, lo lee Dev 2 en la ficha): `documentacion: { folioReal: boolean, numeroFolio?: string, planoAprobado: boolean, impuestosAlDia: boolean }`. Si no existe, la ficha muestra "A confirmar con el propietario".
- **Video 360°:** un elemento de `media.videos` puede traer `tipo: '360'`.
- **Ciudad en la URL:** siempre el `nombre` exacto de `CIUDADES` codificado (p. ej. `Santa%20Cruz%20de%20la%20Sierra`), porque `buscar()` compara por igualdad.

| Ruta | Parámetros | Quién los envía | Quién los lee |
|---|---|---|---|
| `#/buscar` | `operacion, tipo, ciudad, q, precioMin, precioMax, moneda (USD\|BOB), dorm` | Home (Dev 1), header/footer, leyenda | Dev 2 |
| `#/herramientas` | `h=credito&precio=&moneda=USD\|BOB` · `h=anticretico&monto=` · `h=conversor` | Ficha (Dev 2) | Dev 3 |
| `#/publicar` | `operacion=venta\|alquiler\|anticretico` | Marketplace (Dev 3) | Dev 3 |
| `#/remates` | `tipo=judicial\|bancario, ciudad, inmueble, vista=lista\|mapa` | Home (Dev 1, stretch) | Dev 3 |
| `#/constructora/:id` | `proyecto=<id de propiedad>` | Dev 3 | Dev 3 |
| `#/marketplace` | `operacion=venta\|alquiler\|anticretico` | Dev 3 | Dev 3 |

---

## 6. Sprint Backlog

Leyenda: SP entre paréntesis = parte de la historia que hace ese dev. Las tareas son concretas y verificables; marcar `[x]` al terminar.

### 6.0 PR #0 — Base del sprint (SM, lunes 7 antes de las 12:00)
`npm run build` hoy **falla** porque `main.js` importa 10 páginas que todavía no existen. Antes de que nadie abra ramas:
- [ ] Crear los 10 archivos de `src/pages/*.js` como *stubs* (`render()` que pinta el título de la sección en español) para que `npm run build` pase.
- [ ] Agregar a `ui.js` las 4 funciones de la adenda A-4, con ejemplos en un comentario.
- [ ] Verificar `npm run build` en verde y mergear a `main`. A partir de aquí cada dev reemplaza **sus** stubs.

---

### 6.1 Dev 1 — Three.js (29 SP Must + 3 SP stretch)

#### Día 1 · Stubs de contrato (parte de HU-04, HU-15, HU-32)
- [x] `src/three/webgl.js`: `supportsWebGL()` (prueba `canvas.getContext('webgl2') || 'webgl'` y respeta `?nowebgl=1`) y `prefersReducedMotion()`.
- [x] `viewer360.js`, `building3d.js`, `cityHero.js` y `filmacion.js` con la **firma completa** de los contratos + adenda, un placeholder visible y un `dispose()` que no falla. Merge a `main` el día 1.

#### HU-15 · Tour virtual 360° — visor (6 de 8 SP) — Must
- [x] Escena: `PerspectiveCamera` en el origen, `SphereGeometry(500, 60, 40)` con `geometry.scale(-1, 1, 1)`, `MeshBasicMaterial` con textura equirectangular (`SRGBColorSpace`).
- [x] Generador procedural determinista en canvas 2048×1024 a partir de `seed` y `titulo` (paredes, piso de parquet o cerámica, ventana con montañas, puerta). La misma semilla produce la misma imagen; usar un PRNG propio (mulberry32), no `Math.random`.
- [x] Carga por `url` con `TextureLoader`; mientras carga, mostrar el procedural de baja resolución (meta: primera imagen < 2 s).
- [x] Controles: arrastre con *pointer events* (yaw libre, pitch ±85°), rueda y pellizco → FOV de 30° a 90°, flechas del teclado; `tabindex="0"` y `aria-label="Vista 360° de <titulo>. Usa las flechas para girar"`.
- [x] Rotación automática lenta hasta la primera interacción; desactivada con `prefersReducedMotion()`.
- [x] Hotspot: un *sprite* de flecha en la puerta; `Raycaster` en clic/tap → `onHotspot()`; también accesible con un botón "Siguiente ambiente" superpuesto.
- [x] `setPanorama()`: fundido ≤ 400 ms (opacidad de una segunda esfera o *overlay*) y `texture.dispose()` de la anterior.
- [x] Reglas del contrato: `setPixelRatio(Math.min(devicePixelRatio, 2))`, `ResizeObserver`, pausa con `IntersectionObserver` y `visibilitychange`.
- [x] `dispose()`: `cancelAnimationFrame`, `geometry/material/texture.dispose()`, `renderer.dispose()`, `renderer.forceContextLoss()`, quitar listeners y observers, vaciar el contenedor.
- [x] Fallback sin WebGL (A-1).

#### HU-32 · Vista 3D del edificio — motor (5 de 8 SP) — Must
- [x] Lote + losas por piso + 4 volúmenes de unidad por piso; `HemisphereLight` + `DirectionalLight` con sombras suaves (`PCFSoftShadowMap`, mapa ≤ 1024).
- [x] Colores por estado: disponible verde, reservada ámbar, vendida gris; **compartir geometría** entre unidades e `InstancedMesh` o materiales por estado (meta: ≥ 30 FPS con 18 pisos / 72 unidades a CPU 4×).
- [x] Órbita propia o `OrbitControls` (de `three/examples/jsm`) con límites de distancia y ángulo polar; zoom limitado.
- [x] *Hover* resalta la unidad (emisivo); clic con `Raycaster` → `onSelect({piso, unidad, id, vendida, estado, etiqueta})`.
- [x] `setFiltro(pred)`: las unidades que no cumplen quedan con `opacity 0.15` y `transparent: true`.
- [x] `enConstruccion` + `avanceObra`: pisos por encima del avance en `wireframe` y una grúa simple (cajas). *(Recorte R2 si hace falta.)*
- [x] Resize, pausa fuera de pantalla, `dispose()` completo, fallback sin WebGL (A-2).

#### HU-16 · Filmaciones — fuente y textura de video (3 de 5 SP) — Must
- [x] `filmacion.js`: canvas 1280×720 animado (cámara que avanza por los ambientes con la misma semilla) → `captureStream(30)` → `video.srcObject`, `muted`, `playsInline`; `play()`, `pause()` y `dispose()` (detiene los *tracks* y el rAF).
- [x] En `viewer360.js`, si llega `videoEl` o `videoUrl`, usar `THREE.VideoTexture` con los mismos controles; liberar la textura en `setPanorama` y `dispose`.
- [x] Entregar a Dev 2 **a más tardar el día 6** (lunes 14); el stub existe desde el día 1.

#### HU-40 · Favoritos (2 SP) — Must
- [x] `favoritos.js`: `getFavoritos()` → `getPropiedad()` → grilla `.grid-cards` de `propertyCard`, ignorando los ids que ya no existen.
- [x] Al quitar el corazón en esta página, la tarjeta desaparece sin recargar (escuchar el clic en `.fav-btn` desde el contenedor, después del *toggle* de `propertyCard`).
- [x] Estado vacío: "Aún no guardaste inmuebles" + enlace "Explorar en el mapa" → `#/buscar`.
- [x] El contador del header **no entra** (tocaría `index.html`); se anota para el Sprint 2.

#### HU-02 · Buscador del home (3 SP) — Must
- [x] Pestañas Comprar / Alquilar / Anticrético / Proyectos / Remates con `role="tablist"`, `role="tab"`, `aria-selected` y navegación con flechas.
- [x] Selector de tipo (desde `TIPO_LABEL`, con "Todos"), selector de ciudad (10 capitales de `CIUDADES`, valor = `nombre` exacto) y campo de zona → `q`.
- [x] "Buscar" navega a `#/buscar?…` solo con los parámetros llenos (`URLSearchParams`); Remates → `#/remates`, Proyectos → `#/constructoras`.
- [x] El buscador se superpone al hero y en 375 px queda debajo del canvas sin tapar el CTA.

#### HU-01 · Hero 3D *low-poly* con *scrollytelling* (8 SP) — Must
- [x] `cityHero.js`: ciudad procedural (manzanas con casas, edificios, terrenos con cerco), silueta del Illimani, `scene.fog` del color del fondo. Geometrías fusionadas o `InstancedMesh` para pocas *draw calls*.
- [x] 4 encuadres de cámara (Comprar, Anticrético, Remates con edificio resaltado en rojo y un cartel, Constructoras con torre en obra y grúa); `setStep(i)` interpola posición y objetivo con `lerp` en el loop.
- [x] `home.js`: 4 bloques de texto con CTA (`#/buscar?operacion=venta`, `#/buscar?operacion=anticretico`, `#/remates`, `#/constructoras`); `IntersectionObserver` → `setStep(i)`.
- [x] Con `prefersReducedMotion()` el cambio de encuadre es instantáneo (sin `lerp`).
- [x] Canvas ≥ 70vh, pixel ratio ≤ 2, resize, pausa fuera de pantalla o con la pestaña oculta, `dispose()` llamado desde la función de limpieza de `home.js`.
- [ ] Medir ≥ 30 FPS a CPU 4×. *(Recorte R1 si hace falta.)*

#### HU-04 · Fallback sin WebGL y movimiento reducido (2 SP) — Must
- [x] Home sin WebGL (`?nowebgl=1`): degradado estático con la silueta de la ciudad en CSS/SVG, mismos textos y CTA, sin errores en la consola.
- [x] Verificar el fallback del visor y del edificio con `?nowebgl=1` en `#/propiedad/:id` y `#/constructora/:id` junto con Dev 2 y Dev 3.
- [ ] Verificar `prefers-reduced-motion` (DevTools > Rendering) en el hero y el visor.

#### Stretch · HU-03 · Secciones destacadas en el home (3 SP)
- [x] "Destacados" (hasta 8 con `destacado`), "Remates que se vienen" (4 más próximos en el futuro, `formatFecha`), "Proyectos en preventa" (4) con el nombre de la constructora; "Ver todos" en cada sección.

**Orden sugerido Dev 1:** stubs (D1) → HU-15 visor (D1–D3) → HU-32 motor (D3–D5) → HU-16 filmación + VideoTexture (D5–D6) → HU-40 (D6) → HU-02 (D6–D7) → HU-01 (D7–D9) → HU-04 verificación cruzada (D9) → HU-03 stretch (solo si sobra tiempo antes del *code freeze*).
*Razón:* lo primero es lo que **desbloquea a otros** (visor → Dev 2, edificio → Dev 3). El hero es solo de Dev 1 y puede ir al final.

---

### 6.2 Dev 2 — Mapa y búsqueda (33 SP Must + 3 SP stretch)

#### Día 1–2 · `src/components/mapa.js` (parte de HU-06)
- [x] Stub con la firma de A-3 en `main` el día 1 (aunque solo pinte el mapa base) para que Dev 3 pueda integrarlo.
- [x] Mapa Leaflet con mapas base de **ESRI** (A-6; antes OSM), atribución "Powered by Esri" visible, pines `L.divIcon` con `formatPrecioCorto`, `setPropiedades`, `resaltar`, `ajustar` (`fitBounds`) y `dispose()` → `map.remove()`.

#### HU-06 · Mapa con pines de precio y lista sincronizada (8 SP) — Must
- [x] Layout: lista 40 % / mapa 60 % en escritorio; en ≤ 768 px un conmutador "Lista / Mapa" fijo abajo.
- [x] Centro: `CIUDADES` (zoom 13) si viene `ciudad`; si no, `fitBounds` a los resultados.
- [x] Hover en la tarjeta ↔ pin `.active` con z-index arriba (en ambos sentidos).
- [x] Contador "N inmuebles encontrados".
- [x] Fluidez con > 50 pines: reducir el ícono según el zoom o un cluster simple por cuadrícula (sin dependencias nuevas).
- [x] Función de limpieza de `buscar.js` que llama a `mapa.dispose()`.

#### HU-11 · Pines por tipo y leyenda (2 SP) — Must
- [x] Ícono o color por `tipo` + borde por operación (remate rojo, proyecto con el color de la constructora).
- [x] Leyenda fija; clic en un tipo → actualiza el filtro `tipo` (HU-08).

#### HU-07 · Seleccionar con clic en el mapa (3 SP) — Must
- [x] Popup con `thumbnail`, tipo, operación, `formatPrecio` + `formatPrecioAlterno`, zona, `specs()` y "Ver ficha" → `#/propiedad/:id`. Todo el texto con `esc()`.
- [x] La tarjeta correspondiente hace `scrollIntoView` y queda resaltada.
- [x] Móvil: *bottom sheet* en vez de popup. *(Recorte R4 si hace falta.)*
- [x] Pines accesibles: `keyboard: true`, `title`/`alt`, Enter abre el resumen.

#### HU-08 · Filtros sincronizados con la URL (5 SP) — Must
- [x] Filtros: operación, tipo, ciudad, precio mín./máx., moneda ($us/Bs), dormitorios 1+…4+, zona (`q`).
- [x] Bs → USD con `TIPO_CAMBIO` antes de llamar a `buscar()`.
- [x] URL ↔ estado con `history.replaceState` (sin disparar `hashchange` ni recrear el mapa); la misma URL en otra pestaña da el mismo resultado.
- [x] Se aplican los parámetros que vienen del home, el header y el footer (incluido `Santa Cruz de la Sierra`).
- [x] "Limpiar filtros" y estado vacío "No encontramos inmuebles con esos filtros" + sugerencia.

#### HU-14 · Ficha de propiedad completa (5 SP) — Must
- [x] Galería con `thumbnail(p, 960, 640)`, `badges()`, título, precio + equivalente, periodo para alquiler/anticrético y $us/m² para venta.
- [x] Ubicación (zona, ciudad, departamento, dirección), `specs()` completos (incluye parqueos y antigüedad), amenities y descripción.
- [x] Bloque "Documentación": usa `p.documentacion` (A-5) si existe; si no, "A confirmar con el propietario" (nunca "verificado"). En anticrético, la nota sobre Derechos Reales.
- [x] Mini mapa con `createMapa` y un pin; en móvil sin arrastre hasta tocarlo.
- [x] Tarjeta del publicador con su tipo, botón WhatsApp (`waLink`), "Agendar visita" (HU-41) y favorito (`toggleFavorito`, `aria-pressed`).
- [x] Si es proyecto: bloque con constructora, etapa, entrega, avance y tipologías + enlace a `#/constructora/<cid>?proyecto=<id>`.
- [x] Enlaces "Simular crédito" (venta) y "Calcular anticrético" (anticrético) con los parámetros de A-5.
- [x] Id inexistente: "Este inmueble ya no está disponible" + enlace a `#/buscar`.

#### HU-15 · Tour 360° — integración en la ficha (2 de 8 SP) — Must
- [x] Pestañas "Fotos / Tour 360° / Video" (`role="tab"`); el bloque 360° solo aparece si `media.panoramas360.length > 0`.
- [x] Selector de ambientes (botones) → `viewer.setPanorama()`; `onHotspot` → siguiente ambiente.
- [x] Crear el visor solo al abrir la pestaña (carga diferida) y llamar a `viewer.dispose()` al cambiar de pestaña y en la limpieza de la página.

#### HU-16 · Filmaciones — pestaña Video (2 de 5 SP) — Must
- [x] Si `video.url` existe: `<video controls playsinline preload="metadata" poster="thumbnail">`. Si está vacía: `createFilmacion({seed, ambientes})` con botones propios Reproducir/Pausa.
- [x] Conmutador "Ver en 360°" (o `tipo: '360'`) → visor con `panorama.videoEl`.
- [x] Nunca autoplay con sonido; pausa al cambiar de pestaña o ruta; `dispose()` de la filmación y del visor.

#### HU-41 · Agendar visita (3 SP) — Must
- [x] `visitaModal.js` con `openModal`: nombre, celular (`normalizarCelularBO`), fecha (de mañana a +30 días con `min`/`max`), franja mañana/tarde, modalidad Presencial / Virtual.
- [x] Errores junto al campo con `aria-invalid` y foco en el primero.
- [x] Confirmar → `agendarVisita(...)` → `toast("Visita solicitada para el <fecha>")` → enlace de WhatsApp al publicador.
- [x] Publicar en `main` **a más tardar el día 6** (Dev 3 lo puede necesitar).

#### HU-21 · Bloque de remate en la ficha (3 SP) — Must
- [x] Bloque destacado antes de la descripción: tipo de remate, entidad, expediente, fecha y hora, `cuentaRegresiva` (intervalo de 60 s que se limpia al salir), precio base y garantía (`garantia % × precioBase`) en $us y Bs.
- [x] Checklist de requisitos y aviso "Información referencial…".
- [x] El botón "Agendar visita" se reemplaza por "Consultar al juzgado / entidad" (`waLink` si hay teléfono; si no, los datos de contacto).

#### Stretch · HU-09 · Buscar en la zona visible (3 SP)
- [x] Casilla "Buscar al mover el mapa" (activa en escritorio); `moveend` con debounce de 300 ms → `buscar({...filtros, bounds})`; botón "Buscar en esta zona" si está desactivada.

**Orden sugerido Dev 2:** `mapa.js` (D1–D2) → HU-06 (D2–D3) → HU-11 (D4) → HU-07 (D4) → HU-08 (D5) → HU-14 (D6) → HU-41 (D6–D7) → HU-15 integración (D7) → HU-21 (D8) → HU-16 pestaña Video (D8–D9) → HU-09 stretch (solo si sobra tiempo antes del *code freeze*).
*Razón:* el mapa es la puerta de entrada del producto y el requisito n.º 1 del cliente; la ficha integra el visor cuando Dev 1 ya lo tiene estable (D3+).

---

### 6.3 Dev 3 — Marketplaces (37 SP Must + 6 SP stretch)

#### HU-25 · Asistente para publicar con ubicación por clic (8 SP) — Must
- [x] Asistente de 4 pasos con barra de progreso (`aria-valuenow`), "Atrás / Siguiente", letra ≥ 16 px y borrador en memoria entre pasos.
- [x] Paso 1: operación (venta / alquiler / anticrético) y tipo; con terreno, anticrético deshabilitado con explicación. `?operacion=` preselecciona.
- [x] Paso 2: ciudad (centra el mapa), zona (de `ciudades.js` + "Otra"), dirección; **mapa Leaflet propio** (no depende de `mapa.js`): un clic coloca un marcador arrastrable y guarda `lat/lng`. Sin marcador no se avanza. `map.remove()` en la limpieza.
- [x] Paso 3: características (se ocultan las que no aplican), amenities, precio + moneda (por defecto $us en venta/anticrético; Bs/mes en alquiler con `periodo: 'mes'`) y documentación (A-5).
- [x] Paso 4: nombre, celular, título y descripción (autogenerados si están vacíos) → vista previa (HU-26) → "Publicar".
- [x] `publicar(datos)` con el modelo `Propiedad` completo (incluye `ubicacion.departamento` desde `CIUDADES` y `caracteristicas.amenities: []`) → `toast("¡Tu aviso fue publicado!")` → `#/propiedad/<id>`.

#### HU-26 · Validaciones y vista previa (3 SP) — Must
- [x] Obligatorios: operación, tipo, ciudad, marcador, precio > 0, m² según el tipo, nombre, celular (`normalizarCelularBO`).
- [x] Mensajes en español claro junto al campo ("Ingresa el precio en $us"), `aria-invalid`, `aria-describedby` y foco en el primer error.
- [x] Vista previa con `propertyCard` + resumen con el precio en ambas monedas; todo con `esc()`.

#### HU-24 · Marketplace de particulares (3 SP) — Must
- [x] Pestañas Venta / Alquiler / Anticrético (`?operacion=`, Venta por defecto).
- [x] Solo `publicador.tipo === 'particular'`; `getMisPublicaciones()` primero con la etiqueta "Tu aviso".
- [x] Filtros de ciudad y tipo; CTA "Publicar gratis" → `#/publicar?operacion=<pestaña>`.
- [x] Texto sobre el anticrético + enlace a `#/herramientas?h=anticretico`.

#### HU-30 · Directorio de constructoras (3 SP) — Must
- [x] Grilla: iniciales sobre `color`, nombre, ciudad, fundada, entregados, descripción y proyectos activos (`getProyectos(id).length`).
- [x] Filtro por ciudad; sección "Todos los proyectos" filtrable por etapa; clic → `#/constructora/:id`.

#### HU-31 · Perfil de constructora (3 SP) — Must
- [x] Cabecera con indicadores (años en el mercado, entregados, activos).
- [x] Tarjetas de proyecto: zona, etapa, entrega, pisos, barra de avance y precio "desde" (tipología más barata, $us y Bs).
- [x] `?proyecto=<id>` abre el detalle en la misma página; enlace "Ver ficha" → `#/propiedad/:id`.
- [x] Id inexistente: "Constructora no encontrada" + enlace a `#/constructoras`.

#### HU-32 · Vista 3D del edificio — integración (3 de 8 SP) — Must
- [x] Generar de forma **determinista** desde el id del proyecto (PRNG con *seed* = hash del id): estado de cada unidad y su tipología; proporción de vendidas coherente con `avanceObra`.
- [x] Llamar a `createBuilding3D` con `vendidas`, `reservadas`, `etiquetas`, `avanceObra` y `enConstruccion` (A-2); `dispose()` al cerrar el detalle y en la limpieza.
- [x] Leyenda con color **y** texto o patrón; filtro por tipología (1/2/3 dormitorios) → `setFiltro`.
- [x] Panel de la unidad seleccionada: piso, unidad, tipología, m², precio "desde" en $us y Bs, estado y "Cotizar" (HU-34) o "Agendar visita" (`abrirAgendarVisita` de Dev 2) si HU-34 no entra.
- [x] Tabla piso × unidad con los estados (alternativa accesible y fallback sin WebGL).

#### HU-20 · Listado de remates (5 SP) — Must
- [x] `buscar({operacion: 'remate'})` ordenado por fecha; vencidos al final, en gris y con "Finalizado".
- [x] Filtros Todos / Judicial / Bancario (`remate.tipoRemate`), ciudad e inmueble, reflejados en la URL (A-5).
- [x] Tarjeta: foto, tipo, zona, precio base $us + Bs, referencial tachado, % de descuento, entidad, expediente, fecha y hora, `cuentaRegresiva` actualizada cada 60 s (`clearInterval` en la limpieza).
- [x] Encabezado de 2 líneas: diferencia entre remate judicial y bancario.
- [x] Vista "Mapa" con `createMapa` (Dev 2) y pines rojos. *(Recorte R3 si hace falta.)*

#### HU-36 · Simulador de crédito (5 SP) — Must
- [x] Constante `TASAS_REFERENCIALES` (tramos de vivienda social 5,5 / 6 / 6,5 % y comercial 9 %) editable y rotulada como "referencial".
- [x] Entradas (precio, moneda, % inicial ≥ 10, tasa, plazo 5–30, moneda del crédito); sistema francés.
- [x] Resultados: monto financiado, cuota en Bs y $us, total pagado, intereses, ingreso mínimo sugerido (cuota ≤ 30 %).
- [x] Gráfico capital vs. interés (barras CSS) y tabla del primer año desplegable. *(Recorte R6 si hace falta.)*
- [x] Prellenado desde `?h=credito&precio=&moneda=`. **Prueba:** $us 100.000, 20 %, 6 %, 20 años → **$us 573,14** (≈ Bs 3.989).

#### HU-37 · Anticrético vs. alquiler (3 SP) — Must
- [x] Entradas: monto ($us), plazo (24), alquiler (Bs), rendimiento alternativo (4 %); resultados y veredicto en lenguaje simple.
- [x] Recuadro de riesgos (Derechos Reales, folio real, gravámenes, minuta notariada).
- [x] Prellenado `?h=anticretico&monto=`. **Prueba:** $us 20.000, 24 meses, Bs 2.000, 4 % → ahorro Bs 48.000; costo ≈ Bs 11.136; beneficio ≈ Bs 36.864.

#### HU-38 · Conversor Bs ⇄ $us (1 SP) — Must
- [x] Campos enlazados en vivo, tipo de cambio editable con "Restablecer oficial" (`TIPO_CAMBIO`), formato `es-BO`.
- [x] Pestañas de la página `?h=credito | anticretico | conversor` con `role="tab"`.

#### Stretch (en este orden): HU-33 (2 SP) → HU-34 (2 SP) → HU-27 (2 SP)
- [x] **HU-33:** barra de avance, etapa con ícono, entrega y plan de pagos 30/40/30 en $us y Bs sobre la tipología elegida.
- [x] **HU-34:** modal de cotización (`openModal`) con la unidad prellenada → `agendarVisita({..., modalidad: 'cotizacion'})` → `toast("La constructora te contactará por WhatsApp")` + botón de WhatsApp con la unidad.
- [x] **HU-27:** "Mis publicaciones" en `#/marketplace` con eliminar (confirmación con `openModal` → `eliminarPublicacion` → `toast`) y estado vacío.

**Orden sugerido Dev 3:** HU-25 + HU-26 (D1–D3) → HU-24 (D4) → HU-30 + HU-31 (D5) → HU-32 integración (D6–D7, con el motor de Dev 1 ya estable) → HU-20 (D7–D8) → HU-36 + HU-37 + HU-38 (D8–D9, **paquete transferible** a Dev 1, ver la sección 2, punto 4) → stretch.
*Razón:* publicar es lo más grande, no depende de nadie y es requisito del cliente; constructoras espera al motor 3D; las herramientas no tienen dependencias y se pueden traspasar enteras.

---

### 6.4 Resumen de reparto

| Historia | SP | Dev 1 | Dev 2 | Dev 3 |
|---|:-:|:-:|:-:|:-:|
| HU-01 Hero 3D | 8 | 8 | | |
| HU-02 Buscador home | 3 | 3 | | |
| HU-04 Fallback | 2 | 2 | | |
| HU-06 Mapa + lista | 8 | | 8 | |
| HU-07 Clic en el mapa | 3 | | 3 | |
| HU-08 Filtros URL | 5 | | 5 | |
| HU-11 Pines y leyenda | 2 | | 2 | |
| HU-14 Ficha | 5 | | 5 | |
| HU-15 Tour 360° | 8 | 6 | 2 | |
| HU-16 Video | 5 | 3 | 2 | |
| HU-20 Remates | 5 | | | 5 |
| HU-21 Bloque remate en ficha | 3 | | 3 | |
| HU-24 Marketplace | 3 | | | 3 |
| HU-25 Publicar | 8 | | | 8 |
| HU-26 Validaciones | 3 | | | 3 |
| HU-30 Directorio | 3 | | | 3 |
| HU-31 Perfil | 3 | | | 3 |
| HU-32 Edificio 3D | 8 | 5 | | 3 |
| HU-36 Crédito | 5 | | | 5 |
| HU-37 Anticrético | 3 | | | 3 |
| HU-38 Conversor | 1 | | | 1 |
| HU-40 Favoritos | 2 | 2 | | |
| HU-41 Agendar visita | 3 | | 3 | |
| **Total Must** | **99** | **29** | **33** | **37** |
| Stretch | 12 | HU-03 (3) | HU-09 (3) | HU-33, HU-34, HU-27 (6) |

> HU-21 se asigna a Dev 2 aunque es de la épica Remates, porque vive en `propiedad.js` (regla de propiedad de archivos).

---

## 7. Dependencias entre devs y mitigación

| # | Consumidor ← Proveedor | Qué necesita | Fecha comprometida | Mitigación si se atrasa |
|---|---|---|---|---|
| D-1 | Todos ← SM | PR #0 (stubs de páginas + helpers de `ui.js`) | Día 1, 12:00 | Es lo primero del sprint; nadie abre una rama antes. |
| D-2 | Dev 2 ← Dev 1 | `createViewer360` (stub D1, real D3) | Stub D1 · estable D3 | Dev 2 integra contra el stub (mismo API); la ficha se construye completa sin depender del render real. |
| D-3 | Dev 3 ← Dev 1 | `createBuilding3D` con la adenda A-2 (stub D1, real D5) | Stub D1 · estable D5 | Dev 3 hace primero la tabla piso × unidad (que es obligatoria igual) y conecta el 3D cuando llega. |
| D-4 | Dev 2 ← Dev 1 | `createFilmacion` + `videoEl` en el visor | D6 | La pestaña Video funciona con `video.url` real o un placeholder; el modo 360° se conecta al final. Recorte R5. |
| D-5 | Dev 3 ← Dev 2 | `createMapa` para la vista mapa de remates | Stub D1 · estable D4 | Dev 3 la toma en D7–D8; si no está, recorte R3. `publicar.js` **no** depende de `mapa.js` (usa Leaflet directo). |
| D-6 | Dev 3 ← Dev 2 | `abrirAgendarVisita` (fallback del panel del edificio) | D6 | Si HU-34 entra, no hace falta. Si ninguno está, el panel muestra el botón de WhatsApp (`waLink`). |
| D-7 | Dev 2 ↔ Dev 3 | Parámetros de URL hacia `#/herramientas` y campo `documentacion` | Fijado en A-5 (hoy) | Contrato escrito; se prueba en el *checkpoint* del día 5. |
| D-8 | Dev 2 ← Dev 1 | Parámetros del home hacia `#/buscar` | Fijado en A-5 | `buscar.js` ya los acepta desde el header y el footer; el home solo usa el mismo formato. |
| D-9 | Todos ← Dev 1 | `supportsWebGL()` y `prefersReducedMotion()` | D1 | Función trivial; entra en los stubs del día 1. |

**Reglas de mitigación generales**
- Cualquier cambio de API se pide en la daily, lo aprueba el SM y se anota en la adenda (sección 5). **Prohibido** "arreglar" el módulo de otro desde tu rama.
- Si un proveedor rompe a un consumidor en `main`, se revierte el PR del proveedor primero y se discute después.
- *Checkpoint* de integración del **día 5** (viernes 11, 30 min después de la daily): se navega `main` por las 10 rutas, se prueban las dependencias D-2 a D-8 y se decide si se aplica algún recorte (sección 2).

---

## 8. Riesgos del sprint

| # | Riesgo | Prob. | Impacto | Mitigación | Dueño |
|---|---|:-:|:-:|---|---|
| R-01 | Compromiso (99 SP) mayor que la capacidad (~81 SP) | Alta | Alto | Plan de recorte R1–R6 preacordado, stretch congelado, traspaso de `herramientas.js` en el día 6 | SM + PO |
| R-02 | Dev 1 es la ruta crítica (visor y edificio bloquean a Dev 2 y Dev 3) | Media | Alto | Stubs con la firma real el día 1; Dev 1 prioriza los módulos compartidos antes que su propia home | Dev 1 |
| R-03 | Rendimiento 3D en celulares de gama media (< 30 FPS) | Media | Alto | Pixel ratio ≤ 2, `InstancedMesh`, sombras ≤ 1024, pausa fuera de pantalla; medir a CPU 4× desde el día 3, no al final | Dev 1 |
| R-04 | Fugas de memoria o de contextos WebGL al navegar | Media | Medio | `dispose()` + `forceContextLoss()`; prueba de 10 navegaciones `#/` ↔ `#/propiedad/:id` en la DoD | Dev 1, Dev 2, Dev 3 |
| R-05 | Conflictos de merge en archivos compartidos | Baja | Medio | Propiedad estricta; `ui.js` y `store.js` solo los toca el SM; CSS por página con prefijo | SM |
| R-06 | `npm run build` roto en `main` (hoy falla por las páginas faltantes) | Alta al inicio | Alto | PR #0 el día 1; nadie mergea con el build en rojo | SM |
| R-07 | `canvas.captureStream()` / `VideoTexture` con stream no funcionan en algún navegador (Safari iOS) | Media | Medio | Detectar soporte; si no hay, mostrar el recorrido animado en el canvas directo; recorte R5 | Dev 1 |
| R-08 | Leaflet dentro de pestañas o contenedores ocultos se dibuja mal | Media | Bajo | `map.invalidateSize()` al mostrar el contenedor (conmutador móvil, pestañas, pasos del asistente) | Dev 2, Dev 3 |
| R-09 | La ciudad en la URL no coincide con `CIUDADES` ("Santa Cruz" vs "Santa Cruz de la Sierra") | Media | Medio | Usar siempre `CIUDADES[].nombre`; prueba en el *checkpoint* | Dev 1, Dev 2 |
| R-10 | localStorage lleno o corrupto | Baja | Bajo | El store ya usa `try/catch` al leer; en el Sprint 1 no se guardan imágenes (HU-28 es del Sprint 2) | SM |
| R-11 | Tasas de crédito y tramos de vivienda social sin validar con el cliente | Alta | Bajo | Constantes editables y rotuladas "referenciales"; el PO lo confirma antes de la Review | PO |
| R-12 | ~~Tiles de OpenStreetMap lentos o con límite de uso~~ **Cerrado** el 2026-12-04: se pasa a ESRI (A-6) | — | — | — | Dev 2 |
| R-13 | Servicios de ArcGIS sin API key en producción | Baja | Medio | API key de ArcGIS Location Platform en `VITE_ARCGIS_API_KEY` antes del lanzamiento; atribución "Powered by Esri" siempre visible | PO, Dev 2 |

---

## 9. Brief para cada Dev

> Cada brief es autocontenido: se puede pegar tal cual como instrucción a un dev (humano o agente).

### 9.1 Brief — Dev 1 (Three.js)

**Rol.** Eres el Dev 1 del proyecto Inmobo.bo (portal inmobiliario boliviano; Vite + JavaScript ES modules + Three.js + Leaflet, sin framework; router por hash en `src/main.js`). Sprint 1: del 7 al 18 de diciembre de 2026. Objetivo del sprint: "MVP navegable completo" con datos mock.

**Tus archivos (solo tú los editas):** `src/three/viewer360.js`, `src/three/building3d.js`, `src/three/cityHero.js`, `src/three/webgl.js`, `src/three/filmacion.js`, `src/pages/home.js`, `src/pages/favoritos.js` y sus CSS (`src/styles/home.css`, `favoritos.css`, `viewer360.css`, `building3d.css`).
**No toques:** las páginas de Dev 2 (`buscar.js`, `propiedad.js`, `src/components/mapa.js`, `visitaModal.js`) ni las de Dev 3 (`remates.js`, `marketplace.js`, `publicar.js`, `constructoras.js`, `constructora.js`, `herramientas.js`), ni `store.js`, `ui.js`, `main.js`, `index.html` o `base.css` (son del SM; solo se aceptan funciones nuevas, pedidas al SM).

**Lo que provees a otros (firmas exactas, no las cambies):**
```js
// src/three/webgl.js
supportsWebGL() → boolean        // false si ?nowebgl=1 en location.search o en la query del hash
prefersReducedMotion() → boolean

// src/three/viewer360.js  (lo usa Dev 2 en la ficha)
createViewer360(container, { panorama: { titulo, seed?, url?, videoUrl?, videoEl? }, autoRotate = true, onHotspot? })
  → { setPanorama(panorama), dispose() }

// src/three/building3d.js  (lo usa Dev 3 en el perfil de constructora)
createBuilding3D(container, { pisos, unidadesPorPiso = 4, vendidas: Set<"piso-unidad">, color, onSelect,
                              reservadas?, avanceObra?, enConstruccion?, etiquetas?: Map<id, string> })
  → { dispose(), setFiltro(pred | null) }
// ids "piso-unidad" con base 1; onSelect({ piso, unidad, id, vendida, estado, etiqueta })

// src/three/filmacion.js  (lo usa Dev 2 en la pestaña Video)
createFilmacion({ seed, ambientes }) → { video: HTMLVideoElement, play(), pause(), dispose() }

// src/three/cityHero.js  (solo lo usas tú)
createCityHero(canvasContainer, { onReady? }) → { setStep(index), dispose() }
```
**Lo que consumes:** `getFavoritos`, `getPropiedad`, `buscar`, `CIUDADES` (de `src/data/ciudades.js`), `propertyCard`, `TIPO_LABEL`, `OPERACION_LABEL`, `formatFecha`, `esc`, `h` de `ui.js`.

**Historias y orden de trabajo:**
1. **Día 1 — stubs:** publica en `main` los 5 módulos con la firma completa, un placeholder visible y un `dispose()` seguro. Dev 2 y Dev 3 integran contra ellos desde el primer día.
2. **HU-15 visor 360° (D1–D3):** esfera invertida, textura equirectangular procedural determinista (2048×1024 desde `seed`/`titulo`) o por `url`, arrastre (pitch ±85°), zoom FOV 30–90°, flechas del teclado, `tabindex="0"` y `aria-label`, autorrotación que se apaga con la primera interacción y con movimiento reducido, hotspot con `Raycaster` → `onHotspot()`, fundido ≤ 400 ms en `setPanorama` liberando la textura anterior. Primera imagen < 2 s.
3. **HU-32 motor del edificio (D3–D5):** losas y unidades, colores disponible (verde) / reservada (ámbar) / vendida (gris), hover, clic → `onSelect`, `setFiltro` (translúcidas), wireframe + grúa si `enConstruccion`. ≥ 30 FPS con 18 pisos a CPU 4× (`InstancedMesh` o geometría compartida).
4. **HU-16 (D5–D6):** `filmacion.js` (canvas animado → `captureStream()` → `video.srcObject`, sin sonido) y `VideoTexture` en el visor cuando llega `videoEl`/`videoUrl`.
5. **HU-40 favoritos (D6):** grilla de `propertyCard`, la tarjeta desaparece al quitar el corazón, estado vacío "Aún no guardaste inmuebles" → "Explorar en el mapa".
6. **HU-02 buscador del home (D6–D7):** pestañas accesibles (Comprar/Alquilar/Anticrético/Proyectos/Remates), tipo, ciudad (nombre exacto de `CIUDADES`), zona → `q`; navega a `#/buscar?…` solo con lo lleno; Remates → `#/remates`, Proyectos → `#/constructoras`.
7. **HU-01 hero 3D (D7–D9):** ciudad *low-poly* procedural con Illimani y niebla, 4 bloques (Comprar, Anticrético, Remates, Constructoras) con CTA, `IntersectionObserver` → `setStep`, cámara con `lerp` (instantánea con movimiento reducido).
8. **HU-04 (D9):** fallback del home sin WebGL (`?nowebgl=1`) y verificación del visor y del edificio con Dev 2 y Dev 3.
9. **Stretch HU-03**, solo si todo lo anterior está en `main` antes del *code freeze*.

**Reglas Three.js obligatorias:** `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))`; resize con `ResizeObserver`; pausar con `IntersectionObserver` y `visibilitychange`; `dispose()` libera geometrías, materiales, texturas, renderer (`dispose()` + `forceContextLoss()`), listeners, observers y `cancelAnimationFrame`. Las páginas devuelven una función de limpieza que llama a `dispose()`.

**Definition of Done:** la de `docs/scrum/03-ceremonias.md` (build en verde, consola limpia, 375 px, `dispose()`, accesibilidad, textos en español boliviano). Ramas `feat/hu-XX-descripcion`, commits `feat(viewer360): … (HU-15)`.
**Si te atrasas:** avisa en la daily. Recortes preacordados que te tocan: R1 (hero sin scrollytelling), R2 (sin grúa/wireframe), R5 (filmación simplificada). Nunca recortes los módulos que usan otros devs.

---

### 9.2 Brief — Dev 2 (Mapa y búsqueda)

**Rol.** Eres el Dev 2 del proyecto Inmobo.bo (portal inmobiliario boliviano; Vite + JavaScript ES modules + Three.js + Leaflet, sin framework; router por hash). Sprint 1: del 7 al 18 de diciembre de 2026. Objetivo: "MVP navegable completo" con datos mock. Tu parte es la **puerta de entrada** del producto: el mapa (requisito n.º 1 del cliente) y la ficha.

**Tus archivos (solo tú los editas):** `src/pages/buscar.js`, `src/pages/propiedad.js`, `src/components/mapa.js`, `src/components/visitaModal.js` y sus CSS (`src/styles/buscar.css`, `propiedad.css`, `mapa.css`).
**No toques:** `src/three/*`, `home.js`, `favoritos.js` (Dev 1); `remates.js`, `marketplace.js`, `publicar.js`, `constructoras.js`, `constructora.js`, `herramientas.js` (Dev 3); `store.js`, `ui.js`, `main.js`, `index.html`, `base.css` (SM; solo funciones nuevas, pedidas al SM).

**Lo que provees a otros (firmas exactas):**
```js
// src/components/mapa.js  (lo usa Dev 3 en la vista mapa de remates)
createMapa(container, { centro?: {lat, lng}, zoom?, propiedades, onSelect?(p), claseDePin?(p) })
  → { map, setPropiedades(lista), resaltar(id | null), ajustar(), dispose() }   // dispose → map.remove()

// src/components/visitaModal.js  (lo puede usar Dev 3 en el panel del edificio)
abrirAgendarVisita(propiedad) → void
```
Publica el stub de `mapa.js` en `main` el **día 1** y `visitaModal.js` a más tardar el **día 6**.

**Lo que consumes:**
- Store: `buscar(filtros)`, `getPropiedad(id)`, `getFavoritos`, `toggleFavorito`, `agendarVisita`, `precioUSD`, `TIPO_CAMBIO`, `CIUDADES`.
- UI: `propertyCard`, `thumbnail`, `badges`, `specs`, `formatPrecio`, `formatPrecioAlterno`, `formatFecha`, `esc`, `h`, `toast`, `openModal`, `TIPO_LABEL`, `OPERACION_LABEL`, y las nuevas `normalizarCelularBO`, `waLink`, `cuentaRegresiva`, `formatPrecioCorto`.
- Dev 1: `createViewer360(container, { panorama: { titulo, seed?, url?, videoUrl?, videoEl? }, autoRotate?, onHotspot? }) → { setPanorama, dispose }`, `createFilmacion({ seed, ambientes }) → { video, play, pause, dispose }`, `supportsWebGL()`, `prefersReducedMotion()`. Existen como stub desde el día 1; integra contra el stub y no edites esos archivos.

**Historias y orden de trabajo:**
1. **`mapa.js` (D1–D2)** → **HU-06 (D2–D3):** lista 40 % / mapa 60 %, conmutador "Lista / Mapa" en móvil, centro por ciudad (zoom 13) o `fitBounds`, pines con precio corto, hover sincronizado tarjeta ↔ pin, "N inmuebles encontrados", fluidez con > 50 pines, `map.remove()` al salir.
2. **HU-11 (D4):** color o ícono por tipo, borde por operación, leyenda que filtra por tipo.
3. **HU-07 (D4):** popup con foto, tipo, operación, precio + equivalente, zona, specs y "Ver ficha"; la tarjeta hace scroll y se resalta; *bottom sheet* en móvil; pines accesibles con teclado.
4. **HU-08 (D5):** filtros (operación, tipo, ciudad, precio mín./máx. en $us o Bs → USD con `TIPO_CAMBIO`, dormitorios, zona) sincronizados con la URL con `history.replaceState`; aplicar los parámetros que llegan del home, el header y el footer; "Limpiar filtros"; estado vacío.
5. **HU-14 (D6):** ficha completa (galería, precio, specs, amenities, descripción, Documentación usando `p.documentacion` si existe o "A confirmar con el propietario", nota de anticrético, mini mapa, publicador con WhatsApp vía `waLink`, favorito, bloque de proyecto, enlaces "Simular crédito" `#/herramientas?h=credito&precio=&moneda=` y "Calcular anticrético" `#/herramientas?h=anticretico&monto=`, id inexistente).
6. **HU-41 (D6–D7):** `visitaModal.js` (nombre, celular validado, fecha de mañana a +30 días, franja, modalidad) → `agendarVisita` → `toast` → enlace de WhatsApp.
7. **HU-15 integración (D7):** pestañas Fotos / Tour 360° / Video; selector de ambientes → `setPanorama`; `onHotspot` → siguiente ambiente; crear el visor al abrir la pestaña y `dispose()` al salir.
8. **HU-21 (D8):** bloque de remate (tipo, entidad, expediente, fecha, cuenta regresiva cada 60 s, precio base, garantía en $us y Bs, requisitos, aviso legal, "Consultar al juzgado / entidad").
9. **HU-16 pestaña Video (D8–D9):** `<video>` si hay `url`; si no, `createFilmacion`; conmutador "Ver en 360°" → visor con `videoEl`; nunca autoplay con sonido; pausar y liberar al salir.
10. **Stretch HU-09** (solo antes del *code freeze*): "Buscar al mover el mapa" con debounce de 300 ms y `bounds`.

**Detalles que suelen fallar:** la ciudad llega como `Santa Cruz de la Sierra` (nombre exacto); llama a `map.invalidateSize()` cuando un mapa oculto se vuelve visible; todo texto dinámico pasa por `esc()`; limpia los `setInterval` de la cuenta regresiva.

**Definition of Done:** la de `docs/scrum/03-ceremonias.md`. Ramas `feat/hu-XX-descripcion`, commits `feat(buscar): … (HU-08)`.
**Si te atrasas:** avisa en la daily. Recorte preacordado que te toca: R4 (popup en móvil en vez de *bottom sheet*). El stretch HU-09 solo entra con todas tus Must en `main`.

---

### 9.3 Brief — Dev 3 (Marketplaces)

**Rol.** Eres el Dev 3 del proyecto Inmobo.bo (portal inmobiliario boliviano; Vite + JavaScript ES modules + Three.js + Leaflet, sin framework; router por hash). Sprint 1: del 7 al 18 de diciembre de 2026. Objetivo: "MVP navegable completo" con datos mock. Tu parte cubre 3 de los 6 requisitos del cliente: **remates**, **marketplace de particulares** y **marketplace de constructoras**, más las herramientas financieras.

**Tus archivos (solo tú los editas):** `src/pages/remates.js`, `marketplace.js`, `publicar.js`, `constructoras.js`, `constructora.js`, `herramientas.js` y un CSS por página en `src/styles/`.
**No toques:** `src/three/*`, `home.js`, `favoritos.js` (Dev 1); `buscar.js`, `propiedad.js`, `src/components/mapa.js`, `visitaModal.js` (Dev 2); `store.js`, `ui.js`, `main.js`, `index.html`, `base.css` (SM; solo funciones nuevas, pedidas al SM).

**Lo que consumes:**
- Store: `buscar`, `getPropiedad`, `publicar(datos)`, `getMisPublicaciones`, `eliminarPublicacion`, `getConstructoras`, `getConstructora(id)`, `getProyectos(cid?)`, `agendarVisita`, `precioUSD`, `TIPO_CAMBIO`, `CIUDADES`. Los filtros que `buscar()` no soporta (`publicador.tipo`, `remate.tipoRemate`) se aplican en tu página sobre el resultado.
- UI: `propertyCard`, `thumbnail`, `badges`, `specs`, `formatPrecio`, `formatPrecioAlterno`, `formatFecha`, `esc`, `h`, `toast`, `openModal`, `TIPO_LABEL`, `OPERACION_LABEL`, y las nuevas `normalizarCelularBO`, `waLink`, `cuentaRegresiva`.
- Dev 1: `createBuilding3D(container, { pisos, unidadesPorPiso = 4, vendidas: Set<"piso-unidad">, color, onSelect, reservadas?, avanceObra?, enConstruccion?, etiquetas?: Map }) → { dispose(), setFiltro(pred | null) }`; ids `"piso-unidad"` con base 1; `onSelect({ piso, unidad, id, vendida, estado, etiqueta })`. Stub desde el día 1, versión real desde el día 5. También `supportsWebGL()`.
- Dev 2: `createMapa(container, {...}) → { map, setPropiedades, resaltar, ajustar, dispose }` (estable desde el día 4) y `abrirAgendarVisita(propiedad)` (desde el día 6).

**Contratos de datos que escribes o lees:**
- `publicar()` recibe el modelo `Propiedad` completo: `operacion`, `tipo`, `precio{monto, moneda, periodo?}` (alquiler → `periodo: 'mes'`), `ubicacion{departamento, ciudad, zona, direccion, lat, lng}`, `caracteristicas{dormitorios, banos, m2Construidos, m2Terreno, parqueos, antiguedad, amenities: []}`, `publicador{nombre, telefono}`, `titulo`, `descripcion` y el campo nuevo `documentacion{folioReal, numeroFolio?, planoAprobado, impuestosAlDia}`.
- `#/herramientas` acepta `?h=credito&precio=&moneda=USD|BOB`, `?h=anticretico&monto=` y `?h=conversor` (Dev 2 enlaza desde la ficha).
- `#/remates` acepta `?tipo=judicial|bancario&ciudad=&inmueble=&vista=lista|mapa`.

**Historias y orden de trabajo:**
1. **HU-25 + HU-26 publicar (D1–D3):** asistente de 4 pasos con progreso, letra ≥ 16 px y borrador en memoria; terreno deshabilita anticrético; mapa Leaflet propio donde un clic coloca un marcador arrastrable (sin marcador no se avanza; `map.remove()` al salir); validaciones (celular `normalizarCelularBO`, precio > 0, m² según el tipo) con `aria-invalid` y foco en el primer error; vista previa con `propertyCard`; `publicar()` → `toast("¡Tu aviso fue publicado!")` → `#/propiedad/<id>`.
2. **HU-24 marketplace (D4):** pestañas Venta / Alquiler / Anticrético, solo particulares, tus avisos primero con "Tu aviso", filtros de ciudad y tipo, "Publicar gratis" con la operación, texto sobre el anticrético.
3. **HU-30 + HU-31 constructoras (D5):** directorio con proyectos activos y filtro por ciudad; "Todos los proyectos" por etapa; perfil con indicadores, tarjetas con barra de avance y precio "desde"; `?proyecto=` abre el detalle; "Constructora no encontrada".
4. **HU-32 integración del edificio (D6–D7):** genera de forma determinista (seed = hash del id del proyecto) el estado y la tipología de cada unidad, con vendidas proporcionales a `avanceObra`; llama a `createBuilding3D`; leyenda con color **y** texto; filtro por tipología → `setFiltro`; panel de la unidad (piso, unidad, tipología, m², precio desde en $us y Bs, estado, "Cotizar" o "Agendar visita"); tabla piso × unidad siempre visible como alternativa accesible y fallback; `dispose()` al cerrar el detalle y al salir.
5. **HU-20 remates (D7–D8):** orden por fecha, vencidos al final con "Finalizado"; filtros judicial/bancario, ciudad e inmueble en la URL; tarjetas con precio base $us + Bs, referencial tachado, % de descuento, entidad, expediente, fecha y hora, cuenta regresiva cada 60 s (limpia el intervalo); encabezado explicativo; vista mapa con `createMapa` y pines rojos.
6. **HU-36 + HU-37 + HU-38 herramientas (D8–D9):** pestañas `?h=`; simulador francés con tasas referenciales editables (prueba: $us 100.000, 20 %, 6 %, 20 años → **$us 573,14**); anticrético vs. alquiler (prueba: $us 20.000, 24 meses, Bs 2.000, 4 % → beneficio ≈ **Bs 36.864**); conversor con tipo de cambio editable y "Restablecer oficial".
7. **Stretch, en este orden:** HU-33 (avance y plan de pagos 30/40/30), HU-34 (cotización con `agendarVisita({..., modalidad: 'cotizacion'})`), HU-27 (mis publicaciones con eliminar).

**Importante:** tu carga (37 SP) es la más alta. Si en el *checkpoint* del día 6 vas atrasado, `herramientas.js` puede pasar **entero** a Dev 1 (lo decide el SM; desde ese momento no lo tocas). Por eso las herramientas van al final de tu orden. Recortes preacordados que te tocan: R3 (vista mapa de remates) y R6 (gráfico y tabla de amortización).

**Definition of Done:** la de `docs/scrum/03-ceremonias.md`. Ramas `feat/hu-XX-descripcion`, commits `feat(publicar): … (HU-25)`.
