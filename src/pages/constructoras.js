// Marketplace de constructoras: directorio (HU-30) + todos los proyectos — Dev 3.
// Parámetros de URL: ?ciudad=<ciudad de la constructora>&etapa=preventa|en construcción|entrega inmediata
import '../styles/constructoras.css';
import { getConstructoras, getConstructora, getProyectos, TIPO_CAMBIO } from '../data/store.js';
import { esc, h, thumbnail } from '../components/ui.js';

export const ETAPAS = [
  { id: 'preventa', label: 'Preventa', icono: '📐' },
  { id: 'en construcción', label: 'En construcción', icono: '🏗️' },
  { id: 'entrega inmediata', label: 'Entrega inmediata', icono: '🔑' },
];
const nf = new Intl.NumberFormat('es-BO', { maximumFractionDigits: 0 });

export const iniciales = (nombre) => String(nombre)
  .split(/\s+/)
  .filter((w) => w.length > 2 && !/^(S\.?R\.?L\.?|S\.?A\.?|Ltda\.?)$/i.test(w))
  .slice(0, 2).map((w) => w[0]).join('').toUpperCase();

export const precioDesde = (p) => Math.min(...(p.proyecto?.tipologias ?? []).map((t) => t.desde));

function tarjetaProyecto(p) {
  const c = getConstructora(p.proyecto.constructoraId);
  const etapa = ETAPAS.find((e) => e.id === p.proyecto.etapa);
  const desde = precioDesde(p);
  const avance = Math.max(0, Math.min(100, p.proyecto.avanceObra));
  return h(`
    <a class="card cons-proy" href="#/constructora/${esc(p.proyecto.constructoraId)}?proyecto=${encodeURIComponent(p.id)}">
      <div class="cons-proy-media">
        <img src="${thumbnail(p)}" alt="" loading="lazy" />
        <span class="cons-etapa cons-etapa-${esc(p.proyecto.etapa.replace(/\s+/g, '-'))}"><span aria-hidden="true">${etapa?.icono ?? ''}</span> ${esc(etapa?.label ?? p.proyecto.etapa)}</span>
      </div>
      <div class="cons-proy-body">
        <span class="cons-proy-empresa" style="--c-emp:${esc(c?.color ?? '#555')}">${esc(c?.nombre ?? '')}</span>
        <h3 class="cons-proy-titulo">${esc(p.titulo)}</h3>
        <p class="cons-proy-zona muted">${esc(p.ubicacion.zona)}, ${esc(p.ubicacion.ciudad)} · ${esc(p.proyecto.pisos)} pisos</p>
        <p class="cons-proy-precio"><span class="muted">Desde</span> <strong>$us ${nf.format(desde)}</strong> <span class="muted">≈ Bs ${nf.format(desde * TIPO_CAMBIO)}</span></p>
        <div class="cons-avance">
          <div class="cons-avance-top"><span>Avance de obra</span><strong>${avance}%</strong></div>
          <div class="cons-avance-barra" role="progressbar" aria-label="Avance de obra" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${avance}"><span style="width:${avance}%"></span></div>
        </div>
        <p class="cons-proy-entrega"><span aria-hidden="true">📅</span> Entrega: ${esc(p.proyecto.entrega)}</p>
      </div>
    </a>`);
}

