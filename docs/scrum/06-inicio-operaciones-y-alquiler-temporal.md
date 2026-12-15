# 06 — Cambio del cliente: inicio por operación, buscador guiado y alquiler temporal en USDT

> Autores: Product Owner (historias y prioridad) y Scrum Master (reparto, reglas y riesgos) · Fecha: 2026-12-15 · Sprint 1, día 7
> Reemplaza la HU-61 (`05-inicio-fotos-ciudades.md`): el mosaico de ciudades sale del inicio y sus fotos pasan al carrusel.

> **Renumeración (2026-12-15):** estas historias se llamaban HU-50 a HU-58 y chocaban con los IDs de la épica E9 del backlog. Ahora son HU-61 a HU-69 (mismo orden). Los mensajes de commit anteriores conservan los números viejos.

---

## 1. Pedido del cliente

1. Primera pantalla **sin tiles de ciudades**: de fondo, un **carrusel con fotos** de las ciudades de Bolivia y encima **5 tiles**: Comprar, Anticrético, Alquiler, Remates judiciales y uno tipo «Airbnb» (nombre provisional).
2. Segunda sección: **selección de ciudad** y, a partir de ella, **filtros** de tipo de inmueble, número de dormitorios, etc.
3. Un servicio de **alquiler temporal entre particulares** con **pago directo propietario ↔ cliente en USDT** y una **tarifa de la plataforma del 3 % por transacción**.

## 2. Cómo lo resolvemos (decisión de producto)

El cliente pide empezar por la **operación** y no por la ciudad. Lo respetamos sin perder el principio de ir **de lo general a lo particular**: el tile solo fija la operación y el usuario sigue un embudo en tres pasos, donde **cada paso reduce el conjunto antes del siguiente**:

| Paso | Qué elige | Qué ve |
|---|---|---|
| 1. Operación | Tile del hero (o los botones del buscador) | Cantidad de avisos de cada operación |
| 2. Ciudad | Una de las 10 capitales | Cantidad de avisos **de esa operación** por ciudad; las ciudades sin avisos aparecen deshabilitadas |
| 3. Afinar | Tipo de inmueble, zona, dormitorios y precio máximo | Los resultados **de esa ciudad agrupados** por tipo y por zona, con su cantidad; vista previa y botón «Ver los N resultados» |

Los conteos son **facetados**: cada número cuenta con todos los demás filtros aplicados, así nunca se llega a una búsqueda vacía. El buscador termina en las páginas que ya existen (`#/buscar`, `#/remates`, `#/temporal`) con los filtros en la URL.

**Nombre del servicio temporal:** provisional «**Alquiler temporal**» (no usamos marcas de terceros). Se cambia en una sola constante, `NOMBRE_TEMPORAL` en `src/data/temporal.js`, y en los dos enlaces de `index.html` (menú y pie).

## 3. Historias nuevas

### HU-62 · Hero con carrusel de ciudades y 5 tiles (Must · 5 SP · Dev 1)
- Carrusel de fondo con las 10 fotos de las capitales: fundido cruzado y zoom lento, foto siguiente precargada, nombre del lugar y crédito de la foto visibles.
- Controles: anterior, siguiente, puntos por ciudad y **pausa** (WCAG 2.2.2). Se pausa con la pestaña oculta y al pasar por los controles. Con `prefers-reduced-motion` no avanza solo.
- 5 tiles con ícono, título, descripción y cantidad de avisos. Al elegir uno, el buscador (HU-63) toma esa operación y la pantalla baja hasta él.

### HU-63 · Buscador guiado operación → ciudad → filtros (Must · 8 SP · Dev 2)
- Los tres pasos de la sección 2, con conteos facetados, accesible con teclado (radiogroups con flechas, chips con `aria-pressed`).
- La ciudad elegida se recuerda y se muestra en el chip del header (nombre corto: «Santa Cruz»).
- Destinos: `#/buscar?operacion&ciudad&tipo&q(zona)&dorm&precioMax[&moneda=BOB]`, `#/remates?tipo=judicial&ciudad&inmueble`, `#/temporal?ciudad&tipo&zona&dorm&precioMax`.

### HU-64 · Alquiler temporal: buscar y reservar (Must · 8 SP · Dev 3)
- `#/temporal`: listado con filtros de ciudad, fechas, huéspedes, tipo, dormitorios y precio por noche. Con fechas, solo muestra lo disponible.
- `#/temporal/:id`: detalle, comodidades, **calendario de disponibilidad** de 2 meses (llegada y salida con dos toques) y **cotización**: noches × precio + limpieza = pago al propietario; tarifa del 3 % a Inmobo; total.
- Reservar pide nombre y celular boliviano, y **aparta las noches 30 minutos** mientras el huésped paga.

