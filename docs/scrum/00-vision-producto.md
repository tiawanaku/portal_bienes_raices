# 00 — Visión de producto: Inmobo.bo

> Autor: Product Owner · Fecha: 2026-12-03 · Estado: aprobado para el Sprint 1
> Base: `docs/01-investigacion.md` (TOCTOC + TimBrik) y el código existente (Vite + Three.js + Leaflet, router por hash, `src/data/store.js` con datos mock en localStorage).

---

## 1. Declaración de visión

**Para** las familias, compradores, inversionistas, particulares y constructoras de Bolivia
**que** hoy buscan y ofrecen inmuebles en grupos de Facebook, carteles de "Se vende / Se da en anticrético" y avisos sueltos en WhatsApp, sin precios comparables, sin ubicación precisa y sin saber si los papeles están en orden,
**Inmobo.bo** es un portal inmobiliario nacional
**que** permite encontrar casas, departamentos y terrenos **haciendo clic en un mapa**, recorrerlos con **visitas 360° en foto y video** antes de ir en persona, y reunir en un solo lugar la venta, el alquiler, el **anticrético**, los **bienes en remate** (judiciales y bancarios) y los **proyectos de las constructoras**.
**A diferencia de** los clasificados generales y de los grupos de redes sociales,
**nuestro producto** está pensado para el mercado boliviano: precios en **Bs y $us**, anticrético como operación de primera clase, datos de **folio real / Derechos Reales** visibles en cada ficha, remates con cuenta regresiva y garantía calculada, y una experiencia visual en **Three.js** (al estilo de timbrik.com) que transmite confianza y modernidad.

### Frase corta (elevator pitch)
> "Encuentra tu casa en el mapa, recórrela en 360° y decide con números claros: compra, alquila, da o toma en anticrético, invierte en remates o reserva en preventa."

### Objetivo del Sprint 1
> **"MVP navegable completo":** al final del Sprint 1 un usuario puede, con datos mock y sin backend, recorrer todo el producto: entrar por un home con hero 3D, elegir una casa, departamento o terreno con clic en el mapa, ver su ficha con tour 360° y video, explorar remates judiciales y bancarios, publicar su propio inmueble (venta, alquiler o anticrético), explorar las constructoras y sus edificios en 3D, usar el simulador de crédito y la calculadora de anticrético, guardar favoritos y agendar una visita.

El detalle de historias está en `docs/scrum/01-product-backlog.md`.

---

## 2. Contexto del mercado boliviano (lo que el equipo debe tener presente)

| Tema | Implicancia para el producto |
|---|---|
| **Dos monedas** | Los inmuebles en venta se cotizan casi siempre en **$us**; los alquileres en **Bs**; el anticrético en **$us**. Todo precio se muestra en su moneda original y con el equivalente en la otra (`formatPrecio` + `formatPrecioAlterno` en `src/components/ui.js`). El tipo de cambio oficial es **Bs 6,96** (`TIPO_CAMBIO` en el store); el conversor debe permitir ingresar un tipo de cambio referencial distinto. |
| **Anticrético** | El inquilino entrega un monto (típicamente $us 10.000–60.000) al propietario y vive sin pagar alquiler durante el plazo (1–2 años); al final se le devuelve el monto. El contrato debe registrarse en **Derechos Reales** para proteger al anticresista. Es una operación clave y no existe en los portales de referencia. |
| **Documentación** | Los compradores preguntan primero por los "papeles": **folio real** en Derechos Reales, **plano aprobado** por la alcaldía, **impuestos al día** y si hay **gravámenes** o hipotecas. Mostrar el estado documental reduce las consultas sin intención real. |
| **Remates** | Existen remates **judiciales** (juzgados públicos civiles, por procesos ejecutivos) y **bancarios** (entidades financieras que venden bienes adjudicados). El postor deposita una **garantía** (10 % del precio base en los datos mock) y necesita la fecha, la hora, el juzgado o la entidad y el número de expediente. |
| **Geografía** | La Paz (zona Sur: Calacoto, Achumani, San Miguel; Sopocachi, Miraflores), El Alto (Ciudad Satélite, Villa Adela), Santa Cruz (Equipetrol, Urubó, Las Palmas, Sirari), Cochabamba (Queru Queru, Cala Cala, Tiquipaya) y las demás capitales. El mapa debe partir centrado en la ciudad que eligió el usuario (`src/data/ciudades.js`). |
| **Canal de contacto** | **WhatsApp** es el canal principal (números `+591 7xxxxxxx`). Todo botón de contacto abre `https://wa.me/591…` con un mensaje prellenado. |
| **Dispositivos** | La mayoría del tráfico llega por **celular de gama media** con datos móviles. Three.js debe degradar con elegancia y la página tiene que funcionar sin WebGL. |

