// Fondo del inicio: carrusel de fotos reales de las ciudades de Bolivia (HU-62). Dueño: Dev 1.
// Dos capas que se alternan con fundido cruzado y zoom lento (Ken Burns). Pausa con botón (WCAG 2.2.2),
// al pasar el mouse por los controles, con la pestaña oculta y con prefers-reduced-motion (no avanza solo).
//   createHeroCarrusel(container, { fotos, intervalo = 7000 }) → { dispose() }
import { esc } from './ui.js';

export function createHeroCarrusel(container, { fotos, intervalo = 7000 }) {
  const reducido = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const el = document.createElement('div');
  el.className = 'hc';
  el.innerHTML = `
    <div class="hc-capa" aria-hidden="true"><img alt="" referrerpolicy="no-referrer" decoding="async" /></div>
    <div class="hc-capa" aria-hidden="true"><img alt="" referrerpolicy="no-referrer" decoding="async" /></div>
    <div class="hc-velo" aria-hidden="true"></div>
    <div class="hc-pie">
      <p class="hc-lugar" aria-live="polite"></p>
      <div class="hc-controles">
        <button type="button" class="hc-btn hc-ant" aria-label="Foto anterior">‹</button>
        <ol class="hc-puntos" aria-label="Ciudades">${fotos.map((f, i) => `<li><button type="button" data-i="${i}" aria-label="Ver ${esc(f.nombre)}"></button></li>`).join('')}</ol>
        <button type="button" class="hc-btn hc-sig" aria-label="Foto siguiente">›</button>
        <button type="button" class="hc-btn hc-pausa" aria-pressed="false" aria-label="Pausar el carrusel">❚❚</button>
      </div>
    </div>`;
  container.prepend(el);

  const capas = [...el.querySelectorAll('.hc-capa')];
  const lugar = el.querySelector('.hc-lugar');
  const puntos = [...el.querySelectorAll('.hc-puntos button')];
  const btnPausa = el.querySelector('.hc-pausa');
  let i = -1, frente = 0, timer = null, pausadoUsuario = !!reducido, pausaHover = false, destruido = false;

  const srcset = (f) => `${f.foto.sm} 960w, ${f.foto.lg} 1920w`;
  function precargar(f) { const im = new Image(); im.referrerPolicy = 'no-referrer'; im.sizes = '100vw'; im.srcset = srcset(f); }

  function mostrar(n) {
    if (destruido) return;
    i = (n + fotos.length) % fotos.length;
    const f = fotos[i];
    const sig = capas[1 - frente];
    const img = sig.querySelector('img');
    let hecho = false;
    const activar = () => {
      if (destruido || hecho) return;
      hecho = true;
      sig.classList.remove('hc-capa--on');
      void sig.offsetWidth; // reinicia el Ken Burns
      sig.classList.add('hc-capa--on');
      capas[frente].classList.remove('hc-capa--on');
      frente = 1 - frente;
    };
    img.onload = activar;
    img.onerror = activar; // sin foto queda el fondo oscuro, el texto sigue legible
    img.style.objectPosition = f.posicion || '50% 50%';
    img.sizes = '100vw';
    img.srcset = srcset(f);
    img.src = f.foto.lg;
    if (img.complete && img.naturalWidth) activar();
    lugar.innerHTML = `<strong>${esc(f.nombre)}</strong> · ${esc(f.lugar)} <span class="hc-credito">Foto: ${esc(f.credito.autor)} · <a href="${esc(f.credito.fuente)}" target="_blank" rel="noopener">${esc(f.credito.licencia)}</a></span>`;
    puntos.forEach((p, k) => p.setAttribute('aria-current', k === i ? 'true' : 'false'));
    precargar(fotos[(i + 1) % fotos.length]);
    programar();
  }
  function programar() {
    clearTimeout(timer);
    if (!pausadoUsuario && !pausaHover && !document.hidden) timer = setTimeout(() => mostrar(i + 1), intervalo);
  }
  function setPausa(v) {
    pausadoUsuario = v;
    btnPausa.setAttribute('aria-pressed', String(v));
    btnPausa.setAttribute('aria-label', v ? 'Reanudar el carrusel' : 'Pausar el carrusel');
    btnPausa.textContent = v ? '▶' : '❚❚';
    el.classList.toggle('hc--pausado', v);
    programar();
  }

  const onClick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.classList.contains('hc-ant')) mostrar(i - 1);
    else if (b.classList.contains('hc-sig')) mostrar(i + 1);
    else if (b === btnPausa) setPausa(!pausadoUsuario);
    else if (b.dataset.i) mostrar(Number(b.dataset.i));
  };
  const controles = el.querySelector('.hc-controles');
  const enter = () => { pausaHover = true; programar(); };
  const leave = () => { pausaHover = false; programar(); };
  const onVis = () => programar();
  el.addEventListener('click', onClick);
  controles.addEventListener('mouseenter', enter);
  controles.addEventListener('mouseleave', leave);
  controles.addEventListener('focusin', enter);
  controles.addEventListener('focusout', leave);
  document.addEventListener('visibilitychange', onVis);
  setPausa(pausadoUsuario);
  mostrar(0);

  return {
    dispose() {
      destruido = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVis);
      el.remove();
    },
  };
}
