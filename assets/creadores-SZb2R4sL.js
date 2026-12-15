import{O as e,a as t,g as n,k as r,s as i}from"./ui-CFXoyjZ1.js";import{_ as a,a as o,f as s,x as c}from"./temporal-CvtKypo6.js";var l=1e6,u=e=>Math.floor(Math.max(0,e)/10),d=e=>Math.floor(Math.max(0,e)/200*100)/100,f=/^(?:https?:\/\/)?(?:www\.|m\.)?tiktok\.com\/@([A-Za-z0-9._]{2,24})\/video\/(\d{15,21})\/?(?:[?#].*)?$/i,p=/^(?:https?:\/\/)?(vm|vt)\.tiktok\.com\/([A-Za-z0-9]{5,15})\/?(?:[?#].*)?$/i;function m(e){let t=String(e||``).trim();if(!t)return{ok:!1,error:`Pega el link de tu video de TikTok.`};let n=t.match(f);return n?{ok:!0,url:`https://www.tiktok.com/@${n[1]}/video/${n[2]}`,usuario:n[1].toLowerCase(),videoId:n[2],corto:!1}:(n=t.match(p),n?{ok:!0,url:`https://${n[1].toLowerCase()}.tiktok.com/${n[2]}/`,usuario:``,videoId:`${n[1].toLowerCase()}-${n[2]}`,corto:!0}:/tiktok\.com/i.test(t)?{ok:!1,error:`Ese link de TikTok no es de un video. Abre tu video, toca «Compartir» y luego «Copiar enlace».`}:{ok:!1,error:`El link debe ser de un video de TikTok (tiktok.com/@usuario/video/… o vm.tiktok.com/…).`})}var h=`inmobo.creadores.promociones`,g=`inmobo.creadores.canjes`,_=(e,t)=>{try{return JSON.parse(localStorage.getItem(e))??t}catch{return t}},v=(e,t)=>{try{localStorage.setItem(e,JSON.stringify(t))}catch{}},y=()=>_(h,[]),b=e=>y().find(t=>t.id===e),x=()=>_(g,[]),S=e=>v(h,y().map(t=>t.id===e.id?e:t));function C(){let e=y().reduce((e,t)=>e+t.tokensPagados,0),t=x().reduce((e,t)=>e+t.tokens,0),n=e-t;return{ganados:e,canjeados:t,saldo:n,enCirculacion:n,tesoreria:l-n,suministro:l}}function w(e,t=a()){return t<e.desde?`programada`:t>e.hasta?`finalizada`:`activa`}var T=(e,t)=>Math.round((Date.parse(`${t}T00:00:00Z`)-Date.parse(`${e}T00:00:00Z`))/864e5);function E(e){let t=0x811c9dc5;for(let n of e)t^=n.charCodeAt(0),t=Math.imul(t,16777619);return t>>>0}function D(e,t){let n=E(e),r=n%4==0?300+n%2500:0,i=1500+n%6e4,a=.12+(n>>>8)%20/100,o=E(`${e}:${t}`)%1e3/1e3*.03;return r+Math.round(i*(1-Math.exp(-a*t))*(1+o))}function O(e,t){return D(e.videoId,Math.max(0,T(e.desde,t)))}function k(e,t=a()){let n=b(e);if(!n)return null;let r=t<n.hasta?t:n.hasta,i=n.lecturas.length?c(n.lecturas.at(-1).fecha,1):n.desde,o=0;for(;i<=r;){let e=O(n,i);n.lineaBase===null&&(n.lineaBase=e);let t=Math.max(0,e-n.lineaBase),r=u(t)-n.tokensPagados,a=C().tesoreria,s=Math.max(0,Math.min(r,a));n.tokensPagados+=s,n.lecturas.push({fecha:i,acumuladas:e,vistasPeriodo:t,tokens:s,pendientes:Math.max(0,r-s)}),S(n),o++,i=c(i,1)}return n.ultimaRevision=new Date().toISOString(),S(n),{promo:n,nuevas:o}}function A(e=a()){return y().reduce((t,n)=>t+(k(n.id,e)?.nuevas||0),0)}function j(e){return e.lecturas.at(-1)?.vistasPeriodo??0}function M({propiedadId:t,link:n,desde:r,hasta:i},o=a()){let s={};e(t)||(s.propiedadId=`Elige el inmueble que promocionas.`);let c=m(n);return c.ok?y().some(e=>e.videoId===c.videoId&&e.propiedadId===t)&&(s.link=`Ese video ya está registrado para este inmueble.`):s.link=c.error,/^\d{4}-\d{2}-\d{2}$/.test(r||``)||(s.desde=`Indica la fecha de inicio.`),/^\d{4}-\d{2}-\d{2}$/.test(i||``)||(s.hasta=`Indica la fecha de fin.`),!s.desde&&!s.hasta&&(i<r?s.hasta=`La fecha de fin debe ser igual o posterior a la de inicio.`:T(r,i)+1>90?s.hasta=`El periodo puede durar hasta 90 días.`:i<o&&(s.hasta=`El periodo ya terminó: elige fechas que incluyan hoy o días futuros.`)),{ok:Object.keys(s).length===0,errores:s,link:c}}function N(e,t=a()){let n=M(e,t);if(!n.ok)return n;let r={id:`cp${Date.now().toString(36)}${Math.random().toString(36).slice(2,6)}`,propiedadId:e.propiedadId,url:n.link.url,usuario:n.link.usuario,videoId:n.link.videoId,desde:e.desde,hasta:e.hasta,registrada:t,lineaBase:null,lecturas:[],tokensPagados:0,ultimaRevision:null,demo:!0};return v(h,[r,...y()]),k(r.id,t),{ok:!0,promo:b(r.id)}}function P(e){let t=b(e);return!t||t.tokensPagados>0?!1:(v(h,y().filter(t=>t.id!==e)),!0)}function F({tokens:e,red:t,direccion:n}){let r={},i=Number(e),{saldo:a}=C();!Number.isInteger(i)||i<=0?r.tokens=`Indica cuántos tokens quieres canjear (número entero).`:i<200?r.tokens=`El canje mínimo es de 200 tokens (1 USDT).`:i>a&&(r.tokens=`Tu saldo es de ${a} tokens.`);let s=o[t];return s?s.direccion.test(String(n||``).trim())||(r.direccion=`La dirección no es válida para ${s.nombre}. Formato: ${s.ejemplo}.`):r.red=`Elige la red de tu billetera.`,{ok:Object.keys(r).length===0,errores:r}}function I({tokens:e,red:t,direccion:n}){let r=F({tokens:e,red:t,direccion:n});if(!r.ok)return r;let i=Number(e),a={id:`cj${Date.now().toString(36)}`,fecha:new Date().toISOString(),tokens:i,usdt:d(i),red:t,direccion:String(n).trim(),estado:`demo`};return v(g,[a,...x()]),{ok:!0,canje:a}}var L=new Intl.NumberFormat(`es-BO`),R=e=>{let[t,n,r]=e.split(`-`).map(Number);return new Intl.DateTimeFormat(`es-BO`,{day:`numeric`,month:`short`,year:`numeric`}).format(new Date(t,n-1,r))},z={programada:[`Programada`,`prog`],activa:[`Midiendo vistas`,`act`],finalizada:[`Finalizada`,`fin`]},B=`<div class="cr-demo" role="note"><strong>Versión de demostración.</strong> Las vistas son simuladas (todavía no se leen de TikTok) y los canjes no envían USDT reales.</div>`;function V(e){let{saldo:t}=C();return`
    <div class="cr-top">
      <div class="container cr-top-in">
        <a class="cr-marca" href="#/creadores">Creadores Inmobo</a>
        <nav class="cr-nav" aria-label="Creadores">
          <a href="#/creadores" ${e===`panel`?`aria-current="page"`:``}>Mis videos</a>
          <a href="#/creadores/billetera" ${e===`billetera`?`aria-current="page"`:``}>Billetera · <strong>${L.format(t)}</strong> tokens</a>
        </nav>
      </div>
    </div>`}function H(e,{path:t,query:n}){return A(),t[0]===`billetera`?G(e):U(e,n)}function U(i,o){let f=r().filter(e=>e.operacion!==`remate`),p=e(o.get(`inmueble`)||``)?o.get(`inmueble`):``,h=a(),{tesoreria:g}=C();i.innerHTML=`
    <div class="cr">
      ${V(`panel`)}
      <section class="cr-hero">
        <div class="container">
          <h1>Promociona inmuebles en TikTok y gana tokens</h1>
          <p>Publica un video sobre un inmueble de Inmobo, pega aquí su link y elige el periodo de la campaña. Revisamos las vistas de tu video <strong>todos los días</strong> durante ese periodo y te pagamos en tokens, que canjeas por USDT aquí mismo.</p>
          <ul class="cr-reglas">
            <li><strong>10 vistas</strong><span>= 1 token</span></li>
            <li><strong>200 tokens</strong><span>= 1 USDT</span></li>
            <li><strong>${L.format(l)}</strong><span>tokens en total, ni uno más</span></li>
            <li><strong class="cr-tesoreria">${L.format(g)}</strong><span>disponibles para pagar</span></li>
          </ul>
        </div>
      </section>
      <div class="container">
        ${B}
        <div class="cr-grid">
          <form class="cr-card cr-form" novalidate>
            <h2>Registrar un video</h2>
            <label>Inmueble que promocionas
              <select name="propiedadId" required>
                <option value="">Elige un inmueble…</option>
                ${f.map(e=>`<option value="${t(e.id)}" ${e.id===p?`selected`:``}>${t(e.titulo)} · ${t(e.ubicacion.ciudad)}</option>`).join(``)}
              </select>
              <span class="cr-err" data-err="propiedadId"></span>
            </label>
            <label>Link de tu video de TikTok
              <input name="link" type="url" inputmode="url" autocomplete="off" placeholder="https://www.tiktok.com/@tuusuario/video/…" required>
              <span class="cr-ayuda">En TikTok abre tu video, toca <em>Compartir</em> y luego <em>Copiar enlace</em>.</span>
              <span class="cr-err" data-err="link"></span>
            </label>
            <div class="cr-fechas">
              <label>Desde<input name="desde" type="date" value="${h}" required><span class="cr-err" data-err="desde"></span></label>
              <label>Hasta<input name="hasta" type="date" value="${c(h,21)}" required><span class="cr-err" data-err="hasta"></span></label>
            </div>
            <p class="cr-ayuda">Solo se pagan las vistas que el video gane dentro del periodo (máximo 90 días). Las que ya tenía antes no cuentan.</p>
            <button class="btn btn-primary" type="submit">Registrar y empezar a medir</button>
          </form>
          <section class="cr-card cr-calc" aria-labelledby="cr-h-calc">
            <h2 id="cr-h-calc">Calcula cuánto ganas</h2>
            <label>Vistas en el periodo<input class="cr-calc-in" type="number" min="0" step="1000" value="50000"></label>
            <p class="cr-calc-out" aria-live="polite"></p>
          </section>
        </div>

        <h2 class="cr-h2">Mis videos registrados</h2>
        <div class="cr-lista"></div>
      </div>
    </div>`;let _=i.querySelector(`.cr-form`),v=i.querySelector(`.cr-calc-in`),b=i.querySelector(`.cr-calc-out`),x=()=>{let e=u(Math.max(0,Math.floor(Number(v.value)||0)));b.innerHTML=`<strong>${L.format(e)} tokens</strong> = <strong>${s(d(e))}</strong>`};v.addEventListener(`input`,x),x(),_.link.addEventListener(`blur`,()=>{let e=m(_.link.value);K(_,_.link.value.trim()&&!e.ok?{link:e.error}:{},[`link`])}),_.addEventListener(`submit`,e=>{e.preventDefault();let t=N(Object.fromEntries(new FormData(_)));K(_,t.ok?{}:t.errores,[`propiedadId`,`link`,`desde`,`hasta`]),t.ok?(_.link.value=``,n(t.promo.tokensPagados?`Video registrado. Ya ganaste ${L.format(t.promo.tokensPagados)} tokens.`:`Video registrado. Revisaremos sus vistas cada día del periodo.`),w()):_.querySelector(`[aria-invalid="true"]`)?.focus()});let S=i.querySelector(`.cr-lista`);function w(){let e=y();i.querySelector(`.cr-top`).outerHTML=V(`panel`),i.querySelector(`.cr-tesoreria`).textContent=L.format(C().tesoreria),S.innerHTML=e.length?e.map(W).join(``):`<p class="cr-vacio">Todavía no registraste ningún video. Pega el link de tu primer video arriba.</p>`}S.addEventListener(`click`,e=>{let t=e.target.closest(`button[data-acc]`);if(!t)return;let r=t.closest(`[data-id]`).dataset.id;if(t.dataset.acc===`revisar`){let e=k(r);n(e?.nuevas?`Se tomaron ${e.nuevas} lectura${e.nuevas===1?``:`s`} nueva${e.nuevas===1?``:`s`}.`:`Ya está al día: la próxima lectura es mañana.`),w()}else t.dataset.acc===`quitar`&&P(r)&&(n(`Video quitado.`),w())}),w()}function W(n){let r=e(n.propiedadId),a=w(n),[o,c]=z[a],l=j(n),u=n.lecturas.at(-1)?.pendientes||0,f=n.lecturas.slice(-7).reverse();return`
    <article class="cr-card cr-promo" data-id="${t(n.id)}">
      <header class="cr-promo-head">
        <div>
          <h3>${r?`<a href="#/propiedad/${t(r.id)}">${t(r.titulo)}</a>`:`Inmueble no disponible`}</h3>
          <p class="muted">${r?`${t(r.ubicacion.ciudad)} · ${t(i(r.precio))} · `:``}<a href="${t(n.url)}" target="_blank" rel="noopener">Ver video${n.usuario?` de @${t(n.usuario)}`:``}</a></p>
        </div>
        <span class="cr-estado cr-estado-${c}">${o}</span>
      </header>
      <p class="cr-periodo">Periodo: <strong>${R(n.desde)}</strong> al <strong>${R(n.hasta)}</strong></p>
      <dl class="cr-metricas">
        <div><dt>Vistas en el periodo</dt><dd>${L.format(l)}</dd></div>
        <div><dt>Tokens ganados</dt><dd>${L.format(n.tokensPagados)}</dd></div>
        <div><dt>Equivale a</dt><dd>${s(d(n.tokensPagados))}</dd></div>
      </dl>
      ${u?`<p class="cr-aviso">Quedan ${L.format(u)} tokens por pagar: la tesorería se agotó. Se pagarán cuando vuelvan tokens a la tesorería.</p>`:``}
      ${f.length?`
        <details class="cr-lecturas">
          <summary>Lecturas diarias (${n.lecturas.length})</summary>
          <table>
            <thead><tr><th>Día</th><th>Vistas del video</th><th>Vistas del periodo</th><th>Tokens pagados</th></tr></thead>
            <tbody>${f.map(e=>`<tr><td>${R(e.fecha)}</td><td>${L.format(e.acumuladas)}</td><td>${L.format(e.vistasPeriodo)}</td><td>${e.tokens?`+${L.format(e.tokens)}`:`0`}</td></tr>`).join(``)}</tbody>
          </table>
          ${n.lecturas.length>7?`<p class="muted">Se muestran los últimos 7 días.</p>`:``}
        </details>`:`<p class="muted">La primera lectura será el ${R(n.desde)}.</p>`}
      <div class="cr-acciones">
        ${a===`finalizada`?``:`<button type="button" class="btn btn-sm" data-acc="revisar">Revisar vistas ahora</button>`}
        ${n.tokensPagados===0?`<button type="button" class="btn btn-sm cr-quitar" data-acc="quitar">Quitar</button>`:``}
      </div>
    </article>`}function G(e){let r=()=>{let i=C(),a=x();e.innerHTML=`
      <div class="cr">
        ${V(`billetera`)}
        <div class="container cr-billetera">
          ${B}
          <section class="cr-card cr-saldo">
            <h1>Tu saldo</h1>
            <p class="cr-saldo-n"><strong>${L.format(i.saldo)}</strong> tokens</p>
            <p>Equivale a <strong>${s(d(i.saldo))}</strong> · 200 tokens = 1 USDT</p>
            <p class="muted">Ganaste ${L.format(i.ganados)} tokens y canjeaste ${L.format(i.canjeados)}.</p>
          </section>
          <form class="cr-card cr-canje" novalidate>
            <h2>Canjear tokens por USDT</h2>
            <label>Tokens a canjear
              <input name="tokens" type="number" min="200" step="200" max="${i.saldo}" value="${Math.max(200,Math.floor(i.saldo/200)*200)}" ${i.saldo<200?`disabled`:``}>
              <span class="cr-ayuda cr-recibes" aria-live="polite"></span>
              <span class="cr-err" data-err="tokens"></span>
            </label>
            <label>Red de tu billetera
              <select name="red">${Object.entries(o).map(([e,n])=>`<option value="${e}">${t(n.nombre)}</option>`).join(``)}</select>
              <span class="cr-err" data-err="red"></span>
            </label>
            <label>Dirección de tu billetera USDT
              <input name="direccion" autocomplete="off" spellcheck="false" placeholder="${t(o[`TRC-20`].ejemplo)}">
              <span class="cr-err" data-err="direccion"></span>
            </label>
            <p class="cr-ayuda">Revisa la red y la dirección: un envío a una dirección equivocada no se puede recuperar. Al canjear, los tokens vuelven a la tesorería de Inmobo.</p>
            <button class="btn btn-primary" type="submit" ${i.saldo<200?`disabled`:``}>Canjear</button>
            ${i.saldo<200?`<p class="muted">Necesitas al menos 200 tokens (1 USDT) para canjear.</p>`:``}
          </form>
          <section class="cr-card">
            <h2>Historial de canjes</h2>
            ${a.length?`<table class="cr-tabla"><thead><tr><th>Fecha</th><th>Tokens</th><th>USDT</th><th>Red</th><th>Estado</th></tr></thead><tbody>
              ${a.map(e=>`<tr><td>${new Intl.DateTimeFormat(`es-BO`,{dateStyle:`medium`,timeStyle:`short`}).format(new Date(e.fecha))}</td><td>${L.format(e.tokens)}</td><td>${s(e.usdt)}</td><td>${t(e.red)}</td><td>${e.estado===`demo`?`Demostración (sin envío)`:e.estado===`pagado`?`Pagado`:`Solicitado`}</td></tr>`).join(``)}
            </tbody></table>`:`<p class="cr-vacio">Todavía no hiciste canjes.</p>`}
          </section>
        </div>
      </div>`;let c=e.querySelector(`.cr-canje`),l=c.querySelector(`.cr-recibes`),u=()=>{l.textContent=`Recibes ${s(d(Math.floor(Number(c.tokens.value)||0)))}`};c.tokens.addEventListener(`input`,u),c.red.addEventListener(`change`,()=>{c.direccion.placeholder=o[c.red.value].ejemplo}),u(),c.addEventListener(`submit`,e=>{e.preventDefault();let t=I(Object.fromEntries(new FormData(c)));K(c,t.ok?{}:t.errores,[`tokens`,`red`,`direccion`]),t.ok?(n(`Canje de ${L.format(t.canje.tokens)} tokens por ${s(t.canje.usdt)} registrado.`),r()):c.querySelector(`[aria-invalid="true"]`)?.focus()})};r()}function K(e,t,n){for(let r of n){let n=e.elements[r],i=t[r]||``;n&&n.setAttribute(`aria-invalid`,i?`true`:`false`);let a=e.querySelector(`[data-err="${r}"]`);a&&(a.textContent=i)}}export{H as render};