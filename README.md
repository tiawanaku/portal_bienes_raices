# Inmobo.bo — Portal inmobiliario de Bolivia

Portal de bienes raíces para el mercado boliviano, inspirado en toctoc.com, con visualizaciones **Three.js** (referentes: TimBrik y Pierret Dream House). Se desarrolla con **Scrum**.

## Funcionalidades (Sprint 1)
| Ruta | Sección |
|---|---|
| `#/` | **Elige tu ciudad**: mosaico con fotos reales de las 10 capitales (La Paz con el Illimani…), transición a pantalla completa y elección de Comprar, Alquilar o Anticrético |
| `#/explorar` | **Elige tu inmueble en 3D**: clic en el tipo (casa, departamento, terreno, local, oficina) → estilo → ciudad y operación → mapa |
| `#/buscar` | Búsqueda con **mapa interactivo** (Leaflet + mapas base de **ESRI**: calles, satélite y topográfico), pines por tipo y filtros en la URL |
| `#/propiedad/:id` | Ficha con galería, **tour 360°**, video, documentación (Derechos Reales), WhatsApp y agendar visita |
| `#/remates` | **Bienes en remate** judiciales y bancarios, con cuenta regresiva y vista de mapa |
| `#/marketplace`, `#/publicar` | **Marketplace de particulares**: venta, alquiler y anticrético, con asistente de 4 pasos |
| `#/constructoras`, `#/constructora/:id` | **Marketplace de constructoras**: proyectos con edificio 3D y unidades clicables |
| `#/herramientas` | Simulador de crédito, calculadora de anticrético y conversor Bs/$us |
| `#/favoritos` | Favoritos |

Datos mock determinísticos y persistencia en `localStorage` (no hay backend en el MVP).

## Desarrollo
```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```
Agrega `?nowebgl=1` a la URL para probar el modo sin 3D.

**Mapas (ESRI):** funcionan sin configuración en desarrollo. En producción, crea `.env.local` con `VITE_ARCGIS_API_KEY=<tu key de ArcGIS Location Platform>` (no se commitea).

## Documentación
- `docs/01-investigacion.md`: análisis de toctoc y TimBrik
- `docs/02-referente-dreamhouse.md`: análisis del configurador Dream House
- `docs/scrum/`: visión de producto, Product Backlog, Sprint 1 Planning, ceremonias, contratos técnicos, la decisión de mapas ESRI (`04-decision-mapas-esri.md`) y el cambio del inicio con fotos de ciudades (`05-inicio-fotos-ciudades.md`)
