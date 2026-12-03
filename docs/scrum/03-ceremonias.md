# 03 — Ceremonias, Definition of Done técnica y convenciones: Sprint 1

> Autor: Scrum Master · Fecha: 2026-12-03 · Sprint 1: **lunes 2026-12-07 → viernes 2026-12-18**
> Horario: Bolivia (America/La_Paz, UTC−4). Planning y Sprint Backlog: `docs/scrum/02-sprint-1-planning.md`.

---

## 1. Calendario del sprint

| Día | Fecha | Evento | Hora | Duración | Participan | Resultado esperado |
|---|---|---|---|---|---|---|
| D1 | Lun 07/12 | **Sprint Planning** (parte 1: *qué* · parte 2: *cómo*) | 09:00–12:00 | 3 h | PO, SM, Dev 1–3 | Sprint Goal aceptado, Sprint Backlog con tareas, adenda de contratos firmada, plan de recorte acordado |
| D1 | Lun 07/12 | PR #0 del SM (stubs de páginas + helpers de `ui.js`) | antes de 12:00 | — | SM | `npm run build` en verde en `main` |
| D1 | Lun 07/12 | Stubs de contrato (`src/three/*`, `mapa.js`) | antes de 18:00 | — | Dev 1, Dev 2 | Firmas reales disponibles en `main` |
| D2–D9 | Mar 08 → Jue 17 | **Daily Scrum** | 09:00–09:15 | 15 min | Dev 1–3 (SM facilita; PO opcional) | Plan del día, impedimentos visibles |
| D5 | Vie 11/12 | *Checkpoint* de integración (no es ceremonia Scrum: sesión de trabajo después de la daily) | 09:15–09:45 | 30 min | Dev 1–3, SM, PO | Recorrido de las 10 rutas en `main`, prueba de dependencias D-2 a D-8, decisión de recortes R1–R6 |
| D6 | Lun 14/12 | Decisión de traspaso de `herramientas.js` (en la daily) | 09:00–09:15 | — | SM, Dev 1, Dev 3 | Se traspasa o no; queda registrado en el tablero |
| D8 | Mié 16/12 | **Product Backlog Refinement** (para el Sprint 2) | 15:00–16:00 | 1 h | PO, SM, Dev 1–3 | HU-28, HU-17, HU-12, HU-22, HU-42 y HU-19 en DoR; HU-10 dividida en 10a/10b/10c; estimaciones revisadas |
| D9 | Jue 17/12 | **Code freeze** | 18:00 | — | Todos | A partir de aquí solo se mergean correcciones de bugs |
| D9 | Jue 17/12 | Ensayo de la demo | 16:30–17:30 | 1 h | Dev 1–3, SM | Guion de la demo probado en `main` (escritorio y 375 px) |
| D10 | Vie 18/12 | **Sprint Review** | 10:00–11:30 | 1,5 h | PO, SM, Dev 1–3, cliente / interesados | Incremento inspeccionado, feedback, backlog actualizado |
| D10 | Vie 18/12 | **Sprint Retrospective** | 14:30–16:00 | 1,5 h | SM, Dev 1–3 (PO invitado) | 2–3 acciones de mejora con dueño para el Sprint 2 |
| — | Lun 21/12 | Sprint 2 Planning | 09:00–12:00 | 3 h | Todos | — |

**Reglas de la Daily (15 min, de pie, mismo lugar y hora):**
1. Cada dev responde en ≤ 2 min: *¿Qué terminé ayer que acerca el Sprint Goal? ¿Qué haré hoy? ¿Qué me bloquea?*
2. Se repasa el tablero de **dependencias** (D-1 a D-9 de la Planning): ¿alguien espera algo de otro dev hoy?
3. Se pide cualquier cambio de API o función nueva en `store.js`/`ui.js` **aquí**; el SM decide y lo anota en la adenda.
4. Las discusiones técnicas largas van **después** de la daily, solo con los involucrados.
5. El SM actualiza el *burndown* (SP restantes de las Must) al terminar.

**Tablero (columnas):** `Por hacer` → `En curso` (máx. 2 tarjetas por dev) → `En revisión (PR)` → `Hecho (en main + DoD)`. Una historia solo pasa a *Hecho* cuando cumple toda la DoD de la sección 2.

---

## 2. Definition of Done técnica (verificable)

Una historia está **Hecha** solo cuando cada punto se puede comprobar con el procedimiento indicado. El revisor del PR marca la lista en la descripción del PR.

