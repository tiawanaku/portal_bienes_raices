const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./mapa-CGG9oLdy.js","./basemapEsri-DAgY7_Kj.js","./basemapEsri-BtfLzz6l.css","./ui-CFXoyjZ1.js"])))=>i.map(i=>d[i]);
import{P as e,S as t,a as n,b as r,h as i,i as a,n as o,o as s,s as c,u as l}from"./ui-CFXoyjZ1.js";import{t as u}from"./index-BeJJT8BJ.js";var d=Object.assign({"../components/mapa.js":()=>u(()=>import(`./mapa-CGG9oLdy.js`),__vite__mapDeps([0,1,2,3]),import.meta.url)})[`../components/mapa.js`],f={judicial:`Judicial`,bancario:`Bancario`},p=[`lista`,`mapa`],m=new Intl.NumberFormat(`es-BO`,{maximumFractionDigits:0}),h=(e,t)=>t===`USD`?`Bs ${m.format(e*r)}`:`$us ${m.format(e/r)}`;function g(t){let n=t.get(`tipo`),r=t.get(`ciudad`),i=t.get(`inmueble`),a=t.get(`vista`);return{tipo:f[n]?n:``,ciudad:e.some(e=>e.nombre===r)?r:``,inmueble:o[i]?i:``,vista:p.includes(a)?a:`lista`}}function _(e){let t=new URLSearchParams;e.tipo&&t.set(`tipo`,e.tipo),e.ciudad&&t.set(`ciudad`,e.ciudad),e.inmueble&&t.set(`inmueble`,e.inmueble),e.vista!==`lista`&&t.set(`vista`,e.vista);let n=t.toString();history.replaceState(history.state,``,`#/remates${n?`?${n}`:``}`)}function v(e,n=Date.now()){let r=t({operacion:`remate`,ciudad:e.ciudad||void 0,tipo:e.inmueble||void 0}).filter(t=>t.remate&&(!e.tipo||t.remate.tipoRemate===e.tipo)),i=e=>new Date(e.remate.fecha).getTime();return{proximos:r.filter(e=>i(e)>n).sort((e,t)=>i(e)-i(t)),finalizados:r.filter(e=>i(e)<=n).sort((e,t)=>i(t)-i(e))}}function y(e){let t=e.precio?.monto;return!t||!e.remate.precioBase||e.remate.precioBase>=t?0:Math.round((1-e.remate.precioBase/t)*100)}function b(e,{compacta:t=!1}={}){let r=e.remate,u=e.precio.moneda,d=a(r.fecha),p=y(e),m=Math.round(r.garantia/100*r.precioBase),g=f[r.tipoRemate]??`Remate`,_=s(r.fecha,{dateStyle:`medium`,timeStyle:`short`});return l(`
    <article class="card remate-card ${d.vencido?`is-finalizado`:``} ${t?`is-compacta`:``}" data-id="${n(e.id)}">
      <a class="remate-media" href="#/propiedad/${n(e.id)}" tabindex="-1" aria-hidden="true">
        <img src="${i(e)}" alt="" loading="lazy" />
        <span class="remate-tipo remate-tipo-${n(r.tipoRemate)}">Remate ${n(g.toLowerCase())}</span>
        ${p>0?`<span class="remate-dto" aria-hidden="true">−${p}%</span>`:``}
      </a>
      <div class="remate-body">
        <p class="remate-kicker">${n(o[e.tipo]??e.tipo)} · ${n(e.ubicacion.zona)}, ${n(e.ubicacion.ciudad)}</p>
        <h3 class="remate-titulo"><a href="#/propiedad/${n(e.id)}">${n(e.titulo)}</a></h3>
        <div class="remate-precios">
          <div>
            <span class="remate-lbl">Precio base</span>
            <strong class="remate-base">${c({monto:r.precioBase,moneda:u})}</strong>
            <span class="remate-alt">≈ ${h(r.precioBase,u)}</span>
          </div>
          <div class="remate-ref">
            <span class="remate-lbl">Valor comercial</span>
            <s aria-label="Valor comercial referencial ${n(c({monto:e.precio.monto,moneda:u}))}">${c({monto:e.precio.monto,moneda:u})}</s>
            ${p>0?`<span class="remate-ahorro">${p}% menos</span>`:``}
          </div>
        </div>
        <dl class="remate-datos">
          <div><dt>${r.tipoRemate===`judicial`?`Juzgado`:`Entidad`}</dt><dd>${n(r.entidad)}</dd></div>
          <div><dt>Expediente</dt><dd>${n(r.expediente)}</dd></div>
          <div><dt>Fecha y hora</dt><dd><time datetime="${n(r.fecha)}">${n(_)}</time></dd></div>
          <div><dt>Garantía (${n(r.garantia)}%)</dt><dd>${c({monto:m,moneda:u})} <span class="muted">≈ ${h(m,u)}</span></dd></div>
        </dl>
        <p class="remate-countdown ${d.vencido?`is-vencido`:``}" data-countdown="${n(r.fecha)}">
          <span aria-hidden="true">${d.vencido?`■`:`⏱`}</span>
          <span class="remate-countdown-txt">${d.vencido?`Finalizado`:n(d.texto)}</span>
        </p>
        <a class="btn btn-sm remate-ver" href="#/propiedad/${n(e.id)}">Ver detalle del remate</a>
      </div>
    </article>`)}var x=`
  <ol class="remate-pasos">
    <li><strong>Revisa el edicto o aviso.</strong> El remate judicial se anuncia por edicto (prensa y tablero del juzgado); el bancario, en la web y las agencias de la entidad. Anota el precio base, la fecha, la hora y el lugar.</li>
    <li><strong>Estudia el expediente y el folio real.</strong> Pide en Derechos Reales un informe del folio real para ver gravámenes, anotaciones y si hay ocupantes o inquilinos.</li>
    <li><strong>Visita el inmueble</strong> (cuando el juzgado o la entidad lo permitan) y estima los gastos de saneamiento, deudas de impuestos y servicios.</li>
    <li><strong>Deposita la garantía.</strong> Normalmente es el 10 % del precio base, en la cuenta de depósitos judiciales o en la cuenta que indique la entidad. Guarda la boleta original.</li>
    <li><strong>Inscríbete como postor</strong> antes de la hora indicada, con tu cédula de identidad y la boleta de depósito.</li>
    <li><strong>Participa en la puja.</strong> Si te adjudicas el bien, pagas el saldo en el plazo que fije el juez o la entidad; si no, te devuelven la garantía.</li>
    <li><strong>Formaliza la transferencia:</strong> auto o minuta de adjudicación, pago de impuestos de transferencia e inscripción a tu nombre en Derechos Reales.</li>
  </ol>`,S=`
  <ul class="remate-req">
    <li>Cédula de identidad vigente (o pasaporte para extranjeros).</li>
    <li>Boleta del depósito de la garantía.</li>
    <li>Poder notarial específico si participas en nombre de otra persona.</li>
    <li>Empresas: NIT, testimonio de constitución y poder del representante legal.</li>
    <li>Fondos disponibles para pagar el saldo en plazo (o un crédito preaprobado).</li>
  </ul>`;function C(t,{query:r}){let i=g(r),s=null,c=0,u=!1,f={proximos:[],finalizados:[]},p=e.map(e=>`<option value="${n(e.nombre)}" ${e.nombre===i.ciudad?`selected`:``}>${n(e.nombre)}</option>`).join(``),m=Object.entries(o).map(([e,t])=>`<option value="${e}" ${e===i.inmueble?`selected`:``}>${n(t)}</option>`).join(``),h=l(`
    <section class="remates container section">
      <header class="remates-head">
        <p class="remates-eyebrow">Remates judiciales y bancarios</p>
        <h1>Bienes en remate</h1>
        <p class="remates-lead"><strong>Remate judicial:</strong> lo ordena un juez dentro de un proceso (por ejemplo, una deuda impaga) y se rige por el Código Procesal Civil.<br>
        <strong>Remate bancario:</strong> una entidad financiera regulada por ASFI vende inmuebles que recibió en pago de créditos impagos.</p>
      </header>

      <form class="remates-filtros" aria-label="Filtrar remates">
        <div class="remates-filtro-tipo" role="group" aria-label="Tipo de remate">
          <button type="button" class="chip" data-tipo="" aria-pressed="${!i.tipo}">Todos</button>
          <button type="button" class="chip" data-tipo="judicial" aria-pressed="${i.tipo===`judicial`}">Judicial</button>
          <button type="button" class="chip" data-tipo="bancario" aria-pressed="${i.tipo===`bancario`}">Bancario</button>
        </div>
        <div class="remates-selects">
          <div><label for="rem-ciudad">Ciudad</label>
            <select id="rem-ciudad" name="ciudad"><option value="">Todas las ciudades</option>${p}</select></div>
          <div><label for="rem-inmueble">Inmueble</label>
            <select id="rem-inmueble" name="inmueble"><option value="">Todos los tipos</option>${m}</select></div>
        </div>
        <div class="remates-vista" role="group" aria-label="Vista">
          <button type="button" class="chip" data-vista="lista" aria-pressed="${i.vista===`lista`}">☰ Lista</button>
          <button type="button" class="chip" data-vista="mapa" aria-pressed="${i.vista===`mapa`}">⌖ Mapa</button>
        </div>
      </form>

      <p class="remates-resumen" aria-live="polite"></p>

      <div class="remates-contenido">
        <div class="remates-lista"></div>
        <div class="remates-mapa-wrap" hidden>
          <div class="remates-mapa" aria-label="Mapa de remates"></div>
          <div class="remates-mapa-sel" aria-live="polite"><p class="muted">Toca un pin rojo para ver el remate.</p></div>
        </div>
      </div>

      <section class="remates-guia card" aria-labelledby="rem-guia-titulo">
        <h2 id="rem-guia-titulo">¿Cómo participar en un remate en Bolivia?</h2>
        <div class="remates-guia-grid">
          <div>
            <h3>Paso a paso</h3>
            ${x}
          </div>
          <div>
            <h3>Requisitos habituales</h3>
            ${S}
            <div class="remates-tip">
              <strong>Antes de ofertar</strong>
              <p>Calcula la garantía, el saldo, los impuestos de transferencia y los gastos de desocupación. Un precio base bajo no siempre es una ganga.</p>
              <a class="btn btn-sm" href="#/herramientas?h=credito">Simular un crédito</a>
            </div>
          </div>
        </div>
        <p class="remates-aviso" role="note">Información referencial. Verifique los datos en el juzgado o la entidad financiera antes de participar; los requisitos pueden variar según el proceso.</p>
      </section>
    </section>`);t.appendChild(h);let y=h.querySelector(`.remates-lista`),C=h.querySelector(`.remates-mapa-wrap`),w=h.querySelector(`.remates-mapa`),T=h.querySelector(`.remates-mapa-sel`),E=h.querySelector(`.remates-resumen`);function D(){y.innerHTML=``;let{proximos:e,finalizados:t}=f;if(!e.length&&!t.length)y.appendChild(l(`<div class="empty remates-vacio card">
        <p><strong>No encontramos remates con esos filtros.</strong></p>
        <p>Prueba con otra ciudad o con "Todos" los tipos de remate.</p>
        <button type="button" class="btn btn-sm" data-limpiar>Limpiar filtros</button></div>`));else{if(e.length){let t=l(`<div class="remates-grid"></div>`);e.forEach(e=>t.appendChild(b(e))),y.appendChild(t)}if(t.length){y.appendChild(l(`<h2 class="remates-sub">Remates finalizados <span class="muted">(${t.length})</span></h2>`));let e=l(`<div class="remates-grid"></div>`);t.forEach(t=>e.appendChild(b(t))),y.appendChild(e)}}}function O(){let{proximos:e,finalizados:t}=f,n=[`${e.length} ${e.length===1?`remate próximo`:`remates próximos`}`];t.length&&n.push(`${t.length} ${t.length===1?`finalizado`:`finalizados`}`),E.textContent=n.join(` · `)}function k(e){T.innerHTML=``,e?T.appendChild(b(e,{compacta:!0})):T.appendChild(l(`<p class="muted">Toca un pin rojo para ver el remate.</p>`))}async function A(){let t=[...f.proximos,...f.finalizados];if(s){s.setPropiedades(t),j(t),s.map?.invalidateSize?.();return}if(!d){w.innerHTML=`<p class="empty">El mapa no está disponible en este momento. Usa la vista de lista.</p>`;return}let n=++c;try{let{createMapa:r}=await d();if(u||n!==c||i.vista!==`mapa`)return;let a=e.find(e=>e.nombre===i.ciudad);s=r(w,{centro:a?{lat:a.lat,lng:a.lng}:void 0,zoom:a?12:void 0,propiedades:t,onSelect:e=>{k(e),s?.resaltar?.(e.id)},claseDePin:()=>`remate-pin`}),j(t)}catch(e){console.error(e),w.innerHTML=`<p class="empty">No se pudo cargar el mapa. Usa la vista de lista.</p>`}}function j(t){if(!s)return;let n=e.find(e=>e.nombre===i.ciudad);n&&s.map?.setView?s.map.setView([n.lat,n.lng],12):t.length&&s.ajustar?.()}function M(){f=v(i),O();let e=i.vista===`mapa`;y.hidden=e,C.hidden=!e,e?(k(null),A()):D(),_(i)}h.querySelectorAll(`[data-tipo]`).forEach(e=>e.addEventListener(`click`,()=>{i.tipo=e.dataset.tipo,h.querySelectorAll(`[data-tipo]`).forEach(t=>t.setAttribute(`aria-pressed`,String(t===e))),M()})),h.querySelectorAll(`[data-vista]`).forEach(e=>e.addEventListener(`click`,()=>{i.vista!==e.dataset.vista&&(i.vista=e.dataset.vista,h.querySelectorAll(`[data-vista]`).forEach(t=>t.setAttribute(`aria-pressed`,String(t===e))),M())})),h.querySelector(`#rem-ciudad`).addEventListener(`change`,e=>{i.ciudad=e.target.value,M()}),h.querySelector(`#rem-inmueble`).addEventListener(`change`,e=>{i.inmueble=e.target.value,M()}),h.querySelector(`.remates-filtros`).addEventListener(`submit`,e=>e.preventDefault()),y.addEventListener(`click`,e=>{e.target.closest(`[data-limpiar]`)&&(Object.assign(i,{tipo:``,ciudad:``,inmueble:``}),h.querySelector(`#rem-ciudad`).value=``,h.querySelector(`#rem-inmueble`).value=``,h.querySelectorAll(`[data-tipo]`).forEach(e=>e.setAttribute(`aria-pressed`,String(e.dataset.tipo===``))),M())}),M();let N=setInterval(()=>{let e=!1;h.querySelectorAll(`[data-countdown]`).forEach(t=>{let n=a(t.dataset.countdown),r=t.querySelector(`.remate-countdown-txt`);n.vencido&&!t.classList.contains(`is-vencido`)&&(e=!0),r.textContent=n.vencido?`Finalizado`:n.texto}),e&&M()},6e4);return()=>{u=!0,clearInterval(N),s?.dispose?.(),s=null}}export{C as render};