---

## 3. Usuarios y personas

### P1 — Rodrigo, comprador en La Paz
- **Perfil:** 34 años, ingeniero de sistemas, casado, un hijo. Vive en alquiler en Sopocachi.
- **Objetivo:** comprar un departamento de 2–3 dormitorios en la **zona Sur** (Calacoto, Achumani, San Miguel) por un máximo de **$us 110.000**, con un **crédito de vivienda** y una cuota inicial del 20 %.
- **Dolores:** los avisos de Facebook no tienen ubicación exacta ni precio; pierde sábados enteros en visitas que no valen la pena; no sabe cuánto pagaría de cuota mensual en Bs.
- **Qué necesita de Inmobo:** mapa con pines de precio y filtros por zona, tour 360° para descartar desde casa, simulador de crédito en Bs/$us y favoritos para comparar con su esposa.
- **Historias clave:** HU-06, HU-07, HU-08, HU-14, HU-15, HU-36, HU-40, HU-41.

### P2 — Familia Condori Mamani, busca anticrético
- **Perfil:** Wilma (29, comerciante) y Freddy (32, chofer de minibús), dos hijos. Alquilan un cuarto en Villa Adela (El Alto) por Bs 1.200 al mes.
- **Objetivo:** tomar en **anticrético** un departamento de 2 dormitorios en El Alto o Miraflores con sus ahorros (**$us 20.000–25.000**) y dejar de pagar alquiler.
- **Dolores:** miedo a perder el dinero ("¿y si el dueño tiene hipoteca?"), no saben si les conviene más seguir alquilando, desconfían de los avisos sin datos del propietario.
- **Qué necesita de Inmobo:** filtro de anticrético por monto, calculadora que compare anticrético contra alquiler, ficha con el estado de los papeles y el recordatorio de registrar el contrato en Derechos Reales, contacto directo por WhatsApp.
- **Historias clave:** HU-02, HU-08, HU-14, HU-24, HU-37, HU-41.

### P3 — Gonzalo, inversionista en remates
- **Perfil:** 52 años, contador, vive en Cochabamba. Compra 1 o 2 inmuebles al año para refaccionarlos y revenderlos o alquilarlos.
- **Objetivo:** enterarse a tiempo de los **remates judiciales y bancarios** en Cochabamba, Santa Cruz y La Paz, y comparar el **precio base** con el valor de mercado.
- **Dolores:** los edictos salen en periódicos y en tableros de los juzgados; se entera tarde; tiene que calcular a mano la garantía y el descuento.
- **Qué necesita de Inmobo:** listado de remates con fecha, hora, entidad, expediente y **cuenta regresiva**; filtro judicial/bancario; garantía calculada en $us y Bs; descuento respecto del precio referencial.
- **Historias clave:** HU-20, HU-21, HU-06, HU-40.

### P4 — Daniela, gerente comercial de una constructora cruceña
- **Perfil:** 38 años, trabaja en **Oriente Desarrollos** (Santa Cruz). Lanza una torre de 14 pisos en **Equipetrol** en etapa de preventa.
- **Objetivo:** mostrar el proyecto de forma atractiva, que los interesados vean **qué unidades quedan disponibles** por piso y tipología, y recibir solicitudes de cotización calificadas.
- **Dolores:** hoy depende de PDFs y renders que se envían por WhatsApp; no hay un lugar donde se vea el avance de obra y la disponibilidad real.
- **Qué necesita de Inmobo:** perfil de constructora con sus proyectos, **vista 3D del edificio** por pisos con unidades disponibles, reservadas y vendidas, tipologías con precio "desde", avance de obra y un botón de "Cotizar".
- **Historias clave:** HU-30, HU-31, HU-32, HU-33, HU-34.