| # | Criterio | Cómo se verifica |
|---|---|---|
| DoD-1 | **Compila:** `npm run build` termina sin errores y sin warnings nuevos | Ejecutar `npm run build` en la rama rebasada sobre `main`; pegar las últimas líneas en el PR |
| DoD-2 | **Consola limpia:** ningún error ni warning propio en la consola | `npm run dev`, abrir la ruta, recorrer el flujo de la historia y navegar a otra ruta y volver; la consola debe quedar sin errores (se toleran solo avisos de terceros conocidos, anotados en el PR) |
| DoD-3 | **Responsive a 375 px** | DevTools > modo dispositivo a **375×667** y a **1280×800**: sin scroll horizontal (`document.documentElement.scrollWidth <= 375`), textos legibles, botones de al menos 44×44 px, mapas y canvas visibles |
| DoD-4 | **Liberación de recursos (Three.js y Leaflet)** | La página devuelve una función de limpieza que llama a `dispose()` / `map.remove()` y limpia `setInterval`, `requestAnimationFrame`, observers y listeners globales. Prueba: navegar **10 veces** entre la ruta y `#/buscar`; en DevTools > Memory el heap vuelve a su nivel y no aparece el warning "Too many active WebGL contexts"; `renderer.info.memory` (geometrías y texturas) vuelve a 0 tras `dispose()` |
| DoD-5 | **Rendimiento 3D** (solo historias con Three.js) | DevTools > Performance con CPU 4× más lenta: ≥ 30 FPS; el loop se pausa con la pestaña oculta o el canvas fuera de pantalla (sin frames en el panel) |
| DoD-6 | **Fallback y movimiento reducido** | `?nowebgl=1` muestra el fallback sin errores; con DevTools > Rendering > `prefers-reduced-motion: reduce` no hay animaciones automáticas de cámara |
| DoD-7 | **Accesibilidad básica** | Todo el flujo se puede hacer **solo con teclado** (Tab, Enter, Esc, flechas en pestañas) y el foco es visible; imágenes con `alt`; botones de ícono con `aria-label`; pestañas con `role="tab"` y `aria-selected`; errores de formulario con `aria-invalid` y foco en el primero; contraste AA; Lighthouse Accessibility ≥ 90 en la ruta |
| DoD-8 | **Seguridad del HTML** | Todo texto dinámico o ingresado por el usuario pasa por `esc()`; búsqueda en el diff: ningún `innerHTML` con datos sin escapar |
| DoD-9 | **Contratos respetados** | El diff no modifica archivos de otro dev; si toca `store.js` o `ui.js`, solo agrega exportaciones nuevas y tiene la etiqueta `contrato` y la aprobación del SM; las firmas de `contratos-tecnicos.md` y de la adenda no cambian |
| DoD-10 | **Textos en español boliviano** | Revisión con el glosario de la sección 2.1 |
| DoD-11 | **Criterios de aceptación** | Cada criterio de la historia en `01-product-backlog.md` se marca en el PR con evidencia (captura o GIF a 375 px y en escritorio) |
| DoD-12 | **Revisión** | PR aprobado por al menos **otro dev**; los PR con etiqueta `contrato` también por el SM. Mergeado en `main` con el build en verde |
| DoD-13 | **Validación del PO** | El PO vio la historia funcionando en `main` (en la daily o de forma asíncrona con el GIF) |

### 2.1 Glosario de español boliviano (DoD-10)

| Usar | No usar | Nota |
|---|---|---|
| `$us 95.000` · `Bs 3.500` | `USD 95,000` · `$95.000` · `BOB` | Siempre `formatPrecio` / `formatPrecioAlterno` (`es-BO`: punto de miles, coma decimal) |
| Anticrético | Anticresis, arriendo | Operación propia, con tilde |
| Alquiler, alquilar | Arriendo, arrendar, renta | |
| Departamento | Piso, apartamento | |
| Dormitorio | Habitación, recámara | |
| Parqueo | Estacionamiento, cochera | |
| Celular | Móvil | Formato `+591 7xxxxxxx` |
| Folio real, Derechos Reales | Registro de la propiedad | |
| Zona (Calacoto, Equipetrol) | Comuna, barrio, colonia | |
| Remate judicial / bancario | Subasta | |
| Constructora, proyecto, preventa | Inmobiliaria en verde | |
| Tuteo en la interfaz: "Ingresa tu celular" | Voseo, "Ingrese" | En avisos legales se usa **usted**: "Verifique los datos…", "Exija que el contrato…" |

