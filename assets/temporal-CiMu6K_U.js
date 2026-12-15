import{_ as e,a as t,b as n,c as r,d as i,f as a,g as o,h as s,i as c,l,m as u,n as d,o as f,p,r as m,s as h,t as g,u as _,v,x as y,y as b}from"./temporal-CvtKypo6.js";import{P as x,a as S,d as C,g as w,h as T,u as E}from"./ui-CFXoyjZ1.js";import{t as D}from"./tarjetaTemporal-B0ftKH9h.js";var O=new Intl.NumberFormat(`es-BO`),k=`${Math.round(m*100)} %`,A=e=>{let[t,n,r]=e.split(`-`).map(Number);return new Intl.DateTimeFormat(`es-BO`,{day:`numeric`,month:`short`}).format(new Date(t,n-1,r))},j=`<div class="tmp-demo" role="note"><strong>Versión de demostración.</strong> Los anuncios y las billeteras son de ejemplo: no envíes USDT reales.</div>`,M={pendiente_pago:[`Pendiente de pago`,`pend`],pago_informado:[`Pago informado · en verificación`,`info`],confirmada:[`Confirmada`,`ok`],vencida:[`Vencida (no se informó el pago)`,`off`],cancelada:[`Cancelada`,`off`]};function N(e){return`
    <div class="tmp-top">
      <div class="container tmp-top-in">
        <a class="tmp-marca" href="#/temporal">${S(c)}</a>
        <nav class="tmp-nav" aria-label="${S(c)}">
          <a href="#/temporal" ${e===`listado`?`aria-current="page"`:``}>Buscar estadías</a>
          <a href="#/temporal/reservas" ${e===`reservas`?`aria-current="page"`:``}>Mis reservas</a>
          <a class="btn btn-primary btn-sm" href="#/temporal/publicar">Publicar por noches</a>
        </nav>
      </div>
    </div>`}function P(e,{path:t,query:n}){let[r,i]=t;return r?r===`publicar`?B(e):r===`reservas`?z(e):r===`reserva`&&i?R(e,i):L(e,r,n):F(e,n)}function F(t,n){let r=x.map(e=>e.nombre),i={ciudad:r.includes(n.get(`ciudad`))?n.get(`ciudad`):``,tipo:f[n.get(`tipo`)]?n.get(`tipo`):``,zona:(n.get(`zona`)||``).slice(0,60),dorm:/^[1-4]$/.test(n.get(`dorm`)||``)?n.get(`dorm`):``,precioMax:Number(n.get(`precioMax`))>0?n.get(`precioMax`):``,huespedes:/^\d{1,2}$/.test(n.get(`huespedes`)||``)?n.get(`huespedes`):``,entrada:/^\d{4}-\d{2}-\d{2}$/.test(n.get(`entrada`)||``)?n.get(`entrada`):``,salida:/^\d{4}-\d{2}-\d{2}$/.test(n.get(`salida`)||``)?n.get(`salida`):``},a=e(),o=E(`
    <div class="tmp">
      ${N(`listado`)}
      <section class="tmp-hero">
        <div class="container">
          <h1>Estadías por noches, de particular a particular</h1>
          <p>Pagas <strong>directo al propietario en USDT</strong>, sin intermediarios. Inmobo cobra una tarifa de servicio del <strong>${k}</strong> por reserva.</p>
          <ol class="tmp-pasos">
            <li><strong>Elige</strong> fechas y reserva: las noches quedan apartadas 30 minutos.</li>
            <li><strong>Paga</strong> el alojamiento a la billetera del propietario y la tarifa a Inmobo.</li>
            <li><strong>Informa</strong> los hashes de las transacciones: se verifican en la blockchain.</li>
          </ol>
        </div>
      </section>
      <div class="container">${j}</div>
      <form class="container tmp-filtros" aria-label="Filtrar estadías">
        <label>Ciudad<select name="ciudad"><option value="">Todas</option>${r.map(e=>`<option ${e===i.ciudad?`selected`:``}>${S(e)}</option>`).join(``)}</select></label>
        <label>Llegada<input type="date" name="entrada" min="${a}" value="${S(i.entrada)}" /></label>
        <label>Salida<input type="date" name="salida" min="${y(a,1)}" value="${S(i.salida)}" /></label>
        <label>Huéspedes<select name="huespedes"><option value="">Cualquiera</option>${[1,2,3,4,5,6,8].map(e=>`<option value="${e}" ${String(e)===i.huespedes?`selected`:``}>${e}${e===8?` o más`:``}</option>`).join(``)}</select></label>
        <label>Tipo<select name="tipo"><option value="">Todos</option>${Object.entries(f).map(([e,t])=>`<option value="${e}" ${e===i.tipo?`selected`:``}>${S(t)}</option>`).join(``)}</select></label>
        <label>Dormitorios<select name="dorm"><option value="">Todos</option>${[`1`,`2`,`3`,`4`].map(e=>`<option value="${e}" ${e===i.dorm?`selected`:``}>${e}+</option>`).join(``)}</select></label>
        <label>Máx. por noche<select name="precioMax"><option value="">Sin tope</option>${[20,35,50,80].map(e=>`<option value="${e}" ${String(e)===i.precioMax?`selected`:``}>${e} USDT</option>`).join(``)}</select></label>
        ${i.zona?`<label>Zona<input name="zona" value="${S(i.zona)}" /></label>`:``}
      </form>
      <section class="container tmp-res" aria-live="polite">
        <p class="tmp-res-n"></p>
        <div class="grid-cards tmp-grid"></div>
      </section>
    </div>`);t.appendChild(o);let s=o.querySelector(`.tmp-filtros`);function c(){let e=i.entrada&&i.salida&&b(i.entrada,i.salida)>0,t=u().filter(t=>(!i.ciudad||t.ubicacion.ciudad===i.ciudad)&&(!i.tipo||t.tipo===i.tipo)&&(!i.zona||t.ubicacion.zona===i.zona)&&(!i.dorm||t.dormitorios>=Number(i.dorm))&&(!i.precioMax||t.precioNoche<=Number(i.precioMax))&&(!i.huespedes||t.huespedes>=Number(i.huespedes))&&(!e||b(i.entrada,i.salida)>=t.nochesMin&&_(t,i.entrada,i.salida)));o.querySelector(`.tmp-res-n`).innerHTML=`<strong>${O.format(t.length)}</strong> ${t.length===1?`estadía`:`estadías`}${i.ciudad?` en ${S(i.ciudad)}`:``}${e?` disponibles del ${S(A(i.entrada))} al ${S(A(i.salida))}`:``}`;let n=o.querySelector(`.tmp-grid`);n.replaceChildren(...t.map(t=>{let n=D(t);return e&&(n.href+=`?entrada=${i.entrada}&salida=${i.salida}${i.huespedes?`&huespedes=${i.huespedes}`:``}`),n})),t.length||(n.innerHTML=`<p class="tmp-vacio">No hay estadías con esos filtros. Prueba otras fechas u otra ciudad.</p>`)}s.addEventListener(`change`,()=>{let e=new FormData(s);for(let t of Object.keys(i))i[t]=String(e.get(t)??``);i.entrada&&i.salida&&b(i.entrada,i.salida)<=0&&(i.salida=``);let t=new URLSearchParams(Object.entries(i).filter(([,e])=>e)).toString().replace(/\+/g,`%20`);history.replaceState(null,``,`#/temporal${t?`?${t}`:``}`),c()}),s.addEventListener(`submit`,e=>e.preventDefault()),c()}function I(t,n){let r=i(t),a=e(),[o,s]=a.split(`-`).map(Number),c=[0,1].map(e=>new Date(o,s-1+e,1)),l=[`lu`,`ma`,`mi`,`ju`,`vi`,`sá`,`do`];return c.map(e=>{let t=new Intl.DateTimeFormat(`es-BO`,{month:`long`,year:`numeric`}).format(e),i=(e.getDay()+6)%7,o=new Date(e.getFullYear(),e.getMonth()+1,0).getDate(),s=[];for(let e=0;e<i;e++)s.push(`<span></span>`);for(let i=1;i<=o;i++){let o=`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(i).padStart(2,`0`)}`,c=o<a,l=r.has(o),u=n.entrada&&n.salida&&o>=n.entrada&&o<n.salida,d=[c&&`pas`,l&&`oc`,u&&`sel`,o===n.entrada&&`ini`,o===n.salida&&`fin`].filter(Boolean).join(` `);s.push(`<button type="button" class="tmp-dia ${d}" data-dia="${o}" ${c?`disabled`:``} aria-label="${i} de ${S(t)}${l?`, ocupado`:``}" aria-pressed="${!!u}">${i}</button>`)}return`<div class="tmp-mes"><p class="tmp-mes-t">${S(t)}</p><div class="tmp-mes-g">${l.map(e=>`<span class="tmp-dow">${e}</span>`).join(``)}${s.join(``)}</div></div>`}).join(``)}function L(n,o,s){let u=p(o);if(!u){n.appendChild(E(`<section class="container section"><h1>Estadía no encontrada</h1><p><a href="#/temporal">Ver todas las estadías</a></p></section>`));return}let m={entrada:s.get(`entrada`)||``,salida:s.get(`salida`)||``,huespedes:Math.min(Number(s.get(`huespedes`))||1,u.huespedes)};m.entrada&&!(m.salida&&_(u,m.entrada,m.salida))&&(m.entrada=``,m.salida=``);let h=T({id:u.id,tipo:u.tipo===`casa`||u.tipo===`cabana`?`casa`:`departamento`,media:u.media},960,600),g=t[u.pago.red],v=E(`
    <div class="tmp">
      ${N()}
      <div class="container tmp-det">
        ${j}
        <nav class="tmp-migas" aria-label="Ruta"><a href="#/temporal">${S(c)}</a> › <a href="#/temporal?ciudad=${encodeURIComponent(u.ubicacion.ciudad)}">${S(u.ubicacion.ciudad)}</a> › ${S(u.ubicacion.zona)}</nav>
        <h1>${S(u.titulo)}</h1>
        <p class="tmp-det-sub">${S(f[u.tipo])} · ${S(u.ubicacion.zona)}, ${S(u.ubicacion.ciudad)}${u.calificacion?` · ★ ${u.calificacion.toFixed(1)} (${u.resenas} reseñas)`:` · Nuevo`}</p>
        <div class="tmp-det-grid">
          <div class="tmp-det-main">
            <img class="tmp-det-img" src="${h}" alt="${S(u.titulo)}" />
            <ul class="tmp-specs" role="list">
              <li><strong>${u.huespedes}</strong> huésped${u.huespedes===1?``:`es`}</li>
              <li><strong>${u.dormitorios}</strong> dorm.</li>
              <li><strong>${u.camas}</strong> cama${u.camas===1?``:`s`}</li>
              <li><strong>${u.banos}</strong> baño${u.banos===1?``:`s`}</li>
              <li>Mínimo <strong>${u.nochesMin}</strong> noche${u.nochesMin===1?``:`s`}</li>
            </ul>
            <p>${S(u.descripcion)}</p>
            <h2 class="tmp-h2">Comodidades</h2>
            <ul class="tmp-com" role="list">${u.comodidades.map(e=>`<li>${S(d[e]||e)}</li>`).join(``)}</ul>
            <h2 class="tmp-h2">Disponibilidad</h2>
            <p class="muted tmp-cal-ayuda">Toca el día de llegada y luego el de salida. Los días tachados están ocupados.</p>
            <div class="tmp-cal"></div>
            <h2 class="tmp-h2">Anfitrión</h2>
            <p>${S(u.anfitrion.nombre)} · en Inmobo desde ${S(String(u.anfitrion.desde||new Date().getFullYear()))}. Recibe el pago en <strong>USDT por ${S(g.nombre)}</strong>.</p>
          </div>
          <aside class="tmp-box" aria-label="Reservar">
            <p class="tmp-box-precio"><strong>${a(u.precioNoche)}</strong> / noche</p>
            <form class="tmp-reserva" novalidate>
              <div class="tmp-fechas">
                <label>Llegada<input type="date" name="entrada" min="${e()}" value="${S(m.entrada)}" required /></label>
                <label>Salida<input type="date" name="salida" min="${y(e(),1)}" value="${S(m.salida)}" required /></label>
              </div>
              <label>Huéspedes<select name="huespedes">${Array.from({length:u.huespedes},(e,t)=>`<option ${t+1===m.huespedes?`selected`:``}>${t+1}</option>`).join(``)}</select></label>
              <div class="tmp-cotiza" aria-live="polite"></div>
              <label>Tu nombre<input name="nombre" autocomplete="name" required maxlength="60" /></label>
              <label>Tu celular<input name="celular" inputmode="tel" autocomplete="tel" placeholder="7xxxxxxx" required /></label>
              <p class="tmp-error" role="alert" hidden></p>
              <button class="btn btn-primary tmp-btn-reservar" type="submit">Reservar y pagar con USDT</button>
              <p class="tmp-letra">Pagas el alojamiento <strong>directo al propietario</strong> y la tarifa de servicio (${k}) a Inmobo. Inmobo no custodia el dinero del alquiler.</p>
            </form>
          </aside>
        </div>
        <div class="tmp-barra"><span><strong>${a(u.precioNoche)}</strong> / noche</span><button type="button" class="btn btn-primary tmp-ir-reserva">Reservar</button></div>
      </div>
    </div>`);n.appendChild(v);let x=v.querySelector(`.tmp-reserva`);v.querySelector(`.tmp-ir-reserva`).addEventListener(`click`,()=>{v.querySelector(`.tmp-box`).scrollIntoView({behavior:`smooth`,block:`start`}),setTimeout(()=>x.entrada.focus({preventScroll:!0}),500)});let D=v.querySelector(`.tmp-cal`),O=v.querySelector(`.tmp-error`);function A(){if(!m.entrada||!m.salida)return`Elige la fecha de llegada y la de salida.`;let e=b(m.entrada,m.salida);return e<=0?`La salida debe ser después de la llegada.`:e<u.nochesMin?`La estadía mínima es de ${u.nochesMin} noches.`:_(u,m.entrada,m.salida)?``:`Hay noches ocupadas en ese rango. Elige otras fechas.`}function M(){let e=v.querySelector(`.tmp-cotiza`),t=A();if(t){e.innerHTML=`<p class="tmp-cotiza-msg">${S(t)}</p>`;return}let n=r(u,m.entrada,m.salida);e.innerHTML=`
      <table class="tmp-tabla">
        <tr><td>${a(u.precioNoche)} × ${n.noches} noche${n.noches===1?``:`s`}</td><td>${a(n.alojamiento)}</td></tr>
        ${n.limpieza?`<tr><td>Limpieza</td><td>${a(n.limpieza)}</td></tr>`:``}
        <tr class="tmp-tabla-sub"><td>Pago al propietario</td><td>${a(n.subtotal)}</td></tr>
        <tr><td>Tarifa de servicio Inmobo (${k})</td><td>${a(n.fee)}</td></tr>
        <tr class="tmp-tabla-total"><td>Total</td><td>${a(n.total)}</td></tr>
      </table>`}function P(){D.innerHTML=I(u,m)}function F(){x.entrada.value=m.entrada,x.salida.value=m.salida}D.addEventListener(`click`,e=>{let t=e.target.closest(`.tmp-dia`);if(!t||t.disabled)return;let n=t.dataset.dia;if(!m.entrada||m.salida||n<=m.entrada){if(i(u).has(n)){w(`Esa noche está ocupada.`);return}m.entrada=n,m.salida=``}else m.salida=n,_(u,m.entrada,m.salida)||(w(`Hay noches ocupadas en ese rango.`),m.salida=``);F(),P(),M(),D.querySelector(`[data-dia="${n}"]`)?.focus()}),x.addEventListener(`change`,e=>{(e.target.name===`entrada`||e.target.name===`salida`)&&(m[e.target.name]=e.target.value,P(),M())}),x.addEventListener(`submit`,e=>{e.preventDefault();let t=A(),n=x.nombre.value.trim(),r=C(x.celular.value),i=[t,n.length<3&&`Ingresa tu nombre.`,!r&&`Ingresa un celular boliviano válido (8 dígitos, empieza con 6 o 7).`].filter(Boolean);if(x.nombre.setAttribute(`aria-invalid`,String(n.length<3)),x.celular.setAttribute(`aria-invalid`,String(!r)),i.length)O.hidden=!1,O.textContent=i[0],(n.length<3?x.nombre:r?x.entrada:x.celular).focus();else try{let e=l({anuncioId:u.id,entrada:m.entrada,salida:m.salida,huespedes:Number(x.huespedes.value),nombre:n,celular:r});location.hash=`#/temporal/reserva/${e.id}`}catch(e){O.hidden=!1,O.textContent=e.message}}),P(),M()}function R(e,n){let r=o().find(e=>e.id===n),i=r&&p(r.anuncioId);if(!r||!i){e.appendChild(E(`<section class="container section"><h1>Reserva no encontrada</h1><p><a href="#/temporal/reservas">Ver mis reservas</a></p></section>`));return}let s=t[r.red],c=i.pago.direccion,l=g[r.red],[u,d]=M[r.estado],f=(e,t,n,r,i)=>`
    <li class="tmp-pago-paso">
      <span class="bg-num" aria-hidden="true">${e}</span>
      <div>
        <p class="tmp-pago-t">${t}</p>
        <p class="tmp-monto"><strong>${a(n)}</strong> <button type="button" class="tmp-copiar" data-copiar="${n}">Copiar monto</button></p>
        <p class="tmp-red">Red: <strong>${S(s.nombre)}</strong>. Enviar por otra red hace perder los fondos.</p>
        ${r?`<p class="tmp-dir"><code>${S(r)}</code> <button type="button" class="tmp-copiar" data-copiar="${S(r)}">Copiar dirección</button></p>`:`<p class="tmp-dir tmp-dir--demo">${i}</p>`}
      </div>
    </li>`,m=E(`
    <div class="tmp">
      ${N(`reservas`)}
      <div class="container tmp-pago">
        ${j}
        <p class="tmp-estado tmp-estado--${d}">${S(u)}</p>
        <h1>Reserva ${S(r.id)}</h1>
        <p class="tmp-det-sub">${S(i.titulo)} · ${S(i.ubicacion.zona)}, ${S(i.ubicacion.ciudad)} · ${S(A(r.entrada))} → ${S(A(r.salida))} · ${r.noches} noche${r.noches===1?``:`s`} · ${r.huespedes} huésped${r.huespedes===1?``:`es`}</p>
        ${r.estado===`pendiente_pago`?`<p class="tmp-reloj" aria-live="off">Tienes <strong class="tmp-reloj-t">--:--</strong> para pagar e informar el pago. Después las noches se liberan.</p>
        <ol class="tmp-pago-pasos" role="list">
          ${f(1,`Paga el alojamiento al propietario`,r.subtotal,c,`Anuncio de demostración: el propietario no cargó una billetera real.`)}
          ${f(2,`Paga la tarifa de servicio de Inmobo (${k})`,r.fee,l,`La billetera de cobro de Inmobo todavía no está configurada (demostración).`)}
          <li class="tmp-pago-paso">
            <span class="bg-num" aria-hidden="true">3</span>
            <form class="tmp-hashes" novalidate>
              <p class="tmp-pago-t">Informa los hashes de las dos transacciones</p>
              <p class="muted">Los encuentras en tu billetera o exchange como «TxID» o «hash». Formato en ${S(s.nombre)}: ${r.red===`TRC-20`?`64 caracteres hexadecimales`:`0x seguido de 64 caracteres hexadecimales`}.</p>
              <label>Hash del pago al propietario<input name="hashPropietario" spellcheck="false" autocomplete="off" required /></label>
              <label>Hash del pago de la tarifa<input name="hashPlataforma" spellcheck="false" autocomplete="off" required /></label>
              <p class="tmp-error" role="alert" hidden></p>
              <div class="tmp-acciones"><button class="btn btn-primary" type="submit">Informar pago</button><button class="btn tmp-cancelar" type="button">Cancelar reserva</button></div>
            </form>
          </li>
        </ol>`:``}
        ${r.estado===`pago_informado`?`<div class="tmp-ok"><p><strong>¡Listo!</strong> Recibimos tus hashes. Cuando las dos transacciones se confirmen en la red ${S(s.nombre)}, el anfitrión ${S(i.anfitrion.nombre)} te escribirá al ${S(r.celular)} para coordinar la llegada.</p>
          <p class="muted">Propietario: <code>${S(r.hashPropietario.slice(0,10))}…${S(r.hashPropietario.slice(-6))}</code> · Tarifa: <code>${S(r.hashPlataforma.slice(0,10))}…${S(r.hashPlataforma.slice(-6))}</code></p></div>`:``}
        <table class="tmp-tabla tmp-tabla--resumen">
          <tr><td>Pago al propietario</td><td>${a(r.subtotal)}</td></tr>
          <tr><td>Tarifa de servicio Inmobo (${k})</td><td>${a(r.fee)}</td></tr>
          <tr class="tmp-tabla-total"><td>Total</td><td>${a(r.total)}</td></tr>
        </table>
        <p><a href="#/temporal/reservas">← Mis reservas</a></p>
      </div>
    </div>`);e.appendChild(m),m.addEventListener(`click`,async e=>{let t=e.target.closest(`.tmp-copiar`);if(t)try{await navigator.clipboard.writeText(t.dataset.copiar),w(`Copiado`)}catch{w(`No se pudo copiar: selecciónalo y cópialo a mano.`)}e.target.closest(`.tmp-cancelar`)&&(h(r.id),w(`Reserva cancelada.`),location.hash=`#/temporal/reservas`)});let _=m.querySelector(`.tmp-hashes`);_?.addEventListener(`submit`,e=>{e.preventDefault();let t=_.querySelector(`.tmp-error`),n={hashPropietario:_.hashPropietario.value.trim(),hashPlataforma:_.hashPlataforma.value.trim()},i=Object.entries(n).filter(([,e])=>!s.hash.test(e)).map(([e])=>e);if(_.hashPropietario.setAttribute(`aria-invalid`,String(i.includes(`hashPropietario`))),_.hashPlataforma.setAttribute(`aria-invalid`,String(i.includes(`hashPlataforma`))),n.hashPropietario&&n.hashPropietario===n.hashPlataforma)t.hidden=!1,t.textContent=`Los dos pagos son transacciones distintas: los hashes no pueden ser iguales.`;else if(i.length)t.hidden=!1,t.textContent=`Revisa el formato del hash.`,_[i[0]].focus();else try{v(r.id,n),location.hash=`#/temporal/reserva/${r.id}?ok=${Date.now()}`}catch(e){t.hidden=!1,t.textContent=e.message}});let y=null,b=m.querySelector(`.tmp-reloj-t`);if(b){let e=()=>{let e=new Date(r.venceEl).getTime()-Date.now();e<=0?(clearInterval(y),location.hash=`#/temporal/reserva/${r.id}?v=1`):b.textContent=`${String(Math.floor(e/6e4)).padStart(2,`0`)}:${String(Math.floor(e/1e3)%60).padStart(2,`0`)}`};e(),y=setInterval(e,1e3)}return()=>clearInterval(y)}function z(e){let t=o(),n=s(),r=E(`
    <div class="tmp">
      ${N(`reservas`)}
      <div class="container tmp-mis">
        <h1>Mis reservas</h1>
        ${t.length?`<ul class="tmp-lista" role="list">${t.map(e=>{let t=p(e.anuncioId),[n,r]=M[e.estado];return`<li><a class="tmp-item" href="#/temporal/reserva/${S(e.id)}">
            <span><strong>${S(t?.titulo||`Estadía`)}</strong><br><span class="muted">${S(t?.ubicacion.ciudad||``)} · ${S(A(e.entrada))} → ${S(A(e.salida))} · ${a(e.total)}</span></span>
            <span class="tmp-estado tmp-estado--${r}">${S(n)}</span></a></li>`}).join(``)}</ul>`:`<p class="tmp-vacio">Todavía no tienes reservas. <a href="#/temporal">Busca una estadía</a>.</p>`}
        <h2 class="tmp-h2">Mis anuncios por noches</h2>
        ${n.length?`<div class="grid-cards tmp-grid"></div>`:`<p class="tmp-vacio">No publicaste anuncios. <a href="#/temporal/publicar">Publica tu inmueble por noches</a>.</p>`}
      </div>
    </div>`);e.appendChild(r),r.querySelector(`.tmp-grid`)?.append(...n.map(D))}function B(e){let r=x[0],i=E(`
    <div class="tmp">
      ${N()}
      <div class="container tmp-pub">
        <h1>Publica tu inmueble por noches</h1>
        <p class="tmp-det-sub">Recibe el pago de tus huéspedes directo en tu billetera USDT. Publicar es gratis; Inmobo cobra al huésped una tarifa de servicio del ${k} por reserva.</p>
        ${j}
        <form class="tmp-pub-form" novalidate>
          <fieldset><legend>El espacio</legend>
            <label class="tmp-full">Título del anuncio<input name="titulo" maxlength="70" required placeholder="Ej.: Departamento con vista al Illimani" /></label>
            <label>Tipo<select name="tipo">${Object.entries(f).map(([e,t])=>`<option value="${e}">${S(t)}</option>`).join(``)}</select></label>
            <label>Ciudad<select name="ciudad">${x.map(e=>`<option>${S(e.nombre)}</option>`).join(``)}</select></label>
            <label>Zona<select name="zona">${r.zonas.map(e=>`<option>${S(e.nombre)}</option>`).join(``)}</select></label>
            <label>Huéspedes<input name="huespedes" type="number" min="1" max="16" value="2" required /></label>
            <label>Dormitorios<input name="dormitorios" type="number" min="1" max="10" value="1" required /></label>
            <label>Camas<input name="camas" type="number" min="1" max="20" value="1" required /></label>
            <label>Baños<input name="banos" type="number" min="1" max="10" value="1" required /></label>
            <label class="tmp-full">Descripción<textarea name="descripcion" rows="4" maxlength="800" required placeholder="Cuenta cómo es el lugar, el barrio y cómo es la llegada."></textarea></label>
          </fieldset>
          <fieldset><legend>Comodidades</legend>
            <div class="tmp-checks">${Object.entries(d).map(([e,t])=>`<label class="tmp-check"><input type="checkbox" name="comodidades" value="${e}" ${e===`wifi`?`checked`:``} /> ${S(t)}</label>`).join(``)}</div>
          </fieldset>
          <fieldset><legend>Precio en USDT</legend>
            <label>Precio por noche (USDT)<input name="precioNoche" type="number" min="5" max="1000" step="1" required /></label>
            <label>Limpieza (USDT, opcional)<input name="limpieza" type="number" min="0" max="200" step="1" value="0" /></label>
            <label>Noches mínimas<input name="nochesMin" type="number" min="1" max="30" value="1" required /></label>
            <p class="tmp-full tmp-ganancia muted" aria-live="polite"></p>
          </fieldset>
          <fieldset><legend>Cobro directo</legend>
            <label>Red de USDT<select name="red">${Object.entries(t).map(([e,t])=>`<option value="${e}">${S(t.nombre)}</option>`).join(``)}</select></label>
            <label class="tmp-full">Tu dirección de billetera USDT<input name="direccion" spellcheck="false" autocomplete="off" required placeholder="${S(t[`TRC-20`].ejemplo)}" /></label>
            <p class="tmp-full muted">Solo la verá el huésped que reserve, en la pantalla de pago. Verifica que la red coincida con la de tu billetera.</p>
            <label>Tu nombre<input name="nombre" autocomplete="name" required maxlength="40" /></label>
            <label>Tu celular (WhatsApp)<input name="celular" inputmode="tel" autocomplete="tel" required placeholder="7xxxxxxx" /></label>
          </fieldset>
          <label class="tmp-check tmp-acepto"><input type="checkbox" name="acepto" required /> Acepto que los huéspedes me paguen directo en USDT, que Inmobo cobra al huésped una tarifa del ${k} por reserva y que soy responsable de declarar mis ingresos según la normativa boliviana.</label>
          <p class="tmp-error" role="alert" hidden></p>
          <button class="btn btn-primary" type="submit">Publicar anuncio</button>
        </form>
      </div>
    </div>`);e.appendChild(i);let o=i.querySelector(`.tmp-pub-form`),s=o.querySelector(`.tmp-error`);return o.ciudad.addEventListener(`change`,()=>{let e=x.find(e=>e.nombre===o.ciudad.value);o.zona.innerHTML=e.zonas.map(e=>`<option>${S(e.nombre)}</option>`).join(``)}),o.red.addEventListener(`change`,()=>{o.direccion.placeholder=t[o.red.value].ejemplo}),o.precioNoche.addEventListener(`input`,()=>{let e=Number(o.precioNoche.value)||0;o.querySelector(`.tmp-ganancia`).textContent=e?`Por cada noche recibes ${a(e)} completos; el huésped paga aparte ${a(Math.round(e*m*100)/100)} de tarifa de servicio.`:``}),o.addEventListener(`submit`,e=>{e.preventDefault();let r=e=>Number(o[e].value),i=(e,t,n)=>Number.isInteger(r(e))&&r(e)>=t&&r(e)<=n,a=C(o.celular.value),c=[[`titulo`,o.titulo.value.trim().length>=10,`El título debe tener al menos 10 caracteres.`],[`huespedes`,i(`huespedes`,1,16),`Huéspedes: entre 1 y 16.`],[`dormitorios`,i(`dormitorios`,1,10),`Dormitorios: entre 1 y 10.`],[`camas`,i(`camas`,1,20),`Camas: entre 1 y 20.`],[`banos`,i(`banos`,1,10),`Baños: entre 1 y 10.`],[`descripcion`,o.descripcion.value.trim().length>=30,`La descripción debe tener al menos 30 caracteres.`],[`precioNoche`,r(`precioNoche`)>=5&&r(`precioNoche`)<=1e3,`El precio por noche debe estar entre 5 y 1.000 USDT.`],[`limpieza`,r(`limpieza`)>=0&&r(`limpieza`)<=200,`La limpieza debe estar entre 0 y 200 USDT.`],[`nochesMin`,i(`nochesMin`,1,30),`Noches mínimas: entre 1 y 30.`],[`direccion`,t[o.red.value].direccion.test(o.direccion.value.trim()),`La dirección no corresponde a la red ${t[o.red.value].nombre}.`],[`nombre`,o.nombre.value.trim().length>=2,`Ingresa tu nombre.`],[`celular`,!!a,`Ingresa un celular boliviano válido.`],[`acepto`,o.acepto.checked,`Debes aceptar las condiciones.`]];c.forEach(([e,t])=>o[e].setAttribute(`aria-invalid`,String(!t)));let l=c.find(([,e])=>!e);if(l){s.hidden=!1,s.textContent=l[2],o[l[0]].focus();return}let u=x.find(e=>e.nombre===o.ciudad.value),d=u.zonas.find(e=>e.nombre===o.zona.value)||u.zonas[0],f=n({titulo:o.titulo.value.trim(),tipo:o.tipo.value,descripcion:o.descripcion.value.trim(),ubicacion:{ciudad:u.nombre,zona:d.nombre,lat:d.lat,lng:d.lng},huespedes:r(`huespedes`),dormitorios:r(`dormitorios`),camas:r(`camas`),banos:r(`banos`),precioNoche:r(`precioNoche`),limpieza:r(`limpieza`)||0,nochesMin:r(`nochesMin`),comodidades:[...o.querySelectorAll(`[name="comodidades"]:checked`)].map(e=>e.value),anfitrion:{nombre:o.nombre.value.trim(),desde:new Date().getFullYear(),celular:a},pago:{red:o.red.value,direccion:o.direccion.value.trim()}});w(`¡Anuncio publicado!`),location.hash=`#/temporal/${f.id}`}),()=>{}}export{P as render};