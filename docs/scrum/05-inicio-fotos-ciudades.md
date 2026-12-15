# 05 — Cambio del cliente: inicio con fotos reales y selección de ciudad (HU-61)

> **Reemplazado el 2026-12-15** por `06-inicio-operaciones-y-alquiler-temporal.md`: el mosaico de ciudades salió del inicio; sus fotos y créditos se usan en el carrusel del hero (HU-62).

> Autores: Product Owner (historia y prioridad) y Scrum Master (reparto y reglas) · Fecha: 2026-12-14 · Sprint 1, día 6
> Destinatarios: **Dev 1** (dueño de `home.js`), Dev 2 y Dev 3 (para conocimiento). El SM hace el chip de ciudad del header.

> **Renumeración (2026-12-15):** estas historias se llamaban HU-50 a HU-58 y chocaban con los IDs de la épica E9 del backlog. Ahora son HU-61 a HU-69 (mismo orden). Los mensajes de commit anteriores conservan los números viejos.

---

## 1. Feedback del cliente

> "No queremos imágenes 3D: queremos **fotos reales** de las ciudades (La Paz, Cochabamba…). Al entrar al portal, el usuario debe **elegir primero la ciudad** donde quiere comprar, alquilar o dar en anticrético. Esa primera pantalla tiene que tener **tiles con la foto de cada ciudad** o de su lugar más representativo (por ejemplo, La Paz con el Illimani de fondo) y **transiciones profesionales**."

## 2. Decisión del PO

- Entra al sprint la **HU-61** (Must, 8 SP) y **sale el hero 3D del home** (HU-01, ya hecho): se libera su lugar, no se agrega trabajo neto grande.
- El resto de las vistas 3D (**#/explorar** «Elige tu inmueble en 3D», **tour 360°** y **edificio 3D** de constructoras) **se mantienen hasta confirmarlo con el cliente**: eran requisitos 3, 5 y 6 del contrato. El PO lo pregunta en la próxima reunión; mientras tanto, el home ya no las promociona (se quitó el acceso «Explorar en 3D» del home).
- Las fotos son de **Wikimedia Commons** con licencias libres (CC BY y CC BY-SA), con el **crédito del autor y la licencia** visibles. En este sprint se cargan las **miniaturas oficiales de Wikimedia** (960 y 1920 px). Para producción, el PO pide al cliente **fotos propias** o se autoalojan (R-15).

### HU-61 · Elegir la ciudad en el inicio (Must · 8 SP · Dev 1)
**Como** visitante, **quiero** elegir primero la ciudad y luego si quiero comprar, alquilar o vivir en anticrético, **para** ver solo los inmuebles que me interesan.

Criterios de aceptación:
1. La primera pantalla de `#/` muestra un mosaico con las **10 capitales** (La Paz, Santa Cruz de la Sierra, Cochabamba, El Alto, Sucre, Potosí, Oruro, Tarija, Trinidad y Cobija), cada una con una **foto real** de su lugar más representativo, el nombre, el departamento y la cantidad de avisos.
2. La Paz es el tile principal (más grande) con el **Illimani** de fondo.
3. **Transiciones:** entrada escalonada de los tiles; al pasar el mouse o con el foco, zoom lento de la foto (Ken Burns) y aparece el lugar; al elegir, la foto **se expande a pantalla completa** (View Transitions, con alternativa para navegadores sin soporte) y aparecen **Comprar · Alquilar · Anticrético** con la cantidad de avisos de esa ciudad.
4. Elegir una operación lleva a `#/buscar?ciudad=<ciudad>&operacion=<op>`. También hay accesos a remates, proyectos y publicar en esa ciudad.
5. La ciudad elegida se recuerda (`localStorage 'inmobo.ciudad'`): el inicio ofrece **«Seguir en <ciudad>»** y el header muestra un **chip con la ciudad** que vuelve al inicio para cambiarla.
6. Accesible: tiles como botones con nombre accesible; la escena es un diálogo (`role="dialog"`, foco dentro, **Esc** vuelve); con `prefers-reduced-motion` no hay animaciones.
7. Rendimiento: miniaturas de 960 y 1920 px con `srcset`; las 4 primeras con carga inmediata y el resto diferida. Si una foto no carga, el tile se ve igual (fondo oscuro con el nombre).
8. Créditos de cada foto (autor, licencia y enlace a Commons) en la pantalla.

## 3. Reparto (SM)

| Quién | Archivos | Tarea |
|---|---|---|
| Dev 1 | `src/components/selectorCiudad.js` (nuevo), `src/styles/selectorCiudad.css` (nuevo), `src/data/fotosCiudades.js` (nuevo), `src/pages/home.js` | Selector y escena; quitar el hero 3D y el scrollytelling del home |
| SM | `src/main.js`, `src/styles/base.css` | Chip de ciudad en el header (evento `inmobo:ciudad`) |
| Dev 2, Dev 3 | — | Sin cambios: `#/buscar` y `#/remates` ya aceptan `ciudad` en la URL (A-5) |

Contrato nuevo (aditivo):
```js
createSelectorCiudad(container, { conteos?: Map<ciudad, { total, venta, alquiler, anticretico }> }) → { dispose() }
getCiudadElegida() → string | null
setCiudadElegida(nombre)   // guarda y emite window 'inmobo:ciudad'
```

## 4. Riesgos

| # | Riesgo | Mitigación |
|---|---|---|
| R-14 | Licencias CC BY-SA exigen atribución | Créditos visibles en el inicio y en la escena de cada ciudad |
| R-15 | Fotos enlazadas a Wikimedia (dependencia externa) y peso en móvil | `srcset` 960/1920 y carga diferida; antes del lanzamiento, fotos del cliente o autoalojadas |
| R-16 | El cliente quiere quitar también el 360° y el edificio 3D | El PO lo confirma antes de la Review; si se quitan, se reemplazan por galería de fotos y una tabla de unidades (ya existe) |
