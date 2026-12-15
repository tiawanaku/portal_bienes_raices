const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./viewer360-BR8K0sZz.js","./three.module-xZV5s1-i.js","./webgl-Dx_2P_es.js","./panoramaProcedural-CbPbnEP7.js","./viewer360-DEg6mxNM.css","./filmacion-DicOxPLq.js"])))=>i.map(i=>d[i]);
import{E as e,N as t,O as n,S as r,_ as i,a,b as o,c as ee,g as s,h as c,i as te,j as l,n as ne,o as re,p as ie,r as ae,s as u,t as oe,u as d,w as se}from"./ui-CFXoyjZ1.js";import{createMapa as ce}from"./mapa-CGG9oLdy.js";import{abrirAgendarVisita as le}from"./visitaModal-CsCovwOb.js";import{n as ue}from"./webgl-Dx_2P_es.js";import{t as f}from"./index-CKnTVPOu.js";var p=()=>f(()=>import(`./viewer360-BR8K0sZz.js`),__vite__mapDeps([0,1,2,3,4]),import.meta.url),de=()=>f(()=>import(`./filmacion-DicOxPLq.js`),__vite__mapDeps([5,3,2]),import.meta.url),fe={particular:`Particular`,inmobiliaria:`Inmobiliaria`,constructora:`Constructora`,banco:`Entidad financiera`,juzgado:`Juzgado`},m=(e,t=0)=>new Intl.NumberFormat(`es-BO`,{maximumFractionDigits:t}).format(e),h=e=>`$us ${m(e)}`,g=e=>`Bs ${m(e)}`,pe=e=>String(e??``).replace(/\D/g,``),me=e=>[...String(e)].reduce((e,t)=>e*31+t.charCodeAt(0)>>>0,7);function he(e){return e.tipo===`terreno`?[`Acceso`,`Terreno`,`Vista panorámica`]:e.tipo===`local`||e.tipo===`oficina`?[`Ingreso`,`Ambiente principal`,`Baño`]:[`Ingreso`,`Sala`,`Cocina`,`Dormitorio`,`Baño`]}function ge(e){e.innerHTML=`
    <section class="container section prop-nodisp">
      <h1>Este inmueble ya no está disponible</h1>
      <p class="muted">Puede que el aviso haya sido retirado o que el enlace esté incompleto.</p>
      <a class="btn btn-primary" href="#/buscar">Buscar otros inmuebles en el mapa</a>
    </section>`}function _e(e){let t=l(e.precio);return r({operacion:e.operacion}).filter(t=>t.id!==e.id).map(n=>{let r=Math.abs(l(n.precio)-t)/(t||1);return{x:n,score:(n.ubicacion.ciudad===e.ubicacion.ciudad?4:0)+(n.tipo===e.tipo?3:0)+(r<=.3?2:0),dif:r}}).filter(e=>e.score>=4).sort((e,t)=>t.score-e.score||e.dif-t.dif).slice(0,4).map(e=>e.x)}function _(r,{path:f}){let _=f?.[0],v=_?n(_):null;if(!v){ge(r);return}let ve=document.title;document.title=`${v.titulo} · Inmobo.bo`;let y=v.caracteristicas||{},b=v.media?.fotos?.length?v.media.fotos:[c(v,960,640)],x=v.media?.panoramas360??[],S=v.media?.videos??[],C=v.operacion===`remate`&&v.remate,ye=v.operacion===`proyecto`&&v.proyecto,be=ye?se(v.proyecto.constructoraId):null,w=v.publicador?.telefono??``,T=pe(w).length>=8,E=me(v.id),D=ue(),O=window.matchMedia(`(max-width: 768px)`),xe=y.m2Construidos||y.m2Terreno||0,k=``;v.operacion===`venta`||v.operacion===`proyecto`||v.operacion===`remate`?xe&&(k=`${h(l(v.precio)/xe)} / m² ${y.m2Construidos?`construido`:`de terreno`}`):v.operacion===`alquiler`?k=`Alquiler ${v.precio.periodo?`por ${a(v.precio.periodo)}`:`mensual`}`:v.operacion===`anticretico`&&(k=`Monto único que se devuelve al terminar el contrato`);let A=``;if([`venta`,`proyecto`,`remate`].includes(v.operacion)){let e=C?v.remate.precioBase:v.precio.monto,t=C?`USD`:v.precio.moneda;A=`<a class="btn btn-sm" href="#/herramientas?h=credito&precio=${encodeURIComponent(e)}&moneda=${encodeURIComponent(t)}">🏦 Simular crédito</a>`}else v.operacion===`anticretico`?A=`<a class="btn btn-sm" href="#/herramientas?h=anticretico&monto=${encodeURIComponent(Math.round(l(v.precio)))}">⚖️ Calcular anticrético</a>`:v.operacion===`alquiler`&&(A=`<a class="btn btn-sm" href="#/herramientas?h=conversor">💱 Convertir Bs ⇄ $us</a>`);let Se=[y.dormitorios?[`Dormitorios`,m(y.dormitorios)]:null,y.banos?[`Baños`,m(y.banos)]:null,y.m2Construidos?[`Superficie construida`,`${m(y.m2Construidos)} m²`]:null,y.m2Terreno?[`Superficie de terreno`,`${m(y.m2Terreno)} m²`]:null,v.tipo===`terreno`?null:[`Parqueos`,y.parqueos?m(y.parqueos):`Sin parqueo`],v.tipo!==`terreno`&&y.antiguedad!=null?[`Antigüedad`,y.antiguedad===0?`A estrenar`:`${m(y.antiguedad)} ${y.antiguedad===1?`año`:`años`}`]:null,[`Tipo`,ne[v.tipo]||v.tipo],[`Operación`,oe[v.operacion]||v.operacion]].filter(Boolean),j=v.documentacion,Ce=e=>!j||e===void 0?{cls:`pendiente`,txt:`A confirmar con el propietario`}:e?{cls:`si`,txt:`Declarado por el propietario`}:{cls:`no`,txt:`No declarado · consúltalo con el propietario`},we=[[`Folio real en Derechos Reales`,j?.folioReal,j?.folioReal&&j?.numeroFolio?`N.º ${j.numeroFolio}`:``],[`Plano aprobado por el municipio`,j?.planoAprobado,``],[`Impuestos al día`,j?.impuestosAlDia,``],[`Sin gravámenes ni hipotecas`,void 0,``]],M=[{id:`fotos`,label:`Fotos`}];x.length&&M.push({id:`360`,label:`Tour 360°`}),S.length&&M.push({id:`video`,label:`Video`});let N=e().includes(v.id),P=v.ubicacion||{},F=d(`
    <article class="prop">
      <div class="container">
        <nav class="prop-migas" aria-label="Ruta de navegación">
          <a href="#/">Inicio</a> <span aria-hidden="true">›</span>
          <a href="#/buscar?ciudad=${encodeURIComponent(P.ciudad??``)}">${a(P.ciudad)}</a> <span aria-hidden="true">›</span>
          <a href="#/buscar?ciudad=${encodeURIComponent(P.ciudad??``)}&tipo=${encodeURIComponent(v.tipo)}">${a(ne[v.tipo]||v.tipo)}</a> <span aria-hidden="true">›</span>
          <span aria-current="page">${a(v.titulo)}</span>
        </nav>

        <header class="prop-cabecera">
          <div class="prop-cabecera-info">
            <div class="prop-badges">${ae(v)}</div>
            <h1 class="prop-titulo">${a(v.titulo)}</h1>
            <p class="prop-ubic muted">📍 ${a(P.zona)}, ${a(P.ciudad)} · ${a(P.departamento)}</p>
          </div>
          <div class="prop-cabecera-acciones">
            <button type="button" class="btn btn-sm prop-fav ${N?`on`:``}" aria-pressed="${N}">
              <span aria-hidden="true">${N?`♥`:`♡`}</span> <span class="prop-fav-txt">${N?`Guardado`:`Guardar`}</span>
            </button>
            <button type="button" class="btn btn-sm prop-compartir"><span aria-hidden="true">↗</span> Compartir</button>
          </div>
        </header>

        <section class="prop-media" aria-label="Fotos, tour y video">
          <div class="prop-tabs" role="tablist" aria-label="Medios del inmueble" ${M.length<2?`hidden`:``}>
            ${M.map((e,t)=>`<button type="button" role="tab" id="prop-tab-${e.id}" aria-controls="prop-panel-${e.id}" aria-selected="${t===0}" tabindex="${t===0?0:-1}" data-tab="${e.id}">${e.label}</button>`).join(``)}
          </div>
          <div class="prop-panel" role="tabpanel" id="prop-panel-fotos" aria-labelledby="prop-tab-fotos" tabindex="0">
            <div class="prop-galeria">
              <img class="prop-galeria-img" src="${a(b[0])}" alt="Foto 1 de ${b.length}: ${a(v.titulo)}" width="960" height="640" />
              ${b.length>1?`
                <button type="button" class="prop-galeria-nav prev" aria-label="Foto anterior">‹</button>
                <button type="button" class="prop-galeria-nav next" aria-label="Foto siguiente">›</button>
                <span class="prop-galeria-cont" aria-live="polite">1 / ${b.length}</span>`:``}
            </div>
            ${b.length>1?`<div class="prop-miniaturas">${b.map((e,t)=>`<button type="button" data-foto="${t}" aria-label="Ver foto ${t+1}" aria-pressed="${t===0}"><img src="${a(e)}" alt="" loading="lazy" /></button>`).join(``)}</div>`:``}
          </div>
          ${x.length?`
          <div class="prop-panel" role="tabpanel" id="prop-panel-360" aria-labelledby="prop-tab-360" hidden>
            <div class="prop-ambientes" role="group" aria-label="Ambientes del tour">
              ${x.map((e,t)=>`<button type="button" class="chip" data-amb="${t}" aria-pressed="${t===0}">${a(e.titulo||`Ambiente ${t+1}`)}</button>`).join(``)}
            </div>
            <div class="prop-visor" aria-label="Tour 360°"></div>
            <p class="prop-ayuda muted">Arrastra para mirar alrededor, usa la rueda o pellizca para acercar y las flechas del teclado para girar. Toca la flecha de la puerta para pasar al siguiente ambiente.</p>
          </div>`:``}
          ${S.length?`
          <div class="prop-panel" role="tabpanel" id="prop-panel-video" aria-labelledby="prop-tab-video" hidden>
            <div class="prop-video-barra">
              ${S.length>1?`<div class="prop-video-lista" role="group" aria-label="Videos">${S.map((e,t)=>`<button type="button" class="chip" data-video="${t}" aria-pressed="${t===0}">${a(e.titulo||`Video ${t+1}`)}</button>`).join(``)}</div>`:`<span class="prop-video-titulo">${a(S[0].titulo||`Recorrido`)}</span>`}
              <div class="prop-video-ctrl">
                <button type="button" class="btn btn-sm prop-video-play" hidden><span aria-hidden="true">▶</span> <span>Reproducir</span></button>
                ${D?`<button type="button" class="btn btn-sm prop-video-360" aria-pressed="false">🌐 Ver en 360°</button>`:``}
              </div>
            </div>
            <div class="prop-video-escena"></div>
          </div>`:``}
        </section>

        <div class="prop-layout">
          <div class="prop-main">
            <section class="prop-bloque prop-precio" aria-label="Precio">
              <div class="prop-precio-monto">${a(u(v.precio))}</div>
              <div class="prop-precio-alt muted">${a(ee(v.precio))} <span class="prop-tc">(TC ${m(o,2)})</span></div>
              ${k?`<div class="prop-precio-nota">${k}</div>`:``}
              ${A?`<div class="prop-precio-herr">${A}</div>`:``}
            </section>

            <section class="prop-bloque" aria-labelledby="prop-h-caract">
              <h2 id="prop-h-caract">Características</h2>
              <dl class="prop-caract">
                ${Se.map(([e,t])=>`<div><dt>${a(e)}</dt><dd>${a(t)}</dd></div>`).join(``)}
              </dl>
              ${y.amenities?.length?`
                <h3>Comodidades</h3>
                <ul class="prop-amenities">${y.amenities.map(e=>`<li>✓ ${a(e)}</li>`).join(``)}</ul>`:``}
            </section>

            ${C?`
            <section class="prop-bloque prop-remate" aria-labelledby="prop-h-remate">
              <div class="prop-remate-cab">
                <span class="badge badge-remate">Remate ${a(v.remate.tipoRemate||``)}</span>
                <h2 id="prop-h-remate">Datos del remate</h2>
              </div>
              <p class="prop-remate-cuenta" aria-live="polite"></p>
              <dl class="prop-remate-datos">
                <div><dt>Fecha y hora</dt><dd>${a(re(v.remate.fecha,{dateStyle:`full`,timeStyle:`short`}))}</dd></div>
                <div><dt>${v.remate.tipoRemate===`bancario`?`Entidad`:`Juzgado`}</dt><dd>${a(v.remate.entidad)}</dd></div>
                <div><dt>Expediente</dt><dd>${a(v.remate.expediente)}</dd></div>
                <div><dt>Precio base</dt><dd><strong>${h(v.remate.precioBase)}</strong> <span class="muted">≈ ${g(v.remate.precioBase*o)}</span></dd></div>
                <div><dt>Garantía (${m(v.remate.garantia)} %)</dt><dd><strong>${h(v.remate.garantia/100*v.remate.precioBase)}</strong> <span class="muted">≈ ${g(v.remate.garantia/100*v.remate.precioBase*o)}</span></dd></div>
                <div><dt>Precio referencial</dt><dd><s>${a(u(v.precio))}</s> <span class="prop-remate-desc">−${m(100-v.remate.precioBase/(l(v.precio)||1)*100)} %</span></dd></div>
              </dl>
              <h3>Requisitos para participar</h3>
              <ul class="prop-checklist">
                <li>Cédula de identidad vigente.</li>
                <li>Depósito de la garantía en la cuenta del juzgado o de la entidad.</li>
                <li>Inscripción como postor antes de la hora indicada.</li>
                <li>Revisión del expediente y del folio real del inmueble.</li>
              </ul>
              <p class="prop-aviso" role="note">Información referencial. Verifique los datos en el juzgado o la entidad financiera antes de participar.</p>
            </section>`:``}

            ${ye?`
            <section class="prop-bloque prop-proyecto" aria-labelledby="prop-h-proy" style="--constructora:${a(be?.color||`#2463b3`)}">
              <h2 id="prop-h-proy">Proyecto de ${a(be?.nombre||v.publicador?.nombre||`constructora`)}</h2>
              <dl class="prop-caract">
                <div><dt>Etapa</dt><dd>${a(v.proyecto.etapa)}</dd></div>
                <div><dt>Entrega</dt><dd>${a(v.proyecto.entrega)}</dd></div>
                ${v.proyecto.pisos?`<div><dt>Pisos</dt><dd>${m(v.proyecto.pisos)}</dd></div>`:``}
              </dl>
              <div class="prop-avance">
                <div class="prop-avance-txt"><span>Avance de obra</span><strong>${m(v.proyecto.avanceObra)} %</strong></div>
                <div class="prop-avance-barra" role="progressbar" aria-label="Avance de obra" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Number(v.proyecto.avanceObra)||0}"><span style="width:${Math.max(0,Math.min(100,Number(v.proyecto.avanceObra)||0))}%"></span></div>
              </div>
              ${v.proyecto.tipologias?.length?`
              <div class="prop-tabla-wrap">
                <table class="prop-tabla">
                  <caption class="muted">Tipologías disponibles (precios desde)</caption>
                  <thead><tr><th scope="col">Tipología</th><th scope="col">Superficie</th><th scope="col">Desde</th></tr></thead>
                  <tbody>${v.proyecto.tipologias.map(e=>`<tr><th scope="row">${a(e.nombre)}</th><td>${m(e.m2)} m²</td><td>${h(e.desde)}<br><span class="muted">≈ ${g(e.desde*o)}</span></td></tr>`).join(``)}</tbody>
                </table>
              </div>`:``}
              <a class="btn btn-sm btn-primary" href="#/constructora/${encodeURIComponent(v.proyecto.constructoraId)}?proyecto=${encodeURIComponent(v.id)}">Ver el edificio en 3D y sus unidades</a>
            </section>`:``}

            <section class="prop-bloque" aria-labelledby="prop-h-desc">
              <h2 id="prop-h-desc">Descripción</h2>
              <p class="prop-desc">${a(v.descripcion)}</p>
              ${v.fechaPublicacion?`<p class="muted prop-fecha">Publicado el ${a(re(v.fechaPublicacion,{dateStyle:`long`}))} · Código ${a(v.id)}</p>`:``}
            </section>

            <section class="prop-bloque" aria-labelledby="prop-h-doc">
              <h2 id="prop-h-doc">Documentación</h2>
              <ul class="prop-doc">
                ${we.map(([e,t,n])=>{let r=Ce(t);return`<li class="prop-doc-${r.cls}"><span class="prop-doc-k">${a(e)}${n?` <span class="muted">(${a(n)})</span>`:``}</span><span class="prop-doc-v">${a(r.txt)}</span></li>`}).join(``)}
              </ul>
              ${v.operacion===`anticretico`?`<p class="prop-aviso" role="note"><strong>Anticrético:</strong> exija que el contrato de anticrético se registre en Derechos Reales.</p>`:``}
              <p class="muted prop-doc-nota">Inmobo.bo no verifica documentos. Antes de pagar o firmar, revisa el folio real en Derechos Reales.</p>
            </section>

            <section class="prop-bloque" aria-labelledby="prop-h-ubic">
              <h2 id="prop-h-ubic">Ubicación</h2>
              <p>${a(P.direccion)}, ${a(P.zona)} · ${a(P.ciudad)}, ${a(P.departamento)}</p>
              <div class="prop-minimapa-wrap">
                <div class="prop-minimapa" aria-label="Mapa de ubicación del inmueble"></div>
                <button type="button" class="prop-minimapa-activar" hidden>Toca para mover el mapa</button>
              </div>
              <a class="btn btn-sm" href="#/buscar?ciudad=${encodeURIComponent(P.ciudad??``)}&q=${encodeURIComponent(P.zona??``)}">Ver más inmuebles en ${a(P.zona)}</a>
            </section>
          </div>

          <aside class="prop-aside" aria-label="Contacto">
            <div class="prop-bloque prop-publicador">
              <div class="prop-pub-cab">
                <span class="prop-pub-avatar" aria-hidden="true">${a((v.publicador?.nombre||`?`).trim().charAt(0).toUpperCase())}</span>
                <div>
                  <div class="prop-pub-nombre">${a(v.publicador?.nombre||`Publicador`)}</div>
                  <div class="muted prop-pub-tipo">${a(fe[v.publicador?.tipo]||`Particular`)}</div>
                </div>
              </div>
              <div class="prop-pub-precio"><strong>${a(u(v.precio))}</strong> <span class="muted">${a(ee(v.precio))}</span></div>
              ${C?`
                ${T?`<a class="btn btn-primary prop-pub-btn" href="${a(i(w,`Hola, consulto por el remate ${v.remate.expediente} de "${v.titulo}" (Inmobo.bo #${v.id})`))}" target="_blank" rel="noopener">Consultar al juzgado / entidad</a>`:`<button type="button" class="btn btn-primary prop-pub-btn prop-consultar" aria-expanded="false" aria-controls="prop-contacto">Consultar al juzgado / entidad</button>`}
                <div id="prop-contacto" class="prop-contacto" ${T?``:`hidden`}>
                  <p><strong>${a(v.remate.entidad)}</strong><br>Expediente ${a(v.remate.expediente)}</p>
                  ${w?`<p>Teléfono: <a href="tel:${a(pe(w))}">${a(w)}</a></p>`:`<p class="muted">Acércate a la secretaría del juzgado con el número de expediente para revisar el caso.</p>`}
                </div>`:`
                ${T?`<a class="btn btn-secondary prop-pub-btn" href="${a(i(w,`Hola, me interesa "${v.titulo}" (Inmobo.bo #${v.id})`))}" target="_blank" rel="noopener"><span aria-hidden="true">💬</span> Escribir por WhatsApp</a>`:``}
                <button type="button" class="btn btn-primary prop-pub-btn prop-agendar"><span aria-hidden="true">📅</span> Agendar visita</button>`}
              <button type="button" class="btn prop-pub-btn prop-fav ${N?`on`:``}" aria-pressed="${N}">
                <span aria-hidden="true">${N?`♥`:`♡`}</span> <span class="prop-fav-txt">${N?`Guardado`:`Guardar`}</span>
              </button>
              <a class="prop-creadores" href="#/creadores?inmueble=${encodeURIComponent(v.id)}">¿Creas contenido en TikTok? Promociona este inmueble y gana tokens</a>
            </div>
          </aside>
        </div>

        <section class="prop-similares" aria-labelledby="prop-h-sim" hidden>
          <h2 id="prop-h-sim">Inmuebles similares</h2>
          <div class="grid-cards prop-similares-grid"></div>
        </section>
      </div>
    </article>`);r.appendChild(F);let I=e=>F.querySelector(e),L=e=>[...F.querySelectorAll(e)],R=[],Te=e=>L(`.prop-fav`).forEach(t=>{t.classList.toggle(`on`,e),t.setAttribute(`aria-pressed`,String(e)),t.querySelector(`[aria-hidden]`).textContent=e?`♥`:`♡`,t.querySelector(`.prop-fav-txt`).textContent=e?`Guardado`:`Guardar`});L(`.prop-fav`).forEach(e=>e.addEventListener(`click`,()=>{let e=t(v.id);Te(e),s(e?`Guardado en tus favoritos`:`Quitado de tus favoritos`)})),I(`.prop-compartir`).addEventListener(`click`,async()=>{let e=location.href,t=`${v.titulo} — ${u(v.precio)} en Inmobo.bo`;if(navigator.share)try{await navigator.share({title:v.titulo,text:t,url:e});return}catch(e){if(e?.name===`AbortError`)return}try{await navigator.clipboard.writeText(e),s(`Enlace copiado. ¡Compártelo por WhatsApp!`)}catch{window.open(`https://wa.me/?text=${encodeURIComponent(`${t} ${e}`)}`,`_blank`,`noopener`)}}),I(`.prop-agendar`)?.addEventListener(`click`,()=>le(v));let Ee=I(`.prop-consultar`);if(Ee?.addEventListener(`click`,()=>{let e=I(`#prop-contacto`);e.hidden=!e.hidden,Ee.setAttribute(`aria-expanded`,String(!e.hidden))}),C){let e=I(`.prop-remate-cuenta`),t=()=>{let t=te(v.remate.fecha);return e.textContent=t.vencido?`Remate realizado`:t.texto,e.classList.toggle(`vencido`,t.vencido),t.vencido};if(!t()){let e=setInterval(()=>{t()&&clearInterval(e)},6e4);R.push(()=>clearInterval(e))}}if(b.length>1){let e=0,t=I(`.prop-galeria-img`),n=n=>{e=(n+b.length)%b.length,t.src=b[e],t.alt=`Foto ${e+1} de ${b.length}: ${v.titulo}`,I(`.prop-galeria-cont`).textContent=`${e+1} / ${b.length}`,L(`[data-foto]`).forEach(t=>t.setAttribute(`aria-pressed`,String(Number(t.dataset.foto)===e)))};I(`.prop-galeria-nav.prev`).addEventListener(`click`,()=>n(e-1)),I(`.prop-galeria-nav.next`).addEventListener(`click`,()=>n(e+1)),I(`.prop-miniaturas`).addEventListener(`click`,e=>{let t=e.target.closest(`[data-foto]`);t&&n(Number(t.dataset.foto))}),I(`#prop-panel-fotos`).addEventListener(`keydown`,t=>{t.key===`ArrowLeft`&&n(e-1),t.key===`ArrowRight`&&n(e+1)})}let z=null,B=null,V=0,H=0,U=0,W=!1;function G(){V++;try{z?.dispose()}catch(e){console.error(e)}try{B?.dispose()}catch(e){console.error(e)}z=null,B=null,F.querySelectorAll(`.prop-panel video`).forEach(e=>{e.pause()});let e=I(`.prop-visor`);e&&e.replaceChildren();let t=I(`.prop-video-escena`);t&&t.replaceChildren()}let K=e=>{let t=x[e]||{};return{titulo:t.titulo||`Ambiente ${e+1}`,seed:t.seed??E+e,url:t.url}};function De(e){H=(e+x.length)%x.length,L(`[data-amb]`).forEach(e=>e.setAttribute(`aria-pressed`,String(Number(e.dataset.amb)===H)))}async function Oe(){let e=++V,t=I(`.prop-visor`);t.replaceChildren(d(`<div class="prop-cargando" role="status">Cargando tour 360°…</div>`));try{let{createViewer360:n}=await p();if(e!==V)return;t.replaceChildren(),z=n(t,{panorama:K(H),onHotspot:()=>{De(H+1),z?.setPanorama(K(H))}})}catch(n){console.error(n),e===V&&t.replaceChildren(d(`<div class="prop-cargando">No pudimos cargar el tour 360°. Intenta de nuevo más tarde.</div>`))}}I(`.prop-ambientes`)?.addEventListener(`click`,e=>{let t=e.target.closest(`[data-amb]`);t&&(De(Number(t.dataset.amb)),z?.setPanorama(K(H)))});let q=I(`.prop-video-play`),J=I(`.prop-video-360`);function Y(e){q&&(q.querySelector(`[aria-hidden]`).textContent=e?`❚❚`:`▶`,q.querySelector(`span:last-child`).textContent=e?`Pausa`:`Reproducir`,q.setAttribute(`aria-pressed`,String(e)))}async function X(){let e=++V,t=S[U]||{},n=I(`.prop-video-escena`);if(q.hidden=!0,J&&(J.setAttribute(`aria-pressed`,String(W)),J.textContent=W?`▭ Ver normal`:`🌐 Ver en 360°`),n.classList.toggle(`es-360`,W),t.url&&!W){let e=d(`<video class="prop-video" controls playsinline preload="metadata" poster="${a(c(v,960,640))}"></video>`);e.src=t.url,e.setAttribute(`aria-label`,t.titulo||`Video del inmueble`),n.replaceChildren(e)}else if(t.url&&W){n.replaceChildren(d(`<div class="prop-cargando" role="status">Cargando video 360°…</div>`));try{let{createViewer360:r}=await p();if(e!==V)return;n.replaceChildren(),z=r(n,{panorama:{titulo:t.titulo||`Video 360°`,videoUrl:t.url}})}catch(t){console.error(t),e===V&&n.replaceChildren(d(`<div class="prop-cargando">No pudimos cargar el video 360°.</div>`))}}else{n.replaceChildren(d(`<div class="prop-cargando" role="status">Preparando la filmación…</div>`));try{let{createFilmacion:r}=await de();if(e!==V)return;let i=x.length?x.map((e,t)=>e.titulo||`Ambiente ${t+1}`):he(v);B=r({seed:E+U,ambientes:i});let a=B.video;if(a.muted=!0,a.playsInline=!0,a.classList.add(`prop-video`),a.setAttribute(`aria-label`,`${t.titulo||`Recorrido`} de ${v.titulo} (filmación sin sonido)`),W&&B.streamSoportado!==!1){let{createViewer360:r}=await p();if(e!==V)return;n.replaceChildren(),await Promise.resolve(B.play()).catch(()=>{}),z=r(n,{panorama:{titulo:t.titulo||`Recorrido 360°`,videoEl:a}}),Y(!0)}else B.streamSoportado===!1&&B.canvas?(B.canvas.classList.add(`prop-video`),B.canvas.setAttribute(`role`,`img`),B.canvas.setAttribute(`aria-label`,a.getAttribute(`aria-label`)),n.replaceChildren(B.canvas),Y(!1)):(a.poster=c(v,960,640),n.replaceChildren(a),Y(!1));q.hidden=!1}catch(t){console.error(t),e===V&&n.replaceChildren(d(`<div class="prop-cargando">No pudimos preparar la filmación.</div>`))}}}q?.addEventListener(`click`,async()=>{B&&(q.getAttribute(`aria-pressed`)===`true`?(B.pause(),Y(!1)):(await Promise.resolve(B.play()).catch(()=>{}),Y(!0)))}),J?.addEventListener(`click`,()=>{W=!W,G(),X()}),I(`.prop-video-lista`)?.addEventListener(`click`,e=>{let t=e.target.closest(`[data-video]`);t&&(U=Number(t.dataset.video),L(`[data-video]`).forEach(e=>e.setAttribute(`aria-pressed`,String(e===t))),W=S[U]?.tipo===`360`&&D,G(),X())});let Z=L(`[role="tab"]`);function ke(e,t=!1){G(),Z.forEach(n=>{let r=n.dataset.tab===e;n.setAttribute(`aria-selected`,String(r)),n.tabIndex=r?0:-1,r&&t&&n.focus()}),L(`.prop-panel`).forEach(t=>{t.hidden=t.id!==`prop-panel-${e}`}),e===`360`&&Oe(),e===`video`&&(W=S[U]?.tipo===`360`&&D,X())}I(`.prop-tabs`).addEventListener(`click`,e=>{let t=e.target.closest(`[role="tab"]`);t&&t.getAttribute(`aria-selected`)!==`true`&&ke(t.dataset.tab)}),I(`.prop-tabs`).addEventListener(`keydown`,e=>{let t=Z.indexOf(document.activeElement);if(t<0)return;let n=null;e.key===`ArrowRight`&&(n=(t+1)%Z.length),e.key===`ArrowLeft`&&(n=(t-1+Z.length)%Z.length),e.key===`Home`&&(n=0),e.key===`End`&&(n=Z.length-1),n!==null&&(e.preventDefault(),ke(Z[n].dataset.tab,!0))});let Ae=()=>{document.hidden&&B&&(B.pause(),Y(!1))};document.addEventListener(`visibilitychange`,Ae),R.push(()=>document.removeEventListener(`visibilitychange`,Ae));let Q=null;if(Number.isFinite(P.lat)&&Number.isFinite(P.lng)){let e=I(`.prop-minimapa`);Q=ce(e,{centro:{lat:P.lat,lng:P.lng},zoom:15,propiedades:[v],agrupar:!1,basemap:v.tipo===`terreno`?`satelite`:`calles`,leaflet:{scrollWheelZoom:!1}});let t=I(`.prop-minimapa-activar`),n=()=>{O.matches?(Q.map.dragging.disable(),Q.map.touchZoom.disable(),t.hidden=!1):(Q.map.dragging.enable(),Q.map.touchZoom.enable(),t.hidden=!0)};n(),t.addEventListener(`click`,()=>{Q.map.dragging.enable(),Q.map.touchZoom.enable(),t.hidden=!0}),O.addEventListener(`change`,n),R.push(()=>O.removeEventListener(`change`,n))}let $=_e(v);if($.length){let e=I(`.prop-similares-grid`);$.forEach(t=>e.appendChild(ie(t))),I(`.prop-similares`).hidden=!1}return()=>{G(),R.forEach(e=>{try{e()}catch(e){console.error(e)}}),Q?.dispose(),document.title=ve}}export{_ as render};