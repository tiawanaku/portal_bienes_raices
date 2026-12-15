import{i as e,n as t,t as n}from"./buscadorGuiado-DBpTPnZA.js";import{a as r,u as i}from"./ui-CFXoyjZ1.js";function a(e,{fotos:t,intervalo:n=7e3}){let i=window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches,a=document.createElement(`div`);a.className=`hc`,a.innerHTML=`
    <div class="hc-capa" aria-hidden="true"><img alt="" referrerpolicy="no-referrer" decoding="async" /></div>
    <div class="hc-capa" aria-hidden="true"><img alt="" referrerpolicy="no-referrer" decoding="async" /></div>
    <div class="hc-velo" aria-hidden="true"></div>
    <div class="hc-pie">
      <p class="hc-lugar" aria-live="polite"></p>
      <div class="hc-controles">
        <button type="button" class="hc-btn hc-ant" aria-label="Foto anterior">‹</button>
        <ol class="hc-puntos" aria-label="Ciudades">${t.map((e,t)=>`<li><button type="button" data-i="${t}" aria-label="Ver ${r(e.nombre)}"></button></li>`).join(``)}</ol>
        <button type="button" class="hc-btn hc-sig" aria-label="Foto siguiente">›</button>
        <button type="button" class="hc-btn hc-pausa" aria-pressed="false" aria-label="Pausar el carrusel">❚❚</button>
      </div>
    </div>`,e.prepend(a);let o=[...a.querySelectorAll(`.hc-capa`)],s=a.querySelector(`.hc-lugar`),c=[...a.querySelectorAll(`.hc-puntos button`)],l=a.querySelector(`.hc-pausa`),u=-1,d=0,f=null,p=!!i,m=!1,h=!1,g=e=>`${e.foto.sm} 960w, ${e.foto.lg} 1920w`;function _(e){let t=new Image;t.referrerPolicy=`no-referrer`,t.sizes=`100vw`,t.srcset=g(e)}function v(e){if(h)return;u=(e+t.length)%t.length;let n=t[u],i=o[1-d],a=i.querySelector(`img`),l=!1,f=()=>{h||l||(l=!0,i.classList.remove(`hc-capa--on`),i.offsetWidth,i.classList.add(`hc-capa--on`),o[d].classList.remove(`hc-capa--on`),d=1-d)};a.onload=f,a.onerror=f,a.style.objectPosition=n.posicion||`50% 50%`,a.sizes=`100vw`,a.srcset=g(n),a.src=n.foto.lg,a.complete&&a.naturalWidth&&f(),s.innerHTML=`<strong>${r(n.nombre)}</strong> · ${r(n.lugar)} <span class="hc-credito">Foto: ${r(n.credito.autor)} · <a href="${r(n.credito.fuente)}" target="_blank" rel="noopener">${r(n.credito.licencia)}</a></span>`,c.forEach((e,t)=>e.setAttribute(`aria-current`,t===u?`true`:`false`)),_(t[(u+1)%t.length]),y()}function y(){clearTimeout(f),p||m||document.hidden||(f=setTimeout(()=>v(u+1),n))}function b(e){p=e,l.setAttribute(`aria-pressed`,String(e)),l.setAttribute(`aria-label`,e?`Reanudar el carrusel`:`Pausar el carrusel`),l.textContent=e?`▶`:`❚❚`,a.classList.toggle(`hc--pausado`,e),y()}let x=e=>{let t=e.target.closest(`button`);t&&(t.classList.contains(`hc-ant`)?v(u-1):t.classList.contains(`hc-sig`)?v(u+1):t===l?b(!p):t.dataset.i&&v(Number(t.dataset.i)))},S=a.querySelector(`.hc-controles`),C=()=>{m=!0,y()},w=()=>{m=!1,y()},T=()=>y();return a.addEventListener(`click`,x),S.addEventListener(`mouseenter`,C),S.addEventListener(`mouseleave`,w),S.addEventListener(`focusin`,C),S.addEventListener(`focusout`,w),document.addEventListener(`visibilitychange`,T),b(p),v(0),{dispose(){h=!0,clearTimeout(f),document.removeEventListener(`visibilitychange`,T),a.remove()}}}var o={venta:`<path d="M12 3 2 11h3v9h6v-6h2v6h6v-9h3z"/>`,anticretico:`<path d="M4 7h16v10H4z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="2.6"/><path d="M2 19h20v2H2z"/>`,alquiler:`<path d="M7 2h2v2h6V2h2v2h3v17H4V4h3zm-1 7v10h12V9zm2 2h3v3H8z"/>`,remate:`<path d="m14.5 2 7.1 7.1-2.8 2.8-1.4-1.4-2.9 2.9 6.4 6.4-2 2-6.4-6.4-2.9 2.9 1.4 1.4-2.8 2.8L1.1 14.5 3.9 11.7l1.4 1.4 7.1-7.1-1.4-1.4z"/>`,temporal:`<path d="M9 2h6v3h5v15H4V5h5zm2 0v3h2V2zM6 7v11h12V7zm2 2h2v7H8zm6 0h2v7h-2z"/>`},s=new Intl.NumberFormat(`es-BO`,{maximumFractionDigits:0});function c(c){let l=[],u=Object.fromEntries(t.map(e=>[e,n[e].items().length])),d=i(`
    <div class="home">
      <section class="hero" aria-labelledby="hero-t">
        <div class="hero-contenido container">
          <p class="hero-kicker">Bienes raíces en las 10 capitales de Bolivia</p>
          <h1 id="hero-t">Tu próximo lugar en Bolivia empieza aquí</h1>
          <p class="hero-sub">Compra, vive en anticrético, alquila, participa en remates judiciales o reserva por noches.</p>
          <ul class="hero-tiles" role="list">
            ${t.map((e,t)=>`
              <li style="--k:${t}">
                <a class="hero-tile" href="#/encontrar?operacion=${e}">
                  <svg class="hero-tile-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">${o[e]}</svg>
                  <span class="hero-tile-t">${r(n[e].titulo)}</span>
                  <span class="hero-tile-d">${r(n[e].texto)}</span>
                  <span class="hero-tile-n">${s.format(u[e])} ${u[e]===1?`aviso`:`avisos`} <span aria-hidden="true">→</span></span>
                </a>
              </li>`).join(``)}
          </ul>
        </div>
      </section>
    </div>`);c.appendChild(d);let f=a(d.querySelector(`.hero`),{fotos:e});return l.push(()=>f.dispose()),()=>{l.forEach(e=>{try{e()}catch(e){console.error(e)}})}}export{c as render};