# 01 — Product Backlog: Inmobo.bo

> Autor: Product Owner · Fecha: 2026-12-03 · Versión 1.3 (2026-12-15: reglas del token de E12 definidas por el cliente y pantalla `#/creadores` en demo) · Versión 1.2 (2026-12-15: agrega E10 «Inicio por operación», E11 «Alquiler temporal en USDT» y E12 «Programa de creadores con recompensas»)
> Versión 1.1: agrega E9 «Elige tu inmueble en 3D», pedido del cliente.
> Visión y personas: `docs/scrum/00-vision-producto.md` · Investigación: `docs/01-investigacion.md`

## 0. Cómo leer este backlog

- **ID:** `HU-xx`. Los IDs son estables y no se reutilizan aunque una historia se elimine.
- **Prioridad MoSCoW:** **M**ust (sin esto no hay MVP) · **S**hould (importante, puede esperar un sprint) · **C**ould (deseable) · **W**on't (no en este release).
- **Orden:** posición única en el backlog (1 = lo primero que se toma). El orden es lo que manda; MoSCoW es la categoría.
- **SP:** story points en Fibonacci (1, 2, 3, 5, 8, 13). Referencia: **3 SP** ≈ "conversor Bs/$us + validaciones + tests manuales" (1 día-persona). **13 SP** es el máximo; las historias más grandes se dividen.
- **Sprint:** `S1` = entra en el Sprint 1 · `S2+` = backlog futuro.
- **Épicas:** E1 Home · E2 Mapa · E3 Ficha/360°/video · E4 Remates · E5 Particulares · E6 Constructoras · E7 Herramientas · E8 Favoritos/visitas · **E9 Elige tu inmueble en 3D** (HU-50 a HU-60) · **E10 Inicio por operación** (HU-61 a HU-63) · **E11 Alquiler temporal en USDT** (HU-64 a HU-69) · **E12 Programa de creadores** (HU-70 a HU-82).
- **Personas:** P1 Rodrigo (comprador La Paz), P2 familia Condori Mamani (anticrético), P3 Gonzalo (remates), P4 Daniela (constructora cruceña), P5 Don Teodoro (vende su terreno).

### Base técnica que se debe respetar (contratos existentes)
| Contrato | Dónde | Regla |
|---|---|---|
| Router por hash | `src/main.js` | Rutas: `#/`, `#/buscar`, `#/propiedad/:id`, `#/remates`, `#/marketplace`, `#/publicar`, `#/constructoras`, `#/constructora/:id`, `#/herramientas`, `#/favoritos`. Cada página en `src/pages/<ruta>.js` exporta `render(container, {path, query})` y **devuelve una función de limpieza** si crea escenas Three.js, mapas Leaflet, timers o listeners globales. |
| Capa de datos | `src/data/store.js` | Usar `buscar()`, `getPropiedad()`, `publicar()`, `getMisPublicaciones()`, `eliminarPublicacion()`, `getConstructoras()`, `getConstructora()`, `getProyectos()`, `getFavoritos()`, `toggleFavorito()`, `agendarVisita()`, `precioUSD()`, `TIPO_CAMBIO`. **No cambiar firmas.** Los filtros que `buscar()` no soporta (p. ej. `publicador.tipo`, `remate.tipoRemate`) se aplican en la página sobre el resultado. |
| UI compartida | `src/components/ui.js` | Usar `propertyCard`, `badges`, `specs`, `formatPrecio`, `formatPrecioAlterno`, `formatFecha`, `thumbnail`, `openModal`, `toast`, `h`, `esc`. **Todo texto de usuario pasa por `esc()`.** |
| Three.js | `src/three/` | Módulos existentes: `cityHero.js` (HU-01), `viewer360.js` (HU-15/16), `filmacion.js` (HU-16), `building3d.js` (HU-32), `webgl.js` (`supportsWebGL`, `prefersReducedMotion`, HU-04/HU-60). Nuevo: `selectorTipo.js` (E9). Cada módulo devuelve un objeto con `dispose()`. Donde este backlog menciona `heroCity.js` o `buildingView.js`, léase `cityHero.js` y `building3d.js`. |

---

## 1. Definition of Ready (DoR)

Una historia puede entrar en un Sprint Planning solo si cumple **todo** lo siguiente:

- [ ] Está escrita como "Como `<rol>` quiero `<acción>` para `<beneficio>`" y el rol es una persona o un usuario identificado.
- [ ] Tiene **criterios de aceptación verificables** (Given/When/Then o checklist), sin frases ambiguas como "rápido" o "bonito" sin una medida.
- [ ] Está **estimada** en SP por el equipo de desarrollo, y la estimación es ≤ 8 SP (las de 13 SP se dividen antes de entrar).
- [ ] Las **dependencias** están identificadas y resueltas o planificadas dentro del mismo sprint.
- [ ] Se sabe **qué datos** usa: qué función del store, qué campos del modelo `Propiedad` y si necesita datos mock adicionales.
- [ ] La **ruta y el archivo** afectados están identificados (p. ej. `src/pages/remates.js`).
- [ ] Si tiene UI, hay un boceto o una referencia (TOCTOC, TimBrik o un wireframe en papel con foto) y los textos están en español boliviano.
- [ ] El PO la ordenó y explicó su valor; las dudas del equipo están respondidas.

## 2. Definition of Done (DoD) — resumen para todas las historias

- [ ] Se cumplen todos los criterios de aceptación y el PO los validó en la demo.
- [ ] Funciona en Chrome y Firefox de escritorio y en Chrome Android (viewport 360×740), sin errores en la consola.
- [ ] Es responsive (≥ 360 px), navegable con teclado, con `alt`/`aria-label` en imágenes y botones de ícono, y contraste AA.
- [ ] Todo texto dinámico pasa por `esc()`; no hay `innerHTML` con datos sin escapar.
- [ ] Las escenas Three.js y los mapas Leaflet se liberan al salir de la ruta (`renderer.dispose()`, geometrías, materiales, texturas, `map.remove()`, `cancelAnimationFrame`).
- [ ] Respeta `prefers-reduced-motion` (sin animaciones automáticas de cámara).
- [ ] `npm run build` termina sin errores ni warnings nuevos.
- [ ] No se cambiaron firmas de `store.js` ni de `ui.js` sin el visto bueno del Scrum Master.
- [ ] Código revisado por otro dev (PR aprobado).

---

## 3. Objetivo del Sprint 1

> **"MVP navegable completo":** con datos mock y sin backend, un usuario puede recorrer de punta a punta todo lo que pidió el cliente: elegir casa, departamento o terreno con clic en el mapa, ver la ficha con tour 360° y video, explorar remates judiciales y bancarios, publicar en el marketplace de particulares (venta, alquiler o anticrético), ver las constructoras y sus proyectos con el edificio en 3D, usar las herramientas financieras, guardar favoritos y agendar visitas, todo sobre una base Three.js. Además, el usuario puede **elegir el tipo de inmueble con clic en una experiencia 3D guiada** (`#/explorar`) que termina en el mapa ya filtrado.

- **Compromiso del Sprint 1:** todas las historias **Must** marcadas `S1` (**125 SP**). Incluye **26 SP de la épica E9 «Elige tu inmueble en 3D»**, que el cliente agregó el 2026-12-03 (`S1 (cliente)` en la tabla).
- **Stretch del Sprint 1:** las historias **Should** marcadas `S1` (**19 SP**). Se toman solo si el compromiso va en tiempo; si no, pasan primero en el Sprint 2.
- **Supuesto de capacidad:** sprint de 2 semanas con 3 parejas de desarrollo trabajando en paralelo por épica (Home+Mapa, Ficha+360+Constructoras 3D, Remates+Marketplace+Herramientas+Favoritos). Si la velocidad real es menor, el PO recorta en este orden: HU-56 → HU-57 → HU-03 → HU-09 → HU-33/34 → HU-27, y luego reduce el alcance visual de HU-01 (sin scrollytelling, solo una escena con órbita) y de HU-52 (variantes como miniaturas 2D sobre el mismo modelo). **Riesgo de capacidad:** con E9 el compromiso sube a 125 SP; E9 la toma Dev 1 reutilizando los generadores de `cityHero.js`. Si la velocidad del día 5 proyecta menos de 125 SP, el PO renegocia con el cliente antes de recortar historias Must.

---

## 4. Backlog priorizado (vista resumida)