### P5 — Don Teodoro, particular que vende su terreno
- **Perfil:** 61 años, jubilado, vive en Santa Cruz. Heredó un **terreno de 450 m²** en el Urubó con **folio real** a su nombre. Usa WhatsApp y Facebook a diario, pero no es experto en tecnología.
- **Objetivo:** publicar el terreno **sin pagar comisión** a un corredor y recibir consultas por WhatsApp.
- **Dolores:** los formularios largos lo abruman; no sabe ubicar el terreno en un mapa; no sabe qué precio pedir.
- **Qué necesita de Inmobo:** un asistente de pocos pasos con letra grande, ubicar el terreno con **un clic en el mapa**, campos de documentación (folio real, plano aprobado) y una vista previa de cómo se verá su aviso; luego poder verlo o borrarlo en "Mis publicaciones".
- **Historias clave:** HU-25, HU-26, HU-27, HU-24.

### Usuarios secundarios (fuera de las personas principales)
- **Inmobiliarias y corredores:** publican en nombre de terceros. En el MVP usan el mismo flujo que los particulares; los planes profesionales quedan para después.
- **Entidades financieras y juzgados:** son fuente de los remates. En el MVP sus datos son mock; no hay integración.

---

## 4. Propuesta de valor

| Para… | Ganancia que entregamos | Dolor que eliminamos |
|---|---|---|
| Compradores e inquilinos (P1, P2) | Ven la ubicación exacta y el precio en el mapa y recorren el inmueble en 360° y en video antes de visitarlo | Visitas inútiles, avisos sin ubicación ni precio |
| Familias en anticrético (P2) | Pueden comparar anticrético contra alquiler con números y ven el estado de los papeles | Miedo a perder el dinero del anticrético |
| Inversionistas (P3) | Tienen todos los remates en un solo lugar, con cuenta regresiva, garantía calculada y descuento | Edictos dispersos y cálculos a mano |
| Constructoras (P4) | Una vitrina 3D del edificio con disponibilidad por piso y solicitudes de cotización | PDFs y renders sueltos por WhatsApp |
| Particulares (P5) | Publican gratis en minutos, ubicando el inmueble con un clic | Comisiones y formularios complicados |

**Diferenciadores frente a clasificados y redes sociales:**
1. **Mapa interactivo como puerta de entrada** (clic → ficha).
2. **Anticrético y remates** como secciones propias, no como texto libre.
3. **Experiencia 3D (Three.js):** hero de ciudad *low-poly* con scroll, visor 360° de fotos y videos, edificio 3D de los proyectos.
4. **Confianza documental:** folio real, plano aprobado, impuestos y gravámenes visibles.
5. **Bimoneda real:** Bs y $us en todas partes, con un tipo de cambio configurable.

---

## 5. Métricas de éxito

### 5.1 Métricas del MVP (verificables en la Sprint Review del Sprint 1)
| Métrica | Meta | Cómo se mide |
|---|---|---|
| Cobertura de requisitos del cliente | **6/6** requisitos demostrables de punta a punta (ver la matriz del backlog, sección 5) | Demo guiada en la Sprint Review |
| Rutas navegables sin error | 10/10 rutas de `src/main.js` cargan sin errores en la consola | Recorrido manual + consola del navegador |
| Tiempo para publicar un inmueble (P5) | ≤ 3 minutos para un usuario nuevo | Prueba de usabilidad con 3 personas |
| De la búsqueda en el mapa a la ficha | ≤ 2 clics desde `#/buscar` | Prueba manual |
| Rendimiento móvil | Lighthouse móvil: Performance ≥ 70, Accessibility ≥ 90 en `#/` y `#/buscar` | Lighthouse en Chrome DevTools |
| Fluidez 3D | ≥ 30 FPS en el hero, el visor 360° y el edificio 3D en un celular de gama media (o con throttling 4× de CPU) | Panel de rendimiento / `stats.js` en desarrollo |
| Carga del visor 360° | La primera imagen del panorama es visible en < 2 s | DevTools, red "Fast 4G" |
| Fugas de memoria | Al navegar 10 veces entre `#/` y `#/propiedad/:id`, el número de contextos WebGL no crece (la función de limpieza libera el renderer) | DevTools > Memory |

