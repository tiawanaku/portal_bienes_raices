import{_ as e,a as t,d as n,f as r,g as i,o as a,u as o,x as s}from"./ui-CFXoyjZ1.js";var c={manana:{etiqueta:`Mañana`,horas:[`09:00`,`09:30`,`10:00`,`10:30`,`11:00`,`11:30`,`12:00`]},tarde:{etiqueta:`Tarde`,horas:[`14:00`,`14:30`,`15:00`,`15:30`,`16:00`,`16:30`,`17:00`,`17:30`,`18:00`]}},l=30,u=e=>`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`;function d(e){let t=new Date;return t.setHours(0,0,0,0),t.setDate(t.getDate()+e),t}function f(e,t){let[n,r,i]=e.split(`-`).map(Number),[a,o]=t.split(`:`).map(Number);return new Date(n,r-1,i,a,o)}var p=0;function m(m){if(!m)return;let h=`visita-${++p}`,g=document.activeElement,_=(m.media?.panoramas360?.length??0)>0,v=u(d(1)),y=u(d(l)),b=String(m.publicador?.telefono??``).replace(/\D/g,``).length>=8,x=e=>c[e].horas.map(e=>`<option value="${e}">${e}</option>`).join(``),S=o(`
    <div class="visita">
      <h2 id="${h}-titulo" class="visita-titulo">Agendar visita</h2>
      <p class="visita-sub muted">${t(m.titulo)} · ${t(m.ubicacion?.zona??``)}, ${t(m.ubicacion?.ciudad??``)}</p>
      <form class="visita-form" novalidate>
        <div class="field">
          <label for="${h}-nombre">Nombre completo</label>
          <input id="${h}-nombre" name="nombre" autocomplete="name" maxlength="80" required aria-describedby="${h}-nombre-err" />
          <p class="visita-error" id="${h}-nombre-err" aria-live="polite"></p>
        </div>
        <div class="field">
          <label for="${h}-cel">Celular</label>
          <input id="${h}-cel" name="celular" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="7xxxxxxx" maxlength="16" required aria-describedby="${h}-cel-ayuda ${h}-cel-err" />
          <p class="visita-ayuda muted" id="${h}-cel-ayuda">8 dígitos, empieza con 6 o 7. Te confirmarán por WhatsApp.</p>
          <p class="visita-error" id="${h}-cel-err" aria-live="polite"></p>
        </div>
        <div class="visita-fila">
          <div class="field">
            <label for="${h}-fecha">Fecha</label>
            <input id="${h}-fecha" name="fecha" type="date" min="${v}" max="${y}" value="${v}" required aria-describedby="${h}-fecha-err" />
            <p class="visita-error" id="${h}-fecha-err" aria-live="polite"></p>
          </div>
          <div class="field">
            <label for="${h}-hora">Hora</label>
            <select id="${h}-hora" name="hora" aria-describedby="${h}-hora-err">${x(`manana`)}</select>
            <p class="visita-error" id="${h}-hora-err" aria-live="polite"></p>
          </div>
        </div>
        <fieldset class="field visita-grupo">
          <legend>Franja horaria</legend>
          <div class="visita-opciones">
            <label class="visita-opcion"><input type="radio" name="franja" value="manana" checked /> Mañana <span class="muted">(9:00–12:00)</span></label>
            <label class="visita-opcion"><input type="radio" name="franja" value="tarde" /> Tarde <span class="muted">(14:00–18:00)</span></label>
          </div>
        </fieldset>
        <fieldset class="field visita-grupo">
          <legend>Modalidad</legend>
          <div class="visita-opciones">
            <label class="visita-opcion"><input type="radio" name="modalidad" value="presencial" checked /> Presencial</label>
            <label class="visita-opcion"><input type="radio" name="modalidad" value="videollamada" /> Virtual (videollamada)</label>
            ${_?`<label class="visita-opcion"><input type="radio" name="modalidad" value="tour360" /> Tour 360° guiado</label>`:``}
          </div>
        </fieldset>
        <div class="visita-acciones">
          <button type="button" class="btn visita-cancelar">Cancelar</button>
          <button type="submit" class="btn btn-primary">Solicitar visita</button>
        </div>
      </form>
    </div>`),{el:C,close:w}=r(S,{onClose:()=>{C.removeEventListener(`keydown`,T),g&&document.contains(g)&&g.focus?.()}});C.classList.add(`visita-modal`),C.parentElement.setAttribute(`aria-labelledby`,`${h}-titulo`);let T=e=>{if(e.key!==`Tab`)return;let t=[...C.querySelectorAll(`a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex="0"]`)].filter(e=>e.offsetParent!==null);if(!t.length)return;let[n,r]=[t[0],t[t.length-1]];e.shiftKey&&document.activeElement===n?(e.preventDefault(),r.focus()):!e.shiftKey&&document.activeElement===r&&(e.preventDefault(),n.focus())};C.addEventListener(`keydown`,T);let E=C.querySelector(`.visita-form`),D=e=>E.elements[e];D(`nombre`).focus(),E.addEventListener(`change`,e=>{e.target.name===`franja`&&(D(`hora`).innerHTML=x(e.target.value))}),C.querySelector(`.visita-cancelar`).addEventListener(`click`,w);function O(e,t,n){let r=C.querySelector(`#${t}`);return r.textContent=n||``,n?e.setAttribute(`aria-invalid`,`true`):e.removeAttribute(`aria-invalid`),!n}E.addEventListener(`input`,e=>{e.target.getAttribute(`aria-invalid`)===`true`&&((e.target.getAttribute(`aria-describedby`)||``).split(` `).filter(e=>e.endsWith(`-err`)).forEach(e=>{C.querySelector(`#${e}`).textContent=``}),e.target.removeAttribute(`aria-invalid`))}),E.addEventListener(`submit`,r=>{r.preventDefault();let c=D(`nombre`).value.trim().replace(/\s+/g,` `),u=n(D(`celular`).value),d=D(`fecha`).value,p=D(`hora`).value,g=d&&p?f(d,p):null,_=new Date,x=``;if(!d||!g||Number.isNaN(g.getTime())?x=`Elige la fecha de la visita.`:g<=_?x=`La fecha y hora no pueden estar en el pasado.`:d<v?x=`Las visitas se agendan desde mañana.`:d>y&&(x=`Puedes agendar hasta ${l} días adelante.`),[O(D(`nombre`),`${h}-nombre-err`,c.length<3?`Escribe tu nombre (mínimo 3 letras).`:``),O(D(`celular`),`${h}-cel-err`,u?``:`Ingresa un celular boliviano válido: 8 dígitos que empiezan con 6 o 7.`),O(D(`fecha`),`${h}-fecha-err`,x)].includes(!1)){E.querySelector(`[aria-invalid="true"]`)?.focus();return}let C=E.elements.modalidad.value;s({propiedadId:m.id,nombre:c,telefono:u,fecha:g.toISOString(),modalidad:C});let T=a(g.toISOString(),{dateStyle:`full`,timeStyle:`short`});i(`Visita solicitada para el ${T}`);let k={presencial:`Presencial`,videollamada:`Virtual (videollamada)`,tour360:`Tour 360° guiado`}[C],A=`Hola, agendé una visita para el ${T} vía Inmobo.bo (${k}) para "${m.titulo}" (#${m.id}).`,j=o(`
      <div class="visita visita-ok" role="status">
        <div class="visita-ok-icono" aria-hidden="true">✓</div>
        <h2 id="${h}-titulo" class="visita-titulo" tabindex="-1">¡Visita solicitada!</h2>
        <p>Pediste una visita <strong>${t(k.toLowerCase())}</strong> para el <strong>${t(T)}</strong></p>
        <p class="muted">${t(m.publicador?.nombre??`El publicador`)} te confirmará al ${t(u)}. Para acelerar, avísale por WhatsApp.</p>
        <div class="visita-acciones">
          <button type="button" class="btn visita-cerrar">Cerrar</button>
          ${b?`<a class="btn btn-secondary" href="${t(e(m.publicador.telefono,A))}" target="_blank" rel="noopener">Avisar por WhatsApp</a>`:``}
        </div>
      </div>`);S.replaceWith(j),j.querySelector(`.visita-cerrar`).addEventListener(`click`,w),j.querySelector(`.visita-titulo`).focus()})}export{m as abrirAgendarVisita};