| Orden | ID | Historia | Épica | MoSCoW | SP | Sprint |
|---:|---|---|---|:-:|:-:|:-:|
| 1 | HU-06 | Mapa interactivo con pines de precio y lista sincronizada | E2 | M | 8 | S1 |
| 2 | HU-07 | Seleccionar casa, departamento o terreno con clic en el mapa | E2 | M | 3 | S1 |
| 3 | HU-11 | Pines diferenciados por tipo y leyenda del mapa | E2 | M | 2 | S1 |
| 4 | HU-08 | Filtros de búsqueda sincronizados con la URL | E2 | M | 5 | S1 |
| 5 | HU-14 | Ficha de propiedad completa | E3 | M | 5 | S1 |
| 6 | HU-15 | Tour virtual 360° con fotografías (Three.js) | E3 | M | 8 | S1 |
| 7 | HU-16 | Filmaciones: video recorrido y video 360° | E3 | M | 5 | S1 |
| 8 | HU-20 | Listado de bienes en remate (judiciales y bancarios) | E4 | M | 5 | S1 |
| 9 | HU-21 | Bloque de remate en la ficha con garantía y aviso legal | E4 | M | 3 | S1 |
| 10 | HU-25 | Asistente para publicar (venta, alquiler, anticrético) con ubicación por clic | E5 | M | 8 | S1 |
| 11 | HU-26 | Validaciones y vista previa del aviso antes de publicar | E5 | M | 3 | S1 |
| 12 | HU-24 | Marketplace de particulares con pestañas Venta / Alquiler / Anticrético | E5 | M | 3 | S1 |
| 13 | HU-30 | Directorio de constructoras | E6 | M | 3 | S1 |
| 14 | HU-31 | Perfil de constructora con sus proyectos | E6 | M | 3 | S1 |
| 15 | HU-32 | Vista 3D del edificio con unidades por piso | E6 | M | 8 | S1 |
| 16 | HU-02 | Buscador del home con pestañas de operación | E1 | M | 3 | S1 |
| 17 | HU-01 | Hero 3D: ciudad *low-poly* con scroll al estilo TimBrik | E1 | M | 8 | S1 |
| 18 | HU-04 | Fallback sin WebGL y movimiento reducido | E1 | M | 2 | S1 |
| 19 | HU-36 | Simulador de crédito de vivienda en Bs/$us | E7 | M | 5 | S1 |
| 20 | HU-37 | Calculadora de anticrético vs. alquiler | E7 | M | 3 | S1 |
| 21 | HU-38 | Conversor Bs ⇄ $us | E7 | M | 1 | S1 |
| 22 | HU-40 | Favoritos | E8 | M | 2 | S1 |
| 23 | HU-41 | Agendar visita presencial o virtual | E8 | M | 3 | S1 |
| 24 | HU-50 | Página `#/explorar`: asistente 3D guiado paso a paso | E9 | M | 5 | S1 (cliente) |
| 25 | HU-51 | Paso 1: elegir el tipo de inmueble con clic en un carrusel 3D | E9 | M | 8 | S1 (cliente) |
| 26 | HU-52 | Paso 2: elegir estilo o variante según el tipo | E9 | M | 5 | S1 (cliente) |
| 27 | HU-53 | Paso 3: ciudad y operación con contador en vivo | E9 | M | 3 | S1 (cliente) |
| 28 | HU-54 | Resultado: "Ver N inmuebles en el mapa" con filtros aplicados | E9 | M | 2 | S1 (cliente) |
| 29 | HU-60 | Selector accesible y sin WebGL (versión 2D) | E9 | M | 2 | S1 (cliente) |
| 30 | HU-55 | Accesos a `#/explorar` desde el hero y el menú | E9 | M | 1 | S1 (cliente) |
| 31 | HU-03 | Secciones destacadas en el home | E1 | S | 3 | S1 (stretch) |
| 32 | HU-09 | Buscar en la zona visible del mapa | E2 | S | 3 | S1 (stretch) |
| 33 | HU-33 | Avance de obra, etapa y plan de pagos del proyecto | E6 | S | 2 | S1 (stretch) |
| 34 | HU-34 | Solicitar cotización de una unidad | E6 | S | 2 | S1 (stretch) |
| 35 | HU-27 | Mis publicaciones: ver y eliminar | E5 | S | 2 | S1 (stretch) |
| 36 | HU-56 | Entornos 3D por región (altiplano, llanura, valle) | E9 | S | 5 | S1 (stretch) |
| 37 | HU-57 | "Sorpréndeme": inmueble destacado al azar | E9 | S | 2 | S1 (stretch) |
| 38 | HU-28 | Subir fotos y panorama 360° propios al publicar | E5 | S | 5 | S2 |
| 39 | HU-17 | Propiedades similares en la ficha | E3 | S | 2 | S2 |
| 40 | HU-12 | Ordenar resultados | E2 | S | 2 | S2 |
| 41 | HU-22 | Calendario de remates | E4 | S | 3 | S2 |
| 42 | HU-42 | Mis visitas agendadas | E8 | S | 2 | S2 |
| 43 | HU-19 | Pantalla completa y giroscopio en el visor 360° | E3 | C | 3 | S2 |
| 44 | HU-10 | Mapa 3D de Bolivia con edificios-pin (raycaster) | E2 | C | 13 → dividir | S2+ |
| 45 | HU-35 | Comparar proyectos de constructoras | E6 | C | 3 | S2+ |
| 46 | HU-39 | Tasador referencial por zona y m² | E7 | C | 5 | S2+ |
| 47 | HU-05 | Accesos rápidos por ciudad en el home | E1 | C | 2 | S2+ |
| 48 | HU-18 | Compartir ficha por WhatsApp y copiar enlace | E3 | C | 1 | S2+ |
| 49 | HU-58 | Intro animada de puertas o ventanas al entrar a `#/explorar` | E9 | C | 2 | S2+ |
| 50 | HU-13 | Dibujar una zona a mano en el mapa | E2 | W | — | — |
| 51 | HU-23 | Alertas de nuevos remates | E4 | W | — | — |
| 52 | HU-29 | Planes de publicación destacada (pago) | E5 | W | — | — |
| 53 | HU-43 | Alertas de búsqueda guardada | E8 | W | — | — |
| 54 | HU-59 | Guardar mi configuración, galería y votación (concurso del referente) | E9 | W | — | — |
| 55 | HU-61 | Inicio con fotos reales y selección de ciudad (reemplazada por HU-62/63) | E10 | M | 8 | S1 (cliente) · reemplazada |
| 56 | HU-62 | Hero con carrusel de fotos de las ciudades y 5 tiles de operación | E10 | M | 5 | S1 (cliente) · hecha |
| 57 | HU-63 | Buscador guiado operación → ciudad → resultados agrupados → filtros | E10 | M | 8 | S1 (cliente) · hecha |
| 58 | HU-64 | Alquiler temporal: buscar, calendario y reservar | E11 | M | 8 | S1 (cliente) · hecha |
| 59 | HU-65 | Pago directo en USDT con tarifa del 3 % que paga el huésped | E11 | M | 8 | S1 (cliente) · demo |
| 60 | HU-66 | Publicar un inmueble por noches | E11 | M | 5 | S1 (cliente) · hecha |
| 61 | HU-67 | Verificación on-chain de los pagos USDT | E11 | M | 8 | S2 |
| 62 | HU-68 | Panel del anfitrión | E11 | S | 5 | S2 |
| 63 | HU-69 | Pago dividido con contrato inteligente (evaluación) | E11 | C | 5 | S3+ |
| 64 | HU-70 | Campañas de promoción de inmuebles con creadores | E12 | M | 5 | S3 |
| 65 | HU-71 | Registro de creadores y conexión de la cuenta de TikTok | E12 | M | 5 | S3 |
| 66 | HU-72 | Enlace, código y QR únicos por creador e inmueble | E12 | M | 3 | S3 |
| 67 | HU-73 | Registro y verificación del video publicado | E12 | M | 3 | S3 |
| 68 | HU-74 | Métricas diarias del video desde la API de TikTok | E12 | M | 5 | S3 |
| 69 | HU-75 | Atribución en Inmobo: visitas únicas, contactos, visitas agendadas y cierres | E12 | M | 5 | S3 |
| 70 | HU-76 | Motor de recompensas con topes y plazo de liberación | E12 | M | 5 | S4 |
| 71 | HU-77 | Controles antifraude y revisión manual | E12 | M | 5 | S4 |
| 72 | HU-78 | Pago de recompensas, fase 1: créditos Inmobo o USDT | E12 | M | 5 | S4 |
| 73 | HU-79 | Panel del creador | E12 | S | 3 | S4 |
| 74 | HU-80 | Panel del anunciante con costo por contacto | E12 | S | 3 | S4 |
| 75 | HU-81 | Registro auditable de la campaña (hash o IPFS, sin datos personales) | E12 | C | 3 | S4+ |
| 76 | HU-82 | Token Inmobo canjeable por USDT (1 token = 10 vistas, 200 tokens = 1 USDT, 1.000.000 en total) | E12 | M | — | Demo hecha; USDT reales tras el dictamen legal |

**Totales:** Sprint 1 compromiso (Must) = **125 SP** (99 SP originales + **26 SP de E9**, alcance agregado por el cliente) · Sprint 1 stretch (Should) = **19 SP** (12 + 7 de E9) · Sprint 2+ (estimadas) = **43 SP**.

**Agregado el 2026-12-15:** E10 y E11 (cliente, 34 SP hechos en el Sprint 1 en modo demostración) · E11 pendiente = **18 SP** (S2–S3) · **E12 Programa de creadores = 50 SP** (Must 41 SP · Should 6 SP · Could 3 SP), a partir del Sprint 3 porque necesita backend, login y el dictamen legal.

---

## 5. Matriz de cobertura: requisitos del cliente → Sprint 1

| Requisito del cliente | Historias del Sprint 1 que lo cumplen | Cómo se demuestra en la Review |
|---|---|---|
| Seleccionar casa, departamento o terreno con clic en un mapa interactivo | HU-06, HU-07, HU-11, HU-08 (+ HU-25 ubicar por clic al publicar; + E9 como entrada guiada al mapa) | En `#/buscar?tipo=terreno` se hace clic en un pin de terreno → tarjeta → ficha |
| Sección de bienes en remate (judiciales y bancarios) | HU-20, HU-21 | `#/remates` filtrado a "Bancario" → ficha con cuenta regresiva y garantía |
| Visitas 360° con fotografías y filmaciones | HU-15, HU-16 | Ficha con insignia 360° → arrastrar la sala → cambiar a dormitorio → reproducir el video |
| Marketplace de particulares: venta, alquiler, anticrético | HU-24, HU-25, HU-26 (+ HU-27 stretch) | Publicar un anticrético → aparece primero en `#/marketplace?operacion=anticretico` y en el mapa |
| Marketplace de constructoras | HU-30, HU-31, HU-32 (+ HU-33, HU-34 stretch) | `#/constructoras` → Oriente Desarrollos → proyecto → clic en una unidad del edificio 3D |
| **Elegir el tipo de inmueble con clic en una experiencia 3D guiada** (agregado 2026-12-03, referente Pierret Dream House) | HU-50, HU-51, HU-52, HU-53, HU-54, HU-55, HU-60 (+ HU-56, HU-57 stretch) | Menú "Explorar 3D" → clic en el modelo de Departamento → "Penthouse" → Santa Cruz + Comprar → "Ver N inmuebles en el mapa" → `#/buscar` ya filtrado → clic en un pin → ficha |
| Tecnología Three.js | HU-01, HU-15, HU-16, HU-32, HU-51 (+ HU-04 y HU-60 fallback) | Hero 3D, visor 360°, edificio 3D, selector 3D de tipo |
| Metodología Scrum | Este backlog, DoR/DoD, objetivo del sprint | Sprint Review + retrospectiva |

---

## 6. Detalle por épica

### E1 — Home y hero 3D
Ruta: `#/` → `src/pages/home.js` · Three.js: `src/three/heroCity.js`

#### HU-01 · Hero 3D: ciudad *low-poly* con scroll al estilo TimBrik — **Must · 8 SP · S1**
**Como** visitante (cualquier persona) **quiero** ver al entrar una ciudad boliviana en 3D que se mueve mientras hago scroll **para** entender en segundos qué ofrece el portal y percibirlo como moderno y confiable.