### HU-65 · Pago directo en USDT con tarifa del 3 % (Must · 8 SP · Dev 3)
**Modelo:** el huésped hace **dos transferencias** en la misma red: el **alojamiento directo a la billetera del propietario** y la **tarifa (3 % del subtotal) a la billetera de Inmobo**. Inmobo **no custodia** el dinero del alquiler.
- Pantalla `#/temporal/reserva/:id` con cuenta regresiva, montos, red (TRC-20, BEP-20 o ERC-20), direcciones con botón Copiar y aviso de que enviar por otra red hace perder los fondos.
- El huésped informa los **dos hashes** de transacción (se valida el formato por red, y que no sean iguales). Estado «Pago informado · en verificación».
- `#/temporal/reservas`: mis reservas con su estado (pendiente, informado, vencida, cancelada) y mis anuncios.

### HU-66 · Publicar un inmueble por noches (Must · 5 SP · Dev 3)
- `#/temporal/publicar`: espacio, comodidades, precio por noche, limpieza y noches mínimas en USDT, **red y dirección de billetera** (validada por red), anfitrión y celular, y aceptación de las condiciones (tarifa del 3 %, pagos directos, declaración de ingresos).
- La dirección del propietario **solo se muestra al huésped que reservó**, en la pantalla de pago.

### Para el Sprint 2 (backend, no entra en este sprint)
- **HU-67 · Verificación on-chain** de los dos pagos (API de TronGrid / BscScan / Etherscan): monto, red, destino y confirmaciones. Recién ahí la reserva pasa a «Confirmada» y se avisa al anfitrión.
- **HU-68 · Panel del anfitrión**: reservas recibidas, calendario bloqueable y reseñas.
- **HU-69 · Alternativa con contrato inteligente** que divida el pago en una sola transferencia (97 % propietario / 3 % plataforma), para evaluar con el cliente.

## 4. Reparto (SM)

| Quién | Archivos |
|---|---|
| Dev 1 | `src/components/heroCarrusel.js` (nuevo), `src/pages/home.js`, `src/styles/home.css` (hero) · se eliminan `selectorCiudad.js` y su CSS |
| Dev 2 | `src/components/buscadorGuiado.js` (nuevo), estilos `.bg-` en `home.css` |
| Dev 3 | `src/pages/temporal.js` (nuevo), `src/components/tarjetaTemporal.js` (nuevo), `src/styles/temporal.css` (nuevo) |
| SM | `src/data/temporal.js` (nuevo, datos y reglas de cobro), `src/main.js` (ruta `temporal`), `index.html` (menú y pie), `src/styles/base.css` (header) |

Contratos nuevos:
```js
createHeroCarrusel(container, { fotos, intervalo = 7000 }) → { dispose() }
createBuscadorGuiado(container, { operacion? }) → { setOperacion(op, { enfocar }), dispose() }
// src/data/temporal.js
getAnunciosTemporales(), getAnuncioTemporal(id), publicarAnuncioTemporal(datos), fechasOcupadas(a), disponible(a, entrada, salida),
cotizar(a, entrada, salida) → { noches, alojamiento, limpieza, subtotal, fee, total }, crearReserva(...), informarPago(id, { hashPropietario, hashPlataforma }),
cancelarReserva(id), getMisReservas()
```

## 5. Riesgos y temas a resolver con el cliente

| # | Riesgo | Mitigación / responsable |
|---|---|---|
| R-17 | **Marco legal de pagos con criptoactivos en Bolivia** (BCB, ASFI) y obligaciones tributarias del anfitrión | El PO consulta con un abogado antes del lanzamiento. La pantalla de publicar ya pide aceptar la responsabilidad de declarar ingresos |
| R-18 | **Billeteras de la plataforma** sin definir | `BILLETERA_PLATAFORMA` está vacía y `MODO_DEMO = true`: el sitio muestra «Versión de demostración» y **no muestra ninguna dirección de ejemplo** a la que alguien pudiera enviar fondos. El cliente entrega las billeteras y se activa con la HU-67 |
| R-19 | Fraude: hashes falsos o de otra transferencia | Sin verificación on-chain (HU-67) la reserva no pasa de «Pago informado». No se confirma nada sin backend |
| R-20 | Errores de red del usuario (USDT por otra red) | Aviso visible en cada paso; el anuncio fija la red y la dirección se valida por formato |
| R-21 | Prevención de lavado (KYC) para montos altos | A definir con el asesor legal (Sprint 3) |
| R-22 | ~~Quién paga la tarifa del 3 %~~ **Cerrado** el 2026-12-15 | **Decisión del cliente: la paga el huésped**, aparte del alojamiento. El propietario recibe el 100 % de su precio |
