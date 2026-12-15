import{E as e,N as t,O as n,f as r,g as i,p as a,u as o}from"./ui-CFXoyjZ1.js";import{t as s}from"./webgl-Dx_2P_es.js";var c=`inmobo.favoritos`;function l(l){let u=s(),d=o(`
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
    </section>`);l.appendChild(d);let f=d.querySelector(`.favs-grid`),p=d.querySelector(`.favs-vacio`),m=d.querySelector(`.favs-count`),h=d.querySelector(`.favs-vaciar`),g=new Set;function _(){return e().filter(e=>n(e))}function v(){let e=f.querySelectorAll(`.prop-card:not(.favs-saliendo)`).length;m.textContent=e===1?`1 inmueble guardado`:`${e} inmuebles guardados`,p.hidden=e>0,f.hidden=e===0,h.hidden=e===0}function y(){f.innerHTML=``,_().forEach(e=>f.appendChild(a(n(e)))),v()}function b(e){if(!e||e.classList.contains(`favs-saliendo`))return;e.classList.add(`favs-saliendo`),v();let t=setTimeout(()=>{g.delete(t),e.remove()},u?0:260);g.add(t)}let x=t=>{let n=t.target.closest?.(`.fav-btn`);if(!n||!f.contains(n))return;let r=n.closest(`.prop-card`),a=r?.dataset.id,o=setTimeout(()=>{g.delete(o),a&&!e().includes(a)&&(b(r),i(`Quitado de tus favoritos`))},0);g.add(o)};f.addEventListener(`click`,x,!0);let S=()=>{let n=e();if(!n.length)return;let a=o(`
      <div class="favs-modal">
        <h2>¿Vaciar tus favoritos?</h2>
        <p class="muted">Se quitarán los ${n.length} inmuebles guardados. Esta acción no se puede deshacer.</p>
        <div class="favs-modal-acciones">
          <button type="button" class="btn favs-cancelar">Cancelar</button>
          <button type="button" class="btn btn-primary favs-confirmar">Sí, vaciar</button>
        </div>
      </div>`),s=r(a);a.querySelector(`.favs-cancelar`).addEventListener(`click`,()=>s.close()),a.querySelector(`.favs-confirmar`).addEventListener(`click`,()=>{e().forEach(e=>t(e)),s.close(),y(),i(`Vaciaste tu lista de favoritos`)}),a.querySelector(`.favs-confirmar`).focus()};h.addEventListener(`click`,S);let C=e=>{(e.key===null||e.key===c)&&y()};return window.addEventListener(`storage`,C),y(),()=>{f.removeEventListener(`click`,x,!0),h.removeEventListener(`click`,S),window.removeEventListener(`storage`,C),g.forEach(clearTimeout),g.clear()}}export{l as render};