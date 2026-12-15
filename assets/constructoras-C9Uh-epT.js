import{A as e,T as t,a as n,b as r,h as i,u as a,w as o}from"./ui-CFXoyjZ1.js";var s=[{id:`preventa`,label:`Preventa`,icono:`📐`},{id:`en construcción`,label:`En construcción`,icono:`🏗️`},{id:`entrega inmediata`,label:`Entrega inmediata`,icono:`🔑`}],c=new Intl.NumberFormat(`es-BO`,{maximumFractionDigits:0}),l=e=>String(e).split(/\s+/).filter(e=>e.length>2&&!/^(S\.?R\.?L\.?|S\.?A\.?|Ltda\.?)$/i.test(e)).slice(0,2).map(e=>e[0]).join(``).toUpperCase(),u=e=>Math.min(...(e.proyecto?.tipologias??[]).map(e=>e.desde));function d(e){let t=o(e.proyecto.constructoraId),l=s.find(t=>t.id===e.proyecto.etapa),d=u(e),f=Math.max(0,Math.min(100,e.proyecto.avanceObra));return a(`
    <a class="card cons-proy" href="#/constructora/${n(e.proyecto.constructoraId)}?proyecto=${encodeURIComponent(e.id)}">
      <div class="cons-proy-media">
        <img src="${i(e)}" alt="" loading="lazy" />
        <span class="cons-etapa cons-etapa-${n(e.proyecto.etapa.replace(/\s+/g,`-`))}"><span aria-hidden="true">${l?.icono??``}</span> ${n(l?.label??e.proyecto.etapa)}</span>
      </div>
      <div class="cons-proy-body">
        <span class="cons-proy-empresa" style="--c-emp:${n(t?.color??`#555`)}">${n(t?.nombre??``)}</span>
        <h3 class="cons-proy-titulo">${n(e.titulo)}</h3>
        <p class="cons-proy-zona muted">${n(e.ubicacion.zona)}, ${n(e.ubicacion.ciudad)} · ${n(e.proyecto.pisos)} pisos</p>
        <p class="cons-proy-precio"><span class="muted">Desde</span> <strong>$us ${c.format(d)}</strong> <span class="muted">≈ Bs ${c.format(d*r)}</span></p>
        <div class="cons-avance">
          <div class="cons-avance-top"><span>Avance de obra</span><strong>${f}%</strong></div>
          <div class="cons-avance-barra" role="progressbar" aria-label="Avance de obra" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${f}"><span style="width:${f}%"></span></div>
        </div>
        <p class="cons-proy-entrega"><span aria-hidden="true">📅</span> Entrega: ${n(e.proyecto.entrega)}</p>
      </div>
    </a>`)}function f(r,{query:i}){let o=t(),c=[...new Set(o.map(e=>e.ciudad))].sort((e,t)=>e.localeCompare(t,`es`)),f={ciudad:c.includes(i.get(`ciudad`))?i.get(`ciudad`):``,etapa:s.some(e=>e.id===i.get(`etapa`))?i.get(`etapa`):``},p=e(),m=new Date().getFullYear(),h=a(`
    <section class="cons container section">
      <header class="cons-head">
        <p class="cons-eyebrow">Marketplace de constructoras</p>
        <h1>Proyectos nuevos y constructoras</h1>
        <p class="cons-lead">Compara la trayectoria de cada constructora, revisa el avance de obra y elige tu departamento piso por piso en la vista 3D del edificio.</p>
        <ul class="cons-kpis" aria-label="Resumen">
          <li><strong>${o.length}</strong> constructoras</li>
          <li><strong>${p.length}</strong> proyectos activos</li>
          <li><strong>${p.filter(e=>e.proyecto.etapa===`preventa`).length}</strong> en preventa</li>
        </ul>
      </header>

      <section aria-labelledby="cons-dir-titulo">
        <div class="cons-bar">
          <h2 id="cons-dir-titulo">Directorio</h2>
          <div class="cons-filtro" role="group" aria-label="Filtrar constructoras por ciudad">
            <button type="button" class="chip" data-ciudad="" aria-pressed="${!f.ciudad}">Todas</button>
            ${c.map(e=>`<button type="button" class="chip" data-ciudad="${n(e)}" aria-pressed="${f.ciudad===e}">${n(e)}</button>`).join(``)}
          </div>
        </div>
        <div class="cons-dir"></div>
      </section>

      <section class="cons-proyectos" aria-labelledby="cons-proy-titulo">
        <div class="cons-bar">
          <h2 id="cons-proy-titulo">Todos los proyectos</h2>
          <div class="cons-filtro" role="group" aria-label="Filtrar proyectos por etapa">
            <button type="button" class="chip" data-etapa="" aria-pressed="${!f.etapa}">Todas las etapas</button>
            ${s.map(e=>`<button type="button" class="chip" data-etapa="${n(e.id)}" aria-pressed="${f.etapa===e.id}"><span aria-hidden="true">${e.icono}</span> ${e.label}</button>`).join(``)}
          </div>
        </div>
        <p class="cons-contador muted" aria-live="polite"></p>
        <div class="cons-grid"></div>
      </section>
    </section>`);r.appendChild(h);let g=h.querySelector(`.cons-dir`),_=h.querySelector(`.cons-grid`),v=h.querySelector(`.cons-contador`);function y(){let e=new URLSearchParams;f.ciudad&&e.set(`ciudad`,f.ciudad),f.etapa&&e.set(`etapa`,f.etapa);let t=e.toString();history.replaceState(history.state,``,`#/constructoras${t?`?${t}`:``}`)}function b(){let t=o.filter(e=>!f.ciudad||e.ciudad===f.ciudad);g.innerHTML=``,t.forEach(t=>{let r=e(t.id),i=r.filter(e=>e.proyecto.etapa===`preventa`).length;g.appendChild(a(`
        <a class="card cons-card" href="#/constructora/${n(t.id)}" style="--c-emp:${n(t.color)}">
          <div class="cons-card-top">
            <span class="cons-logo" aria-hidden="true">${n(l(t.nombre))}</span>
            <div>
              <h3 class="cons-card-nombre">${n(t.nombre)}</h3>
              <p class="muted cons-card-ciudad">${n(t.ciudad)} · desde ${n(t.fundada)}</p>
            </div>
          </div>
          <p class="cons-card-desc">${n(t.descripcion)}</p>
          <dl class="cons-card-datos">
            <div><dt>Proyectos activos</dt><dd>${r.length}</dd></div>
            <div><dt>Entregados</dt><dd>${n(t.proyectosEntregados)}</dd></div>
            <div><dt>Años</dt><dd>${m-t.fundada}</dd></div>
          </dl>
          <span class="cons-card-cta">${i?`${i} en preventa · `:``}Ver perfil y proyectos →</span>
        </a>`))})}function x(){let e=new Set(o.filter(e=>!f.ciudad||e.ciudad===f.ciudad).map(e=>e.id)),t=p.filter(t=>e.has(t.proyecto.constructoraId)).filter(e=>!f.etapa||e.proyecto.etapa===f.etapa).sort((e,t)=>u(e)-u(t));v.textContent=`${t.length} ${t.length===1?`proyecto`:`proyectos`}${f.ciudad?` de constructoras de ${f.ciudad}`:``}`,_.innerHTML=``,t.length?t.forEach(e=>_.appendChild(d(e))):_.appendChild(a(`<p class="empty card cons-vacio">No hay proyectos en esa etapa por ahora. Prueba con “Todas las etapas”.</p>`))}h.querySelectorAll(`[data-ciudad]`).forEach(e=>e.addEventListener(`click`,()=>{f.ciudad=e.dataset.ciudad,h.querySelectorAll(`[data-ciudad]`).forEach(t=>t.setAttribute(`aria-pressed`,String(t===e))),b(),x(),y()})),h.querySelectorAll(`[data-etapa]`).forEach(e=>e.addEventListener(`click`,()=>{f.etapa=e.dataset.etapa,h.querySelectorAll(`[data-etapa]`).forEach(t=>t.setAttribute(`aria-pressed`,String(t===e))),x(),y()})),b(),x()}export{s as ETAPAS,l as iniciales,u as precioDesde,f as render};