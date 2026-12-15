// #/propiedad/:id — Ficha de propiedad (HU-14), tour 360° (HU-15), video (HU-16), remate (HU-21),
// agendar visita (HU-41), similares (HU-17), favorito y compartir. Dueño: Dev 2.
import { getPropiedad, buscar, toggleFavorito, getFavoritos, getConstructora, precioUSD, TIPO_CAMBIO } from '../data/store.js';
import {
  thumbnail, badges, propertyCard, formatPrecio, formatPrecioAlterno, formatFecha, esc, h, toast,
  waLink, cuentaRegresiva, TIPO_LABEL, OPERACION_LABEL,
} from '../components/ui.js';
import { createMapa } from '../components/mapa.js';
import { abrirAgendarVisita } from '../components/visitaModal.js';
import { supportsWebGL } from '../three/webgl.js';
import '../styles/propiedad.css';

// Los módulos Three.js (Dev 1) se cargan bajo demanda al abrir la pestaña: la ficha no paga el peso de Three.js
// si el usuario no abre el tour ni el video.
const cargarVisor = () => import('../three/viewer360.js');
const cargarFilmacion = () => import('../three/filmacion.js');

const PUBLICADOR_LABEL = { particular: 'Particular', inmobiliaria: 'Inmobiliaria', constructora: 'Constructora', banco: 'Entidad financiera', juzgado: 'Juzgado' };
const nf = (n, d = 0) => new Intl.NumberFormat('es-BO', { maximumFractionDigits: d }).format(n);
const usd = (n) => `$us ${nf(n)}`;
const bs = (n) => `Bs ${nf(n)}`;
const digitos = (t) => String(t ?? '').replace(/\D/g, '');
const semillaDe = (id) => [...String(id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

function ambientesPorDefecto(p) {
  if (p.tipo === 'terreno') return ['Acceso', 'Terreno', 'Vista panorámica'];
  if (p.tipo === 'local' || p.tipo === 'oficina') return ['Ingreso', 'Ambiente principal', 'Baño'];
  return ['Ingreso', 'Sala', 'Cocina', 'Dormitorio', 'Baño'];
}

function noDisponible(container) {
  container.innerHTML = `
    <section class="container section prop-nodisp">
      <h1>Este inmueble ya no está disponible</h1>
      <p class="muted">Puede que el aviso haya sido retirado o que el enlace esté incompleto.</p>
      <a class="btn btn-primary" href="#/buscar">Buscar otros inmuebles en el mapa</a>
    </section>`;
}

function similares(p) {
  const base = precioUSD(p.precio);
  return buscar({ operacion: p.operacion })
    .filter((x) => x.id !== p.id)
    .map((x) => {
      const dif = Math.abs(precioUSD(x.precio) - base) / (base || 1);
      const score = (x.ubicacion.ciudad === p.ubicacion.ciudad ? 4 : 0) + (x.tipo === p.tipo ? 3 : 0) + (dif <= 0.3 ? 2 : 0);
      return { x, score, dif };
    })
    .filter((o) => o.score >= 4)
    .sort((a, b) => b.score - a.score || a.dif - b.dif)
    .slice(0, 4)
    .map((o) => o.x);
}

export function render(container, { path }) {
  const id = path?.[0];
  const p = id ? getPropiedad(id) : null;
  if (!p) { noDisponible(container); return; }

  const tituloAnterior = document.title;
  document.title = `${p.titulo} · Inmobo.bo`;

  const c = p.caracteristicas || {};
  const fotos = p.media?.fotos?.length ? p.media.fotos : [thumbnail(p, 960, 640)];
  const panoramas = p.media?.panoramas360 ?? [];
  const videos = p.media?.videos ?? [];
  const esRemate = p.operacion === 'remate' && p.remate;
  const esProyecto = p.operacion === 'proyecto' && p.proyecto;
  const constructora = esProyecto ? getConstructora(p.proyecto.constructoraId) : null;
  const telPub = p.publicador?.telefono ?? '';
  const tieneWA = digitos(telPub).length >= 8;
  const seed = semillaDe(p.id);
  const webgl = supportsWebGL();
  const mq = window.matchMedia('(max-width: 768px)');

  // ----- Precio -----
  const superficie = c.m2Construidos || c.m2Terreno || 0;
  let precioNota = '';
  if (p.operacion === 'venta' || p.operacion === 'proyecto' || p.operacion === 'remate') {
    if (superficie) precioNota = `${usd(precioUSD(p.precio) / superficie)} / m² ${c.m2Construidos ? 'construido' : 'de terreno'}`;
  } else if (p.operacion === 'alquiler') {
    precioNota = `Alquiler ${p.precio.periodo ? `por ${esc(p.precio.periodo)}` : 'mensual'}`;
  } else if (p.operacion === 'anticretico') {
    precioNota = 'Monto único que se devuelve al terminar el contrato';
  }

  // ----- Enlace a herramientas (A-5) -----
  let herramienta = '';
  if (['venta', 'proyecto', 'remate'].includes(p.operacion)) {
    const monto = esRemate ? p.remate.precioBase : p.precio.monto;
    const moneda = esRemate ? 'USD' : p.precio.moneda;
    herramienta = `<a class="btn btn-sm" href="#/herramientas?h=credito&precio=${encodeURIComponent(monto)}&moneda=${encodeURIComponent(moneda)}">🏦 Simular crédito</a>`;
  } else if (p.operacion === 'anticretico') {
    herramienta = `<a class="btn btn-sm" href="#/herramientas?h=anticretico&monto=${encodeURIComponent(Math.round(precioUSD(p.precio)))}">⚖️ Calcular anticrético</a>`;
  } else if (p.operacion === 'alquiler') {
    herramienta = '<a class="btn btn-sm" href="#/herramientas?h=conversor">💱 Convertir Bs ⇄ $us</a>';
  }

  // ----- Características completas -----
  const caracts = [
    c.dormitorios ? ['Dormitorios', nf(c.dormitorios)] : null,
    c.banos ? ['Baños', nf(c.banos)] : null,
    c.m2Construidos ? ['Superficie construida', `${nf(c.m2Construidos)} m²`] : null,
    c.m2Terreno ? ['Superficie de terreno', `${nf(c.m2Terreno)} m²`] : null,
    p.tipo !== 'terreno' ? ['Parqueos', c.parqueos ? nf(c.parqueos) : 'Sin parqueo'] : null,
    p.tipo !== 'terreno' && c.antiguedad != null ? ['Antigüedad', c.antiguedad === 0 ? 'A estrenar' : `${nf(c.antiguedad)} ${c.antiguedad === 1 ? 'año' : 'años'}`] : null,
    ['Tipo', TIPO_LABEL[p.tipo] || p.tipo],
    ['Operación', OPERACION_LABEL[p.operacion] || p.operacion],
  ].filter(Boolean);

  // ----- Documentación (A-5): nunca "verificado" -----
  const doc = p.documentacion;
  const estadoDoc = (v) => {
    if (!doc || v === undefined) return { cls: 'pendiente', txt: 'A confirmar con el propietario' };
    return v ? { cls: 'si', txt: 'Declarado por el propietario' } : { cls: 'no', txt: 'No declarado · consúltalo con el propietario' };
  };
  const docItems = [
    ['Folio real en Derechos Reales', doc?.folioReal, doc?.folioReal && doc?.numeroFolio ? `N.º ${doc.numeroFolio}` : ''],
    ['Plano aprobado por el municipio', doc?.planoAprobado, ''],
    ['Impuestos al día', doc?.impuestosAlDia, ''],
    ['Sin gravámenes ni hipotecas', undefined, ''],
  ];

  // ----- Pestañas de medios -----
  const tabs = [{ id: 'fotos', label: 'Fotos' }];
  if (panoramas.length) tabs.push({ id: '360', label: 'Tour 360°' });
  if (videos.length) tabs.push({ id: 'video', label: 'Video' });

  const fav0 = getFavoritos().includes(p.id);
  const ubic = p.ubicacion || {};

  const root = h(`
    <article class="prop">
      <div class="container">
        <nav class="prop-migas" aria-label="Ruta de navegación">
          <a href="#/">Inicio</a> <span aria-hidden="true">›</span>
          <a href="#/buscar?ciudad=${encodeURIComponent(ubic.ciudad ?? '')}">${esc(ubic.ciudad)}</a> <span aria-hidden="true">›</span>
          <a href="#/buscar?ciudad=${encodeURIComponent(ubic.ciudad ?? '')}&tipo=${encodeURIComponent(p.tipo)}">${esc(TIPO_LABEL[p.tipo] || p.tipo)}</a> <span aria-hidden="true">›</span>
          <span aria-current="page">${esc(p.titulo)}</span>
        </nav>

        <header class="prop-cabecera">
          <div class="prop-cabecera-info">
            <div class="prop-badges">${badges(p)}</div>
            <h1 class="prop-titulo">${esc(p.titulo)}</h1>
            <p class="prop-ubic muted">📍 ${esc(ubic.zona)}, ${esc(ubic.ciudad)} · ${esc(ubic.departamento)}</p>
          </div>
          <div class="prop-cabecera-acciones">
            <button type="button" class="btn btn-sm prop-fav ${fav0 ? 'on' : ''}" aria-pressed="${fav0}">
              <span aria-hidden="true">${fav0 ? '♥' : '♡'}</span> <span class="prop-fav-txt">${fav0 ? 'Guardado' : 'Guardar'}</span>
            </button>
            <button type="button" class="btn btn-sm prop-compartir"><span aria-hidden="true">↗</span> Compartir</button>
          </div>
        </header>

        <section class="prop-media" aria-label="Fotos, tour y video">
          <div class="prop-tabs" role="tablist" aria-label="Medios del inmueble" ${tabs.length < 2 ? 'hidden' : ''}>
            ${tabs.map((t, i) => `<button type="button" role="tab" id="prop-tab-${t.id}" aria-controls="prop-panel-${t.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-tab="${t.id}">${t.label}</button>`).join('')}
          </div>
          <div class="prop-panel" role="tabpanel" id="prop-panel-fotos" aria-labelledby="prop-tab-fotos" tabindex="0">
            <div class="prop-galeria">
              <img class="prop-galeria-img" src="${esc(fotos[0])}" alt="Foto 1 de ${fotos.length}: ${esc(p.titulo)}" width="960" height="640" />
              ${fotos.length > 1 ? `
                <button type="button" class="prop-galeria-nav prev" aria-label="Foto anterior">‹</button>
                <button type="button" class="prop-galeria-nav next" aria-label="Foto siguiente">›</button>
                <span class="prop-galeria-cont" aria-live="polite">1 / ${fotos.length}</span>` : ''}
            </div>
            ${fotos.length > 1 ? `<div class="prop-miniaturas">${fotos.map((f, i) => `<button type="button" data-foto="${i}" aria-label="Ver foto ${i + 1}" aria-pressed="${i === 0}"><img src="${esc(f)}" alt="" loading="lazy" /></button>`).join('')}</div>` : ''}
          </div>
          ${panoramas.length ? `
          <div class="prop-panel" role="tabpanel" id="prop-panel-360" aria-labelledby="prop-tab-360" hidden>
            <div class="prop-ambientes" role="group" aria-label="Ambientes del tour">
              ${panoramas.map((a, i) => `<button type="button" class="chip" data-amb="${i}" aria-pressed="${i === 0}">${esc(a.titulo || `Ambiente ${i + 1}`)}</button>`).join('')}
            </div>
            <div class="prop-visor" aria-label="Tour 360°"></div>
            <p class="prop-ayuda muted">Arrastra para mirar alrededor, usa la rueda o pellizca para acercar y las flechas del teclado para girar. Toca la flecha de la puerta para pasar al siguiente ambiente.</p>
          </div>` : ''}
          ${videos.length ? `
          <div class="prop-panel" role="tabpanel" id="prop-panel-video" aria-labelledby="prop-tab-video" hidden>
            <div class="prop-video-barra">
              ${videos.length > 1 ? `<div class="prop-video-lista" role="group" aria-label="Videos">${videos.map((v, i) => `<button type="button" class="chip" data-video="${i}" aria-pressed="${i === 0}">${esc(v.titulo || `Video ${i + 1}`)}</button>`).join('')}</div>` : `<span class="prop-video-titulo">${esc(videos[0].titulo || 'Recorrido')}</span>`}
              <div class="prop-video-ctrl">
                <button type="button" class="btn btn-sm prop-video-play" hidden><span aria-hidden="true">▶</span> <span>Reproducir</span></button>
                ${webgl ? '<button type="button" class="btn btn-sm prop-video-360" aria-pressed="false">🌐 Ver en 360°</button>' : ''}
              </div>
            </div>
            <div class="prop-video-escena"></div>
          </div>` : ''}
        </section>

        <div class="prop-layout">
          <div class="prop-main">
            <section class="prop-bloque prop-precio" aria-label="Precio">
              <div class="prop-precio-monto">${esc(formatPrecio(p.precio))}</div>
              <div class="prop-precio-alt muted">${esc(formatPrecioAlterno(p.precio))} <span class="prop-tc">(TC ${nf(TIPO_CAMBIO, 2)})</span></div>
              ${precioNota ? `<div class="prop-precio-nota">${precioNota}</div>` : ''}
              ${herramienta ? `<div class="prop-precio-herr">${herramienta}</div>` : ''}
            </section>

            <section class="prop-bloque" aria-labelledby="prop-h-caract">
              <h2 id="prop-h-caract">Características</h2>
              <dl class="prop-caract">
                ${caracts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
              </dl>
              ${c.amenities?.length ? `
                <h3>Comodidades</h3>
                <ul class="prop-amenities">${c.amenities.map((a) => `<li>✓ ${esc(a)}</li>`).join('')}</ul>` : ''}
            </section>

            ${esRemate ? `
            <section class="prop-bloque prop-remate" aria-labelledby="prop-h-remate">
              <div class="prop-remate-cab">
                <span class="badge badge-remate">Remate ${esc(p.remate.tipoRemate || '')}</span>
                <h2 id="prop-h-remate">Datos del remate</h2>
              </div>
              <p class="prop-remate-cuenta" aria-live="polite"></p>
              <dl class="prop-remate-datos">
                <div><dt>Fecha y hora</dt><dd>${esc(formatFecha(p.remate.fecha, { dateStyle: 'full', timeStyle: 'short' }))}</dd></div>
                <div><dt>${p.remate.tipoRemate === 'bancario' ? 'Entidad' : 'Juzgado'}</dt><dd>${esc(p.remate.entidad)}</dd></div>
                <div><dt>Expediente</dt><dd>${esc(p.remate.expediente)}</dd></div>
                <div><dt>Precio base</dt><dd><strong>${usd(p.remate.precioBase)}</strong> <span class="muted">≈ ${bs(p.remate.precioBase * TIPO_CAMBIO)}</span></dd></div>
                <div><dt>Garantía (${nf(p.remate.garantia)} %)</dt><dd><strong>${usd((p.remate.garantia / 100) * p.remate.precioBase)}</strong> <span class="muted">≈ ${bs((p.remate.garantia / 100) * p.remate.precioBase * TIPO_CAMBIO)}</span></dd></div>
                <div><dt>Precio referencial</dt><dd><s>${esc(formatPrecio(p.precio))}</s> <span class="prop-remate-desc">−${nf(100 - (p.remate.precioBase / (precioUSD(p.precio) || 1)) * 100)} %</span></dd></div>
              </dl>
              <h3>Requisitos para participar</h3>
              <ul class="prop-checklist">
                <li>Cédula de identidad vigente.</li>
                <li>Depósito de la garantía en la cuenta del juzgado o de la entidad.</li>
                <li>Inscripción como postor antes de la hora indicada.</li>
                <li>Revisión del expediente y del folio real del inmueble.</li>
              </ul>
              <p class="prop-aviso" role="note">Información referencial. Verifique los datos en el juzgado o la entidad financiera antes de participar.</p>
            </section>` : ''}

            ${esProyecto ? `
            <section class="prop-bloque prop-proyecto" aria-labelledby="prop-h-proy" style="--constructora:${esc(constructora?.color || '#2463b3')}">
              <h2 id="prop-h-proy">Proyecto de ${esc(constructora?.nombre || p.publicador?.nombre || 'constructora')}</h2>
              <dl class="prop-caract">
                <div><dt>Etapa</dt><dd>${esc(p.proyecto.etapa)}</dd></div>
                <div><dt>Entrega</dt><dd>${esc(p.proyecto.entrega)}</dd></div>
                ${p.proyecto.pisos ? `<div><dt>Pisos</dt><dd>${nf(p.proyecto.pisos)}</dd></div>` : ''}
              </dl>
              <div class="prop-avance">
                <div class="prop-avance-txt"><span>Avance de obra</span><strong>${nf(p.proyecto.avanceObra)} %</strong></div>
                <div class="prop-avance-barra" role="progressbar" aria-label="Avance de obra" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Number(p.proyecto.avanceObra) || 0}"><span style="width:${Math.max(0, Math.min(100, Number(p.proyecto.avanceObra) || 0))}%"></span></div>
              </div>
              ${p.proyecto.tipologias?.length ? `
              <div class="prop-tabla-wrap">
                <table class="prop-tabla">
                  <caption class="muted">Tipologías disponibles (precios desde)</caption>
                  <thead><tr><th scope="col">Tipología</th><th scope="col">Superficie</th><th scope="col">Desde</th></tr></thead>
                  <tbody>${p.proyecto.tipologias.map((t) => `<tr><th scope="row">${esc(t.nombre)}</th><td>${nf(t.m2)} m²</td><td>${usd(t.desde)}<br><span class="muted">≈ ${bs(t.desde * TIPO_CAMBIO)}</span></td></tr>`).join('')}</tbody>
                </table>
              </div>` : ''}
              <a class="btn btn-sm btn-primary" href="#/constructora/${encodeURIComponent(p.proyecto.constructoraId)}?proyecto=${encodeURIComponent(p.id)}">Ver el edificio en 3D y sus unidades</a>
            </section>` : ''}

            <section class="prop-bloque" aria-labelledby="prop-h-desc">
              <h2 id="prop-h-desc">Descripción</h2>
              <p class="prop-desc">${esc(p.descripcion)}</p>
              ${p.fechaPublicacion ? `<p class="muted prop-fecha">Publicado el ${esc(formatFecha(p.fechaPublicacion, { dateStyle: 'long' }))} · Código ${esc(p.id)}</p>` : ''}
            </section>

            <section class="prop-bloque" aria-labelledby="prop-h-doc">
              <h2 id="prop-h-doc">Documentación</h2>
              <ul class="prop-doc">
                ${docItems.map(([k, v, extra]) => { const e = estadoDoc(v); return `<li class="prop-doc-${e.cls}"><span class="prop-doc-k">${esc(k)}${extra ? ` <span class="muted">(${esc(extra)})</span>` : ''}</span><span class="prop-doc-v">${esc(e.txt)}</span></li>`; }).join('')}
              </ul>
              ${p.operacion === 'anticretico' ? '<p class="prop-aviso" role="note"><strong>Anticrético:</strong> exija que el contrato de anticrético se registre en Derechos Reales.</p>' : ''}
              <p class="muted prop-doc-nota">Inmobo.bo no verifica documentos. Antes de pagar o firmar, revisa el folio real en Derechos Reales.</p>
            </section>

            <section class="prop-bloque" aria-labelledby="prop-h-ubic">
              <h2 id="prop-h-ubic">Ubicación</h2>
              <p>${esc(ubic.direccion)}, ${esc(ubic.zona)} · ${esc(ubic.ciudad)}, ${esc(ubic.departamento)}</p>
              <div class="prop-minimapa-wrap">
                <div class="prop-minimapa" aria-label="Mapa de ubicación del inmueble"></div>
                <button type="button" class="prop-minimapa-activar" hidden>Toca para mover el mapa</button>
              </div>
              <a class="btn btn-sm" href="#/buscar?ciudad=${encodeURIComponent(ubic.ciudad ?? '')}&q=${encodeURIComponent(ubic.zona ?? '')}">Ver más inmuebles en ${esc(ubic.zona)}</a>
            </section>
          </div>

          <aside class="prop-aside" aria-label="Contacto">
            <div class="prop-bloque prop-publicador">
              <div class="prop-pub-cab">
                <span class="prop-pub-avatar" aria-hidden="true">${esc((p.publicador?.nombre || '?').trim().charAt(0).toUpperCase())}</span>
                <div>
                  <div class="prop-pub-nombre">${esc(p.publicador?.nombre || 'Publicador')}</div>
                  <div class="muted prop-pub-tipo">${esc(PUBLICADOR_LABEL[p.publicador?.tipo] || 'Particular')}</div>
                </div>
              </div>
              <div class="prop-pub-precio"><strong>${esc(formatPrecio(p.precio))}</strong> <span class="muted">${esc(formatPrecioAlterno(p.precio))}</span></div>
              ${esRemate ? `
                ${tieneWA
                  ? `<a class="btn btn-primary prop-pub-btn" href="${esc(waLink(telPub, `Hola, consulto por el remate ${p.remate.expediente} de "${p.titulo}" (Inmobo.bo #${p.id})`))}" target="_blank" rel="noopener">Consultar al juzgado / entidad</a>`
                  : '<button type="button" class="btn btn-primary prop-pub-btn prop-consultar" aria-expanded="false" aria-controls="prop-contacto">Consultar al juzgado / entidad</button>'}
                <div id="prop-contacto" class="prop-contacto" ${tieneWA ? '' : 'hidden'}>
                  <p><strong>${esc(p.remate.entidad)}</strong><br>Expediente ${esc(p.remate.expediente)}</p>
                  ${telPub ? `<p>Teléfono: <a href="tel:${esc(digitos(telPub))}">${esc(telPub)}</a></p>` : '<p class="muted">Acércate a la secretaría del juzgado con el número de expediente para revisar el caso.</p>'}
                </div>`
              : `
                ${tieneWA ? `<a class="btn btn-secondary prop-pub-btn" href="${esc(waLink(telPub, `Hola, me interesa "${p.titulo}" (Inmobo.bo #${p.id})`))}" target="_blank" rel="noopener"><span aria-hidden="true">💬</span> Escribir por WhatsApp</a>` : ''}
                <button type="button" class="btn btn-primary prop-pub-btn prop-agendar"><span aria-hidden="true">📅</span> Agendar visita</button>`}
              <button type="button" class="btn prop-pub-btn prop-fav ${fav0 ? 'on' : ''}" aria-pressed="${fav0}">
                <span aria-hidden="true">${fav0 ? '♥' : '♡'}</span> <span class="prop-fav-txt">${fav0 ? 'Guardado' : 'Guardar'}</span>
              </button>
              <a class="prop-creadores" href="#/creadores?inmueble=${encodeURIComponent(p.id)}">¿Creas contenido en TikTok? Promociona este inmueble y gana tokens</a>
            </div>
          </aside>
        </div>

        <section class="prop-similares" aria-labelledby="prop-h-sim" hidden>
          <h2 id="prop-h-sim">Inmuebles similares</h2>
          <div class="grid-cards prop-similares-grid"></div>
        </section>
      </div>
    </article>`);
  container.appendChild(root);
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];

  const limpiezas = [];

  // ---------- Favorito (ambos botones sincronizados) ----------
  const pintarFav = (on) => $$('.prop-fav').forEach((b) => {
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
    b.querySelector('[aria-hidden]').textContent = on ? '♥' : '♡';
    b.querySelector('.prop-fav-txt').textContent = on ? 'Guardado' : 'Guardar';
  });
  $$('.prop-fav').forEach((b) => b.addEventListener('click', () => {
    const on = toggleFavorito(p.id);
    pintarFav(on);
    toast(on ? 'Guardado en tus favoritos' : 'Quitado de tus favoritos');
  }));

  // ---------- Compartir ----------
  $('.prop-compartir').addEventListener('click', async () => {
    const url = location.href;
    const texto = `${p.titulo} — ${formatPrecio(p.precio)} en Inmobo.bo`;
    if (navigator.share) {
      try { await navigator.share({ title: p.titulo, text: texto, url }); return; } catch (e) { if (e?.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast('Enlace copiado. ¡Compártelo por WhatsApp!');
    } catch {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${texto} ${url}`)}`, '_blank', 'noopener');
    }
  });

  // ---------- Agendar / consultar ----------
  $('.prop-agendar')?.addEventListener('click', () => abrirAgendarVisita(p));
  const btnConsultar = $('.prop-consultar');
  btnConsultar?.addEventListener('click', () => {
    const box = $('#prop-contacto');
    box.hidden = !box.hidden;
    btnConsultar.setAttribute('aria-expanded', String(!box.hidden));
  });

  // ---------- Cuenta regresiva del remate ----------
  if (esRemate) {
    const el = $('.prop-remate-cuenta');
    const tick = () => {
      const cr = cuentaRegresiva(p.remate.fecha);
      el.textContent = cr.vencido ? 'Remate realizado' : cr.texto;
      el.classList.toggle('vencido', cr.vencido);
      return cr.vencido;
    };
    if (!tick()) {
      const iv = setInterval(() => { if (tick()) clearInterval(iv); }, 60000);
      limpiezas.push(() => clearInterval(iv));
    }
  }

  // ---------- Galería ----------
  if (fotos.length > 1) {
    let actual = 0;
    const img = $('.prop-galeria-img');
    const ir = (i) => {
      actual = (i + fotos.length) % fotos.length;
      img.src = fotos[actual];
      img.alt = `Foto ${actual + 1} de ${fotos.length}: ${p.titulo}`;
      $('.prop-galeria-cont').textContent = `${actual + 1} / ${fotos.length}`;
      $$('[data-foto]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.foto) === actual)));
    };
    $('.prop-galeria-nav.prev').addEventListener('click', () => ir(actual - 1));
    $('.prop-galeria-nav.next').addEventListener('click', () => ir(actual + 1));
    $('.prop-miniaturas').addEventListener('click', (e) => { const b = e.target.closest('[data-foto]'); if (b) ir(Number(b.dataset.foto)); });
    $('#prop-panel-fotos').addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') ir(actual - 1);
      if (e.key === 'ArrowRight') ir(actual + 1);
    });
  }

  // ---------- Medios: 360° y video (carga diferida, un solo recurso vivo a la vez) ----------
  let viewer = null;
  let filmacion = null;
  let gen = 0; // invalida cargas asíncronas que llegan tarde (cambio de pestaña o de ruta)
  let ambiente = 0;
  let videoIdx = 0;
  let modo360 = false;

  function liberarMedios() {
    gen++;
    try { viewer?.dispose(); } catch (e) { console.error(e); }
    try { filmacion?.dispose(); } catch (e) { console.error(e); }
    viewer = null;
    filmacion = null;
    root.querySelectorAll('.prop-panel video').forEach((v) => { v.pause(); });
    const esc360 = $('.prop-visor'); if (esc360) esc360.replaceChildren();
    const escVid = $('.prop-video-escena'); if (escVid) escVid.replaceChildren();
  }

  const panoramaDe = (i) => {
    const a = panoramas[i] || {};
    return { titulo: a.titulo || `Ambiente ${i + 1}`, seed: a.seed ?? seed + i, url: a.url };
  };

  function marcarAmbiente(i) {
    ambiente = (i + panoramas.length) % panoramas.length;
    $$('[data-amb]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.amb) === ambiente)));
  }

  async function abrir360() {
    const mio = ++gen;
    const cont = $('.prop-visor');
    cont.replaceChildren(h('<div class="prop-cargando" role="status">Cargando tour 360°…</div>'));
    try {
      const { createViewer360 } = await cargarVisor();
      if (mio !== gen) return;
      cont.replaceChildren();
      viewer = createViewer360(cont, {
        panorama: panoramaDe(ambiente),
        onHotspot: () => { marcarAmbiente(ambiente + 1); viewer?.setPanorama(panoramaDe(ambiente)); },
      });
    } catch (e) {
      console.error(e);
      if (mio === gen) cont.replaceChildren(h('<div class="prop-cargando">No pudimos cargar el tour 360°. Intenta de nuevo más tarde.</div>'));
    }
  }

  $('.prop-ambientes')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-amb]');
    if (!b) return;
    marcarAmbiente(Number(b.dataset.amb));
    viewer?.setPanorama(panoramaDe(ambiente));
  });

  const btnPlay = $('.prop-video-play');
  const btn360 = $('.prop-video-360');

  function pintarPlay(reproduciendo) {
    if (!btnPlay) return;
    btnPlay.querySelector('[aria-hidden]').textContent = reproduciendo ? '❚❚' : '▶';
    btnPlay.querySelector('span:last-child').textContent = reproduciendo ? 'Pausa' : 'Reproducir';
    btnPlay.setAttribute('aria-pressed', String(reproduciendo));
  }

  async function abrirVideo() {
    const mio = ++gen;
    const v = videos[videoIdx] || {};
    const escena = $('.prop-video-escena');
    btnPlay.hidden = true;
    if (btn360) {
      btn360.setAttribute('aria-pressed', String(modo360));
      btn360.textContent = modo360 ? '▭ Ver normal' : '🌐 Ver en 360°';
    }
    escena.classList.toggle('es-360', modo360);

    // 1) Video real, modo normal: <video> nativo, nunca autoplay.
    if (v.url && !modo360) {
      const video = h(`<video class="prop-video" controls playsinline preload="metadata" poster="${esc(thumbnail(p, 960, 640))}"></video>`);
      video.src = v.url;
      video.setAttribute('aria-label', v.titulo || 'Video del inmueble');
      escena.replaceChildren(video);
      return;
    }
    // 2) Video real en 360°: el visor lo reproduce como textura.
    if (v.url && modo360) {
      escena.replaceChildren(h('<div class="prop-cargando" role="status">Cargando video 360°…</div>'));
      try {
        const { createViewer360 } = await cargarVisor();
        if (mio !== gen) return;
        escena.replaceChildren();
        viewer = createViewer360(escena, { panorama: { titulo: v.titulo || 'Video 360°', videoUrl: v.url } });
      } catch (e) { console.error(e); if (mio === gen) escena.replaceChildren(h('<div class="prop-cargando">No pudimos cargar el video 360°.</div>')); }
      return;
    }
    // 3) Sin url (datos mock): filmación generada (canvas → captureStream → <video>), sin sonido.
    escena.replaceChildren(h('<div class="prop-cargando" role="status">Preparando la filmación…</div>'));
    try {
      const { createFilmacion } = await cargarFilmacion();
      if (mio !== gen) return;
      const ambientes = panoramas.length ? panoramas.map((a, i) => a.titulo || `Ambiente ${i + 1}`) : ambientesPorDefecto(p);
      filmacion = createFilmacion({ seed: seed + videoIdx, ambientes });
      const video = filmacion.video;
      video.muted = true;
      video.playsInline = true;
      video.classList.add('prop-video');
      video.setAttribute('aria-label', `${v.titulo || 'Recorrido'} de ${p.titulo} (filmación sin sonido)`);
      if (modo360 && filmacion.streamSoportado !== false) {
        const { createViewer360 } = await cargarVisor();
        if (mio !== gen) return;
        escena.replaceChildren();
        await Promise.resolve(filmacion.play()).catch(() => {});
        viewer = createViewer360(escena, { panorama: { titulo: v.titulo || 'Recorrido 360°', videoEl: video } });
        pintarPlay(true);
      } else if (filmacion.streamSoportado === false && filmacion.canvas) {
        // Navegadores sin canvas.captureStream() (R-07): se muestra el recorrido animado directo en el canvas.
        filmacion.canvas.classList.add('prop-video');
        filmacion.canvas.setAttribute('role', 'img');
        filmacion.canvas.setAttribute('aria-label', video.getAttribute('aria-label'));
        escena.replaceChildren(filmacion.canvas);
        pintarPlay(false);
      } else {
        video.poster = thumbnail(p, 960, 640);
        escena.replaceChildren(video);
        pintarPlay(false);
      }
      btnPlay.hidden = false;
    } catch (e) {
      console.error(e);
      if (mio === gen) escena.replaceChildren(h('<div class="prop-cargando">No pudimos preparar la filmación.</div>'));
    }
  }

  btnPlay?.addEventListener('click', async () => {
    if (!filmacion) return;
    const reproduciendo = btnPlay.getAttribute('aria-pressed') === 'true';
    if (reproduciendo) { filmacion.pause(); pintarPlay(false); }
    else { await Promise.resolve(filmacion.play()).catch(() => {}); pintarPlay(true); }
  });
  btn360?.addEventListener('click', () => {
    modo360 = !modo360;
    liberarMedios();
    abrirVideo();
  });
  $('.prop-video-lista')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-video]');
    if (!b) return;
    videoIdx = Number(b.dataset.video);
    $$('[data-video]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    modo360 = videos[videoIdx]?.tipo === '360' && webgl;
    liberarMedios();
    abrirVideo();
  });

  // ---------- Pestañas (roving tabindex + flechas) ----------
  const tabBtns = $$('[role="tab"]');
  function activarTab(idTab, enfocar = false) {
    liberarMedios();
    tabBtns.forEach((b) => {
      const on = b.dataset.tab === idTab;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && enfocar) b.focus();
    });
    $$('.prop-panel').forEach((pn) => { pn.hidden = pn.id !== `prop-panel-${idTab}`; });
    if (idTab === '360') abrir360();
    if (idTab === 'video') {
      modo360 = videos[videoIdx]?.tipo === '360' && webgl;
      abrirVideo();
    }
  }
  $('.prop-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('[role="tab"]');
    if (b && b.getAttribute('aria-selected') !== 'true') activarTab(b.dataset.tab);
  });
  $('.prop-tabs').addEventListener('keydown', (e) => {
    const i = tabBtns.indexOf(document.activeElement);
    if (i < 0) return;
    let j = null;
    if (e.key === 'ArrowRight') j = (i + 1) % tabBtns.length;
    if (e.key === 'ArrowLeft') j = (i - 1 + tabBtns.length) % tabBtns.length;
    if (e.key === 'Home') j = 0;
    if (e.key === 'End') j = tabBtns.length - 1;
    if (j !== null) { e.preventDefault(); activarTab(tabBtns[j].dataset.tab, true); }
  });

  // Pausar la filmación si la pestaña del navegador se oculta
  const onVis = () => { if (document.hidden && filmacion) { filmacion.pause(); pintarPlay(false); } };
  document.addEventListener('visibilitychange', onVis);
  limpiezas.push(() => document.removeEventListener('visibilitychange', onVis));

  // ---------- Mini mapa ----------
  let mini = null;
  if (Number.isFinite(ubic.lat) && Number.isFinite(ubic.lng)) {
    const miniEl = $('.prop-minimapa');
    mini = createMapa(miniEl, {
      centro: { lat: ubic.lat, lng: ubic.lng },
      zoom: 15,
      propiedades: [p],
      agrupar: false,
      basemap: p.tipo === 'terreno' ? 'satelite' : 'calles', // ESRI (A-6.2)
      leaflet: { scrollWheelZoom: false },
    });
    const activar = $('.prop-minimapa-activar');
    const bloquear = () => {
      if (mq.matches) {
        mini.map.dragging.disable();
        mini.map.touchZoom.disable();
        activar.hidden = false;
      } else {
        mini.map.dragging.enable();
        mini.map.touchZoom.enable();
        activar.hidden = true;
      }
    };
    bloquear();
    activar.addEventListener('click', () => {
      mini.map.dragging.enable();
      mini.map.touchZoom.enable();
      activar.hidden = true;
    });
    mq.addEventListener('change', bloquear);
    limpiezas.push(() => mq.removeEventListener('change', bloquear));
  }

  // ---------- Similares ----------
  const sim = similares(p);
  if (sim.length) {
    const grid = $('.prop-similares-grid');
    sim.forEach((x) => grid.appendChild(propertyCard(x)));
    $('.prop-similares').hidden = false;
  }

  return () => {
    liberarMedios();
    limpiezas.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
    mini?.dispose();
    document.title = tituloAnterior;
  };
}
