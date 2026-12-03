# Referente 3: Pierret "Dream House" — configurador 3D

URL: https://dreamhouse.pierret.net/fr/customization (analizada con un navegador headless el 2026-12-03)

## Stack detectado
- **Vue** (SPA con rutas `home`, `customization`, `gallery`, `my-houses`, `vote`, `prizes`) y **Three.js** (WebGL) en el bundle `vendor.js` (~1 MB).
- Casas definidas como **presets JSON** (`/assets/houses/homePreset/modern-modern4.json`, `cottage-cottage3`, `cabin-cabin4`, `north-north3`, `old_fashion-oldfashion4`…): el modelo 3D se arma por piezas a partir de datos.

## Flujo de usuario
1. **Intro:** dos puertas o ventanas se abren hacia los lados (transición de marca) y revelan la escena.
2. **Paso 1 — elegir estilo:** una casa 3D estilo *toon* sobre una isla de césped, con un cartel flotante con el nombre ("Manoir"). Abajo hay un **carrusel de miniaturas** (cabaña, cottage, moderna, nórdica, mansión) con flechas *Précédent / Suivant*. Botón grande "CHOISIR CE STYLE".
3. **Paso 2 — elegir variante:** el mismo estilo con 5 variantes en el carrusel y los botones "CONFIRMER" y "Volver".
4. **Paso 3 — personalizar:** la casa se coloca en un **entorno 3D** (barrio con edificios, cerros y vegetación). Herramientas: *Cambiar color*, *Personalizar el terreno*, *Cambiar el entorno*, *Modo aleatorio*, *Eliminar* y "TERMINAR".
5. **Enviar:** se pide un email para guardar ("Mes maisons") y publicar en la **galería**, con votación y premios (concurso).

## Patrones UI a reutilizar
- Botones gruesos con sombra inferior "3D" (estilo juego), colores planos, tipografía redondeada y fondo celeste liso.
- Una sola decisión por pantalla, con el elemento 3D grande al centro y los controles abajo.
- Las miniaturas del carrusel son renders del mismo modelo.

## Adaptación a Inmobo.bo: «Elige tu inmueble» (nueva épica E9)
Página `#/explorar` como puerta de entrada guiada, en la que **el cliente hace clic en el tipo de propiedad que le interesa**:

1. **Paso 1 — Tipo:** carrusel 3D con Casa, Departamento, Terreno, Local comercial y Oficina. Cada uno es un modelo low‑poly procedural sobre una isla, con un cartel flotante. El usuario elige con clic sobre el modelo (raycaster), con las miniaturas o con el teclado ← →. Botón "ELEGIR ESTE TIPO".
2. **Paso 2 — Estilo o variante, según el tipo:**
   - Casa: *Casa de campo / Casa de 2 plantas / Condominio / Residencia con piscina*.
   - Departamento: *Monoambiente / 2 dormitorios / Penthouse*.
   - Terreno: *Urbano / En urbanización / Agrícola*.
3. **Paso 3 — Entorno y operación:** se elige la ciudad (el entorno cambia: altiplano con el Illimani para La Paz y El Alto, llanura tropical con palmeras para Santa Cruz, Beni y Pando, valle verde para Cochabamba, Tarija y Sucre) y la operación (Comprar, Alquilar, Anticrético, Remate o Proyecto nuevo). La escena muestra cuántos inmuebles hay que coinciden.
4. **Resultado:** el botón "VER N INMUEBLES EN EL MAPA" navega a `#/buscar?tipo=&ciudad=&operacion=`, y el mapa interactivo ya viene filtrado.

Diferencias con el referente: sin login ni concurso. El "modo aleatorio" pasa a ser **"Sorpréndeme"**, que abre un inmueble destacado al azar. La galería y la votación no aplican.

Implementación: un módulo `src/three/selectorTipo.js` (Dev 1) que reusa los generadores procedurales de `cityHero.js` (casa, edificio, terreno) y una página `src/pages/explorar.js`, enlazada desde el hero de la home y desde el menú ("Explorar en 3D").