---

## 3. Convención de ramas, commits y PRs

### 3.1 Ramas
- `main`: siempre compila y siempre se puede demostrar. **Protegida:** no se hace push directo; solo merges por PR con el build en verde.
- Ramas de trabajo cortas (≤ 2 días), creadas desde `main`:
  - `feat/hu-XX-descripcion-corta` → historia o tarea (ej.: `feat/hu-15-visor-360`, `feat/hu-25-asistente-publicar`).
  - `fix/hu-XX-descripcion` → corrección de un bug de una historia.
  - `chore/descripcion` → configuración, stubs o tareas sin historia (ej.: `chore/stubs-paginas`).
  - `docs/descripcion` → documentación de Scrum.
- **Rebase** sobre `main` al menos una vez al día (`git fetch && git rebase origin/main`). No se hacen merges de `main` dentro de las ramas.
- Una historia grande se entrega en varios PRs pequeños (≤ 400 líneas cada uno).

### 3.2 Commits ([Conventional Commits](https://www.conventionalcommits.org/es/), en español)
```
<tipo>(<ámbito>): <resumen en imperativo, ≤ 72 caracteres> (HU-XX)

[cuerpo opcional: qué y por qué, no cómo]
```
- **Tipos:** `feat`, `fix`, `perf`, `refactor`, `style` (CSS/formato), `docs`, `chore`, `test`.
- **Ámbito = archivo o módulo:** `viewer360`, `building3d`, `cityHero`, `webgl`, `filmacion`, `home`, `favoritos`, `buscar`, `propiedad`, `mapa`, `visita`, `remates`, `marketplace`, `publicar`, `constructoras`, `constructora`, `herramientas`, `store`, `ui`, `scrum`.
- Ejemplos:
  - `feat(viewer360): agregar hotspot hacia el siguiente ambiente (HU-15)`
  - `fix(buscar): aplicar ciudad con espacios desde la URL (HU-08)`
  - `perf(building3d): usar InstancedMesh para las unidades (HU-32)`
  - `feat(ui): agregar normalizarCelularBO y waLink (aditivo)`
- Los commits que tocan `store.js` o `ui.js` dicen **(aditivo)** en el resumen.

### 3.3 Pull Requests
- **Título:** igual que el commit principal.
- **Etiquetas:** `dev1` / `dev2` / `dev3`, `HU-XX`, y `contrato` si toca `store.js`, `ui.js` o una firma de la adenda.
- **Descripción (plantilla):**
```markdown
## Historia
HU-XX — <título> · Dev N

## Qué cambia
- ...

## Criterios de aceptación
- [ ] ...  (evidencia: captura/GIF)

## Definition of Done
- [ ] DoD-1 build  - [ ] DoD-2 consola  - [ ] DoD-3 375 px  - [ ] DoD-4 dispose
- [ ] DoD-5 FPS (si aplica)  - [ ] DoD-6 fallback (si aplica)  - [ ] DoD-7 a11y
- [ ] DoD-8 esc()  - [ ] DoD-9 contratos  - [ ] DoD-10 textos

## Archivos tocados (todos deben ser míos)
- ...
```
- **Revisión:** otro dev en ≤ 4 horas hábiles. Merge con *squash*. Quien abre el PR es quien mergea, una vez aprobado.

---

## 4. Plantilla de Sprint Review

