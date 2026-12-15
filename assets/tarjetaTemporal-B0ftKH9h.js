import{a as e,h as t,u as n}from"./ui-CFXoyjZ1.js";import{f as r,o as i}from"./temporal-CvtKypo6.js";function a(a){let o=t({id:a.id,tipo:a.tipo===`casa`||a.tipo===`cabana`?`casa`:`departamento`,media:a.media}),s=a.calificacion?`<span class="tt-nota" aria-label="Calificación ${a.calificacion} de 5">★ ${a.calificacion.toFixed(1)} <span class="muted">(${a.resenas})</span></span>`:`<span class="tt-nota tt-nuevo">Nuevo</span>`;return n(`
    <a class="card prop-card tt-card" href="#/temporal/${e(a.id)}">
      <img class="thumb" src="${o}" alt="${e(a.titulo)}" loading="lazy" />
      <div class="badges"><span class="badge badge-temporal">${e(i[a.tipo]||a.tipo)}</span>${a.demo?``:`<span class="badge">Tuyo</span>`}</div>
      <div class="body">
        <div class="price">${r(a.precioNoche)} <span class="muted tt-noche">/ noche</span></div>
        <div class="title">${e(a.titulo)}</div>
        <div class="muted">${e(a.ubicacion.zona)}, ${e(a.ubicacion.ciudad)}</div>
        <div class="specs"><span>${a.huespedes} huésped${a.huespedes===1?``:`es`}</span><span>${a.dormitorios} dorm.</span>${s}</div>
      </div>
    </a>`)}export{a as t};