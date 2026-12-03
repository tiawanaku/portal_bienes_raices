// Marketplace de particulares (HU-24) + Mis publicaciones (HU-27, stretch) — Dev 3.
// Parámetros de URL: ?operacion=venta|alquiler|anticretico&ciudad=<nombre exacto>&tipo=<tipo>
import '../styles/marketplace.css';
import { buscar, getMisPublicaciones, eliminarPublicacion } from '../data/store.js';
import { CIUDADES } from '../data/ciudades.js';
import { esc, h, propertyCard, toast, openModal, formatPrecio, formatFecha, thumbnail, TIPO_LABEL, OPERACION_LABEL } from '../components/ui.js';

const PESTANAS = [
  { id: 'venta', label: 'Venta' },
  { id: 'alquiler', label: 'Alquiler' },
  { id: 'anticretico', label: 'Anticrético' },
];
const POR_PAGINA = 12;

function leerFiltros(query) {
  const op = query.get('operacion');
  const ciudad = query.get('ciudad');
  const tipo = query.get('tipo');
  return {
    operacion: PESTANAS.some((t) => t.id === op) ? op : 'venta',
    ciudad: CIUDADES.some((c) => c.nombre === ciudad) ? ciudad : '',
    tipo: TIPO_LABEL[tipo] ? tipo : '',
  };
}

function escribirURL(f) {
  const q = new URLSearchParams();
  if (f.operacion !== 'venta') q.set('operacion', f.operacion);
  if (f.ciudad) q.set('ciudad', f.ciudad);
  if (f.tipo) q.set('tipo', f.tipo);
  const s = q.toString();
  history.replaceState(history.state, '', `#/marketplace${s ? `?${s}` : ''}`);
}