Criterios de aceptación:
- **Given** que abro `#/` en un navegador con WebGL, **when** carga la página, **then** veo un canvas a pantalla completa (alto ≥ 70vh) con una ciudad *low-poly* generada por código: manzanas con casas, edificios y terrenos con cerco, una silueta de montaña al fondo (Illimani) y niebla del color del fondo.
- **Given** el hero visible, **when** hago scroll por 4 bloques de texto (**Comprar**, **Anticrético**, **Remates**, **Constructoras**), **then** la cámara se interpola con `lerp` hacia un encuadre distinto por bloque (p. ej. Remates resalta en rojo un edificio con un martillo o cartel; Constructoras muestra una torre en obra con grúa). El bloque activo se detecta con `IntersectionObserver`.
- Cada bloque tiene un CTA que navega a su ruta (`#/buscar?operacion=venta`, `#/buscar?operacion=anticretico`, `#/remates`, `#/constructoras`).
- El renderer usa `setPixelRatio(Math.min(devicePixelRatio, 2))`, se redimensiona con la ventana y **pausa el loop** cuando el canvas sale del viewport o la pestaña se oculta.
- Al navegar a otra ruta, la función de limpieza llama a `dispose()` y no quedan `requestAnimationFrame` activos (verificable con DevTools).
- ≥ 30 FPS con throttling de CPU 4×.

#### HU-02 · Buscador del home con pestañas de operación — **Must · 3 SP · S1**
**Como** Rodrigo (P1) o la familia Condori (P2) **quiero** elegir en el home la operación, el tipo y la ciudad **para** llegar directo a resultados relevantes.

- [ ] Pestañas: **Comprar** (`venta`), **Alquilar** (`alquiler`), **Anticrético** (`anticretico`), **Proyectos** (`proyecto`), **Remates** (`remate`).
- [ ] Selector de tipo: Casa, Departamento, Terreno, Local comercial, Oficina (`TIPO_LABEL`), con la opción "Todos".
- [ ] Selector de ciudad con las 10 capitales de `CIUDADES` y campo de texto libre (zona: "Calacoto", "Equipetrol") que se envía como `q`.
- [ ] **When** presiono "Buscar", **then** navego a `#/buscar?operacion=…&tipo=…&ciudad=…&q=…` (solo con los parámetros llenos). Las pestañas Remates y Proyectos navegan a `#/remates` y `#/constructoras` respectivamente.
- [ ] El buscador se superpone al hero y es usable con teclado (las pestañas tienen `role="tab"` y `aria-selected`).

#### HU-03 · Secciones destacadas en el home — **Should · 3 SP · S1 (stretch)**
**Como** visitante **quiero** ver en el home una muestra de inmuebles destacados, remates próximos y proyectos nuevos **para** descubrir oferta sin buscar.
- [ ] "Destacados": hasta 8 `propertyCard` con `destacado === true`.
- [ ] "Remates que se vienen": 4 remates con la `remate.fecha` más próxima en el futuro, con la fecha formateada.
- [ ] "Proyectos en preventa": 4 proyectos con `proyecto.etapa === 'preventa'`, con el nombre de la constructora.
- [ ] Cada sección tiene un enlace "Ver todos" a su ruta.

#### HU-04 · Fallback sin WebGL y movimiento reducido — **Must · 2 SP · S1**
**Como** usuario con un celular antiguo o con sensibilidad al movimiento **quiero** que el sitio funcione igual sin 3D **para** no quedarme con una pantalla en blanco o mareado.
- **Given** un navegador sin WebGL (forzar con `?nowebgl=1` para probar), **when** se abre cualquier página con 3D, **then** se muestra una imagen o un degradado estático con el mismo texto y CTA, sin errores en la consola.
- **Given** `prefers-reduced-motion: reduce`, **then** el hero no anima la cámara automáticamente (cambia de encuadre sin interpolación) y el visor 360° no gira solo.
- El fallback aplica también a HU-15, HU-16 y HU-32 (mensaje "Tu dispositivo no soporta la vista 3D" + galería de fotos o una tabla de unidades).

#### HU-05 · Accesos rápidos por ciudad — **Could · 2 SP · S2+**
**Como** visitante **quiero** tarjetas por ciudad con el número de avisos **para** saltar a mi ciudad.
- [ ] Una tarjeta por capital con `buscar({ciudad}).length` y un enlace a `#/buscar?ciudad=…`.

---

### E2 — Búsqueda con mapa interactivo
Ruta: `#/buscar` → `src/pages/buscar.js` · Leaflet + OpenStreetMap

#### HU-06 · Mapa interactivo con pines de precio y lista sincronizada — **Must · 8 SP · S1**
**Como** Rodrigo (P1) **quiero** ver los resultados al mismo tiempo en una lista y en un mapa con pines que muestran el precio **para** ubicar cada inmueble respecto de mi trabajo y de la zona Sur.

- **Given** que entro a `#/buscar?ciudad=La%20Paz`, **when** carga la página, **then** el mapa se centra en la `lat/lng` de La Paz (de `CIUDADES`) con zoom 13, y sin ciudad se ajusta con `fitBounds` a todos los resultados.
- En escritorio el layout es **lista a la izquierda (40 %) y mapa a la derecha (60 %)**; en móvil hay un conmutador "Lista / Mapa" fijo abajo.
- Cada resultado es un `L.divIcon` con el precio abreviado (`$us 95k`, `Bs 3.500/mes`).
- **When** paso el mouse sobre una tarjeta de la lista, **then** su pin se resalta (clase `.active`, z-index arriba), y viceversa.
- Se muestra el contador "N inmuebles encontrados".
- Con más de 50 pines cercanos no se pierde fluidez (agrupar con un cluster simple o reducir el tamaño del ícono con el zoom).
- Al salir de la ruta se llama a `map.remove()`.

#### HU-07 · Seleccionar casa, departamento o terreno con clic en el mapa — **Must · 3 SP · S1**
**Como** comprador **quiero** hacer clic en un pin y ver un resumen del inmueble **para** decidir si abro la ficha sin perder el contexto del mapa.

- **Given** el mapa con pines, **when** hago clic en un pin, **then** se abre un popup con la foto (`thumbnail`), el tipo (Casa / Departamento / Terreno…), la operación, el precio con su equivalente (`formatPrecioAlterno`), la zona y `specs()`, más un botón **"Ver ficha"** que lleva a `#/propiedad/:id`.
- La tarjeta correspondiente de la lista se desplaza a la vista y queda resaltada.
- En móvil, el resumen aparece como una hoja inferior (bottom sheet) en vez de un popup.
- El pin es accesible con teclado (Tab + Enter abre el resumen).

#### HU-08 · Filtros de búsqueda sincronizados con la URL — **Must · 5 SP · S1**
**Como** la familia Condori (P2) **quiero** filtrar por operación, tipo, ciudad, rango de precio y dormitorios **para** ver solo lo que puedo pagar.

- [ ] Filtros: operación, tipo, ciudad, precio mínimo y máximo, moneda del filtro (**$us / Bs**), dormitorios mínimos (1+, 2+, 3+, 4+) y texto de zona (`q`).
- [ ] El precio en Bs se convierte a USD con `TIPO_CAMBIO` antes de llamar a `buscar()` (que compara en USD con `precioUSD`).
- [ ] Al cambiar un filtro se actualiza la URL (`history.replaceState` o un cambio de hash sin recargar el mapa) y se re-renderizan la lista y los pines. Si abro esa URL en otra pestaña obtengo los mismos resultados.
- [ ] Los filtros que llegan por la URL desde el home, el header o el footer (`?operacion=anticretico`, `?tipo=terreno`, `?ciudad=Sucre`) se aplican al cargar.
- [ ] Botón "Limpiar filtros".
- [ ] Sin resultados: mensaje "No encontramos inmuebles con esos filtros" y una sugerencia para ampliar el precio o quitar filtros.

#### HU-09 · Buscar en la zona visible del mapa — **Should · 3 SP · S1 (stretch)**
**Como** comprador **quiero** que al mover el mapa la lista muestre solo lo que veo **para** explorar barrio por barrio.
- [ ] Casilla "Buscar al mover el mapa" (activada por defecto en escritorio).
- [ ] En `moveend` se llama a `buscar({...filtros, bounds: {norte, sur, este, oeste}})` con un debounce de 300 ms.
- [ ] Con la casilla desactivada aparece el botón "Buscar en esta zona".

#### HU-10 · Mapa 3D de Bolivia con edificios-pin — **Could · 13 SP (dividir antes de tomar) · S2+**
**Como** visitante **quiero** ver Bolivia en 3D con los departamentos extruidos y los inmuebles como pequeños edificios **para** explorar de forma lúdica.
- [ ] Extrusión de los 9 departamentos desde GeoJSON simplificado; edificios-pin por propiedad con su altura según el precio; clic con `Raycaster` → resumen (igual que HU-07).
- *División propuesta:* 10a extrusión de departamentos (5) · 10b edificios-pin + raycaster (5) · 10c transición al mapa 2D (3).

#### HU-11 · Pines diferenciados por tipo y leyenda — **Must · 2 SP · S1**
**Como** Don Teodoro o cualquier usuario **quiero** distinguir a simple vista casas, departamentos y terrenos en el mapa **para** seleccionar el tipo que me interesa con un clic.
- [ ] Ícono o color distinto por `tipo` (casa, departamento, terreno, local, oficina) y un borde según la operación (remate en rojo, proyecto en color de constructora).
- [ ] Leyenda fija en una esquina del mapa; **al hacer clic en un tipo de la leyenda se filtra por ese tipo** (actualiza el filtro de HU-08).

#### HU-12 · Ordenar resultados — **Should · 2 SP · S2**
- [ ] Ordenar por: más recientes (`fechaPublicacion`), menor precio, mayor precio, mayor superficie. Persistido en la URL (`orden=`).

#### HU-13 · Dibujar zona a mano en el mapa — **Won't (este release)**

---

### E3 — Ficha de propiedad, tour 360° y video
Ruta: `#/propiedad/:id` → `src/pages/propiedad.js` · Three.js: `src/three/viewer360.js`

#### HU-14 · Ficha de propiedad completa — **Must · 5 SP · S1**
**Como** Rodrigo (P1) **quiero** ver toda la información de un inmueble en una página **para** decidir si lo visito.

