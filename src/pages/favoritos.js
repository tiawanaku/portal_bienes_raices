// Favoritos (HU-40, Dev 1): grilla de propertyCard con los inmuebles guardados en localStorage.
import '../styles/favoritos.css';
import { getFavoritos, getPropiedad, toggleFavorito } from '../data/store.js';
import { propertyCard, openModal, toast, h } from '../components/ui.js';
import { prefersReducedMotion } from '../three/webgl.js';

const FAV_KEY = 'inmobo.favoritos';

export function render(container) {
  const reduced = prefersReducedMotion();
  const el = h(`
    <section class="container section favs">
      <header class="favs-head">
        <div>
          <p class="favs-kicker">Tu lista</p>
          <h1>Mis favoritos</h1>
          <p class="favs-count muted" aria-live="polite"></p>
        </div>
        <button type="button" class="btn btn-sm favs-vaciar">Vaciar favoritos</button>
      </header>
      <div class="grid-cards favs-grid"></div>
      <div class="favs-vacio" hidden>
        <div class="favs-vacio-ic" aria-hidden="true">♡</div>
        <h2>Aún no guardaste inmuebles</h2>
        <p class="muted">Toca el corazón de cualquier aviso para guardarlo aquí y compararlo con tu familia.</p>
        <a class="btn btn-primary" href="#/buscar">Explorar en el mapa</a>
      </div>
    </section>`);
  container.appendChild(el);

  const grid = el.querySelector('.favs-grid');
  const vacio = el.querySelector('.favs-vacio');
  const count = el.querySelector('.favs-count');
  const btnVaciar = el.querySelector('.favs-vaciar');
  const timers = new Set();

  function idsValidos() {
    return getFavoritos().filter((id) => getPropiedad(id));
  }

  function actualizarEstado() {
    const n = grid.querySelectorAll('.prop-card:not(.favs-saliendo)').length;
    count.textContent = n === 1 ? '1 inmueble guardado' : `${n} inmuebles guardados`;
    vacio.hidden = n > 0;
    grid.hidden = n === 0;
    btnVaciar.hidden = n === 0;
  }

  function pintar() {
    grid.innerHTML = '';
    idsValidos().forEach((id) => grid.appendChild(propertyCard(getPropiedad(id))));
    actualizarEstado();
  }

  function quitarCard(card) {
    if (!card || card.classList.contains('favs-saliendo')) return;
    card.classList.add('favs-saliendo');
    actualizarEstado();
    const t = setTimeout(() => { timers.delete(t); card.remove(); }, reduced ? 0 : 260);
    timers.add(t);
  }

  // propertyCard detiene la propagación del clic en el corazón; escuchamos en captura y
  // revisamos el estado después de que su propio manejador haga el toggle.
  const onFavClick = (e) => {
    const btn = e.target.closest?.('.fav-btn');
    if (!btn || !grid.contains(btn)) return;
    const card = btn.closest('.prop-card');
    const id = card?.dataset.id;
    const t = setTimeout(() => {
      timers.delete(t);
      if (id && !getFavoritos().includes(id)) {
        quitarCard(card);
        toast('Quitado de tus favoritos');
      }
    }, 0);
    timers.add(t);
  };
  grid.addEventListener('click', onFavClick, true);

  const onVaciar = () => {
    const ids = getFavoritos();
    if (!ids.length) return;
    const cont = h(`
      <div class="favs-modal">
        <h2>¿Vaciar tus favoritos?</h2>
        <p class="muted">Se quitarán los ${ids.length} inmuebles guardados. Esta acción no se puede deshacer.</p>
        <div class="favs-modal-acciones">
          <button type="button" class="btn favs-cancelar">Cancelar</button>
          <button type="button" class="btn btn-primary favs-confirmar">Sí, vaciar</button>
        </div>
      </div>`);
    const modal = openModal(cont);
    cont.querySelector('.favs-cancelar').addEventListener('click', () => modal.close());
    cont.querySelector('.favs-confirmar').addEventListener('click', () => {
      getFavoritos().forEach((id) => toggleFavorito(id));
      modal.close();
      pintar();
      toast('Vaciaste tu lista de favoritos');
    });
    cont.querySelector('.favs-confirmar').focus();
  };
  btnVaciar.addEventListener('click', onVaciar);

  // Sincroniza si los favoritos cambian en otra pestaña
  const onStorage = (e) => { if (e.key === null || e.key === FAV_KEY) pintar(); };
  window.addEventListener('storage', onStorage);

  pintar();

  return () => {
    grid.removeEventListener('click', onFavClick, true);
    btnVaciar.removeEventListener('click', onVaciar);
    window.removeEventListener('storage', onStorage);
    timers.forEach(clearTimeout);
    timers.clear();
  };
}