### 5.2 Métricas de producto (después del lanzamiento con backend; hipótesis a validar)
- **North Star:** contactos calificados por semana (clics en WhatsApp + visitas agendadas + cotizaciones de constructoras).
- **Activación:** % de sesiones que abren al menos una ficha desde el mapa (meta inicial: 40 %).
- **Engagement 360°:** % de fichas vistas en las que se abre el tour 360° o el video (meta: 35 %).
- **Oferta:** publicaciones nuevas de particulares por semana (meta a los 3 meses: 300); constructoras activas (meta: 15).
- **Remates:** usuarios recurrentes en `#/remates` (meta: 25 % vuelve en 30 días).
- **Retención:** % de usuarios con 2 o más favoritos que vuelven en 7 días.

---

## 6. Alcance del MVP y fuera de alcance

### Dentro del MVP (Sprint 1)
- Todo el front-end navegable con **datos mock** deterministas (`src/data/store.js`, 90 propiedades semilla, 4 constructoras).
- Persistencia **solo en localStorage**: publicaciones, favoritos y visitas agendadas.
- Imágenes procedurales (`thumbnail()` en `ui.js`) y panoramas 360° y videos generados por código cuando no haya archivos reales.

### Fuera de alcance del MVP (se deja para después)
| Elemento | Motivo | Cuándo se revisa |
|---|---|---|
| **Pagos reales** (planes destacados, reserva de unidades, garantía de remate en línea) | Requiere una pasarela (QR Simple / bancos), facturación (SIN) y aspectos legales | Después del Sprint 3 |
| **Backend real** (API, base de datos, almacenamiento de fotos y videos, moderación) | El MVP valida la experiencia con mock; el contrato de `store.js` se mantiene para reemplazarlo luego por llamadas HTTP | Sprint 2–3 (diseño), implementación posterior |
| **Login real** (registro, OTP por SMS/WhatsApp, roles particular/constructora/admin) | Depende del backend. En el MVP "mis publicaciones" y "favoritos" son por navegador | Junto con el backend |
| Verificación real del **folio real** contra Derechos Reales | No hay una integración pública disponible; en el MVP es un dato declarado | Investigación (spike) en Sprint 3 |
| Integración con juzgados o entidades financieras para los remates | Datos mock; en el futuro, carga manual por un administrador o convenios | Post-MVP |
| Subida y transcodificación de videos pesados | Requiere almacenamiento y CDN | Con el backend |
| Chat interno, notificaciones push y alertas por email | WhatsApp cubre el contacto en el MVP | Post-MVP |
| Tasación oficial y avalúo bancario | Solo habrá un tasador **referencial** (Could) | — |
| App nativa, idiomas originarios (aymara, quechua, guaraní) | Se prioriza la web responsive | Roadmap 2027 |
| Panel de administración y moderación | Depende del backend y del login | Post-MVP |

---

## 7. Supuestos y riesgos

| Riesgo o supuesto | Mitigación |
|---|---|
| Rendimiento de Three.js en celulares de gama media | `devicePixelRatio` limitado a 2, sombras opcionales, pausar el `requestAnimationFrame` cuando el canvas no es visible, fallback estático sin WebGL (HU-04) |
| localStorage limitado (~5 MB) al guardar fotos en base64 | Comprimir las imágenes a JPEG ≤ 1280 px y limitar la cantidad (HU-28) |
| Las tasas de crédito y los topes de vivienda social (Ley 393) cambian | Los valores son **parámetros editables** en el simulador y están marcados como "referenciales"; el PO los valida con el cliente |
| Tipo de cambio: el oficial (6,96) puede diferir del que usa el mercado | El conversor acepta un tipo de cambio referencial editable; los precios se guardan en su moneda original |
| Contrato del store compartido por varios equipos | No se cambian firmas. Los helpers nuevos (p. ej. `getVisitas`) se agregan solo con el visto bueno del Scrum Master |
| El análisis de TOCTOC no se validó navegando el sitio (403) | El PO revisa el sitio a mano antes de la Sprint Review |