- **Given** `#/propiedad/p12`, **then** veo: galería (imagen procedural de `thumbnail` en 960×640 si no hay fotos), `badges()`, título, precio en su moneda + equivalente, zona/ciudad/departamento, dirección, `specs()` completos (dormitorios, baños, m² construidos, m² de terreno, parqueos, antigüedad), amenities y descripción.
- **Bloque "Documentación"** con un checklist: Folio real en Derechos Reales, Plano aprobado, Impuestos al día, Sin gravámenes. En el MVP los valores se derivan del texto de la descripción o, si no existen, se muestran como "A confirmar con el propietario" (nunca como verificados). En los anticréticos se muestra la nota: *"Exija que el contrato de anticrético se registre en Derechos Reales."*
- Mini mapa Leaflet con un único pin (sin arrastre en móvil hasta tocarlo).
- Tarjeta del publicador: nombre, tipo (Particular / Constructora / Banco / Juzgado), botón **WhatsApp** (`https://wa.me/591XXXXXXXX?text=Hola, me interesa "<título>" (Inmobo.bo #<id>)`, con el número sin espacios ni `+`), botón "Agendar visita" (HU-41) y el favorito (HU-40).
- Para alquiler y anticrético se muestra el monto con el periodo ("Bs 3.500 / mes"); para venta, el precio por m² en $us.
- **Given** un `id` inexistente, **then** se muestra "Este inmueble ya no está disponible" con un enlace a `#/buscar`.

#### HU-15 · Tour virtual 360° con fotografías — **Must · 8 SP · S1**
**Como** la familia Condori (P2) **quiero** recorrer cada ambiente en 360° desde el celular **para** no gastar pasajes en visitas a inmuebles que no nos sirven.

- **Given** una propiedad con `media.panoramas360.length > 0`, **then** la ficha muestra la insignia 360° y un visor Three.js: una `SphereGeometry` invertida (`scale(-1,1,1)`) con textura equirectangular y la cámara en el centro.
- **Datos mock:** si el panorama no tiene `url`, la textura equirectangular (2048×1024) se genera en un canvas a partir de `seed` y `titulo` (paredes, piso de parquet o cerámica, ventanas con vista a montañas, puerta), de forma determinista: la misma semilla produce la misma imagen.
- **Controles:** arrastrar con el mouse o el dedo rota la vista (yaw libre, pitch limitado a ±85°); la rueda o el pellizco hacen zoom (FOV de 30° a 90°); las flechas del teclado también rotan; el visor tiene `tabindex="0"` y un `aria-label`.
- **Selector de ambientes** (Sala, Dormitorio…) como botones; al cambiar hay un fundido ≤ 400 ms y la textura anterior se libera (`texture.dispose()`).
- Al menos un **hotspot** clicable dentro de la escena (p. ej. una flecha en la puerta) que lleva al siguiente ambiente.
- Rotación automática lenta hasta la primera interacción (desactivada con `prefers-reduced-motion`).
- Si no hay panoramas, el bloque no se muestra. El visor se libera al salir de la ruta.
- La primera imagen es visible en < 2 s con red "Fast 4G".

#### HU-16 · Filmaciones: video recorrido y video 360° — **Must · 5 SP · S1**
**Como** comprador **quiero** ver un video del recorrido, normal o en 360°, **para** percibir el inmueble en movimiento y su entorno.

- **Given** una propiedad con `media.videos.length > 0`, **then** la ficha muestra la insignia "▶ Video" y una pestaña **"Video"** junto a "Fotos" y "Tour 360°".
- Si `video.url` tiene valor, se usa un `<video controls playsinline preload="metadata">` con un póster (`thumbnail`).
- **Datos mock (`url` vacía):** se reproduce una "filmación" generada: un canvas animado (cámara que avanza por los ambientes, dibujado con la misma semilla) convertido en un stream con `canvas.captureStream()` y asignado a `video.srcObject`, con controles de Reproducir/Pausa propios. Debe verse como un video, no como una imagen fija.
- **Modo 360°:** si el video tiene `tipo: '360'` (o con el conmutador "Ver en 360°"), el mismo stream se usa como `THREE.VideoTexture` en el visor de HU-15, con los mismos controles de arrastre.
- El video **nunca** se reproduce automáticamente con sonido; se pausa al cambiar de pestaña o de ruta y libera el stream y la textura.

#### HU-17 · Propiedades similares — **Should · 2 SP · S2**
- [ ] Hasta 4 `propertyCard` de la misma ciudad, tipo y operación, con un precio en ±30 %, excluyendo la actual.

#### HU-18 · Compartir ficha — **Could · 1 SP · S2+**
- [ ] Botones "Compartir por WhatsApp" (`wa.me/?text=<url>`) y "Copiar enlace" (`navigator.clipboard`, con `toast`).

#### HU-19 · Pantalla completa y giroscopio en el visor 360° — **Could · 3 SP · S2**
- [ ] Botón de pantalla completa (Fullscreen API); en móvil, la opción "Mover con el celular" (`DeviceOrientationEvent`, pidiendo permiso en iOS).

---

### E4 — Remates
Ruta: `#/remates` → `src/pages/remates.js` · Datos: propiedades con `operacion === 'remate'` y el objeto `remate` (`fecha`, `precioBase`, `entidad`, `expediente`, `garantia`, `tipoRemate`)

#### HU-20 · Listado de bienes en remate (judiciales y bancarios) — **Must · 5 SP · S1**
**Como** Gonzalo (P3) **quiero** ver todos los remates con su fecha, su precio base y la entidad **para** planificar en cuáles participar.

- **Given** `#/remates`, **then** veo un listado de `buscar({operacion:'remate'})` ordenado por `remate.fecha` ascendente; los remates ya vencidos van al final con la etiqueta "Finalizado" y en gris.
- **Filtros:** Tipo de remate (**Todos / Judicial / Bancario**, filtrado en la página por `remate.tipoRemate`), ciudad y tipo de inmueble. Se reflejan en la URL (`#/remates?tipo=bancario&ciudad=Cochabamba&inmueble=casa`; `inmueble` también lo usa HU-54).
- **Cada tarjeta muestra:** foto, tipo de inmueble, zona y ciudad, **precio base** en $us y Bs, **precio referencial** (`precio.monto`) tachado y el **% de descuento** (`1 − precioBase / precio.monto`), entidad (juzgado o banco), **N.º de expediente**, fecha y hora del remate (`formatFecha` con `dateStyle` y `timeStyle`) y una **cuenta regresiva** "Faltan 3 d 04 h 12 min" que se actualiza cada minuto (el intervalo se limpia al salir).
- Una vista "Mapa" alternativa reutiliza el componente de HU-06 con pines rojos.
- Un encabezado explica en 2 líneas la diferencia entre remate judicial y bancario.

#### HU-21 · Bloque de remate en la ficha con garantía y aviso legal — **Must · 3 SP · S1**
**Como** Gonzalo (P3) **quiero** ver en la ficha del remate cuánto debo depositar y qué requisitos hay **para** prepararme con tiempo.

- **Given** una ficha con `operacion === 'remate'`, **then** antes de la descripción aparece un bloque destacado con: tipo de remate, entidad, expediente, fecha y hora, cuenta regresiva, precio base y **garantía = `garantia` % × precio base**, mostrada en $us y en Bs.
- Checklist de requisitos (texto estático): cédula de identidad vigente, depósito de la garantía en la cuenta del juzgado o la entidad, inscripción como postor antes de la hora indicada, revisión del expediente y del folio real.
- Aviso: *"Información referencial. Verifique los datos en el juzgado o la entidad financiera antes de participar."*
- El botón principal dice **"Consultar al juzgado / entidad"** (abre WhatsApp si hay teléfono; si no, muestra los datos de contacto).

#### HU-22 · Calendario de remates — **Should · 3 SP · S2**
- [ ] Vista mensual con los remates por día; al hacer clic en un día se lista ese día.

#### HU-23 · Alertas de nuevos remates — **Won't (requiere backend y notificaciones)**

---

### E5 — Marketplace de particulares
Rutas: `#/marketplace` → `src/pages/marketplace.js` · `#/publicar` → `src/pages/publicar.js`

#### HU-24 · Marketplace de particulares con pestañas Venta / Alquiler / Anticrético — **Must · 3 SP · S1**
**Como** la familia Condori (P2) **quiero** ver solo los avisos de dueños directos **para** tratar sin intermediarios ni comisión.

- [ ] Pestañas **Venta**, **Alquiler** y **Anticrético** (`?operacion=`), con Venta por defecto.
- [ ] Muestra solo las propiedades con `publicador.tipo === 'particular'` (filtrado en la página) en una grilla de `propertyCard`, con las publicaciones del usuario (`getMisPublicaciones()`) primero y la etiqueta "Tu aviso".
- [ ] Filtros mínimos: ciudad y tipo.
- [ ] CTA visible **"Publicar gratis"** → `#/publicar?operacion=<pestaña actual>`.
- [ ] Un texto corto explica qué es el anticrético en la pestaña Anticrético, con un enlace a la calculadora (HU-37).

#### HU-25 · Asistente para publicar con ubicación por clic en el mapa — **Must · 8 SP · S1**
**Como** Don Teodoro (P5) **quiero** publicar mi terreno en pocos pasos y marcar dónde está con un clic **para** recibir consultas sin pagar comisión.

Asistente de **4 pasos** con una barra de progreso, botones "Atrás / Siguiente" y letra ≥ 16 px:
1. **Operación y tipo:** venta / alquiler / anticrético (los tres obligatorios en el selector) y tipo de inmueble. Si se elige terreno, la opción anticrético se deshabilita con una explicación.
2. **Ubicación:** ciudad (centra el mapa), zona (lista de `ciudades.js` + "Otra"), dirección y **mapa Leaflet donde un clic coloca un marcador arrastrable**; se guardan `lat/lng`. No se puede avanzar sin el marcador.
3. **Características y precio:** dormitorios, baños, m² construidos, m² de terreno, parqueos, antigüedad, amenities (checkboxes), precio + moneda (por defecto: $us en venta y anticrético, Bs/mes en alquiler) y **documentación** (folio real sí/no + número de folio opcional, plano aprobado, impuestos al día). Los campos que no aplican se ocultan (un terreno no tiene dormitorios).
4. **Contacto y vista previa:** nombre, celular (WhatsApp) y título y descripción (se autogeneran si están vacíos) → vista previa (HU-26) → **"Publicar"**.

- **When** publico, **then** se llama a `publicar(datos)` con la estructura del modelo `Propiedad` (`operacion`, `tipo`, `precio{monto,moneda,periodo?}`, `ubicacion{departamento,ciudad,zona,direccion,lat,lng}`, `caracteristicas{…}`, `publicador{nombre,telefono}`), aparece un `toast` "¡Tu aviso fue publicado!" y se redirige a `#/propiedad/<id nuevo>`.
- El aviso nuevo aparece en `#/buscar` (en el mapa) y en `#/marketplace` sin recargar.
- `?operacion=anticretico` en la URL preselecciona el paso 1.
- El borrador se conserva si el usuario retrocede entre pasos (en memoria; no hace falta persistirlo).

