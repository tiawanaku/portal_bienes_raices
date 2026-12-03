# Paso 1 — Investigación de referentes

> Fecha: 2026-12-03

## 1. TOCTOC.com (Chile) — portal inmobiliario de referencia

**Nota de método:** el servidor de toctoc.com respondió `403 Forbidden` al acceso automatizado desde el entorno de desarrollo (bloqueo anti‑bots del propio sitio). No se eludió esa protección. El análisis siguiente se basa en el conocimiento público del portal y en su estructura conocida. Conviene validarlo navegando el sitio a mano antes de cerrar el Sprint 1.

### 1.1 Funcionalidad principal
| Módulo | Qué hace en TOCTOC | Adaptación a Bolivia |
|---|---|---|
| **Buscador home** | Pestañas *Comprar / Arrendar / Proyectos nuevos*, campo de comuna o ciudad con autocompletar, tipo de propiedad | Pestañas *Comprar / Alquilar / Anticrético / Proyectos / Remates*, departamentos y ciudades de Bolivia (La Paz, El Alto, Santa Cruz, Cochabamba, Sucre, Tarija, Oruro, Potosí, Trinidad, Cobija) |
| **Búsqueda por mapa** | Resultados en lista y mapa a la vez, pines con precio, búsqueda al mover el mapa, dibujo de zona | Mapa interactivo (Leaflet + OSM). Pines con precio, al hacer clic se abre la ficha y la lista se filtra por zona visible |
| **Filtros** | Precio (UF/CLP), dormitorios, baños, m² útiles/totales, estacionamientos, antigüedad, orientación, gastos comunes | Precio en **USD y Bs** (tipo de cambio configurable), dormitorios, baños, m² construidos/terreno, parqueos, antigüedad, **documentación (folio real, Derechos Reales)** |
| **Tarjeta de resultado** | Foto, precio, UF/m², dirección, dorm/baños/m², corredor, favorito | Igual, más un indicador de **Tour 360°** y de **Video** y la etiqueta Particular, Inmobiliaria o Constructora |
| **Ficha de propiedad** | Galería, precio, características, descripción, mapa, puntos de interés, simulador de crédito, contacto/WhatsApp, propiedades similares | Igual, con un **visor 360° (Three.js)**, video, simulador de crédito en Bs/USD (tasas de la banca boliviana, vivienda social según la Ley 393), **agendar visita** y WhatsApp |
| **Proyectos nuevos** | Catálogo de inmobiliarias: etapa (en blanco, en verde, entrega inmediata), tipologías, desde X UF | **Marketplace de Constructoras**: perfil de la constructora, proyectos, tipologías, avance de obra, preventa y planes de pago |
| **Publicar** | Flujo para particulares: datos, fotos, precio, plan de visibilidad | **Marketplace de particulares**: venta, alquiler y anticrético. Asistente de 4 pasos con ubicación en el mapa por clic |
| **Herramientas** | Tasación online, simulador hipotecario, indicadores (UF), guías de barrio | Tasador referencial por zona y m², simulador de crédito, conversor Bs/USD y **calculadora de anticrético** |
| **Remates** | (No es un eje central de TOCTOC) | **Sección de bienes en remate**: remates judiciales y bancarios (ASFI y entidades financieras), fecha y hora del remate, precio base, juzgado o entidad, expediente y cuenta regresiva |
| **Cuenta de usuario** | Favoritos, alertas de búsqueda, mis avisos | Favoritos (localStorage en el MVP), mis publicaciones y alertas (backlog) |
| **Footer** | Links por ciudad y tipo (SEO), empresa, ayuda, redes | Links por ciudad y tipo, legal y contacto |

### 1.2 Esquema de datos inferido (entidad *Propiedad*)
```
Propiedad {
  id, titulo, descripcion,
  operacion: venta | alquiler | anticretico | remate | proyecto,
  tipo: casa | departamento | terreno | local | oficina,
  precio: { monto, moneda: USD|BOB },
  ubicacion: { departamento, ciudad, zona, direccion, lat, lng },
  caracteristicas: { dormitorios, banos, m2Construidos, m2Terreno, parqueos, antiguedad, amenities[] },
  media: { fotos[], panoramas360[], videos[] },
  publicador: { tipo: particular|inmobiliaria|constructora|banco|juzgado, nombre, telefono, whatsapp },
  remate?: { fecha, precioBase, entidad, expediente, garantia },
  proyecto?: { constructoraId, etapa, entrega, tipologias[], avanceObra },
  fechaPublicacion, destacado
}
```

## 2. TimBrik — "Average House Size by Year" (referente técnico Three.js)

URL: https://timbrik.com/t/average-house-size-by-year/ (descargada y analizada)

- **Stack:** un `app.js` (módulo ES, ~586 KB) que incluye **Three.js** empaquetado. Usa `WebGLRenderer`, `MeshStandardMaterial`/`MeshPhysicalMaterial`, luces direccional y hemisférica, sombras, **GTAO (ambient occlusion en post‑proceso)** y **niebla** (`fog.near/far` según el tamaño de la escena) con el mismo color de fondo.
- **Narrativa con scroll (*scrollytelling*):** un canvas 3D fijo y, encima, bloques de texto por año (1973, 1982, 1988…). Un `IntersectionObserver` detecta la sección activa y la cámara y los parámetros de la casa se interpolan con **`lerp`** dentro de un bucle `requestAnimationFrame` (27 usos de lerp).
- **Escena:** una casa *low‑poly* generada por código, con área, pisos, garaje, fundación y revestimiento según los datos, sobre su lote a escala. Alrededor hay casitas pequeñas, cada una representa 10.000 viviendas, y una **silueta roja** de comparación.
- **UI:** selector de región (US/NE/MW/S/W), contador de dígitos animado, panel de stats (tamaño, lote, % de 2 pisos, garaje…), línea de tiempo de años clicable y una herramienta interactiva "¿Cuándo se construyó tu casa?" con un deslizador de año.
- **Estilo:** fondo claro neutro, tipografía editorial, mucho espacio en blanco, acentos en rojo para comparar.

### Cómo lo aplicamos en el portal boliviano
1. **Hero 3D con scroll:** una ciudad *low‑poly* procedural en la que cada sección (Comprar, Anticrético, Remates, Constructoras) mueve la cámara con lerp, como en TimBrik.
2. **Mapa 3D de Bolivia:** extrusiones por departamento y edificios‑pin por propiedad. Con un clic se selecciona casa, departamento o terreno (raycaster).
3. **Visor 360°:** una esfera invertida con textura equirectangular (foto o frame de video) y controles de arrastre y zoom.
4. **Vista 3D de proyectos** en el marketplace de constructoras: edificio volumétrico por pisos que muestra las unidades disponibles y vendidas.

## 3. Requisitos del cliente (Product Vision)
- Selección de casa, departamento o terreno **haciendo clic en un mapa interactivo**.
- Sección **Bienes en remate**.
- **Visitas 360°** con fotografías y filmaciones.
- **Marketplace de particulares**: venta, alquiler y anticrético.
- **Marketplace de constructoras** para ofertar construcciones.
- Tecnología **Three.js** y metodología **Scrum** con los roles de Product Owner, Scrum Master y Devs.
