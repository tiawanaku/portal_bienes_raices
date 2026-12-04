const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./cityHero-Ctit9Vnf.js","./three.module-CVrOBelG.js","./generadores-Bccxf8jG.js","./webgl-Dx_2P_es.js","./panoramaProcedural-CbPbnEP7.js"])))=>i.map(i=>d[i]);
import{P as e,T as t,a as n,j as r,k as i,n as a,o,p as s,u as c}from"./ui-CFXoyjZ1.js";import{n as l,t as u}from"./webgl-Dx_2P_es.js";import{t as d}from"./index-BeJJT8BJ.js";var f=[{id:`venta`,label:`Comprar`,ayuda:`Casas, departamentos y terrenos en venta`},{id:`alquiler`,label:`Alquilar`,ayuda:`Alquileres mensuales en Bs`},{id:`anticretico`,label:`Anticrético`,ayuda:`Vive sin pagar alquiler y recupera tu dinero`},{id:`proyecto`,label:`Proyectos`,ayuda:`Departamentos en preventa de constructoras`},{id:`remate`,label:`Remates`,ayuda:`Remates judiciales y bancarios`}],p=new Intl.NumberFormat(`es-BO`,{maximumFractionDigits:0});function m(e){let t=Date.now(),n=e=>e.length?e.reduce((e,t)=>e+t,0)/e.length:0,i=t=>e.filter(e=>e.operacion===t),a=i(`venta`).filter(e=>e.tipo!==`terreno`),o=i(`alquiler`),s=i(`anticretico`),c=i(`remate`).filter(e=>e.remate&&new Date(e.remate.fecha).getTime()>t),l=i(`proyecto`),u=a.filter(e=>e.caracteristicas?.m2Construidos>0),d=new Map;e.forEach(e=>d.set(e.ubicacion.ciudad,(d.get(e.ubicacion.ciudad)||0)+1));let f=e.filter(e=>e.media?.panoramas360?.length).length;return{total:e.length,venta:i(`venta`).length,alquilerN:o.length,anticreticoN:s.length,rematesN:c.length,proyectosN:l.length,precioM2:Math.round(n(u.map(e=>r(e.precio)/e.caracteristicas.m2Construidos))),alquilerProm:Math.round(n(o.filter(e=>e.precio.moneda===`BOB`).map(e=>e.precio.monto))/50)*50,anticreticoProm:Math.round(n(s.map(e=>r(e.precio)))/500)*500,tour:e.length?Math.round(f/e.length*100):0,ciudades:[...d.entries()].sort((e,t)=>t[1]-e[1]),remates:c,proyectos:l}}var h=`
<svg class="home-silueta" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="hs-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f4ef"/><stop offset="1" stop-color="#efe7da"/></linearGradient>
  </defs>
  <rect width="1200" height="600" fill="url(#hs-cielo)"/>
  <path class="sv-illimani" d="M260 330 L420 150 L470 205 L540 120 L610 200 L660 160 L860 330 Z" fill="#c9cfd8"/>
  <path d="M420 150 L455 190 L440 200 L470 205 L540 120 L575 165 L555 170 L610 200 L660 160 L690 185 L650 190 L610 205 L540 150 L470 220 L430 175 Z" fill="#ffffff"/>
  <path d="M0 360 C120 300 220 320 300 345 C420 380 520 330 640 350 C760 370 880 300 1000 320 C1080 333 1150 320 1200 330 L1200 600 L0 600 Z" fill="#dcc3a0"/>
  <g fill="#e6dfd2">
    <rect x="60" y="420" width="70" height="120"/><rect x="140" y="390" width="56" height="150"/><rect x="330" y="400" width="60" height="140"/>
    <rect x="610" y="380" width="64" height="160"/><rect x="760" y="430" width="80" height="110"/><rect x="1000" y="410" width="70" height="130"/><rect x="1080" y="440" width="80" height="100"/>
  </g>
  <g fill="#c58a68"><rect x="400" y="450" width="60" height="90"/><rect x="900" y="455" width="56" height="85"/><rect x="200" y="460" width="50" height="80"/></g>
  <g class="sv-foco sv-comprar"><rect x="250" y="470" width="80" height="70"/><path d="M240 470 L290 430 L340 470 Z"/></g>
  <g class="sv-foco sv-alquilar"><rect x="480" y="340" width="70" height="200"/></g>
  <g class="sv-foco sv-remates"><rect x="690" y="420" width="62" height="120"/><rect x="684" y="388" width="74" height="24"/></g>
  <g class="sv-foco sv-constructoras"><rect x="860" y="360" width="60" height="180"/><rect x="935" y="250" width="6" height="290"/><rect x="840" y="250" width="140" height="6"/></g>
  <g class="sv-foco sv-publicar"><rect x="1100" y="520" width="90" height="20"/><rect x="1110" y="500" width="4" height="22"/><rect x="1180" y="500" width="4" height="22"/></g>
  <rect y="540" width="1200" height="60" fill="#e7e1d5"/>
</svg>`;function g(r){let g=i(),_=m(g),v=u(),y=l(),b=[],x=Object.entries(a).map(([e,t])=>`<option value="${e}">${n(t)}</option>`).join(``),S=e.map(e=>`<option value="${n(e.nombre)}">${n(e.nombre)}</option>`).join(``),C=[{kicker:`Comprar`,titulo:`Tu casa propia, sin vueltas`,texto:`${p.format(_.venta)} casas, departamentos y terrenos en venta, con precio en $us y Bs, ubicación en el mapa y tour 360°.`,ctas:[{href:`#/buscar?operacion=venta`,label:`Ver inmuebles en venta`}]},{kicker:`Alquilar o Anticrético`,titulo:`Alquila o vive en anticrético`,texto:`Entregas un monto por uno o dos años, vives sin pagar alquiler y al final recuperas todo tu dinero. Hoy hay ${p.format(_.anticreticoN)} anticréticos y ${p.format(_.alquilerN)} alquileres publicados.`,ctas:[{href:`#/buscar?operacion=anticretico`,label:`Ver anticréticos`},{href:`#/buscar?operacion=alquiler`,label:`Ver alquileres`,sec:!0}]},{kicker:`Remates`,titulo:`Bienes en remate judicial y bancario`,texto:`${p.format(_.rematesN)} remates próximos con precio base, fecha, juzgado o entidad y número de expediente. Oportunidades desde un 30 % por debajo del mercado.`,ctas:[{href:`#/remates`,label:`Ver remates`}]},{kicker:`Constructoras`,titulo:`Proyectos nuevos, piso por piso`,texto:`${p.format(_.proyectosN)} proyectos de ${t().length} constructoras. Recorre el edificio en 3D, mira qué unidades siguen disponibles y el avance de obra.`,ctas:[{href:`#/constructoras`,label:`Ver constructoras`}]},{kicker:`Publicar`,titulo:`¿Tienes un inmueble? Publícalo gratis`,texto:`Vende, alquila o da en anticrético tu casa, departamento o terreno. Marca la ubicación en el mapa y recibe consultas por WhatsApp.`,ctas:[{href:`#/publicar`,label:`Publicar gratis`}]}],w=c(`
    <div class="home">
      <section class="home-story" aria-label="Descubre Inmobo">
        <div class="home-stage" data-paso="0">
          ${h}
          <div class="home-canvas"></div>
          <ol class="home-dots" aria-hidden="true">${[`Inicio`,...C.map(e=>e.kicker)].map((e,t)=>`<li data-i="${t}" title="${n(e)}"></li>`).join(``)}</ol>
        </div>
        <div class="home-steps">
          <article class="home-step home-step-intro" data-step="0">
            <div class="home-card home-card-intro">
              <p class="home-kicker">El portal inmobiliario de Bolivia</p>
              <h1>Encuentra tu lugar en <span class="home-acento">Bolivia</span></h1>
              <p class="home-lead">Compra, alquila o da en anticrético. Remates judiciales y bancarios y proyectos de constructoras en las 10 capitales del país.</p>
              <div class="home-buscador">
                <div class="home-tabs" role="tablist" aria-label="Tipo de operación">
                  ${f.map((e,t)=>`<button type="button" role="tab" id="home-tab-${e.id}" class="home-tab" data-op="${e.id}" aria-selected="${t===0}" aria-controls="home-panel" tabindex="${t===0?0:-1}">${n(e.label)}</button>`).join(``)}
                </div>
                <form class="home-form" id="home-panel" role="tabpanel" aria-labelledby="home-tab-venta">
                  <div class="home-field">
                    <label for="home-tipo">Tipo</label>
                    <select id="home-tipo" name="tipo"><option value="">Todos</option>${x}</select>
                  </div>
                  <div class="home-field">
                    <label for="home-ciudad">Ciudad</label>
                    <select id="home-ciudad" name="ciudad"><option value="">Todas las ciudades</option>${S}</select>
                  </div>
                  <div class="home-field home-field-q">
                    <label for="home-q">Zona o palabra clave</label>
                    <input id="home-q" name="q" type="search" placeholder="Ej.: Calacoto, Equipetrol" autocomplete="off" />
                  </div>
                  <button class="btn btn-primary home-buscar" type="submit">Buscar</button>
                  <p class="home-ayuda muted" aria-live="polite">${n(f[0].ayuda)}</p>
                </form>
                <p class="home-explorar-txt">¿No sabes qué buscar? <a href="#/explorar">Explora en 3D</a></p>
              </div>
              <a class="home-cta-3d" href="#/explorar"><span class="home-cta-3d-ic" aria-hidden="true">▲</span><span><strong>Elige tu inmueble en 3D</strong><small>Casa, departamento, terreno… con un clic</small></span><span aria-hidden="true">→</span></a>
              <a class="home-scroll" href="#home-paso-1" aria-label="Recorrer la ciudad">Desliza para recorrer la ciudad <span aria-hidden="true">↓</span></a>
            </div>
          </article>
          ${C.map((e,t)=>`
          <article class="home-step ${t%2?`home-step-der`:``}" data-step="${t+1}" id="home-paso-${t+1}">
            <div class="home-card">
              <p class="home-kicker"><span class="home-num">0${t+1}</span> ${n(e.kicker)}</p>
              <h2>${n(e.titulo)}</h2>
              <p>${n(e.texto)}</p>
              <div class="home-ctas">${e.ctas.map(e=>`<a class="btn ${e.sec?``:`btn-primary`}" href="${e.href}">${n(e.label)} →</a>`).join(``)}</div>
            </div>
          </article>`).join(``)}
        </div>
      </section>

      <section class="home-stats container section" aria-labelledby="home-stats-t">
        <div class="home-sec-head">
          <p class="home-kicker">El mercado en números</p>
          <h2 id="home-stats-t">Así se mueve el mercado inmobiliario</h2>
          <p class="muted">Calculado en tiempo real con los avisos publicados en Inmobo.bo. Precios referenciales, tipo de cambio Bs 6,96 por dólar.</p>
        </div>
        <div class="home-stat-grid">
          <div class="home-stat"><span class="home-stat-num" data-count="${_.total}">0</span><span class="home-stat-lbl">avisos activos</span></div>
          <div class="home-stat"><span class="home-stat-num" data-count="${_.precioM2}" data-pre="$us ">0</span><span class="home-stat-lbl">precio promedio por m² construido (venta)</span></div>
          <div class="home-stat"><span class="home-stat-num" data-count="${_.alquilerProm}" data-pre="Bs ">0</span><span class="home-stat-lbl">alquiler promedio al mes</span></div>
          <div class="home-stat"><span class="home-stat-num" data-count="${_.anticreticoProm}" data-pre="$us ">0</span><span class="home-stat-lbl">anticrético promedio</span></div>
          <div class="home-stat"><span class="home-stat-num" data-count="${_.rematesN}">0</span><span class="home-stat-lbl">remates próximos</span></div>
          <div class="home-stat"><span class="home-stat-num" data-count="${_.tour}" data-suf=" %">0</span><span class="home-stat-lbl">de los avisos tiene tour 360°</span></div>
        </div>
        <div class="home-barras" aria-label="Avisos por ciudad">
          <h3>Avisos por ciudad</h3>
          ${_.ciudades.slice(0,6).map(([e,t])=>`
            <a class="home-barra" href="#/buscar?ciudad=${encodeURIComponent(e)}">
              <span class="home-barra-lbl">${n(e)}</span>
              <span class="home-barra-track"><span class="home-barra-fill" style="--v:${(t/_.ciudades[0][1]).toFixed(3)}"></span></span>
              <span class="home-barra-n">${t}</span>
            </a>`).join(``)}
        </div>
      </section>

      <section class="home-accesos container section" aria-labelledby="home-accesos-t">
        <div class="home-sec-head"><p class="home-kicker">Todo en un solo lugar</p><h2 id="home-accesos-t">¿Qué estás buscando?</h2></div>
        <div class="home-acceso-grid">
          ${[[`#/explorar`,`Explorar en 3D`,`Elige tu inmueble con un clic`,`3D`],[`#/buscar?operacion=venta`,`Comprar`,`${_.venta} en venta`,`C`],[`#/buscar?operacion=alquiler`,`Alquilar`,`${_.alquilerN} alquileres`,`A`],[`#/buscar?operacion=anticretico`,`Anticrético`,`${_.anticreticoN} anticréticos`,`Ac`],[`#/remates`,`Remates`,`${_.rematesN} próximos`,`R`],[`#/constructoras`,`Constructoras`,`${_.proyectosN} proyectos`,`P`],[`#/marketplace`,`Marketplace`,`De particular a particular`,`M`],[`#/herramientas`,`Herramientas`,`Crédito, anticrético y Bs ↔ $us`,`H`],[`#/publicar`,`Publicar gratis`,`Tu aviso en minutos`,`+`]].map(([e,t,r,i])=>`
            <a class="home-acceso" href="${e}">
              <span class="home-acceso-ic" aria-hidden="true">${n(i)}</span>
              <span class="home-acceso-t">${n(t)}</span>
              <span class="home-acceso-d muted">${n(r)}</span>
            </a>`).join(``)}
        </div>
      </section>

      <section class="home-lista container section" data-lista="destacados" aria-labelledby="home-dest-t">
        <div class="home-sec-head home-sec-row"><div><p class="home-kicker">Selección</p><h2 id="home-dest-t">Inmuebles destacados</h2></div><a class="home-ver" href="#/buscar">Ver todos →</a></div>
        <div class="grid-cards"></div>
      </section>
      <section class="home-lista container section" data-lista="remates" aria-labelledby="home-rem-t">
        <div class="home-sec-head home-sec-row"><div><p class="home-kicker">Agenda</p><h2 id="home-rem-t">Remates que se vienen</h2></div><a class="home-ver" href="#/remates">Ver todos →</a></div>
        <div class="grid-cards"></div>
      </section>
      <section class="home-lista container section" data-lista="proyectos" aria-labelledby="home-proy-t">
        <div class="home-sec-head home-sec-row"><div><p class="home-kicker">Preventa</p><h2 id="home-proy-t">Proyectos en preventa</h2></div><a class="home-ver" href="#/constructoras">Ver todos →</a></div>
        <div class="grid-cards"></div>
      </section>

      <section class="container section">
        <div class="home-cta-final">
          <div><h2>Publica tu inmueble gratis</h2><p>Venta, alquiler o anticrético. Llega a compradores de las 10 capitales con tu aviso en el mapa.</p></div>
          <a class="btn btn-primary" href="#/publicar">Publicar ahora</a>
        </div>
      </section>
    </div>`);r.appendChild(w);let T=(e,t,n)=>{let r=w.querySelector(`[data-lista="${e}"]`),i=r.querySelector(`.grid-cards`);t.length?t.forEach(e=>{let t=s(e),r=n?.(e);r&&t.querySelector(`.body`)?.appendChild(c(`<div class="home-card-extra">${r}</div>`)),i.appendChild(t)}):r.hidden=!0};T(`destacados`,g.filter(e=>e.destacado).slice(0,8)),T(`remates`,[..._.remates].sort((e,t)=>new Date(e.remate.fecha)-new Date(t.remate.fecha)).slice(0,4),e=>`Remate ${n(e.remate.tipoRemate)}: <strong>${n(o(e.remate.fecha,{dateStyle:`medium`,timeStyle:`short`}))}</strong>`);let E=new Map(t().map(e=>[e.id,e]));T(`proyectos`,_.proyectos.filter(e=>e.proyecto?.etapa===`preventa`).slice(0,4),e=>`${n(E.get(e.proyecto.constructoraId)?.nombre??e.publicador?.nombre??``)} · Entrega ${n(e.proyecto.entrega)}`);let D=[...w.querySelectorAll(`.home-tab`)],O=w.querySelector(`.home-form`),k=w.querySelector(`.home-ayuda`),A=w.querySelector(`.home-buscar`),j=`venta`;function M(e,t=!1){D.forEach(t=>{let n=t===e;t.setAttribute(`aria-selected`,String(n)),t.tabIndex=n?0:-1}),j=e.dataset.op,O.setAttribute(`aria-labelledby`,e.id);let n=f.find(e=>e.id===j);k.textContent=n.ayuda,A.textContent=j===`proyecto`?`Ver proyectos`:j===`remate`?`Ver remates`:`Buscar`,t&&e.focus()}D.forEach((e,t)=>{e.addEventListener(`click`,()=>M(e)),e.addEventListener(`keydown`,e=>{let n=null;e.key===`ArrowRight`?n=(t+1)%D.length:e.key===`ArrowLeft`?n=(t-1+D.length)%D.length:e.key===`Home`?n=0:e.key===`End`&&(n=D.length-1),n!==null&&(e.preventDefault(),M(D[n],!0))})}),O.addEventListener(`submit`,e=>{e.preventDefault();let t=new FormData(O),n=String(t.get(`tipo`)||``),r=String(t.get(`ciudad`)||``),i=String(t.get(`q`)||``).trim(),a=new URLSearchParams,o=`#/buscar`;j===`proyecto`?o=`#/constructoras`:j===`remate`?(o=`#/remates`,r&&a.set(`ciudad`,r),n&&a.set(`inmueble`,n)):(a.set(`operacion`,j),n&&a.set(`tipo`,n),r&&a.set(`ciudad`,r),i&&a.set(`q`,i));let s=a.toString().replace(/\+/g,`%20`);location.hash=s?`${o}?${s}`:o});let N=w.querySelector(`.home-stage`),P=[...w.querySelectorAll(`.home-dots li`)],F=null;if(y){N.classList.add(`con-3d`);let e=!1;d(async()=>{let{createCityHero:e}=await import(`./cityHero-Ctit9Vnf.js`);return{createCityHero:e}},__vite__mapDeps([0,1,2,3,4]),import.meta.url).then(({createCityHero:t})=>{if(!e)try{F=t(w.querySelector(`.home-canvas`),{onReady:()=>N.classList.add(`listo`)}),F.setStep(I)}catch(e){console.error(e),N.classList.remove(`con-3d`)}}).catch(e=>{console.error(e),N.classList.remove(`con-3d`)}),b.push(()=>{e=!0,F?.dispose(),F=null})}else N.classList.add(`sin-3d`);let I=0,L=[...w.querySelectorAll(`.home-step`)];function R(e){I=e,N.dataset.paso=String(e),L.forEach(t=>t.classList.toggle(`activo`,Number(t.dataset.step)===e)),P.forEach(t=>t.classList.toggle(`on`,Number(t.dataset.i)===e)),F?.setStep(e)}let z=new IntersectionObserver(e=>{e.forEach(e=>{e.isIntersecting&&R(Number(e.target.dataset.step))})},{rootMargin:`-45% 0px -45% 0px`,threshold:0});L.forEach(e=>z.observe(e)),R(0),b.push(()=>z.disconnect());let B=[...w.querySelectorAll(`.home-stat-num`)],V=new Set,H=(e,t)=>{e.textContent=`${e.dataset.pre||``}${p.format(t)}${e.dataset.suf||``}`},U=new IntersectionObserver(e=>{e.forEach(e=>{if(!e.isIntersecting)return;U.unobserve(e.target);let t=e.target,n=Number(t.dataset.count)||0;if(v){H(t,n);return}let r=performance.now(),i=e=>{let a=Math.min(1,(e-r)/1300);if(H(t,Math.round(n*(1-(1-a)**3))),a<1){let e=requestAnimationFrame(i);V.add(e)}};V.add(requestAnimationFrame(i))})},{threshold:.4});B.forEach(e=>U.observe(e));let W=w.querySelector(`.home-barras`),G=new IntersectionObserver(([e])=>{e.isIntersecting&&(W.classList.add(`visible`),G.disconnect())},{threshold:.3});G.observe(W),b.push(()=>{U.disconnect(),G.disconnect(),V.forEach(cancelAnimationFrame),V.clear()});let K=w.querySelector(`.home-scroll`),q=e=>{e.preventDefault(),w.querySelector(`#home-paso-1`)?.scrollIntoView({behavior:v?`auto`:`smooth`,block:`center`})};return K.addEventListener(`click`,q),b.push(()=>K.removeEventListener(`click`,q)),()=>{b.forEach(e=>{try{e()}catch(e){console.error(e)}})}}export{g as render};