#### HU-26 · Validaciones y vista previa del aviso — **Must · 3 SP · S1**
**Como** Don Teodoro (P5) **quiero** que el sistema me avise si me falta algo y ver cómo quedará mi aviso **para** publicarlo bien a la primera.
- [ ] Obligatorios: operación, tipo, ciudad, ubicación en el mapa, precio > 0, m² (de terreno si es terreno; construidos si no), nombre y celular.
- [ ] Celular boliviano válido: 8 dígitos que empiezan con 6 o 7 (se guarda como `+591 7xxxxxxx`).
- [ ] Los errores se muestran junto al campo, en español claro ("Ingresa el precio en $us"), con `aria-invalid` y foco en el primer error.
- [ ] La vista previa reutiliza `propertyCard` + un resumen de la ficha con el precio en ambas monedas.
- [ ] Todo el texto ingresado se escapa con `esc()` al mostrarse.

#### HU-27 · Mis publicaciones — **Should · 2 SP · S1 (stretch)**
**Como** particular **quiero** ver y eliminar mis avisos **para** retirarlos cuando venda o alquile.
- [ ] Sección "Mis publicaciones" en `#/marketplace` (o en una pestaña propia) con `getMisPublicaciones()`.
- [ ] El botón "Eliminar" pide confirmación con `openModal` → `eliminarPublicacion(id)` → `toast` y la lista se actualiza.
- [ ] Mensaje vacío con el CTA "Publicar gratis".

#### HU-28 · Subir fotos y panorama 360° propios — **Should · 5 SP · S2**
**Como** particular **quiero** subir mis fotos y una foto 360° tomada con el celular **para** que mi aviso tenga tour virtual.
- [ ] Hasta 6 fotos y 2 panoramas (equirectangulares 2:1); se comprimen en el navegador a JPEG ≤ 1280 px (los panoramas a ≤ 2048 px) y se guardan como dataURL en `media`.
- [ ] Si se supera la cuota de localStorage, se muestra un error claro y no se pierde el aviso.

#### HU-29 · Planes de publicación destacada — **Won't (requiere pagos reales)**

---

### E6 — Marketplace de constructoras con vista 3D del edificio
Rutas: `#/constructoras` → `src/pages/constructoras.js` · `#/constructora/:id` → `src/pages/constructora.js` · Three.js: `src/three/buildingView.js`

#### HU-30 · Directorio de constructoras — **Must · 3 SP · S1**
**Como** Rodrigo (P1) **quiero** ver qué constructoras ofrecen proyectos **para** comparar su trayectoria antes de comprar en preventa.
- [ ] Grilla de `getConstructoras()`: nombre, ciudad, año de fundación, proyectos entregados, descripción, un color o logo (iniciales sobre `color`) y el **número de proyectos activos** (`getProyectos(id).length`).
- [ ] Filtro por ciudad.
- [ ] Debajo, una sección "Todos los proyectos" con los proyectos (`getProyectos()`) filtrables por etapa: **preventa / en construcción / entrega inmediata**.
- [ ] Al hacer clic en una constructora → `#/constructora/:id`.

#### HU-31 · Perfil de constructora con sus proyectos — **Must · 3 SP · S1**
**Como** Daniela (P4) **quiero** que mi constructora tenga una página con todos sus proyectos **para** presentar la empresa a los compradores.
- [ ] Cabecera con los datos de `getConstructora(id)` y los indicadores (años en el mercado, proyectos entregados, proyectos activos).
- [ ] Lista de proyectos: tarjeta con la zona, la etapa, la fecha de entrega, el número de pisos, el **avance de obra** (barra) y el precio "desde" (la tipología más barata, en $us y Bs).
- [ ] Al seleccionar un proyecto se abre su detalle en la misma página (`#/constructora/c2?proyecto=p34`) con la vista 3D (HU-32) y las tipologías.
- [ ] Botón para ver el proyecto como ficha (`#/propiedad/:id`, que también muestra el bloque del proyecto).
- [ ] Si el `id` no existe: "Constructora no encontrada" con un enlace a `#/constructoras`.

#### HU-32 · Vista 3D del edificio con unidades por piso — **Must · 8 SP · S1**
**Como** Rodrigo (P1) o Daniela (P4) **quiero** ver el edificio del proyecto en 3D, piso por piso, con las unidades disponibles **para** elegir mi departamento como en una sala de ventas.

- **Given** un proyecto con `proyecto.pisos = N`, **then** se renderiza un edificio volumétrico de N pisos (losas + volúmenes de las unidades), sobre su lote, con iluminación hemisférica y direccional y sombras suaves.
- **Unidades:** 4 por piso (mock). El estado de cada unidad (**disponible / reservada / vendida**) y su tipología se generan de forma **determinista** a partir del id del proyecto (el mismo proyecto siempre se ve igual) y la proporción de vendidas es coherente con `avanceObra` (a mayor avance, más vendidas). Se generan en la página o en `buildingView.js`, **sin cambiar `store.js`**.
- **Colores:** disponible = verde, reservada = ámbar, vendida = gris; con una leyenda visible que también usa texto o un patrón (no depende solo del color).
- **Interacción:** órbita (arrastre o touch) y zoom limitados; *hover* resalta la unidad; **clic (Raycaster)** muestra un panel con piso, número de unidad, tipología (`tipologias[]`: nombre, m², precio "desde" en $us + Bs) y el estado; si está disponible, el botón **"Cotizar"** (HU-34) o "Agendar visita" (HU-41) si HU-34 no entra.
- **Filtro por tipología** (1, 2 o 3 dormitorios): las unidades que no coinciden se vuelven translúcidas.
- Con `proyecto.etapa === 'en construcción'`, los pisos por encima del `avanceObra` % se muestran en estructura (wireframe) y hay una grúa simple.
- Alternativa accesible y fallback sin WebGL: una tabla de piso × unidad con los estados.
- Se libera al cerrar el detalle o salir de la ruta; ≥ 30 FPS con 18 pisos (72 unidades) con throttling 4×.

#### HU-33 · Avance de obra, etapa y plan de pagos — **Should · 2 SP · S1 (stretch)**
**Como** comprador en preventa **quiero** ver el avance de obra y cómo se paga **para** evaluar el riesgo y planificar mi cuota inicial.
- [ ] Barra de `avanceObra` % y la etapa con un ícono, y la fecha de entrega.
- [ ] Plan de pagos referencial (mock): 30 % de cuota inicial, 40 % en cuotas durante la obra y 30 % contra entrega, calculado sobre el precio de la tipología elegida, en $us y Bs.

#### HU-34 · Solicitar cotización de una unidad — **Should · 2 SP · S1 (stretch)**
**Como** comprador **quiero** pedir una cotización de una unidad específica **para** que la constructora me contacte con condiciones reales.
- [ ] Modal (`openModal`) con nombre, celular y fecha preferida para el contacto, con la unidad prellenada (proyecto, piso, unidad, tipología).
- [ ] Se guarda con `agendarVisita({propiedadId: <id del proyecto>, nombre, telefono, fecha, modalidad: 'cotizacion'})` y muestra el `toast` "La constructora te contactará por WhatsApp".
- [ ] Botón alternativo "Escribir por WhatsApp" con un mensaje prellenado que incluye la unidad.

#### HU-35 · Comparar proyectos — **Could · 3 SP · S2+**
- [ ] Seleccionar hasta 3 proyectos y verlos en una tabla (zona, etapa, entrega, precio desde, $us/m², avance).

---

### E7 — Herramientas
Ruta: `#/herramientas` → `src/pages/herramientas.js` (pestañas: `?h=credito | anticretico | conversor`)

#### HU-36 · Simulador de crédito de vivienda en Bs/$us — **Must · 5 SP · S1**
**Como** Rodrigo (P1) **quiero** calcular la cuota mensual de un crédito de vivienda **para** saber qué precio de departamento me puedo permitir.

- [ ] Entradas: precio del inmueble, moneda ($us/Bs), **% de cuota inicial** (por defecto 20 %, mínimo 10 %), **tasa anual %**, **plazo en años** (5–30) y moneda del crédito (Bs o $us).
- [ ] Preset **"Vivienda de interés social (Ley 393)"**: aplica una tasa referencial según el valor del inmueble (valores por defecto 5,5 % / 6 % / 6,5 % por tramos de valor) y el preset **"Crédito comercial"** (por defecto 9 %). **Todas las tasas y los tramos son parámetros editables** en una constante y se muestran como "referenciales" (el PO los valida con el cliente).
- [ ] Cálculo con el **sistema francés** (cuota fija): `cuota = P · i / (1 − (1 + i)^−n)`, con `i` = tasa/12 y `n` = años × 12.
- [ ] Resultados: monto financiado, **cuota mensual en Bs y $us**, total pagado, total de intereses e **ingreso familiar mínimo sugerido** (cuota ≤ 30 % del ingreso).
- [ ] Gráfico simple (canvas o barras CSS) de capital vs. interés, y la tabla de amortización del primer año (desplegable).
- [ ] **Given** que entro desde una ficha (`#/herramientas?h=credito&precio=95000&moneda=USD`), **then** el precio viene prellenado. La ficha (HU-14) tiene un enlace "Simular crédito" para las ventas.
- [ ] Prueba de referencia: $us 100.000, 20 % inicial, 6 %, 20 años → cuota ≈ **$us 573,14** (≈ Bs 3.989).

#### HU-37 · Calculadora de anticrético vs. alquiler — **Must · 3 SP · S1**
**Como** la familia Condori (P2) **quiero** comparar si me conviene el anticrético o seguir alquilando **para** decidir con números qué hacer con nuestros ahorros.
- [ ] Entradas: monto del anticrético ($us), plazo (meses, por defecto 24), alquiler mensual equivalente (Bs) y **rendimiento alternativo** anual del dinero (por defecto 4 %, p. ej. un DPF).
- [ ] Resultados: alquiler total ahorrado en el plazo (Bs y $us), costo de oportunidad (rendimiento que se deja de ganar), **beneficio neto** y un veredicto en lenguaje simple ("En este escenario, el anticrético te ahorra Bs X").
- [ ] Recuadro de riesgos y buenas prácticas: registrar el contrato en **Derechos Reales**, verificar el **folio real** y los gravámenes del inmueble, exigir minuta notariada y la devolución del monto al finalizar.
- [ ] Prellenado desde una ficha de anticrético (`?h=anticretico&monto=25000`).
- [ ] Prueba de referencia: $us 20.000, 24 meses, alquiler Bs 2.000, rendimiento 4 % → alquiler ahorrado Bs 48.000; costo de oportunidad (interés simple) ≈ $us 1.600 (≈ Bs 11.136); beneficio ≈ Bs 36.864.