export function render(container, { query }) {
  const f = leerFiltros(query);
  let visibles = POR_PAGINA;

  const tabs = PESTANAS.map((t) => `
    <button type="button" role="tab" id="mk-tab-${t.id}" class="mk-tab" data-op="${t.id}"
      aria-controls="mk-panel" aria-selected="${t.id === f.operacion}" tabindex="${t.id === f.operacion ? 0 : -1}">${t.label}</button>`).join('');
  const ciudadesOpts = CIUDADES.map((c) => `<option value="${esc(c.nombre)}" ${c.nombre === f.ciudad ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('');
  const tiposOpts = Object.entries(TIPO_LABEL).map(([k, v]) => `<option value="${k}" ${k === f.tipo ? 'selected' : ''}>${esc(v)}</option>`).join('');

  const root = h(`
    <section class="mk container section">
      <header class="mk-hero">
        <div>
          <p class="mk-eyebrow">De dueño a dueño · sin comisión</p>
          <h1>Marketplace de particulares</h1>
          <p class="mk-lead">Avisos publicados directamente por los propietarios. Trata sin intermediarios y coordina la visita por WhatsApp.</p>
        </div>
        <div class="mk-cta card">
          <p><strong>¿Tienes un inmueble?</strong><br>Publícalo gratis en 4 pasos y márcalo en el mapa.</p>
          <a class="btn btn-primary mk-cta-btn" href="#/publicar?operacion=${f.operacion}">Publicar gratis</a>
        </div>
      </header>

      <div class="mk-tabs" role="tablist" aria-label="Tipo de operación">${tabs}</div>

      <div id="mk-panel" role="tabpanel" class="mk-panel" aria-labelledby="mk-tab-${f.operacion}" tabindex="-1">
        <aside class="mk-anticretico card" hidden>
          <div class="mk-anticretico-icon" aria-hidden="true">🔑</div>
          <div>
            <h2>¿Qué es el anticrético?</h2>
            <p>Es una modalidad muy boliviana: entregas al propietario un monto de dinero (por lo general en $us) y, a cambio, vives en el inmueble sin pagar alquiler durante el plazo del contrato, normalmente 1 a 2 años. Al terminar, devuelves el inmueble y el propietario te devuelve <strong>todo</strong> el monto.</p>
            <p class="mk-nota">Para protegerte, el contrato debe hacerse con minuta notariada e inscribirse en <strong>Derechos Reales</strong>; revisa antes el folio real y los gravámenes del inmueble.</p>
            <a class="btn btn-sm" href="#/herramientas?h=anticretico">¿Me conviene? Calcular anticrético vs. alquiler</a>
          </div>
        </aside>

        <form class="mk-filtros" aria-label="Filtrar avisos">
          <div><label for="mk-ciudad">Ciudad</label>
            <select id="mk-ciudad"><option value="">Todas las ciudades</option>${ciudadesOpts}</select></div>
          <div><label for="mk-tipo">Tipo de inmueble</label>
            <select id="mk-tipo"><option value="">Todos los tipos</option>${tiposOpts}</select></div>
          <p class="mk-contador" aria-live="polite"></p>
        </form>

        <div class="mk-grid grid-cards"></div>
        <div class="mk-mas"></div>
      </div>

      <section class="mk-mias" aria-labelledby="mk-mias-titulo">
        <div class="mk-mias-head">
          <h2 id="mk-mias-titulo">Mis publicaciones</h2>
          <a class="btn btn-sm" href="#/publicar">+ Nuevo aviso</a>
        </div>
        <p class="muted mk-mias-nota">Se guardan en este navegador. Elimina un aviso cuando ya hayas vendido o alquilado.</p>
        <div class="mk-mias-lista"></div>
      </section>
    </section>`);
  container.appendChild(root);

  const $grid = root.querySelector('.mk-grid');
  const $mas = root.querySelector('.mk-mas');
  const $contador = root.querySelector('.mk-contador');
  const $anti = root.querySelector('.mk-anticretico');
  const $panel = root.querySelector('#mk-panel');
  const $cta = root.querySelector('.mk-cta-btn');
  const $mias = root.querySelector('.mk-mias-lista');

  function avisos() {
    const misIds = new Set(getMisPublicaciones().map((p) => p.id));
    const lista = buscar({ operacion: f.operacion, ciudad: f.ciudad || undefined, tipo: f.tipo || undefined })
      .filter((p) => p.publicador?.tipo === 'particular');
    // Las publicaciones del usuario van primero (orden estable para el resto).
    return [...lista.filter((p) => misIds.has(p.id)), ...lista.filter((p) => !misIds.has(p.id))].map((p) => ({ p, mio: misIds.has(p.id) }));
  }

  function pintarGrid() {
    const lista = avisos();
    const opLbl = OPERACION_LABEL[f.operacion].toLowerCase();
    $contador.textContent = `${lista.length} ${lista.length === 1 ? 'aviso' : 'avisos'} en ${opLbl}`;
    $grid.innerHTML = '';
    $mas.innerHTML = '';
    if (!lista.length) {
      $grid.appendChild(h(`<div class="empty mk-vacio card">
        <p><strong>Todavía no hay avisos de particulares con esos filtros.</strong></p>
        <p>Sé el primero en publicar ${esc(opLbl === 'anticrético' ? 'un anticrético' : `en ${opLbl}`)} o prueba con otra ciudad.</p>
        <a class="btn btn-primary btn-sm" href="#/publicar?operacion=${f.operacion}">Publicar gratis</a></div>`));
      return;
    }
    lista.slice(0, visibles).forEach(({ p, mio }) => {
      const card = propertyCard(p);
      if (mio) {
        card.classList.add('mk-card-mia');
        card.querySelector('.badges')?.insertAdjacentHTML('beforeend', '<span class="badge mk-badge-mio">Tu aviso</span>');
      }
      $grid.appendChild(card);
    });
    if (lista.length > visibles) {
      const b = h(`<button type="button" class="btn">Ver más avisos (${lista.length - visibles} restantes)</button>`);
      b.addEventListener('click', () => {
        const desde = visibles;
        visibles += POR_PAGINA;
        pintarGrid();
        $grid.children[desde]?.focus();
      });
      $mas.appendChild(b);
    }
  }

  function pintarMias() {
    const mias = getMisPublicaciones();
    $mias.innerHTML = '';
    if (!mias.length) {
      $mias.appendChild(h(`<div class="empty card mk-mias-vacio">
        <p>Aún no publicaste ningún aviso.</p>
        <a class="btn btn-primary btn-sm" href="#/publicar">Publicar gratis</a></div>`));
      return;
    }
    const ul = h('<ul class="mk-mias-ul"></ul>');
    mias.forEach((p) => {
      const li = h(`
        <li class="mk-mia card">
          <img src="${thumbnail(p, 160, 120)}" alt="" width="96" height="72" />
          <div class="mk-mia-info">
            <a href="#/propiedad/${esc(p.id)}" class="mk-mia-titulo">${esc(p.titulo)}</a>
            <span class="muted">${esc(OPERACION_LABEL[p.operacion] ?? p.operacion)} · ${esc(p.ubicacion?.zona)}, ${esc(p.ubicacion?.ciudad)}</span>
            <span><strong>${p.precio ? formatPrecio(p.precio) : ''}</strong> <span class="muted">· publicado el ${esc(formatFecha(p.fechaPublicacion))}</span></span>
          </div>
          <div class="mk-mia-acciones">
            <a class="btn btn-sm" href="#/propiedad/${esc(p.id)}">Ver</a>
            <button type="button" class="btn btn-sm mk-eliminar" data-id="${esc(p.id)}" aria-label="Eliminar el aviso ${esc(p.titulo)}">Eliminar</button>
          </div>
        </li>`);
      ul.appendChild(li);
    });
    $mias.appendChild(ul);
  }

  function confirmarEliminar(id) {
    const p = getMisPublicaciones().find((x) => x.id === id);
    if (!p) return;
    const opener = document.activeElement;
    const contenido = h(`
      <div class="mk-modal">
        <h2 id="mk-modal-titulo">¿Eliminar este aviso?</h2>
        <p><strong>${esc(p.titulo)}</strong></p>
        <p class="muted">Dejará de aparecer en el mapa, en la búsqueda y en el marketplace. Esta acción no se puede deshacer.</p>
        <div class="mk-modal-acciones">
          <button type="button" class="btn" data-cancelar>Cancelar</button>
          <button type="button" class="btn btn-primary" data-confirmar>Sí, eliminar</button>
        </div>
      </div>`);
    const modal = openModal(contenido, { onClose: () => opener?.focus?.() });
    modal.el.closest('.modal-backdrop')?.setAttribute('aria-labelledby', 'mk-modal-titulo');
    contenido.querySelector('[data-cancelar]').addEventListener('click', () => modal.close());
    contenido.querySelector('[data-confirmar]').addEventListener('click', () => {
      eliminarPublicacion(id);
      modal.close();
      toast('Tu aviso fue eliminado');
      pintarGrid();
      pintarMias();
      root.querySelector('#mk-mias-titulo').focus?.();
    });
    contenido.querySelector('[data-cancelar]').focus();
  }

  function aplicar() {
    root.querySelectorAll('.mk-tab').forEach((t) => {
      const on = t.dataset.op === f.operacion;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    $panel.setAttribute('aria-labelledby', `mk-tab-${f.operacion}`);
    $anti.hidden = f.operacion !== 'anticretico';
    $cta.href = `#/publicar?operacion=${f.operacion}`;
    // Un terreno no se da en anticrético: se deshabilita esa opción del filtro en esa pestaña.
    const optTerreno = root.querySelector('#mk-tipo option[value="terreno"]');
    optTerreno.disabled = f.operacion === 'anticretico';
    if (optTerreno.disabled && f.tipo === 'terreno') { f.tipo = ''; root.querySelector('#mk-tipo').value = ''; }
    visibles = POR_PAGINA;
    pintarGrid();
    escribirURL(f);
  }

  // Pestañas accesibles: clic y flechas izquierda/derecha, Inicio/Fin.
  const $tabs = [...root.querySelectorAll('.mk-tab')];
  $tabs.forEach((t, i) => {
    t.addEventListener('click', () => { f.operacion = t.dataset.op; aplicar(); });
    t.addEventListener('keydown', (e) => {
      let j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % $tabs.length;
      else if (e.key === 'ArrowLeft') j = (i - 1 + $tabs.length) % $tabs.length;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = $tabs.length - 1;
      if (j === null) return;
      e.preventDefault();
      $tabs[j].focus();
      $tabs[j].click();
    });
  });
  root.querySelector('#mk-ciudad').addEventListener('change', (e) => { f.ciudad = e.target.value; aplicar(); });
  root.querySelector('#mk-tipo').addEventListener('change', (e) => { f.tipo = e.target.value; aplicar(); });
  root.querySelector('.mk-filtros').addEventListener('submit', (e) => e.preventDefault());
  $mias.addEventListener('click', (e) => {
    const b = e.target.closest('.mk-eliminar');
    if (b) confirmarEliminar(b.dataset.id);
  });
  root.querySelector('#mk-mias-titulo').tabIndex = -1;

  aplicar();
  pintarMias();
}