```markdown
# Sprint Review — Sprint 1 · Viernes 18/12/2026, 10:00–11:30

**Asistentes:** PO, SM, Dev 1, Dev 2, Dev 3, cliente / interesados: ...
**Sprint Goal:** "MVP navegable completo" → ¿Cumplido? Sí / Parcial / No

## 1. Resumen (SM, 5 min)
| | SP |
|---|---|
| Comprometido (Must) | 99 |
| Terminado según la DoD | ... |
| Stretch terminado | ... |
| Recortes aplicados (R1–R6) | ... |
| Traspaso de herramientas.js | Sí / No |

## 2. Demo sobre `main` (Devs, 60 min) — guion por requisito del cliente
| # | Requisito | Recorrido de la demo | Dev | ¿Aceptado por el PO? | Comentarios |
|---|---|---|---|:-:|---|
| 1 | Clic en el mapa | `#/buscar?tipo=terreno` → clic en un pin → popup → ficha | Dev 2 | | |
| 2 | Remates | `#/remates?tipo=bancario` → tarjeta con cuenta regresiva → ficha con garantía | Dev 3 + Dev 2 | | |
| 3 | 360° y video | Ficha con 360° → arrastrar la sala → hotspot al dormitorio → Video → "Ver en 360°" | Dev 1 + Dev 2 | | |
| 4 | Marketplace de particulares | Publicar un anticrético → aparece en `#/marketplace?operacion=anticretico` y en el mapa | Dev 3 | | |
| 5 | Marketplace de constructoras | `#/constructoras` → Oriente Desarrollos → proyecto → clic en una unidad del edificio 3D | Dev 3 + Dev 1 | | |
| 6 | Three.js | Hero 3D con scroll, visor 360°, edificio 3D, fallback `?nowebgl=1` | Dev 1 | | |
| + | Herramientas, favoritos, agendar visita | Simulador ($us 100.000 → $us 573,14), anticrético, conversor, favoritos, visita | Dev 3, Dev 1, Dev 2 | | |
| + | Móvil | Repetir 1 y 3 a 375 px | Todos | | |

## 3. Métricas del MVP (`00-vision-producto.md`, sección 5.1)
| Métrica | Meta | Resultado |
|---|---|---|
| Rutas sin error en consola | 10/10 | |
| Búsqueda → ficha | ≤ 2 clics | |
| Lighthouse móvil `#/` y `#/buscar` | Perf ≥ 70 · A11y ≥ 90 | |
| FPS hero / 360° / edificio (CPU 4×) | ≥ 30 | |
| Primera imagen 360° (Fast 4G) | < 2 s | |
| Contextos WebGL tras 10 navegaciones | No crecen | |

## 4. Lo que no se terminó y por qué
| Historia | Estado | Motivo | Propuesta |
|---|---|---|---|

## 5. Feedback de los interesados
- ...

## 6. Cambios al Product Backlog (PO)
- Historias nuevas: ...
- Cambios de prioridad: ...
- Candidatas para el Sprint 2: ...
```

---

## 5. Plantilla de Sprint Retrospective

```markdown
# Sprint Retrospective — Sprint 1 · Viernes 18/12/2026, 14:30–16:00
**Facilita:** SM · **Participan:** Dev 1, Dev 2, Dev 3 (PO invitado)
**Regla de oro:** "Creemos que cada persona hizo lo mejor que pudo con lo que sabía y tenía en ese momento."

## 1. Apertura (10 min)
- Termómetro del sprint (1–5) de cada participante: Dev 1 _ · Dev 2 _ · Dev 3 _ · PO _ · SM _
- Revisión de las acciones de la retro anterior: (no aplica en el Sprint 1)

## 2. Datos (15 min)
- Burndown: SP restantes por día (D1 … D10): ...
- Velocidad real: ... SP (comprometido 99, capacidad estimada 81)
- PRs: cantidad ..., tiempo medio hasta la revisión ... h, PRs revertidos ...
- Bloqueos por dependencias (D-1 a D-9): cuáles se atrasaron y cuántos días
- Recortes aplicados: ...

## 3. Generar ideas — Empezar / Dejar / Seguir (25 min)
| Empezar a hacer | Dejar de hacer | Seguir haciendo |
|---|---|---|
| | | |

Preguntas guía para este sprint:
- ¿Funcionó la propiedad estricta de archivos? ¿Nos frenó en algún momento?
- ¿Los stubs del día 1 sirvieron para integrar temprano?
- ¿La adenda de contratos fue suficiente o faltó alguna firma?
- ¿La estimación (99 SP con 3 devs) fue realista?
- ¿La DoD técnica fue clara y verificable, o hubo criterios que nadie revisó?

## 4. Decidir qué hacer (25 min)
Votación por puntos (3 votos por persona) → las 2–3 ideas más votadas pasan a acciones:

| # | Acción concreta | Dueño | Cómo sabremos que funcionó | Fecha de revisión |
|---|---|---|---|---|
| 1 | | | | Daily del 23/12 |
| 2 | | | | |
| 3 | | | | |

## 5. Cierre (15 min)
- Agradecimientos (cada uno nombra algo que otra persona hizo bien)
- ROTI (retorno del tiempo invertido, 1–5): ...
- Las acciones se agregan como tareas al Sprint Backlog del Sprint 2.
```