#### HU-38 · Conversor Bs ⇄ $us — **Must · 1 SP · S1**
**Como** cualquier usuario **quiero** convertir montos entre bolivianos y dólares **para** entender los precios en la moneda en que pienso.
- [ ] Dos campos enlazados: al escribir en uno se actualiza el otro en vivo.
- [ ] Tipo de cambio oficial por defecto `TIPO_CAMBIO` (6,96) y un campo editable "Tipo de cambio referencial", con un botón "Restablecer oficial".
- [ ] Formato `es-BO` (`Bs 69.600`, `$us 10.000`).

#### HU-39 · Tasador referencial por zona — **Could · 5 SP · S2+**
- [ ] Estima un rango de precio con la mediana de $us/m² de las propiedades mock de la misma zona y tipo; aviso "no es un avalúo".

---

### E8 — Favoritos y agenda de visitas
Rutas: `#/favoritos` → `src/pages/favoritos.js` · modal de visita reutilizable

#### HU-40 · Favoritos — **Must · 2 SP · S1**
**Como** Rodrigo (P1) **quiero** guardar inmuebles con un corazón y verlos juntos **para** compararlos con mi familia.
- [ ] El corazón de `propertyCard` y de la ficha usa `toggleFavorito(id)` y refleja el estado (`aria-pressed`).
- [ ] `#/favoritos` lista `getFavoritos()` → `getPropiedad()` en una grilla de `propertyCard`, ignorando los ids que ya no existen.
- [ ] Al quitar un favorito desde esta página, la tarjeta desaparece sin recargar.
- [ ] Estado vacío: "Aún no guardaste inmuebles" con el enlace "Explorar en el mapa" → `#/buscar`.
- [ ] Contador de favoritos en el header (opcional dentro de la historia si no toca `index.html`; si lo toca, se coordina con el SM).

#### HU-41 · Agendar visita presencial o virtual — **Must · 3 SP · S1**
**Como** la familia Condori (P2) **quiero** pedir una visita al inmueble en una fecha y hora **para** conocerlo sin largas idas y vueltas por mensajes.
- **Given** una ficha, **when** presiono "Agendar visita", **then** se abre un `openModal` con: nombre, celular (validación de HU-26), fecha (desde mañana hasta 30 días), franja horaria (mañana / tarde) y modalidad **Presencial / Virtual (videollamada)**.
- **When** confirmo, **then** se llama a `agendarVisita({propiedadId, nombre, telefono, fecha, modalidad})`, se muestra el `toast` "Visita solicitada para el <fecha>" y se ofrece un enlace de WhatsApp al publicador con el mensaje "Hola, agendé una visita para el <fecha> vía Inmobo.bo".
- En los remates, el botón se reemplaza por "Consultar al juzgado / entidad" (HU-21).

#### HU-42 · Mis visitas agendadas — **Should · 2 SP · S2**
- [ ] Sección en `#/favoritos` con las visitas guardadas (requiere agregar `getVisitas()` de solo lectura al store, coordinado con el SM) y la opción de cancelar.

#### HU-43 · Alertas de búsqueda guardada — **Won't (requiere backend, login y notificaciones)**

### E9 — Elige tu inmueble en 3D (alcance agregado por el cliente el 2026-12-03)
Ruta: `#/explorar` → `src/pages/explorar.js` (hoy es un stub) · Three.js: `src/three/selectorTipo.js` (nuevo; reutiliza los generadores procedurales de casa, edificio y terreno de `cityHero.js`) · Referente: `docs/02-referente-dreamhouse.md` (configurador Pierret Dream House)

