import{C as e,D as t,P as n,S as r,a as i,f as a,g as o,h as s,n as c,o as l,p as u,s as d,t as f,u as p}from"./ui-CFXoyjZ1.js";var m=[{id:`venta`,label:`Venta`},{id:`alquiler`,label:`Alquiler`},{id:`anticretico`,label:`Anticrético`}],h=12;function g(e){let t=e.get(`operacion`),r=e.get(`ciudad`),i=e.get(`tipo`);return{operacion:m.some(e=>e.id===t)?t:`venta`,ciudad:n.some(e=>e.nombre===r)?r:``,tipo:c[i]?i:``}}function _(e){let t=new URLSearchParams;e.operacion!==`venta`&&t.set(`operacion`,e.operacion),e.ciudad&&t.set(`ciudad`,e.ciudad),e.tipo&&t.set(`tipo`,e.tipo);let n=t.toString();history.replaceState(history.state,``,`#/marketplace${n?`?${n}`:``}`)}function v(v,{query:y}){let b=g(y),x=h,S=m.map(e=>`
    <button type="button" role="tab" id="mk-tab-${e.id}" class="mk-tab" data-op="${e.id}"
      aria-controls="mk-panel" aria-selected="${e.id===b.operacion}" tabindex="${e.id===b.operacion?0:-1}">${e.label}</button>`).join(``),C=n.map(e=>`<option value="${i(e.nombre)}" ${e.nombre===b.ciudad?`selected`:``}>${i(e.nombre)}</option>`).join(``),w=Object.entries(c).map(([e,t])=>`<option value="${e}" ${e===b.tipo?`selected`:``}>${i(t)}</option>`).join(``),T=p(`
    <section class="mk container section">
      <header class="mk-hero">
        <div>
          <p class="mk-eyebrow">De dueño a dueño · sin comisión</p>
          <h1>Marketplace de particulares</h1>
          <p class="mk-lead">Avisos publicados directamente por los propietarios. Trata sin intermediarios y coordina la visita por WhatsApp.</p>
        </div>
        <div class="mk-cta card">
          <p><strong>¿Tienes un inmueble?</strong><br>Publícalo gratis en 4 pasos y márcalo en el mapa.</p>
          <a class="btn btn-primary mk-cta-btn" href="#/publicar?operacion=${b.operacion}">Publicar gratis</a>
        </div>
      </header>

      <div class="mk-tabs" role="tablist" aria-label="Tipo de operación">${S}</div>

      <div id="mk-panel" role="tabpanel" class="mk-panel" aria-labelledby="mk-tab-${b.operacion}" tabindex="-1">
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
            <select id="mk-ciudad"><option value="">Todas las ciudades</option>${C}</select></div>
          <div><label for="mk-tipo">Tipo de inmueble</label>
            <select id="mk-tipo"><option value="">Todos los tipos</option>${w}</select></div>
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
    </section>`);v.appendChild(T);let E=T.querySelector(`.mk-grid`),D=T.querySelector(`.mk-mas`),O=T.querySelector(`.mk-contador`),k=T.querySelector(`.mk-anticretico`),A=T.querySelector(`#mk-panel`),j=T.querySelector(`.mk-cta-btn`),M=T.querySelector(`.mk-mias-lista`);function N(){let e=new Set(t().map(e=>e.id)),n=r({operacion:b.operacion,ciudad:b.ciudad||void 0,tipo:b.tipo||void 0}).filter(e=>e.publicador?.tipo===`particular`);return[...n.filter(t=>e.has(t.id)),...n.filter(t=>!e.has(t.id))].map(t=>({p:t,mio:e.has(t.id)}))}function P(){let e=N(),t=f[b.operacion].toLowerCase();if(O.textContent=`${e.length} ${e.length===1?`aviso`:`avisos`} en ${t}`,E.innerHTML=``,D.innerHTML=``,!e.length)E.appendChild(p(`<div class="empty mk-vacio card">
        <p><strong>Todavía no hay avisos de particulares con esos filtros.</strong></p>
        <p>Sé el primero en publicar ${i(t===`anticrético`?`un anticrético`:`en ${t}`)} o prueba con otra ciudad.</p>
        <a class="btn btn-primary btn-sm" href="#/publicar?operacion=${b.operacion}">Publicar gratis</a></div>`));else if(e.slice(0,x).forEach(({p:e,mio:t})=>{let n=u(e);t&&(n.classList.add(`mk-card-mia`),n.querySelector(`.badges`)?.insertAdjacentHTML(`beforeend`,`<span class="badge mk-badge-mio">Tu aviso</span>`)),E.appendChild(n)}),e.length>x){let t=p(`<button type="button" class="btn">Ver más avisos (${e.length-x} restantes)</button>`);t.addEventListener(`click`,()=>{let e=x;x+=h,P(),E.children[e]?.focus()}),D.appendChild(t)}}function F(){let e=t();if(M.innerHTML=``,!e.length){M.appendChild(p(`<div class="empty card mk-mias-vacio">
        <p>Aún no publicaste ningún aviso.</p>
        <a class="btn btn-primary btn-sm" href="#/publicar">Publicar gratis</a></div>`));return}let n=p(`<ul class="mk-mias-ul"></ul>`);e.forEach(e=>{let t=p(`
        <li class="mk-mia card">
          <img src="${s(e,160,120)}" alt="" width="96" height="72" />
          <div class="mk-mia-info">
            <a href="#/propiedad/${i(e.id)}" class="mk-mia-titulo">${i(e.titulo)}</a>
            <span class="muted">${i(f[e.operacion]??e.operacion)} · ${i(e.ubicacion?.zona)}, ${i(e.ubicacion?.ciudad)}</span>
            <span><strong>${e.precio?d(e.precio):``}</strong> <span class="muted">· publicado el ${i(l(e.fechaPublicacion))}</span></span>
          </div>
          <div class="mk-mia-acciones">
            <a class="btn btn-sm" href="#/propiedad/${i(e.id)}">Ver</a>
            <button type="button" class="btn btn-sm mk-eliminar" data-id="${i(e.id)}" aria-label="Eliminar el aviso ${i(e.titulo)}">Eliminar</button>
          </div>
        </li>`);n.appendChild(t)}),M.appendChild(n)}function I(n){let r=t().find(e=>e.id===n);if(!r)return;let s=document.activeElement,c=p(`
      <div class="mk-modal">
        <h2 id="mk-modal-titulo">¿Eliminar este aviso?</h2>
        <p><strong>${i(r.titulo)}</strong></p>
        <p class="muted">Dejará de aparecer en el mapa, en la búsqueda y en el marketplace. Esta acción no se puede deshacer.</p>
        <div class="mk-modal-acciones">
          <button type="button" class="btn" data-cancelar>Cancelar</button>
          <button type="button" class="btn btn-primary" data-confirmar>Sí, eliminar</button>
        </div>
      </div>`),l=a(c,{onClose:()=>s?.focus?.()});l.el.closest(`.modal-backdrop`)?.setAttribute(`aria-labelledby`,`mk-modal-titulo`),c.querySelector(`[data-cancelar]`).addEventListener(`click`,()=>l.close()),c.querySelector(`[data-confirmar]`).addEventListener(`click`,()=>{e(n),l.close(),o(`Tu aviso fue eliminado`),P(),F(),T.querySelector(`#mk-mias-titulo`).focus?.()}),c.querySelector(`[data-cancelar]`).focus()}function L(){T.querySelectorAll(`.mk-tab`).forEach(e=>{let t=e.dataset.op===b.operacion;e.setAttribute(`aria-selected`,String(t)),e.tabIndex=t?0:-1}),A.setAttribute(`aria-labelledby`,`mk-tab-${b.operacion}`),k.hidden=b.operacion!==`anticretico`,j.href=`#/publicar?operacion=${b.operacion}`;let e=T.querySelector(`#mk-tipo option[value="terreno"]`);e.disabled=b.operacion===`anticretico`,e.disabled&&b.tipo===`terreno`&&(b.tipo=``,T.querySelector(`#mk-tipo`).value=``),x=h,P(),_(b)}let R=[...T.querySelectorAll(`.mk-tab`)];R.forEach((e,t)=>{e.addEventListener(`click`,()=>{b.operacion=e.dataset.op,L()}),e.addEventListener(`keydown`,e=>{let n=null;e.key===`ArrowRight`?n=(t+1)%R.length:e.key===`ArrowLeft`?n=(t-1+R.length)%R.length:e.key===`Home`?n=0:e.key===`End`&&(n=R.length-1),n!==null&&(e.preventDefault(),R[n].focus(),R[n].click())})}),T.querySelector(`#mk-ciudad`).addEventListener(`change`,e=>{b.ciudad=e.target.value,L()}),T.querySelector(`#mk-tipo`).addEventListener(`change`,e=>{b.tipo=e.target.value,L()}),T.querySelector(`.mk-filtros`).addEventListener(`submit`,e=>e.preventDefault()),M.addEventListener(`click`,e=>{let t=e.target.closest(`.mk-eliminar`);t&&I(t.dataset.id)}),T.querySelector(`#mk-mias-titulo`).tabIndex=-1,L(),F()}export{v as render};