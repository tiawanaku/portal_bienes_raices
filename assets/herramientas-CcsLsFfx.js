import{a as e,b as t,u as n}from"./ui-CFXoyjZ1.js";var r=Object.freeze({ufv:3,social:Object.freeze([Object.freeze({hastaUFV:255e3,tasa:5.5}),Object.freeze({hastaUFV:38e4,tasa:6}),Object.freeze({hastaUFV:46e4,tasa:6.5})]),topeDepartamentoUFV:4e5,comercial:9}),i=[{id:`credito`,label:`Crédito de vivienda`,icono:`🏦`},{id:`anticretico`,label:`Anticrético vs. alquiler`,icono:`🔑`},{id:`conversor`,label:`Conversor Bs ⇄ $us`,icono:`💱`}],a=new Intl.NumberFormat(`es-BO`,{maximumFractionDigits:0}),o=new Intl.NumberFormat(`es-BO`,{minimumFractionDigits:2,maximumFractionDigits:2}),s=new Intl.NumberFormat(`es-BO`,{maximumFractionDigits:2}),c=e=>e===`USD`?`$us`:`Bs`,l=(e,t,n=0)=>`${c(t)} ${(n?o:a).format(e)}`,u=(e,n,r,i=t)=>n===r?e:n===`USD`?e*i:e/i,d=e=>e===`USD`?`BOB`:`USD`,f=e=>{let t=Number(String(e??``).trim().replace(/\s/g,``).replace(`,`,`.`));return Number.isFinite(t)?t:NaN};function p(e,t,n){let r=t/100/12;return r===0?e/n:e*r/(1-(1+r)**-n)}function m(e,t,n){let r=t/100/12,i=p(e,t,n),a=e,o=[];for(let e=1;e<=n;e++){let t=a*r,s=i-t;e===n&&(s=a),a=Math.max(0,a-s),o.push({mes:e,cuota:s+t,interes:t,capital:s,saldo:a})}return o}function h({montoUSD:e,meses:n,alquilerBs:r,rendimiento:i,tc:a=t}){let o=r*n,s=i/100*e*(n/12),c=s*a;return{ahorroBs:o,costoUSD:s,costoBs:c,beneficioBs:o-c,costoMensualBs:c/n,rendimientoImplicito:e>0?r*12/(e*a)*100:0}}function g(e,{query:t}){let a=i.some(e=>e.id===t.get(`h`))?t.get(`h`):`credito`,o={ufv:r.ufv,social:r.social.map(e=>({...e})),topeDepartamentoUFV:r.topeDepartamentoUFV,comercial:r.comercial},s=f(t.get(`precio`)),c=t.get(`moneda`)===`BOB`?`BOB`:`USD`,l=f(t.get(`monto`)),u=n(`
    <section class="herr container section">
      <header class="herr-head">
        <p class="herr-eyebrow">Herramientas</p>
        <h1>Calcula antes de decidir</h1>
        <p class="herr-lead">Simula tu crédito de vivienda, compara el anticrético con el alquiler y convierte entre bolivianos y dólares. Todos los cálculos son referenciales.</p>
      </header>
      <div class="herr-tabs" role="tablist" aria-label="Herramientas">
        ${i.map(e=>`<button type="button" role="tab" class="herr-tab" id="herr-tab-${e.id}" data-tab="${e.id}" aria-controls="herr-panel-${e.id}" aria-selected="${e.id===a}" tabindex="${e.id===a?0:-1}"><span aria-hidden="true">${e.icono}</span> ${e.label}</button>`).join(``)}
      </div>
      <div class="herr-panel" role="tabpanel" id="herr-panel-credito" aria-labelledby="herr-tab-credito" ${a===`credito`?``:`hidden`}></div>
      <div class="herr-panel" role="tabpanel" id="herr-panel-anticretico" aria-labelledby="herr-tab-anticretico" ${a===`anticretico`?``:`hidden`}></div>
      <div class="herr-panel" role="tabpanel" id="herr-panel-conversor" aria-labelledby="herr-tab-conversor" ${a===`conversor`?``:`hidden`}></div>
    </section>`);e.appendChild(u),_(u.querySelector(`#herr-panel-credito`),o,{precio:s>0?s:1e5,moneda:c}),v(u.querySelector(`#herr-panel-anticretico`),{monto:l>0?l:2e4}),y(u.querySelector(`#herr-panel-conversor`));let d=[...u.querySelectorAll(`.herr-tab`)];function p(e,{foco:t=!1}={}){d.forEach(n=>{let r=n.dataset.tab===e;n.setAttribute(`aria-selected`,String(r)),n.tabIndex=r?0:-1,r&&t&&n.focus()}),u.querySelectorAll(`.herr-panel`).forEach(t=>{t.hidden=t.id!==`herr-panel-${e}`});let n=new URLSearchParams({h:e});e===`credito`&&s>0&&(n.set(`precio`,String(s)),n.set(`moneda`,c)),e===`anticretico`&&l>0&&n.set(`monto`,String(l)),history.replaceState(history.state,``,`#/herramientas?${n}`)}d.forEach((e,t)=>{e.addEventListener(`click`,()=>p(e.dataset.tab)),e.addEventListener(`keydown`,e=>{let n={ArrowRight:(t+1)%d.length,ArrowLeft:(t-1+d.length)%d.length,Home:0,End:d.length-1};e.key in n&&(e.preventDefault(),p(d[n[e.key]].dataset.tab,{foco:!0}))})})}function _(i,h,g){let _={precio:g.precio,moneda:g.moneda,inicial:20,tasa:h.comercial,plazo:20,monedaCredito:g.moneda,tipoVivienda:`departamento`,preset:`comercial`},v=n(`
    <div class="herr-grid">
      <form class="herr-form card" novalidate aria-labelledby="cr-titulo">
        <h2 id="cr-titulo">Simulador de crédito de vivienda</h2>
        <div class="herr-row">
          <div class="field herr-grow"><label for="cr-precio">Precio del inmueble</label>
            <input id="cr-precio" type="number" inputmode="decimal" min="0" step="any" value="${_.precio}" aria-describedby="cr-precio-err" /></div>
          <div class="field"><label for="cr-moneda">Moneda</label>
            <select id="cr-moneda"><option value="USD">$us</option><option value="BOB">Bs</option></select></div>
        </div>
        <p class="herr-err" id="cr-precio-err" hidden></p>
        <div class="field">
          <label for="cr-inicial">Cuota inicial: <output id="cr-inicial-out" for="cr-inicial">${_.inicial} %</output></label>
          <input id="cr-inicial" type="range" min="10" max="90" step="1" value="${_.inicial}" aria-describedby="cr-inicial-hint" />
          <p class="herr-hint" id="cr-inicial-hint">Mínimo 10 % del precio.</p>
        </div>
        <fieldset class="herr-presets">
          <legend>Tipo de crédito</legend>
          <div class="herr-chips" role="group" aria-label="Tipo de crédito">
            <button type="button" class="chip" data-preset="social" aria-pressed="false">Vivienda de interés social (Ley 393)</button>
            <button type="button" class="chip" data-preset="comercial" aria-pressed="true">Crédito comercial</button>
          </div>
          <div class="herr-social-opts" hidden>
            <label for="cr-tipo-viv">Tipo de vivienda</label>
            <select id="cr-tipo-viv"><option value="departamento">Departamento</option><option value="casa">Casa</option></select>
          </div>
          <p class="herr-preset-nota" aria-live="polite"></p>
        </fieldset>
        <div class="herr-row">
          <div class="field"><label for="cr-tasa">Tasa anual (%)</label>
            <input id="cr-tasa" type="number" inputmode="decimal" min="0.1" max="30" step="0.01" value="${_.tasa}" aria-describedby="cr-tasa-err" /></div>
          <div class="field"><label for="cr-plazo">Plazo (años)</label>
            <input id="cr-plazo" type="number" inputmode="numeric" min="5" max="30" step="1" value="${_.plazo}" aria-describedby="cr-plazo-err" /></div>
          <div class="field"><label for="cr-mcred">Moneda del crédito</label>
            <select id="cr-mcred"><option value="BOB">Bs</option><option value="USD">$us</option></select></div>
        </div>
        <p class="herr-err" id="cr-tasa-err" hidden></p>
        <p class="herr-err" id="cr-plazo-err" hidden></p>

        <details class="herr-tasas">
          <summary>Tasas referenciales (editables)</summary>
          <p class="herr-hint">Valores referenciales para la simulación. Cada entidad financiera fija su tasa dentro de los topes de la normativa: confírmala con tu banco.</p>
          <div class="herr-tasas-grid">
            <div class="field"><label for="tx-ufv">Valor de la UFV (Bs)</label><input id="tx-ufv" type="number" step="0.00001" min="0.1" value="${h.ufv}" /></div>
            ${h.social.map((e,t)=>`<div class="field"><label for="tx-s${t}">Social hasta UFV ${a.format(e.hastaUFV)} (%)</label><input id="tx-s${t}" data-social="${t}" type="number" step="0.01" min="0" value="${e.tasa}" /></div>`).join(``)}
            <div class="field"><label for="tx-com">Comercial (%)</label><input id="tx-com" type="number" step="0.01" min="0" value="${h.comercial}" /></div>
          </div>
          <button type="button" class="btn btn-sm" data-restablecer-tasas>Restablecer valores</button>
        </details>
      </form>

      <div class="herr-res card" aria-live="polite" aria-atomic="false">
        <div class="herr-res-body"></div>
      </div>
    </div>`);i.appendChild(v);let y=e=>v.querySelector(e);y(`#cr-moneda`).value=_.moneda,y(`#cr-mcred`).value=_.monedaCredito;let b=y(`.herr-res-body`);function x(){return u(_.precio,_.moneda,`BOB`)/h.ufv}function S(){let e=x(),t=_.tipoVivienda===`departamento`?h.topeDepartamentoUFV:h.social[h.social.length-1].hastaUFV;return!(e>0)||e>t?null:h.social.find(t=>e<=t.hastaUFV)?.tasa??null}function C(){v.querySelectorAll(`[data-preset]`).forEach(e=>e.setAttribute(`aria-pressed`,String(e.dataset.preset===_.preset))),y(`.herr-social-opts`).hidden=_.preset!==`social`;let t=y(`.herr-preset-nota`);if(_.preset===`social`){let n=S(),r=a.format(x());n==null?t.innerHTML=`<span class="herr-warn">El inmueble (≈ UFV ${e(r)}) supera el tope de vivienda social para ${_.tipoVivienda===`casa`?`casas`:`departamentos`}. Usa la tasa comercial.</span>`:(_.tasa=n,y(`#cr-tasa`).value=n,t.innerHTML=`Valor ≈ UFV ${e(r)} → tasa máxima referencial <strong>${s.format(n)} %</strong>. Requisito habitual: que sea tu única vivienda. Este crédito se otorga en bolivianos.`,_.monedaCredito!==`BOB`&&(_.monedaCredito=`BOB`,y(`#cr-mcred`).value=`BOB`))}else _.preset===`comercial`?(_.tasa=h.comercial,y(`#cr-tasa`).value=_.tasa,t.textContent=`Tasa referencial de ${s.format(h.comercial)} % para vivienda sin subsidio.`):t.textContent=`Tasa personalizada.`}function w(){let e={};return _.precio>0||(e.precio=`Ingresa el precio del inmueble en ${c(_.moneda)}.`),_.tasa>0&&_.tasa<=30||(e.tasa=`La tasa debe estar entre 0,1 % y 30 %.`),Number.isInteger(_.plazo)&&_.plazo>=5&&_.plazo<=30||(e.plazo=`El plazo debe ser de 5 a 30 años.`),e}function T(e){[[`precio`,`#cr-precio`],[`tasa`,`#cr-tasa`],[`plazo`,`#cr-plazo`]].forEach(([t,n])=>{let r=y(`#cr-${t}-err`);r.hidden=!e[t],r.textContent=e[t]??``,e[t]?y(n).setAttribute(`aria-invalid`,`true`):y(n).removeAttribute(`aria-invalid`)})}function E(){let e=w();if(T(e),Object.keys(e).length){b.innerHTML=`<p class="herr-vacio">Completa los datos del simulador para ver tu cuota.</p>`;return}let n=_.monedaCredito,r=u(_.precio,_.moneda,n),i=r*(_.inicial/100),f=r-i,h=_.plazo*12,g=p(f,_.tasa,h),v=g*h,y=v-f,x=g/.3,S=m(f,_.tasa,h),C=f/v*100,E=[];for(let e=0;e<_.plazo;e++){let t=S.slice(e*12,e*12+12);E.push({anio:e+1,capital:t.reduce((e,t)=>e+t.capital,0),interes:t.reduce((e,t)=>e+t.interes,0),saldo:t[t.length-1].saldo})}let D=(e,t=0)=>l(u(e,n,d(n)),d(n),t);b.innerHTML=`
      <h3 class="herr-res-lbl">Tu cuota mensual</h3>
      <p class="herr-cuota"><strong>${l(g,n,2)}</strong><span>≈ ${D(g,2)}</span></p>
      <dl class="herr-datos">
        <div><dt>Cuota inicial (${_.inicial} %)</dt><dd>${l(i,n)}<span>≈ ${D(i)}</span></dd></div>
        <div><dt>Monto financiado</dt><dd>${l(f,n)}<span>≈ ${D(f)}</span></dd></div>
        <div><dt>Total pagado en ${_.plazo} años</dt><dd>${l(v,n)}<span>≈ ${D(v)}</span></dd></div>
        <div><dt>Total de intereses</dt><dd>${l(y,n)}<span>≈ ${D(y)}</span></dd></div>
        <div class="herr-dato-destacado"><dt>Ingreso familiar mínimo sugerido</dt><dd>${l(x,n)}<span>≈ ${D(x)} · la cuota no debería pasar del 30 % de tus ingresos</span></dd></div>
      </dl>
      <figure class="herr-barra-fig">
        <figcaption>¿Cuánto de lo que pagas es capital y cuánto interés?</figcaption>
        <div class="herr-barra" role="img" aria-label="Capital ${s.format(C)} %, intereses ${s.format(100-C)} % del total pagado">
          <span class="herr-barra-cap" style="width:${C}%"></span><span class="herr-barra-int" style="width:${100-C}%"></span>
        </div>
        <ul class="herr-leyenda">
          <li><span class="herr-sw herr-sw-cap" aria-hidden="true"></span> Capital ${a.format(C)} % · ${l(f,n)}</li>
          <li><span class="herr-sw herr-sw-int" aria-hidden="true"></span> Intereses ${a.format(100-C)} % · ${l(y,n)}</li>
        </ul>
      </figure>
      <details class="herr-detalle">
        <summary>Tabla de amortización del primer año</summary>
        <div class="herr-tabla-scroll" tabindex="0" role="region" aria-label="Tabla de amortización del primer año">
          <table class="herr-tabla">
            <thead><tr><th scope="col">Mes</th><th scope="col">Cuota</th><th scope="col">Interés</th><th scope="col">Capital</th><th scope="col">Saldo</th></tr></thead>
            <tbody>${S.slice(0,12).map(e=>`<tr><th scope="row">${e.mes}</th><td>${o.format(e.cuota)}</td><td>${o.format(e.interes)}</td><td>${o.format(e.capital)}</td><td>${a.format(e.saldo)}</td></tr>`).join(``)}</tbody>
          </table>
        </div>
        <p class="herr-hint">Montos en ${c(n)}.</p>
      </details>
      <details class="herr-detalle">
        <summary>Resumen por año</summary>
        <div class="herr-tabla-scroll" tabindex="0" role="region" aria-label="Resumen de pagos por año">
          <table class="herr-tabla">
            <thead><tr><th scope="col">Año</th><th scope="col">Capital</th><th scope="col">Interés</th><th scope="col">Saldo al cierre</th></tr></thead>
            <tbody>${E.map(e=>`<tr><th scope="row">${e.anio}</th><td>${a.format(e.capital)}</td><td>${a.format(e.interes)}</td><td>${a.format(e.saldo)}</td></tr>`).join(``)}</tbody>
          </table>
        </div>
        <p class="herr-hint">Montos en ${c(n)}.</p>
      </details>
      <p class="herr-aviso" role="note">Simulación referencial con el sistema francés (cuota fija) y tasa fija. No incluye seguros de desgravamen e inmueble, comisiones ni gastos de trámite. Las tasas son referenciales: consulte las condiciones vigentes con su entidad financiera. Tipo de cambio Bs ${o.format(t)}.</p>`}let D=(e,t,{entero:n=!1,preset:r}={})=>y(e).addEventListener(`input`,e=>{let i=f(e.target.value);_[t]=n?Number.isFinite(i)&&Math.round(i)===i?i:NaN:i,r&&(_.preset=r,C()),t===`precio`&&_.preset===`social`&&C(),E()});D(`#cr-precio`,`precio`),D(`#cr-tasa`,`tasa`,{preset:`personalizada`}),D(`#cr-plazo`,`plazo`,{entero:!0}),y(`#cr-inicial`).addEventListener(`input`,e=>{_.inicial=Math.max(10,Math.min(90,Number(e.target.value))),y(`#cr-inicial-out`).textContent=`${_.inicial} %`,E()}),y(`#cr-moneda`).addEventListener(`change`,e=>{let t=e.target.value;_.precio>0&&(_.precio=Math.round(u(_.precio,_.moneda,t)),y(`#cr-precio`).value=_.precio),_.moneda=t,_.preset===`social`&&C(),E()}),y(`#cr-mcred`).addEventListener(`change`,e=>{_.monedaCredito=e.target.value,_.preset===`social`&&_.monedaCredito===`USD`&&y(`.herr-preset-nota`).insertAdjacentHTML(`beforeend`,` <span class="herr-warn">Ojo: la vivienda social se financia en bolivianos.</span>`),E()}),y(`#cr-tipo-viv`).addEventListener(`change`,e=>{_.tipoVivienda=e.target.value,C(),E()}),v.querySelectorAll(`[data-preset]`).forEach(e=>e.addEventListener(`click`,()=>{_.preset=e.dataset.preset,C(),E()})),y(`#tx-ufv`).addEventListener(`input`,e=>{let t=f(e.target.value);t>0&&(h.ufv=t,_.preset===`social`&&(C(),E()))}),y(`#tx-com`).addEventListener(`input`,e=>{let t=f(e.target.value);t>0&&(h.comercial=t,_.preset===`comercial`&&(C(),E()))}),v.querySelectorAll(`[data-social]`).forEach(e=>e.addEventListener(`input`,t=>{let n=f(t.target.value);n>0&&(h.social[Number(e.dataset.social)].tasa=n,_.preset===`social`&&(C(),E()))})),y(`[data-restablecer-tasas]`).addEventListener(`click`,()=>{h.ufv=r.ufv,h.comercial=r.comercial,r.social.forEach((e,t)=>{h.social[t].tasa=e.tasa,y(`#tx-s${t}`).value=e.tasa}),y(`#tx-ufv`).value=h.ufv,y(`#tx-com`).value=h.comercial,_.preset!==`personalizada`&&C(),E()}),y(`form`).addEventListener(`submit`,e=>e.preventDefault()),C(),E()}function v(e,r){let i={monto:r.monto,meses:24,alquiler:2e3,rend:4},c=n(`
    <div class="herr-grid">
      <form class="herr-form card" novalidate aria-labelledby="an-titulo">
        <h2 id="an-titulo">¿Anticrético o alquiler?</h2>
        <p class="herr-hint herr-intro">En el anticrético entregas un monto al propietario y vives sin pagar alquiler; al final te devuelven el monto. Lo que “pagas” es lo que ese dinero dejó de ganar en otro lado (por ejemplo, un DPF).</p>
        <div class="field"><label for="an-monto">Monto del anticrético ($us)</label>
          <input id="an-monto" type="number" inputmode="decimal" min="0" step="any" value="${i.monto}" /><p class="herr-err" id="an-monto-err" hidden></p></div>
        <div class="herr-row">
          <div class="field"><label for="an-meses">Plazo (meses)</label>
            <input id="an-meses" type="number" inputmode="numeric" min="1" max="120" step="1" value="${i.meses}" /><p class="herr-err" id="an-meses-err" hidden></p></div>
          <div class="field"><label for="an-alq">Alquiler mensual equivalente (Bs)</label>
            <input id="an-alq" type="number" inputmode="decimal" min="0" step="any" value="${i.alquiler}" /><p class="herr-err" id="an-alq-err" hidden></p></div>
        </div>
        <div class="field"><label for="an-rend">Rendimiento alternativo del dinero (% anual)</label>
          <input id="an-rend" type="number" inputmode="decimal" min="0" max="50" step="0.1" value="${i.rend}" aria-describedby="an-rend-hint" />
          <p class="herr-hint" id="an-rend-hint">Lo que ganarías con ese dinero en un depósito a plazo fijo (DPF) u otra inversión segura.</p><p class="herr-err" id="an-rend-err" hidden></p></div>
      </form>
      <div class="herr-res card" aria-live="polite"><div class="herr-res-body"></div></div>
    </div>
    <aside class="herr-riesgos card" aria-labelledby="an-riesgos-t">
      <h3 id="an-riesgos-t">⚠️ Riesgos y buenas prácticas del anticrético</h3>
      <ul>
        <li>Verifique el <strong>folio real</strong> del inmueble en <strong>Derechos Reales</strong> y que el propietario sea quien firma.</li>
        <li>Pida un informe de <strong>gravámenes</strong>: si el inmueble está hipotecado o embargado, su dinero corre riesgo.</li>
        <li>Exija una <strong>minuta notariada</strong> y registre el contrato en Derechos Reales para que sea válido frente a terceros.</li>
        <li>Deje por escrito el monto, el plazo, quién paga las expensas y las reparaciones, y la <strong>devolución íntegra</strong> del monto al finalizar.</li>
        <li>No entregue el dinero sin recibo ni antes de firmar. Desconfíe de montos muy por debajo del mercado.</li>
      </ul>
    </aside>`);e.appendChild(c);let l=e=>c.querySelector(e),u=l(`.herr-res-body`);function d(){let e={};if(i.monto>0||(e.monto=`Ingresa el monto del anticrético en $us.`),Number.isInteger(i.meses)&&i.meses>=1&&i.meses<=120||(e.meses=`El plazo debe estar entre 1 y 120 meses.`),i.alquiler>=0||(e.alq=`Ingresa el alquiler mensual en Bs.`),i.rend>=0&&i.rend<=50||(e.rend=`El rendimiento debe estar entre 0 % y 50 %.`),[`monto`,`meses`,`alq`,`rend`].forEach(t=>{let n=l(`#an-${t}-err`);n.hidden=!e[t],n.textContent=e[t]??``;let r=l(`#an-${t}`);e[t]?(r.setAttribute(`aria-invalid`,`true`),r.setAttribute(`aria-describedby`,`${t===`rend`?`an-rend-hint `:``}an-${t}-err`)):r.removeAttribute(`aria-invalid`)}),Object.keys(e).length){u.innerHTML=`<p class="herr-vacio">Completa los datos para ver la comparación.</p>`;return}let n=h({montoUSD:i.monto,meses:i.meses,alquilerBs:i.alquiler,rendimiento:i.rend}),r=n.beneficioBs>0,c=e=>`$us ${a.format(e/t)}`,d=Math.max(n.ahorroBs,n.costoBs,1);u.innerHTML=`
      <p class="herr-veredicto ${r?`is-pos`:`is-neg`}">${r?`En este escenario, el anticrético te ahorra <strong>Bs ${a.format(n.beneficioBs)}</strong> (≈ ${c(n.beneficioBs)}) en ${i.meses} meses.`:n.beneficioBs===0?`En este escenario da lo mismo: el ahorro en alquiler y lo que deja de ganar tu dinero se compensan.`:`En este escenario te conviene seguir alquilando: el anticrético te cuesta <strong>Bs ${a.format(-n.beneficioBs)}</strong> más (≈ ${c(-n.beneficioBs)}).`}</p>
      <dl class="herr-datos">
        <div><dt>Alquiler que te ahorras (${i.meses} meses)</dt><dd>Bs ${a.format(n.ahorroBs)}<span>≈ ${c(n.ahorroBs)}</span></dd></div>
        <div><dt>Costo de oportunidad (${s.format(i.rend)} % anual)</dt><dd>Bs ${a.format(n.costoBs)}<span>≈ $us ${a.format(n.costoUSD)}</span></dd></div>
        <div class="herr-dato-destacado"><dt>Beneficio neto del anticrético</dt><dd>Bs ${a.format(n.beneficioBs)}<span>≈ ${c(n.beneficioBs)}</span></dd></div>
        <div><dt>Equivale a pagar un alquiler de</dt><dd>Bs ${a.format(n.costoMensualBs)} / mes<span>frente a Bs ${a.format(i.alquiler)} / mes de alquiler real</span></dd></div>
        <div><dt>Rendimiento implícito del anticrético</dt><dd>${s.format(n.rendimientoImplicito)} % anual<span>alquiler anual ÷ monto entregado</span></dd></div>
      </dl>
      <figure class="herr-comp">
        <figcaption>Comparación en el plazo</figcaption>
        <div class="herr-comp-fila"><span>Alquiler ahorrado</span><div class="herr-comp-track"><span class="herr-comp-bar herr-comp-ahorro" style="width:${n.ahorroBs/d*100}%"></span></div><strong>Bs ${a.format(n.ahorroBs)}</strong></div>
        <div class="herr-comp-fila"><span>Costo de oportunidad</span><div class="herr-comp-track"><span class="herr-comp-bar herr-comp-costo" style="width:${n.costoBs/d*100}%"></span></div><strong>Bs ${a.format(n.costoBs)}</strong></div>
      </figure>
      <p class="herr-aviso" role="note">Cálculo referencial con interés simple y tipo de cambio Bs ${o.format(t)}. No considera la inflación ni el riesgo de que el monto no le sea devuelto.</p>`}[[`#an-monto`,`monto`],[`#an-meses`,`meses`,!0],[`#an-alq`,`alquiler`],[`#an-rend`,`rend`]].forEach(([e,t,n])=>{l(e).addEventListener(`input`,e=>{let r=f(e.target.value);i[t]=n?Number.isInteger(r)?r:NaN:r,d()})}),l(`form`).addEventListener(`submit`,e=>e.preventDefault()),d()}function y(e){let r={tc:t,ultimo:`usd`,usd:1e4},i=n(`
    <div class="herr-grid herr-grid-conv">
      <form class="herr-form card" novalidate aria-labelledby="cv-titulo">
        <h2 id="cv-titulo">Conversor Bs ⇄ $us</h2>
        <div class="herr-conv">
          <div class="field"><label for="cv-usd">Dólares ($us)</label>
            <div class="herr-pref"><span aria-hidden="true">$us</span><input id="cv-usd" type="number" inputmode="decimal" min="0" step="any" value="10000" aria-describedby="cv-usd-fmt" /></div>
            <p class="herr-fmt" id="cv-usd-fmt" aria-live="polite"></p></div>
          <span class="herr-conv-flecha" aria-hidden="true">⇄</span>
          <div class="field"><label for="cv-bs">Bolivianos (Bs)</label>
            <div class="herr-pref"><span aria-hidden="true">Bs</span><input id="cv-bs" type="number" inputmode="decimal" min="0" step="any" aria-describedby="cv-bs-fmt" /></div>
            <p class="herr-fmt" id="cv-bs-fmt" aria-live="polite"></p></div>
        </div>
        <div class="herr-row herr-tc">
          <div class="field"><label for="cv-tc">Tipo de cambio referencial (Bs por $us)</label>
            <input id="cv-tc" type="number" inputmode="decimal" min="0.01" step="0.01" value="${t}" /><p class="herr-err" id="cv-tc-err" hidden></p></div>
          <button type="button" class="btn btn-sm" data-tc-oficial>Restablecer oficial (${o.format(t)})</button>
        </div>
        <p class="herr-hint">El tipo de cambio oficial del BCB es Bs ${o.format(t)} por dólar. En el mercado paralelo puede ser distinto: escribe el que te ofrezcan para comparar.</p>
      </form>
      <div class="herr-res card">
        <h3 class="herr-res-lbl">Equivalencias rápidas</h3>
        <div class="herr-tabla-scroll"><table class="herr-tabla herr-tabla-eq"><thead><tr><th scope="col">$us</th><th scope="col">Bs</th></tr></thead><tbody></tbody></table></div>
      </div>
    </div>`);e.appendChild(i);let s=e=>i.querySelector(e),c=e=>Math.round(e*100)/100;function l(){let e=f(s(`#cv-usd`).value),t=f(s(`#cv-bs`).value);s(`#cv-usd-fmt`).textContent=Number.isFinite(e)&&s(`#cv-usd`).value!==``?`$us ${o.format(e)}`:``,s(`#cv-bs-fmt`).textContent=Number.isFinite(t)&&s(`#cv-bs`).value!==``?`Bs ${o.format(t)}`:``,s(`.herr-tabla-eq tbody`).innerHTML=[100,1e3,5e3,1e4,5e4,1e5].map(e=>`<tr><td>$us ${a.format(e)}</td><td>Bs ${a.format(e*r.tc)}</td></tr>`).join(``)}function u(){let e=f(s(`#cv-usd`).value);s(`#cv-bs`).value=Number.isFinite(e)&&s(`#cv-usd`).value!==``?c(e*r.tc):``,l()}function d(){let e=f(s(`#cv-bs`).value);s(`#cv-usd`).value=Number.isFinite(e)&&s(`#cv-bs`).value!==``?c(e/r.tc):``,l()}s(`#cv-usd`).addEventListener(`input`,()=>{r.ultimo=`usd`,u()}),s(`#cv-bs`).addEventListener(`input`,()=>{r.ultimo=`bs`,d()}),s(`#cv-tc`).addEventListener(`input`,e=>{let t=f(e.target.value),n=t>0;if(s(`#cv-tc-err`).hidden=n,s(`#cv-tc-err`).textContent=n?``:`Ingresa un tipo de cambio mayor a 0.`,n)e.target.removeAttribute(`aria-invalid`);else{e.target.setAttribute(`aria-invalid`,`true`),e.target.setAttribute(`aria-describedby`,`cv-tc-err`);return}r.tc=t,r.ultimo===`usd`?u():d()}),s(`[data-tc-oficial]`).addEventListener(`click`,()=>{r.tc=t,s(`#cv-tc`).value=t,s(`#cv-tc`).removeAttribute(`aria-invalid`),s(`#cv-tc-err`).hidden=!0,r.ultimo===`usd`?u():d()}),s(`form`).addEventListener(`submit`,e=>e.preventDefault()),u()}export{r as TASAS_REFERENCIALES,h as compararAnticretico,p as cuotaFrancesa,g as render,m as tablaAmortizacion};