export function render(container, { query }) {
  const constructoras = getConstructoras();
  const ciudades = [...new Set(constructoras.map((c) => c.ciudad))].sort((a, b) => a.localeCompare(b, 'es'));
  const f = {
    ciudad: ciudades.includes(query.get('ciudad')) ? query.get('ciudad') : '',
    etapa: ETAPAS.some((e) => e.id === query.get('etapa')) ? query.get('etapa') : '',
  };
  const todos = getProyectos();
  const anio = new Date().getFullYear();

  const root = h(`
    <section class="cons container section">
      <header class="cons-head">
        <p class="cons-eyebrow">Marketplace de constructoras</p>
        <h1>Proyectos nuevos y constructoras</h1>
        <p class="cons-lead">Compara la trayectoria de cada constructora, revisa el avance de obra y elige tu departamento piso por piso en la vista 3D del edificio.</p>
        <ul class="cons-kpis" aria-label="Resumen">
          <li><strong>${constructoras.length}</strong> constructoras</li>
          <li><strong>${todos.length}</strong> proyectos activos</li>
          <li><strong>${todos.filter((p) => p.proyecto.etapa === 'preventa').length}</strong> en preventa</li>
        </ul>
      </header>

      <section aria-labelledby="cons-dir-titulo">
        <div class="cons-bar">
          <h2 id="cons-dir-titulo">Directorio</h2>
          <div class="cons-filtro" role="group" aria-label="Filtrar constructoras por ciudad">
            <button type="button" class="chip" data-ciudad="" aria-pressed="${!f.ciudad}">Todas</button>
            ${ciudades.map((c) => `<button type="button" class="chip" data-ciudad="${esc(c)}" aria-pressed="${f.ciudad === c}">${esc(c)}</button>`).join('')}
          </div>
        </div>
        <div class="cons-dir"></div>
      </section>

      <section class="cons-proyectos" aria-labelledby="cons-proy-titulo">
        <div class="cons-bar">
          <h2 id="cons-proy-titulo">Todos los proyectos</h2>
          <div class="cons-filtro" role="group" aria-label="Filtrar proyectos por etapa">
            <button type="button" class="chip" data-etapa="" aria-pressed="${!f.etapa}">Todas las etapas</button>
            ${ETAPAS.map((e) => `<button type="button" class="chip" data-etapa="${esc(e.id)}" aria-pressed="${f.etapa === e.id}"><span aria-hidden="true">${e.icono}</span> ${e.label}</button>`).join('')}
          </div>
        </div>
        <p class="cons-contador muted" aria-live="polite"></p>
        <div class="cons-grid"></div>
      </section>
    </section>`);
  container.appendChild(root);

  const $dir = root.querySelector('.cons-dir');
  const $grid = root.querySelector('.cons-grid');
  const $contador = root.querySelector('.cons-contador');

  function escribirURL() {
    const q = new URLSearchParams();
    if (f.ciudad) q.set('ciudad', f.ciudad);
    if (f.etapa) q.set('etapa', f.etapa);
    const s = q.toString();
    history.replaceState(history.state, '', `#/constructoras${s ? `?${s}` : ''}`);
  }

  function pintarDirectorio() {
    const lista = constructoras.filter((c) => !f.ciudad || c.ciudad === f.ciudad);
    $dir.innerHTML = '';
    lista.forEach((c) => {
      const proys = getProyectos(c.id);
      const enPreventa = proys.filter((p) => p.proyecto.etapa === 'preventa').length;
      $dir.appendChild(h(`
        <a class="card cons-card" href="#/constructora/${esc(c.id)}" style="--c-emp:${esc(c.color)}">
          <div class="cons-card-top">
            <span class="cons-logo" aria-hidden="true">${esc(iniciales(c.nombre))}</span>
            <div>
              <h3 class="cons-card-nombre">${esc(c.nombre)}</h3>
              <p class="muted cons-card-ciudad">${esc(c.ciudad)} · desde ${esc(c.fundada)}</p>
            </div>
          </div>
          <p class="cons-card-desc">${esc(c.descripcion)}</p>
          <dl class="cons-card-datos">
            <div><dt>Proyectos activos</dt><dd>${proys.length}</dd></div>
            <div><dt>Entregados</dt><dd>${esc(c.proyectosEntregados)}</dd></div>
            <div><dt>Años</dt><dd>${anio - c.fundada}</dd></div>
          </dl>
          <span class="cons-card-cta">${enPreventa ? `${enPreventa} en preventa · ` : ''}Ver perfil y proyectos →</span>
        </a>`));
    });
  }

  function pintarProyectos() {
    const ciudadesDeConstructora = new Set(constructoras.filter((c) => !f.ciudad || c.ciudad === f.ciudad).map((c) => c.id));
    const lista = todos
      .filter((p) => ciudadesDeConstructora.has(p.proyecto.constructoraId))
      .filter((p) => !f.etapa || p.proyecto.etapa === f.etapa)
      .sort((a, b) => precioDesde(a) - precioDesde(b));
    $contador.textContent = `${lista.length} ${lista.length === 1 ? 'proyecto' : 'proyectos'}${f.ciudad ? ` de constructoras de ${f.ciudad}` : ''}`;
    $grid.innerHTML = '';
    if (!lista.length) {
      $grid.appendChild(h('<p class="empty card cons-vacio">No hay proyectos en esa etapa por ahora. Prueba con “Todas las etapas”.</p>'));
      return;
    }
    lista.forEach((p) => $grid.appendChild(tarjetaProyecto(p)));
  }

  root.querySelectorAll('[data-ciudad]').forEach((b) => b.addEventListener('click', () => {
    f.ciudad = b.dataset.ciudad;
    root.querySelectorAll('[data-ciudad]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    pintarDirectorio(); pintarProyectos(); escribirURL();
  }));
  root.querySelectorAll('[data-etapa]').forEach((b) => b.addEventListener('click', () => {
    f.etapa = b.dataset.etapa;
    root.querySelectorAll('[data-etapa]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    pintarProyectos(); escribirURL();
  }));

  pintarDirectorio();
  pintarProyectos();
}