**Requisito del cliente:** "que el usuario haga clic en el tipo de propiedad que le interesa", dentro de una experiencia 3D guiada **tipo → estilo o variante → ciudad, entorno y operación → resultados en el mapa**. Del referente se adopta: una sola decisión por pantalla, un modelo 3D grande al centro con un cartel flotante, un carrusel de miniaturas abajo, botones grandes con sombra "3D" y "Volver". **No se adopta:** login, email, galería, votación ni concurso (HU-59, Won't).

**Mapeo de las variantes a los filtros de `buscar()`** (contrato para HU-52/53/54; los parámetros ya existen en el store):

| Tipo | Variante | Parámetros que agrega a `#/buscar` |
|---|---|---|
| Casa | Casa de campo | — (solo `tipo=casa`) |
| Casa | Casa de 2 plantas | `q=2 plantas` |
| Casa | Condominio | `q=condominio` |
| Casa | Residencia con piscina | `q=piscina` |
| Departamento | Monoambiente | `q=monoambiente` |
| Departamento | 2 dormitorios | `dormitorios=2` |
| Departamento | Penthouse | `q=penthouse` |
| Terreno | Urbano | — (solo `tipo=terreno`) |
| Terreno | En urbanización | `q=urbanización` |
| Terreno | Agrícola | — (solo `tipo=terreno`) |
| Local comercial / Oficina | (sin paso 2: se salta al paso 3) | — |

Regla: si una variante con `q` da 0 resultados para la ciudad y la operación elegidas, el contador lo muestra y ofrece "Ver todos los `<tipo>`" (sin `q`). Nunca se navega a un mapa vacío sin avisar.

#### HU-50 · Página `#/explorar`: asistente 3D guiado paso a paso — **Must · 5 SP · S1 (cliente)**
**Como** visitante que no sabe por dónde empezar **quiero** un recorrido guiado de pocos pasos con una sola decisión por pantalla **para** llegar a inmuebles que me interesan sin enfrentarme a un formulario de filtros.

- **Given** que abro `#/explorar`, **then** veo el paso 1 con un indicador de progreso **"1 Tipo · 2 Estilo · 3 Ciudad y operación · 4 Resultados"**, un canvas 3D grande al centro (≥ 60vh en escritorio, ≥ 50vh en móvil) y los controles abajo.
- Cada paso tiene un botón principal grande (estilo juego: color plano y sombra inferior) y un botón **"Volver"** (excepto el paso 1). "Volver" conserva las elecciones previas.
- El estado vive en la URL: `#/explorar?paso=2&tipo=departamento&variante=penthouse&ciudad=…&operacion=…`. Recargar la página o usar el botón Atrás del navegador restaura el paso y las elecciones. Un parámetro inválido vuelve al último paso válido.
- La escena Three.js se crea **una sola vez** para todo el asistente (no por paso) y se libera en la función de limpieza de `render()` (`dispose()`, sin `requestAnimationFrame` activos al salir).
- ≥ 30 FPS con throttling de CPU 4×; `setPixelRatio(Math.min(devicePixelRatio, 2))`; el loop se pausa con la pestaña oculta.

#### HU-51 · Paso 1: elegir el tipo de inmueble con clic en un carrusel 3D — **Must · 8 SP · S1 (cliente)**
**Como** Don Teodoro (P5) o Rodrigo (P1) **quiero** hacer clic sobre el tipo de inmueble que me interesa, viéndolo en 3D, **para** elegir de forma visual e intuitiva.

- **Given** el paso 1, **then** se muestran 5 modelos *low-poly* procedurales: **Casa, Departamento, Terreno, Local comercial y Oficina**, cada uno sobre una isla de césped con un **cartel flotante** con su nombre (`TIPO_LABEL`).
- El modelo seleccionado está al centro y en grande; los vecinos se ven a los lados, más pequeños y desaturados (carrusel).
- **Formas de elegir (todas obligatorias):**
  - **Clic o toque sobre el modelo 3D** (Raycaster): sobre un vecino lo trae al centro; sobre el central lo confirma.
  - **Miniaturas** abajo (5 botones con un render o un ícono de cada tipo, con `aria-pressed`).
  - Flechas **"Anterior / Siguiente"** y teclado **← →**; **Enter** confirma.
  - En móvil, deslizar a izquierda o derecha.
- *Hover* sobre un modelo: cursor `pointer`, leve elevación o brillo.
- La transición entre tipos interpola posición y rotación (≤ 500 ms; instantánea con `prefers-reduced-motion`).
- Botón **"ELEGIR ESTE TIPO"** → paso 2 (o paso 3 directo para Local comercial y Oficina).
- Debajo del cartel o en el pie se muestra cuántos avisos hay de ese tipo en todo el país (`buscar({tipo}).length`).

#### HU-52 · Paso 2: elegir estilo o variante según el tipo — **Must · 5 SP · S1 (cliente)**
**Como** comprador **quiero** elegir el estilo de casa, departamento o terreno **para** acotar la búsqueda a lo que realmente imagino.

- **Given** el tipo elegido en el paso 1, **then** el carrusel muestra sus variantes según la tabla de mapeo de arriba: Casa (4), Departamento (3), Terreno (3).
- Cada variante es una **modificación visible del mismo modelo procedural**: casa de campo con techo a dos aguas y cerco; casa de 2 plantas con un segundo piso; condominio con 3 casas iguales y una muralla con portón; residencia con piscina (un plano celeste); monoambiente como torre baja con una sola ventana resaltada; 2 dormitorios como torre media; penthouse con una terraza y una baranda en el último piso; terreno urbano con cerco de ladrillo; en urbanización con lotes marcados y una calle; agrícola con surcos verdes.
- Se elige igual que en HU-51 (clic en el modelo, miniaturas, flechas y teclado). Botones **"CONFIRMAR"** y **"Volver"**.
- Opción **"Cualquier estilo"** que no agrega filtros.
- La variante elegida se guarda en la URL (`variante=`) y se traduce a los parámetros de búsqueda según la tabla.

#### HU-53 · Paso 3: ciudad y operación con contador en vivo — **Must · 3 SP · S1 (cliente)**
**Como** la familia Condori (P2) **quiero** elegir mi ciudad y si quiero comprar, alquilar o tomar en anticrético **para** ver cuántas opciones reales hay antes de ir al mapa.

- [ ] Selector de **ciudad** con las 10 capitales de `CIUDADES` (botones o lista; por defecto "Todo Bolivia").
- [ ] Selector de **operación**: **Comprar** (`venta`), **Alquilar** (`alquiler`), **Anticrético** (`anticretico`), **Remate** (`remate`) y **Proyecto nuevo** (`proyecto`). Con el tipo Terreno, Anticrético se deshabilita con la explicación "Los terrenos no suelen darse en anticrético".
- [ ] **Contador en vivo:** al cambiar cualquier selección se recalcula `buscar({tipo, ciudad, operacion, q?, dormitorios?}).length` y se muestra en la escena ("**37** departamentos en venta en Santa Cruz"), en un cartel flotante o en un rótulo sobre el canvas, anunciado con `aria-live="polite"`.
- [ ] El modelo elegido sigue visible al centro (con su variante).
- [ ] Botón principal: **"VER N INMUEBLES EN EL MAPA"** (HU-54).

#### HU-54 · Resultado: "Ver N inmuebles en el mapa" con filtros aplicados — **Must · 2 SP · S1 (cliente)**
**Como** usuario **quiero** que al terminar el asistente se abra el mapa ya filtrado **para** seleccionar el inmueble con un clic, sin repetir mis elecciones.

- **Given** tipo, variante, ciudad y operación elegidos, **when** presiono "VER N INMUEBLES EN EL MAPA", **then** navego a `#/buscar?tipo=…&ciudad=…&operacion=…[&q=…][&dormitorios=…]` (solo con los parámetros llenos) y `#/buscar` (HU-06/HU-08) muestra exactamente **N** resultados, centrado en la ciudad.
- Con operación **Remate** se navega a `#/remates?ciudad=…&inmueble=<tipo>` (HU-20 lee el parámetro `inmueble`), y con **Proyecto nuevo** a `#/buscar?operacion=proyecto&…` (los proyectos están en el mapa como cualquier propiedad).
- **Given N = 0**, **then** el botón principal se deshabilita y se ofrecen las alternativas "Ver todos los `<tipo>` en `<ciudad>`" (sin variante) y "Ver en todo Bolivia".
- Prueba de aceptación: el número del contador coincide con el contador "N inmuebles encontrados" de `#/buscar` en 5 combinaciones elegidas por el PO.

#### HU-55 · Accesos a `#/explorar` desde el hero y el menú — **Must · 1 SP · S1 (cliente)**
**Como** visitante **quiero** encontrar la experiencia 3D desde la portada y el menú **para** usarla sin buscarla.
- [ ] El menú principal ya tiene "Explorar 3D" (`index.html`); verificar que se marque como activo en `#/explorar`.
- [ ] El hero de la home (HU-01) tiene un CTA secundario **"Elige tu inmueble en 3D"** → `#/explorar`.
- [ ] El buscador del home (HU-02) muestra el enlace "¿No sabes qué buscar? Explora en 3D".

#### HU-60 · Selector accesible y sin WebGL (versión 2D) — **Must · 2 SP · S1 (cliente)**
**Como** usuario de un celular antiguo, de teclado o de lector de pantalla **quiero** completar el mismo recorrido sin 3D **para** no quedarme fuera de la experiencia.
- **Given** un navegador sin WebGL (`supportsWebGL()` falso o `?nowebgl=1`), **then** cada paso se muestra como una grilla de tarjetas grandes (ícono + nombre + cantidad de avisos) con la misma lógica, la misma URL y el mismo resultado.
- En la versión 3D, el canvas tiene `role="img"` con un `aria-label` que describe el modelo actual, y todos los controles equivalentes (miniaturas, flechas, selectores) son botones HTML alcanzables con Tab.
- Con `prefers-reduced-motion`, no hay rotaciones automáticas ni transiciones animadas de cámara.

#### HU-56 · Entornos 3D por región — **Should · 5 SP · S1 (stretch)**
**Como** usuario **quiero** que la escena cambie según la ciudad que elijo **para** sentir que el portal conoce mi región.
- [ ] **Altiplano** (La Paz, El Alto, Oruro, Potosí): suelo ocre, cielo frío y la silueta nevada del Illimani o de cerros al fondo.
- [ ] **Llanura tropical** (Santa Cruz, Trinidad, Cobija): suelo verde intenso, palmeras *low-poly* y cielo cálido.
- [ ] **Valle** (Cochabamba, Sucre, Tarija): colinas verdes suaves y árboles.
- [ ] "Todo Bolivia": la isla neutra del paso 1.
- [ ] El cambio de entorno es un fundido ≤ 600 ms y libera las geometrías y los materiales del entorno anterior. Los generadores se cachean por región (no se recrean al volver a elegir la misma).

#### HU-57 · "Sorpréndeme" — **Should · 2 SP · S1 (stretch)**
**Como** visitante curioso **quiero** un botón que me muestre un inmueble al azar **para** descubrir oferta sin decidir nada.
- [ ] Botón "Sorpréndeme 🎲" visible en todos los pasos; elige al azar una propiedad con `destacado === true` que cumpla las elecciones hechas hasta ese momento (si no hay, cualquier destacada) y navega a `#/propiedad/:id`.
- [ ] Reemplaza el "modo aleatorio" del referente.

#### HU-58 · Intro animada de puertas o ventanas — **Could · 2 SP · S2+**
- [ ] Al entrar a `#/explorar` por primera vez en la sesión, dos hojas de puerta se abren hacia los lados (≤ 1,2 s) y revelan la escena; con el botón "Saltar" y omitida con `prefers-reduced-motion`.

#### HU-59 · Guardar mi configuración, galería y votación — **Won't (requiere login y backend; el concurso no aplica al negocio)**


### E10 — Inicio por operación con fotos reales (cliente, 2026-12-14/15)
Detalle y criterios de aceptación: `docs/scrum/05-inicio-fotos-ciudades.md` (HU-61, reemplazada) y `docs/scrum/06-inicio-operaciones-y-alquiler-temporal.md` (HU-62, HU-63). Reemplaza al hero 3D de HU-01 por pedido del cliente.

### E11 — Alquiler temporal entre particulares con pago en USDT (cliente, 2026-12-15)
Detalle: `docs/scrum/06-inicio-operaciones-y-alquiler-temporal.md` (HU-64 a HU-69). La tarifa del 3 % la paga el huésped (decisión del cliente, R-22). Hoy funciona en modo demostración: sin billeteras de la plataforma ni verificación on-chain (HU-67).

### E12 — Programa de creadores con recompensas (propuesta del cliente, 2026-12-15)
Rutas previstas: `#/creadores` (postularse y panel), `#/campanas` (panel del anunciante), `/r/<código>` (enlace de atribución). **Requiere backend, login, la aplicación de desarrollador de TikTok aprobada y el dictamen legal (R-23). No entra antes del Sprint 3.**

**Propuesta del cliente:** entregar tokens a creadores de TikTok que promocionen inmuebles, controlando la promoción con archivos IPFS y códigos QR en sus publicaciones, y pagando según las vistas.

**Cómo la resolvemos (decisión de producto):**
- **Las vistas solo se pueden leer desde TikTok.** El creador conecta su cuenta con *Login Kit* y, con su permiso, la **Display API** devuelve las vistas, likes, comentarios y compartidos de sus propios videos. Así se comprueba que la cuenta y el video son suyos y que el número no sale de una captura de pantalla.
- **Se paga poco por alcance y más por resultados** que mide Inmobo: visitas únicas a la ficha, contactos y visitas agendadas, y cierres. Las vistas se compran con bots; los contactos y los cierres no.
- **El QR es para uso fuera de la pantalla del celular** (carteles, volantes, ferias). Dentro de TikTok, nadie escanea un QR que está en el mismo celular: se usa un **enlace único** en la bio o en un comentario fijado y un **código corto** dicho en el video.
- **IPFS no mide nada.** Es opcional y solo sirve como registro inalterable de las condiciones, del video aprobado y de las métricas (HU-81). Todo lo que se sube a IPFS es público y no se puede borrar: nunca datos personales.
- ~~Fase 1 sin token propio~~ (reemplazado por las reglas del cliente de abajo).
- **Quién paga:** el presupuesto de cada campaña lo pone el anunciante (propietario o constructora). Inmobo cobra un margen sobre ese presupuesto.

**Reglas definidas por el cliente (2026-12-15, reemplazan la «fase 1 sin token» y la fórmula de ejemplo):**
- El creador **pega el link de su video de TikTok** y elige el **inmueble** que promociona y el **periodo** de la campaña (por ejemplo, del 1/12/26 al 22/12/26).
- El sistema **revisa las vistas una vez por día** durante el periodo y paga tokens por las vistas nuevas. Las vistas que el video tenía antes del periodo no se pagan.
- **1 token = 10 vistas** de TikTok · **1 USDT = 200 tokens** (1 USDT = 2.000 vistas).
- **Suministro fijo de 1.000.000 de tokens** (equivalen a 5.000 USDT o 10 millones de vistas). Pagar mueve tokens de la tesorería al creador; al canjearlos vuelven a la tesorería. Si la tesorería se agota, lo debido queda pendiente.
- **Los tokens se canjean por USDT dentro de la plataforma**, a una billetera validada por red (TRC-20, BEP-20, ERC-20), con un mínimo de 200 tokens.
- HU-82 pasa de Won't a **Must** por decisión del cliente. R-23 sigue abierto: el dictamen legal se necesita antes de enviar USDT reales.
- **Hecho (demo, 2026-12-15):** pantalla `#/creadores` (registro del link, periodo, lecturas diarias, tokens) y `#/creadores/billetera` (saldo y canje). Las vistas las genera un simulador y los canjes no envían USDT: falta el backend con la API de TikTok (HU-71, HU-74) y la tesorería real.

**Fórmula de recompensa original (propuesta del equipo, ya no aplica):**

| Qué se mide | Quién lo mide | Ejemplo |
|---|---|---|
| Vistas verificadas del video | API de TikTok | 2 créditos cada 1.000 vistas, tope de 100 por video |
| Visitas únicas a la ficha desde el enlace o el código | Inmobo | 0,5 créditos por visita única |
| Contactos calificados (WhatsApp, visita agendada) | Inmobo | 5 créditos por contacto |
| Venta o alquiler cerrado | Inmobo + anunciante | Bono, por ejemplo una parte de la comisión |

#### HU-70 · Campañas de promoción de inmuebles con creadores — **Must · 5 SP · S3**
**Como** propietario o constructora **quiero** crear una campaña para mi inmueble con un presupuesto y reglas de pago **para** que creadores lo promocionen y yo pague solo por resultados medidos.
- **Given** que tengo un aviso publicado, **when** creo una campaña, **then** defino: inmueble o proyecto, fechas, **presupuesto total**, tope por creador y por video, y los valores de cada resultado (vistas, visitas, contactos, cierre).
- El presupuesto se **reserva por adelantado** (créditos o USDT). La campaña se pausa sola cuando el presupuesto comprometido llega al total.
- La campaña muestra las condiciones que verá el creador, incluida la obligación de marcar el video como **contenido de marca** en TikTok.

#### HU-71 · Registro de creadores y conexión de la cuenta de TikTok — **Must · 5 SP · S3**
**Como** creador **quiero** registrarme y conectar mi TikTok **para** postularme a campañas y que mis métricas se lean de forma oficial.
- Conexión con **Login Kit de TikTok** (OAuth) pidiendo solo los permisos necesarios (datos básicos del perfil, estadísticas de la cuenta y lista de videos). El creador puede desconectar su cuenta en cualquier momento.
- **Requisitos mínimos** configurables: antigüedad de la cuenta, seguidores y tasa de interacción. Si no los cumple, ve el motivo.
- Acepta los términos: contenido de marca obligatorio, plazo de liberación, topes, cláusula de devolución por fraude y su responsabilidad tributaria. Se guarda la versión aceptada.

#### HU-72 · Enlace, código y QR únicos por creador e inmueble — **Must · 3 SP · S3**
**Como** creador aceptado en una campaña **quiero** mi enlace, mi código corto y un QR **para** que cada interesado que llegue por mí quede atribuido.
- Enlace `inmobo.bo/r/<código>` que lleva a la ficha y registra la atribución; código corto legible (por ejemplo `ANA23`) que también se puede escribir en el buscador de Inmobo; QR descargable en PNG y SVG.
- La atribución dura 30 días en el dispositivo (último creador que trajo a la persona).
- La pantalla explica dónde usar cada uno: enlace en la bio o en un comentario fijado, código dicho en el video, QR solo fuera de la pantalla del celular.

#### HU-73 · Registro y verificación del video publicado — **Must · 3 SP · S3**
**Como** creador **quiero** registrar el video que publiqué **para** que empiece a contar en la campaña.
- El creador elige el video desde la lista de **sus** videos que devuelve la API (no se acepta un enlace de otra cuenta).
- Se verifica que el video se publicó dentro de las fechas de la campaña y que la descripción incluye el código. Si falta algo, el video queda en «Revisión» con el motivo.
- Se guarda una copia de los datos públicos del video y su hash como respaldo (HU-81).

#### HU-74 · Métricas diarias del video desde la API de TikTok — **Must · 5 SP · S3**
- Un proceso del backend lee una vez por día vistas, likes, comentarios y compartidos de cada video registrado y guarda una foto diaria con fecha y hora.
- Si el creador desconecta la cuenta o borra el video, la medición se detiene y lo ya liberado se mantiene; lo pendiente queda en revisión.
- Respeta los límites de uso de la API y reintenta ante errores sin duplicar fotos.

#### HU-75 · Atribución en Inmobo: visitas únicas, contactos, visitas agendadas y cierres — **Must · 5 SP · S3**
- **Visita única:** una por dispositivo y por día, sin bots (lista de agentes conocidos, límite por IP).
- **Contacto calificado:** clic en WhatsApp, cotización enviada o visita agendada (HU-41) con celular válido.
- **Cierre:** lo confirma el anunciante desde su panel (HU-80), con el código del creador.
- Cada evento guarda campaña, creador, inmueble y fecha. Nunca se muestran al creador los datos personales de los interesados.

#### HU-76 · Motor de recompensas con topes y plazo de liberación — **Must · 5 SP · S4**
- Calcula la recompensa con la fórmula de la campaña y aplica los topes por video, por creador y por campaña.
- La recompensa queda **pendiente** y se **libera a los 14–30 días** (configurable): TikTok elimina vistas falsas con retraso.
- Si se detecta fraude antes o después de liberar, se descuenta (cláusula aceptada en HU-71).
- Cada cálculo queda explicado línea por línea («1.000 vistas × 2 = 2 créditos; tope aplicado»).

#### HU-77 · Controles antifraude y revisión manual — **Must · 5 SP · S4**
- Alertas automáticas: muchas vistas con casi nada de interacción, picos repentinos, visitas desde pocas IP, contactos repetidos con el mismo celular.
- Una alerta deja la recompensa del video en **revisión manual** hasta que un administrador la apruebe o la rechace con motivo.
- Se puede suspender a un creador; sus recompensas pendientes quedan congeladas.

#### HU-78 · Pago de recompensas, fase 1: créditos Inmobo o USDT — **Must · 5 SP · S4**
- **Créditos Inmobo:** saldo interno para destacar avisos, descuentos en la tarifa del alquiler temporal y servicios. No se convierten en dinero.
- **USDT (si el dictamen legal lo permite):** retiro a una billetera validada por red (reutiliza la validación de E11), con mínimo de retiro y registro del hash de la transferencia.
- El creador ve el comprobante de cada pago. El backend genera un reporte para la contabilidad.

#### HU-79 · Panel del creador — **Should · 3 SP · S4**
Campañas disponibles y aceptadas, sus enlaces y QR, métricas por video, recompensas pendientes, liberadas y en revisión, e historial de pagos.

#### HU-80 · Panel del anunciante con costo por contacto — **Should · 3 SP · S4**
Resultados por campaña y por creador: vistas, visitas, contactos, cierres, gasto y **costo por contacto**. Permite pausar la campaña, excluir creadores y confirmar cierres.

#### HU-81 · Registro auditable de la campaña — **Could · 3 SP · S4+**
Hash de las condiciones aceptadas, del video aprobado y de las fotos de métricas, publicado en IPFS o anclado en una blockchain, para que cualquiera pueda comprobar que no se modificaron. **Sin datos personales**: lo que se sube a IPFS es público y no se puede borrar.

#### HU-82 · Token Inmobo canjeable por USDT — **Must (decisión del cliente, 2026-12-15)**
Reglas: 1 token = 10 vistas, 1 USDT = 200 tokens, suministro fijo de 1.000.000. Antes había quedado en Won't porque un token canjeable por dinero puede considerarse un medio de pago o un activo regulado en Bolivia (BCB, ASFI) y tiene efectos tributarios: el canje con USDT reales espera el dictamen de R-23.

**Riesgos de E12**

| # | Riesgo | Mitigación / responsable |
|---|---|---|
| R-23 | **Regulación**: un token canjeable o pagos en cripto a creadores pueden estar regulados (BCB, ASFI) y generan obligaciones tributarias | Fase 1 con créditos de uso interno; dictamen de un abogado antes de USDT o token (PO) |
| R-24 | **Acceso a la API de TikTok**: la aplicación de desarrollador necesita revisión y aprobación de TikTok, y los permisos pueden cambiar | Solicitar el acceso al inicio del Sprint 3; si se demora, medir solo resultados en Inmobo (HU-75) |
| R-25 | **Vistas falsas y fraude** | Pago diferido, topes, alertas y revisión manual (HU-76, HU-77); pesar más los contactos y los cierres que las vistas |
| R-26 | **Publicidad no identificada** | Contenido de marca obligatorio en los términos; un video sin esa marca no recibe recompensa |
| R-27 | **Datos personales** de los interesados y de los creadores | Nunca en IPFS ni en reportes del creador; solo datos agregados |

---

## 7. Dependencias clave del Sprint 1

```
HU-06 (mapa) ──► HU-07 ──► HU-11 ──► HU-09
   │                └──► HU-20 (vista mapa de remates)
   └──► HU-25 (componente de mapa con clic para publicar)
HU-08 (filtros) ◄── HU-02 (home envía parámetros)
HU-14 (ficha) ──► HU-15 (360) ──► HU-16 (video 360 usa el visor)
   ├──► HU-21 (bloque remate)   ├──► HU-40 / HU-41 (botones en ficha)
   └──► HU-36 / HU-37 (enlaces "Simular")
HU-25 ──► HU-26 ──► HU-24 (los avisos nuevos se ven en el marketplace)
HU-30 ──► HU-31 ──► HU-32 ──► HU-33 / HU-34
HU-01 ──► HU-04 (el fallback se aplica también a HU-15, HU-16 y HU-32)
HU-01 (generadores de cityHero.js) ──► HU-51 ──► HU-52 ──► HU-53 ──► HU-54 ──► HU-08 (buscar lee tipo/ciudad/operacion/q/dormitorios)
HU-50 ──► HU-51..HU-54, HU-60 · HU-53 ──► HU-56 · HU-50 ──► HU-55, HU-57

E12 (Sprint 3 en adelante; requiere backend y login):
HU-71 (TikTok conectado) ──► HU-73 (video) ──► HU-74 (métricas) ──┐
HU-70 (campaña) ──► HU-72 (enlace/código/QR) ──► HU-75 (atribución) ┴──► HU-76 (recompensas) ──► HU-78 (pago)
HU-77 (antifraude) ──► HU-76 · HU-41 (visitas) ──► HU-75 · E11 (validación de billeteras) ──► HU-78
```

**Recomendación de arranque (día 1):** crear un componente de mapa reutilizable (`src/components/mapa.js` o similar, acordado con el SM) y el esqueleto de `src/three/viewer360.js`, porque desbloquean 6 historias.

---

## 8. Preguntas abiertas para el cliente (no bloquean el Sprint 1)

1. ¿Qué tasas y tramos de vivienda social se deben mostrar por defecto (Ley 393 y reglamentos vigentes)?
2. ¿Qué tipo de cambio "de mercado" se debe mostrar, además del oficial, y de qué fuente?
3. ¿Habrá convenios con entidades financieras para cargar los remates bancarios en el futuro?
4. ¿Las constructoras pagarán por estar en el marketplace (modelo de negocio post-MVP)?
5. ¿Hay fotos 360° y videos reales de algún cliente piloto para reemplazar el mock en la demo?
6. **E12:** ¿qué valores tendrá la fórmula de recompensa (por vista, visita, contacto y cierre) y qué margen cobra Inmobo sobre el presupuesto de cada campaña?
7. **E12:** ¿la fase 1 paga con créditos de uso interno o en USDT? ¿Quién contrata el dictamen legal sobre el token y los pagos en cripto?
8. **E12:** ¿solo TikTok o también Instagram y Facebook? (Meta tiene su propia API y su propio proceso de aprobación)
