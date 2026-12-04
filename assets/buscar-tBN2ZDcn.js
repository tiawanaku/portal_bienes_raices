import{P as e,S as t,a as n,b as r,c as i,h as a,j as o,m as s,n as c,p as ee,s as l,t as u,u as d,v as f,y as p}from"./ui-CFXoyjZ1.js";import{TIPO_COLOR as m,TIPO_ICONO as te,createMapa as ne}from"./mapa-CGG9oLdy.js";var h={recientes:`Más recientes`,"precio-asc":`Menor precio`,"precio-desc":`Mayor precio`,superficie:`Mayor superficie`},g=[``,`1`,`2`,`3`,`4`],re=`(max-width: 768px)`,_=300;function v(t){let n=e=>(t.get(e)??``).trim(),r=e=>{let t=Number(n(e).replace(`,`,`.`));return n(e)&&Number.isFinite(t)&&t>0?String(t):``};return{operacion:f.includes(n(`operacion`))?n(`operacion`):``,tipo:p.includes(n(`tipo`))?n(`tipo`):``,ciudad:e.some(e=>e.nombre===n(`ciudad`))?n(`ciudad`):``,q:n(`q`).slice(0,80),precioMin:r(`precioMin`),precioMax:r(`precioMax`),moneda:n(`moneda`)===`BOB`?`BOB`:`USD`,dorm:g.includes(n(`dorm`))?n(`dorm`):``,orden:h[n(`orden`)]?n(`orden`):`recientes`}}function ie(e){let t=new URLSearchParams;for(let n of[`operacion`,`tipo`,`ciudad`,`q`,`precioMin`,`precioMax`,`dorm`])e[n]&&t.set(n,e[n]);return(e.precioMin||e.precioMax)&&e.moneda===`BOB`&&t.set(`moneda`,`BOB`),e.orden!==`recientes`&&t.set(`orden`,e.orden),t}function ae(e,t){let n=t=>t?e.moneda===`BOB`?Number(t)/r:Number(t):void 0;return{operacion:e.operacion||void 0,tipo:e.tipo||void 0,ciudad:e.ciudad||void 0,q:e.q||void 0,precioMin:n(e.precioMin),precioMax:n(e.precioMax),dormitorios:e.dorm?Number(e.dorm):void 0,bounds:t||void 0}}function oe(e,t){let n=e=>e.caracteristicas?.m2Construidos||e.caracteristicas?.m2Terreno||0,r={recientes:(e,t)=>new Date(t.fechaPublicacion)-new Date(e.fechaPublicacion),"precio-asc":(e,t)=>o(e.precio)-o(t.precio),"precio-desc":(e,t)=>o(t.precio)-o(e.precio),superficie:(e,t)=>n(t)-n(e)}[t];return[...e].sort(r)}var se=e=>[`operacion`,`tipo`,`ciudad`,`q`,`precioMin`,`precioMax`,`dorm`].filter(t=>e[t]).length;function y(e){return d(`
    <article class="buscar-resumen" aria-label="${n(e.titulo)}">
      <img class="buscar-resumen-foto" src="${a(e)}" alt="${n(e.titulo)}" width="480" height="360" />
      <div class="buscar-resumen-body">
        <div class="buscar-resumen-tags">
          <span class="buscar-resumen-tipo" style="--tipo-color:${m[e.tipo]||`#1d2327`}">${n(c[e.tipo]||e.tipo)}</span>
          <span class="badge badge-${n(e.operacion)}">${n(u[e.operacion]||e.operacion)}</span>
        </div>
        <div class="buscar-resumen-precio">${n(l(e.precio))}</div>
        <div class="buscar-resumen-alt muted">${n(i(e.precio))}</div>
        <div class="buscar-resumen-titulo">${n(e.titulo)}</div>
        <div class="muted">${n(e.ubicacion.zona)}, ${n(e.ubicacion.ciudad)}</div>
        <div class="buscar-resumen-specs">${s(e)}</div>
        <a class="btn btn-primary btn-sm buscar-resumen-cta" href="#/propiedad/${encodeURIComponent(e.id)}">Ver ficha</a>
      </div>
    </article>`)}function b(r,{query:i}){let a=v(i),o=null,s=[],l=null,b=!1,x=null,S=null,C=null,w=window.matchMedia(re),ce=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,T=(e,t,r)=>`<option value="">${r}</option>`+Object.entries(e).map(([e,r])=>`<option value="${n(e)}" ${e===t?`selected`:``}>${n(r)}</option>`).join(``),le=Object.fromEntries(f.map(e=>[e,u[e]])),ue=Object.fromEntries(p.map(e=>[e,c[e]])),E=Object.fromEntries(e.map(e=>[e.nombre,e.nombre])),D=d(`
    <section class="buscar" data-vista="lista">
      <h1 class="buscar-sr">Buscar inmuebles en el mapa</h1>
      <div class="buscar-barra">
        <button type="button" class="btn btn-sm buscar-filtros-toggle" aria-expanded="false" aria-controls="buscar-filtros">
          <span aria-hidden="true">☰</span> Filtros <span class="buscar-filtros-n" hidden></span>
        </button>
        <form id="buscar-filtros" class="buscar-filtros" role="search" aria-label="Filtros de búsqueda" novalidate>
          <div class="buscar-campo buscar-campo--q">
            <label for="bf-q">Zona o palabra clave</label>
            <input id="bf-q" name="q" type="search" placeholder="Ej.: Sopocachi, Equipetrol…" maxlength="80" autocomplete="off" value="${n(a.q)}" />
          </div>
          <div class="buscar-campo">
            <label for="bf-operacion">Operación</label>
            <select id="bf-operacion" name="operacion">${T(le,a.operacion,`Todas`)}</select>
          </div>
          <div class="buscar-campo">
            <label for="bf-tipo">Tipo</label>
            <select id="bf-tipo" name="tipo">${T(ue,a.tipo,`Todos`)}</select>
          </div>
          <div class="buscar-campo">
            <label for="bf-ciudad">Ciudad</label>
            <select id="bf-ciudad" name="ciudad">${T(E,a.ciudad,`Toda Bolivia`)}</select>
          </div>
          <fieldset class="buscar-campo buscar-precio">
            <legend>Precio</legend>
            <div class="buscar-precio-fila">
              <select name="moneda" aria-label="Moneda del precio">
                <option value="USD" ${a.moneda===`USD`?`selected`:``}>$us</option>
                <option value="BOB" ${a.moneda===`BOB`?`selected`:``}>Bs</option>
              </select>
              <input name="precioMin" type="number" inputmode="numeric" min="0" step="any" placeholder="Mín." aria-label="Precio mínimo" value="${n(a.precioMin)}" />
              <input name="precioMax" type="number" inputmode="numeric" min="0" step="any" placeholder="Máx." aria-label="Precio máximo" value="${n(a.precioMax)}" />
            </div>
          </fieldset>
          <fieldset class="buscar-campo buscar-dorm">
            <legend>Dormitorios</legend>
            <div class="chip-group" role="group" aria-label="Dormitorios mínimos">
              ${g.map(e=>`<button type="button" class="chip" data-dorm="${e}" aria-pressed="${a.dorm===e}">${e?`${e}+`:`Todos`}</button>`).join(``)}
            </div>
          </fieldset>
          <div class="buscar-acciones-form">
            <button type="button" class="btn btn-sm buscar-limpiar">Limpiar filtros</button>
            <button type="button" class="btn btn-sm btn-primary buscar-ver-resultados">Ver resultados</button>
          </div>
        </form>
      </div>

      <div class="buscar-layout">
        <div class="buscar-lista" id="buscar-lista">
          <div class="buscar-cabecera">
            <p class="buscar-contador" role="status" aria-live="polite"></p>
            <div class="buscar-orden">
              <label for="bf-orden">Ordenar por</label>
              <select id="bf-orden">${Object.entries(h).map(([e,t])=>`<option value="${e}" ${e===a.orden?`selected`:``}>${t}</option>`).join(``)}</select>
            </div>
          </div>
          <div class="buscar-zona-aviso" hidden>
            <span>Mostrando solo la zona visible del mapa.</span>
            <button type="button" class="btn btn-sm buscar-quitar-zona">Ver todos</button>
          </div>
          <div class="buscar-resultados" aria-label="Resultados de la búsqueda"></div>
        </div>

        <div class="buscar-mapa-col" id="buscar-mapa-col">
          <div class="buscar-mapa" role="region" aria-label="Mapa de resultados. Usa Tab para recorrer los pines y Enter para ver el resumen"></div>
          <div class="buscar-mapa-ui">
            <label class="buscar-mover">
              <input type="checkbox" class="buscar-mover-check" />
              <span>Buscar al mover el mapa</span>
            </label>
            <button type="button" class="btn btn-sm btn-primary buscar-en-zona" hidden>Buscar en esta zona</button>
          </div>
          <div class="buscar-leyenda" role="group" aria-label="Leyenda: filtrar por tipo de inmueble">
            <span class="buscar-leyenda-titulo">Tipo de inmueble</span>
            ${p.map(e=>`
              <button type="button" class="buscar-leyenda-item" data-tipo="${e}" aria-pressed="${a.tipo===e}" style="--tipo-color:${m[e]}">
                <span class="buscar-leyenda-icono">${te[e]}</span>${n(c[e])}
              </button>`).join(``)}
            <span class="buscar-leyenda-bordes">
              <span><i class="buscar-borde buscar-borde--remate"></i>Remate</span>
              <span><i class="buscar-borde buscar-borde--proyecto"></i>Proyecto</span>
            </span>
          </div>
          <div class="buscar-sheet" role="dialog" aria-modal="false" aria-label="Resumen del inmueble" hidden>
            <button type="button" class="btn btn-sm buscar-sheet-cerrar" aria-label="Cerrar resumen">✕</button>
            <div class="buscar-sheet-body"></div>
          </div>
        </div>
      </div>

      <div class="buscar-conmutador" role="group" aria-label="Vista de resultados">
        <button type="button" data-vista="lista" aria-pressed="true" aria-controls="buscar-lista">☰ Lista</button>
        <button type="button" data-vista="mapa" aria-pressed="false" aria-controls="buscar-mapa-col">🗺 Mapa</button>
      </div>
    </section>`);r.appendChild(D);let O=e=>D.querySelector(e),k=O(`.buscar-filtros`),A=O(`.buscar-resultados`),de=O(`.buscar-contador`),fe=O(`.buscar-zona-aviso`),j=O(`.buscar-mover-check`),M=O(`.buscar-en-zona`),N=O(`.buscar-sheet`),P=O(`.buscar-mapa`),F=O(`.buscar-filtros-toggle`),I=e.find(e=>e.nombre===a.ciudad),L=ne(P,{centro:I?{lat:I.lat,lng:I.lng}:void 0,zoom:I?13:void 0,basemap:a.tipo===`terreno`?`satelite`:`calles`,propiedades:[],popup:e=>w.matches?null:y(e),onSelect:e=>pe(e,{desdeMapa:!0}),onHover:e=>z(e?.id??null,`is-hover`)});j.checked=!w.matches;let R=new Map;function z(e,t){A.querySelectorAll(`.${t}`).forEach(e=>e.classList.remove(t)),e&&R.get(e)?.classList.add(t)}function B(){A.replaceChildren(),R.clear();let e=s.length;if(de.textContent=e===1?`1 inmueble encontrado`:`${e.toLocaleString(`es-BO`)} inmuebles encontrados`,!e){let e=o?`Prueba alejar el mapa o ver todos los resultados fuera de esta zona.`:a.precioMin||a.precioMax?`Prueba ampliar el rango de precio o quitar algún filtro.`:`Prueba quitar algún filtro o buscar en otra ciudad.`,t=d(`
        <div class="empty buscar-vacio">
          <p class="buscar-vacio-titulo">No encontramos inmuebles con esos filtros</p>
          <p>${e}</p>
          <button type="button" class="btn btn-sm btn-primary">Limpiar filtros</button>
        </div>`);t.querySelector(`button`).addEventListener(`click`,G),A.appendChild(t);return}let t=document.createDocumentFragment();for(let e of s){let n=ee(e);n.classList.add(`buscar-card`),n.style.setProperty(`--tipo-color`,m[e.tipo]||`#1d2327`);let r=()=>L.resaltar(e.id),i=()=>L.resaltar(l);n.addEventListener(`mouseenter`,r),n.addEventListener(`mouseleave`,i),n.addEventListener(`focus`,r),n.addEventListener(`blur`,i),R.set(e.id,n),t.appendChild(n)}A.appendChild(t),l&&z(l,`is-activa`)}function pe(e,{desdeMapa:t=!1}={}){l=e.id,L.resaltar(e.id),z(e.id,`is-activa`),w.matches?me(e):t&&R.get(e.id)?.scrollIntoView({block:`nearest`,behavior:ce?`auto`:`smooth`})}function me(e){N.querySelector(`.buscar-sheet-body`).replaceChildren(y(e)),N.hidden=!1,requestAnimationFrame(()=>N.classList.add(`abierta`)),N.querySelector(`.buscar-resumen-cta`)?.focus({preventScroll:!0})}function V(){N.hidden||(N.classList.remove(`abierta`),N.hidden=!0,L.cerrarPopup())}N.querySelector(`.buscar-sheet-cerrar`).addEventListener(`click`,()=>{V(),P.querySelector(`.mapa-pin-ancla[data-id="${CSS.escape(l||``)}"]`)?.focus()});function he(){let e=ie(a).toString().replace(/\+/g,`%20`),t=`#/buscar${e?`?${e}`:``}`;location.hash!==t&&history.replaceState(history.state,``,t)}function ge(){let e=(e,t)=>{let n=k.elements[e];n!==document.activeElement&&(n.value=t)};for(let t of[`q`,`operacion`,`tipo`,`ciudad`,`moneda`,`precioMin`,`precioMax`])e(t,a[t]);k.querySelectorAll(`[data-dorm]`).forEach(e=>e.setAttribute(`aria-pressed`,String(e.dataset.dorm===a.dorm))),D.querySelectorAll(`.buscar-leyenda-item`).forEach(e=>e.setAttribute(`aria-pressed`,String(e.dataset.tipo===a.tipo))),O(`#bf-orden`).value=a.orden;let t=se(a),n=D.querySelector(`.buscar-filtros-n`);n.hidden=!t,n.textContent=t?`(${t})`:``,fe.hidden=!o}function H(t,n={}){if(!t)return;if(!P.clientWidth){C=t;return}C=null;let r=t===`ciudad`&&e.find(e=>e.nombre===a.ciudad);r?L.map.setView([r.lat,r.lng],13,n):L.ajustar(n)}function U({encuadre:e=null}={}){s=oe(t(ae(a,o)),a.orden),l&&!s.some(e=>e.id===l)&&(l=null,L.cerrarPopup(),V()),L.setPropiedades(s),L.resaltar(l),B(),ge(),he(),H(e)}function W(e){let t=a;a={...a,...e};let n=null;`ciudad`in e&&e.ciudad!==t.ciudad?(o=null,n=a.ciudad?`ciudad`:`ajustar`):o||(n=a.ciudad?null:`ajustar`),U({encuadre:n})}function G(){o=null,a=v(new URLSearchParams(a.orden===`recientes`?``:`orden=${a.orden}`)),M.hidden=!0,U({encuadre:`ajustar`})}k.addEventListener(`submit`,e=>e.preventDefault());let K=()=>({q:k.elements.q.value.trim(),precioMin:q(k.elements.precioMin.value),precioMax:q(k.elements.precioMax.value)});k.addEventListener(`change`,e=>{let t=e.target;if(![`operacion`,`tipo`,`ciudad`,`moneda`,`q`,`precioMin`,`precioMax`].includes(t.name))return;clearTimeout(S);let n=K();[`operacion`,`tipo`,`ciudad`,`moneda`].includes(t.name)&&(n[t.name]=t.value),W(n)}),k.addEventListener(`input`,e=>{let t=e.target;(t.name===`q`||t.name===`precioMin`||t.name===`precioMax`)&&(clearTimeout(S),S=setTimeout(()=>W(K()),_))}),k.addEventListener(`click`,e=>{let t=e.target.closest(`[data-dorm]`);t&&W({dorm:t.dataset.dorm})}),O(`.buscar-limpiar`).addEventListener(`click`,G),O(`#bf-orden`).addEventListener(`change`,e=>{a={...a,orden:e.target.value},U()}),O(`.buscar-quitar-zona`).addEventListener(`click`,()=>{o=null,M.hidden=!0,U({encuadre:a.ciudad?`ciudad`:`ajustar`})});function q(e){let t=Number(String(e).replace(`,`,`.`));return e!==``&&Number.isFinite(t)&&t>0?String(t):``}F.addEventListener(`click`,()=>{let e=k.classList.toggle(`abierto`);F.setAttribute(`aria-expanded`,String(e)),e&&k.querySelector(`input, select`)?.focus()}),O(`.buscar-ver-resultados`).addEventListener(`click`,()=>{k.classList.remove(`abierto`),F.setAttribute(`aria-expanded`,`false`),F.focus()}),D.querySelector(`.buscar-leyenda`).addEventListener(`click`,e=>{let t=e.target.closest(`[data-tipo]`);t&&W({tipo:a.tipo===t.dataset.tipo?``:t.dataset.tipo})}),D.querySelector(`.buscar-conmutador`).addEventListener(`click`,e=>{let t=e.target.closest(`[data-vista]`);t&&J(t.dataset.vista)});function J(e){D.dataset.vista=e,D.querySelectorAll(`.buscar-conmutador [data-vista]`).forEach(t=>t.setAttribute(`aria-pressed`,String(t.dataset.vista===e))),e===`mapa`?(L.map.invalidateSize({pan:!1}),H(C,{animate:!1})):V()}let Y=()=>{b=!0};P.addEventListener(`pointerdown`,Y),P.addEventListener(`wheel`,Y,{passive:!0}),P.addEventListener(`keydown`,e=>{/^(Arrow|\+|-|=)/.test(e.key)&&Y()});function _e(){let e=L.map.getBounds();return{norte:e.getNorth(),sur:e.getSouth(),este:e.getEast(),oeste:e.getWest()}}function X(){o=_e(),M.hidden=!0,U()}let Z=!1;L.map.on(`moveend`,()=>{!Z&&b&&(b=!1,clearTimeout(x),j.checked?x=setTimeout(X,_):M.hidden=!1)}),j.addEventListener(`change`,()=>{j.checked&&(M.hidden=!0)}),M.addEventListener(`click`,X),L.map.on(`popupclose`,()=>{!w.matches&&l&&(l=null,z(null,`is-activa`),L.resaltar(null))});let Q=()=>{V(),L.cerrarPopup(),w.matches||J(`lista`)};w.addEventListener(`change`,Q);let $=e=>{e.key===`Escape`&&!N.hidden&&V()};return document.addEventListener(`keydown`,$),U({encuadre:I?null:`ajustar`}),()=>{Z=!0,clearTimeout(x),clearTimeout(S),w.removeEventListener(`change`,Q),document.removeEventListener(`keydown`,$),L.dispose()}}export{b as render};