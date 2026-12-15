// Programa de creadores de TikTok (E12: HU-73, HU-74, HU-76, HU-78, HU-79, HU-82).
// Rutas: #/creadores (registrar video y panel) · #/creadores?inmueble=<id> (con el inmueble elegido) ·
//        #/creadores/billetera (saldo y canje por USDT)
import {
  MODO_DEMO, VISTAS_POR_TOKEN, TOKENS_POR_USDT, SUMINISTRO_TOTAL, CANJE_MINIMO_TOKENS, PERIODO_MAX_DIAS, REDES_USDT,
  formatUSDT, tokensPorVistas, usdtPorTokens, getPromociones, getCanjes, resumenTokens, estadoPromo,
  registrarPromocion, revisarVistas, revisarTodas, vistasDelPeriodo, eliminarPromocion, solicitarCanje, analizarLinkTikTok,
} from '../data/creadores.js';
import { hoyISO, sumarDias } from '../data/temporal.js';
import { getPropiedad, getPropiedades } from '../data/store.js';
import { esc, toast, formatPrecio } from '../components/ui.js';
import '../styles/creadores.css';

const nf = new Intl.NumberFormat('es-BO');
const fecha = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Intl.DateTimeFormat('es-BO', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(y, m - 1, d)); };
const ESTADOS = { programada: ['Programada', 'prog'], activa: ['Midiendo vistas', 'act'], finalizada: ['Finalizada', 'fin'] };

const AVISO_DEMO = MODO_DEMO
  ? `<div class="cr-demo" role="note"><strong>Versión de demostración.</strong> Las vistas son simuladas (todavía no se leen de TikTok) y los canjes no envían USDT reales.</div>` : '';

function cabecera(activo) {
  const { saldo } = resumenTokens();
  return `
    <div class="cr-top">
      <div class="container cr-top-in">
        <a class="cr-marca" href="#/creadores">Creadores Inmobo</a>
        <nav class="cr-nav" aria-label="Creadores">
          <a href="#/creadores" ${activo === 'panel' ? 'aria-current="page"' : ''}>Mis videos</a>
          <a href="#/creadores/billetera" ${activo === 'billetera' ? 'aria-current="page"' : ''}>Billetera · <strong>${nf.format(saldo)}</strong> tokens</a>
        </nav>
      </div>
    </div>`;
}

export function render(container, { path, query }) {
  revisarTodas(); // en producción lo hace el backend una vez por día
  if (path[0] === 'billetera') return billetera(container);
  return panel(container, query);
}

// ======================================================= Panel: registrar video y ver promociones
function panel(container, query) {
  const props = getPropiedades().filter((p) => p.operacion !== 'remate');
  const elegido = getPropiedad(query.get('inmueble') || '') ? query.get('inmueble') : '';
  const hoy = hoyISO();
  const { tesoreria } = resumenTokens();

  container.innerHTML = `
    <div class="cr">
      ${cabecera('panel')}
      <section class="cr-hero">
        <div class="container">
          <h1>Promociona inmuebles en TikTok y gana tokens</h1>
          <p>Publica un video sobre un inmueble de Inmobo, pega aquí su link y elige el periodo de la campaña. Revisamos las vistas de tu video <strong>todos los días</strong> durante ese periodo y te pagamos en tokens, que canjeas por USDT aquí mismo.</p>
          <ul class="cr-reglas">
            <li><strong>${VISTAS_POR_TOKEN} vistas</strong><span>= 1 token</span></li>
            <li><strong>${TOKENS_POR_USDT} tokens</strong><span>= 1 USDT</span></li>
            <li><strong>${nf.format(SUMINISTRO_TOTAL)}</strong><span>tokens en total, ni uno más</span></li>
            <li><strong class="cr-tesoreria">${nf.format(tesoreria)}</strong><span>disponibles para pagar</span></li>
          </ul>
        </div>
      </section>
      <div class="container">
        ${AVISO_DEMO}
        <div class="cr-grid">
          <form class="cr-card cr-form" novalidate>
            <h2>Registrar un video</h2>
            <label>Inmueble que promocionas
              <select name="propiedadId" required>
                <option value="">Elige un inmueble…</option>
                ${props.map((p) => `<option value="${esc(p.id)}" ${p.id === elegido ? 'selected' : ''}>${esc(p.titulo)} · ${esc(p.ubicacion.ciudad)}</option>`).join('')}
              </select>
              <span class="cr-err" data-err="propiedadId"></span>
            </label>
            <label>Link de tu video de TikTok
              <input name="link" type="url" inputmode="url" autocomplete="off" placeholder="https://www.tiktok.com/@tuusuario/video/…" required>
              <span class="cr-ayuda">En TikTok abre tu video, toca <em>Compartir</em> y luego <em>Copiar enlace</em>.</span>
              <span class="cr-err" data-err="link"></span>
            </label>
            <div class="cr-fechas">
              <label>Desde<input name="desde" type="date" value="${hoy}" required><span class="cr-err" data-err="desde"></span></label>
              <label>Hasta<input name="hasta" type="date" value="${sumarDias(hoy, 21)}" required><span class="cr-err" data-err="hasta"></span></label>
            </div>
            <p class="cr-ayuda">Solo se pagan las vistas que el video gane dentro del periodo (máximo ${PERIODO_MAX_DIAS} días). Las que ya tenía antes no cuentan.</p>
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
    </div>`;

  const form = container.querySelector('.cr-form');
  const calcIn = container.querySelector('.cr-calc-in');
  const calcOut = container.querySelector('.cr-calc-out');
  const pintarCalc = () => {
    const v = Math.max(0, Math.floor(Number(calcIn.value) || 0));
    const t = tokensPorVistas(v);
    calcOut.innerHTML = `<strong>${nf.format(t)} tokens</strong> = <strong>${formatUSDT(usdtPorTokens(t))}</strong>`;
  };
  calcIn.addEventListener('input', pintarCalc);
  pintarCalc();

  form.link.addEventListener('blur', () => {
    const r = analizarLinkTikTok(form.link.value);
    mostrarErrores(form, form.link.value.trim() && !r.ok ? { link: r.error } : {}, ['link']);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const datos = Object.fromEntries(new FormData(form));
    const r = registrarPromocion(datos);
    mostrarErrores(form, r.ok ? {} : r.errores, ['propiedadId', 'link', 'desde', 'hasta']);
    if (!r.ok) { form.querySelector('[aria-invalid="true"]')?.focus(); return; }
    form.link.value = '';
    toast(r.promo.tokensPagados ? `Video registrado. Ya ganaste ${nf.format(r.promo.tokensPagados)} tokens.` : 'Video registrado. Revisaremos sus vistas cada día del periodo.');
    repintar();
  });

  const lista = container.querySelector('.cr-lista');
  function repintar() {
    const promos = getPromociones();
    container.querySelector('.cr-top').outerHTML = cabecera('panel');
    container.querySelector('.cr-tesoreria').textContent = nf.format(resumenTokens().tesoreria);
    lista.innerHTML = promos.length ? promos.map(tarjeta).join('')
      : '<p class="cr-vacio">Todavía no registraste ningún video. Pega el link de tu primer video arriba.</p>';
  }
  lista.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-acc]');
    if (!b) return;
    const id = b.closest('[data-id]').dataset.id;
    if (b.dataset.acc === 'revisar') {
      const r = revisarVistas(id);
      toast(r?.nuevas ? `Se tomaron ${r.nuevas} lectura${r.nuevas === 1 ? '' : 's'} nueva${r.nuevas === 1 ? '' : 's'}.` : 'Ya está al día: la próxima lectura es mañana.');
      repintar();
    } else if (b.dataset.acc === 'quitar') {
      if (eliminarPromocion(id)) { toast('Video quitado.'); repintar(); }
    }
  });
  repintar();
}

function tarjeta(p) {
  const prop = getPropiedad(p.propiedadId);
  const est = estadoPromo(p);
  const [estTxt, estCls] = ESTADOS[est];
  const vistas = vistasDelPeriodo(p);
  const pendientes = p.lecturas.at(-1)?.pendientes || 0;
  const ultimas = p.lecturas.slice(-7).reverse();
  return `
    <article class="cr-card cr-promo" data-id="${esc(p.id)}">
      <header class="cr-promo-head">
        <div>
          <h3>${prop ? `<a href="#/propiedad/${esc(prop.id)}">${esc(prop.titulo)}</a>` : 'Inmueble no disponible'}</h3>
          <p class="muted">${prop ? `${esc(prop.ubicacion.ciudad)} · ${esc(formatPrecio(prop.precio))} · ` : ''}<a href="${esc(p.url)}" target="_blank" rel="noopener">Ver video${p.usuario ? ` de @${esc(p.usuario)}` : ''}</a></p>
        </div>
        <span class="cr-estado cr-estado-${estCls}">${estTxt}</span>
      </header>
      <p class="cr-periodo">Periodo: <strong>${fecha(p.desde)}</strong> al <strong>${fecha(p.hasta)}</strong></p>
      <dl class="cr-metricas">
        <div><dt>Vistas en el periodo</dt><dd>${nf.format(vistas)}</dd></div>
        <div><dt>Tokens ganados</dt><dd>${nf.format(p.tokensPagados)}</dd></div>
        <div><dt>Equivale a</dt><dd>${formatUSDT(usdtPorTokens(p.tokensPagados))}</dd></div>
      </dl>
      ${pendientes ? `<p class="cr-aviso">Quedan ${nf.format(pendientes)} tokens por pagar: la tesorería se agotó. Se pagarán cuando vuelvan tokens a la tesorería.</p>` : ''}
      ${ultimas.length ? `
        <details class="cr-lecturas">
          <summary>Lecturas diarias (${p.lecturas.length})</summary>
          <table>
            <thead><tr><th>Día</th><th>Vistas del video</th><th>Vistas del periodo</th><th>Tokens pagados</th></tr></thead>
            <tbody>${ultimas.map((l) => `<tr><td>${fecha(l.fecha)}</td><td>${nf.format(l.acumuladas)}</td><td>${nf.format(l.vistasPeriodo)}</td><td>${l.tokens ? `+${nf.format(l.tokens)}` : '0'}</td></tr>`).join('')}</tbody>
          </table>
          ${p.lecturas.length > 7 ? '<p class="muted">Se muestran los últimos 7 días.</p>' : ''}
        </details>` : `<p class="muted">La primera lectura será el ${fecha(p.desde)}.</p>`}
      <div class="cr-acciones">
        ${est !== 'finalizada' ? '<button type="button" class="btn btn-sm" data-acc="revisar">Revisar vistas ahora</button>' : ''}
        ${p.tokensPagados === 0 ? '<button type="button" class="btn btn-sm cr-quitar" data-acc="quitar">Quitar</button>' : ''}
      </div>
    </article>`;
}

// ======================================================= Billetera: saldo y canje
function billetera(container) {
  const pintar = () => {
    const r = resumenTokens();
    const canjes = getCanjes();
    container.innerHTML = `
      <div class="cr">
        ${cabecera('billetera')}
        <div class="container cr-billetera">
          ${AVISO_DEMO}
          <section class="cr-card cr-saldo">
            <h1>Tu saldo</h1>
            <p class="cr-saldo-n"><strong>${nf.format(r.saldo)}</strong> tokens</p>
            <p>Equivale a <strong>${formatUSDT(usdtPorTokens(r.saldo))}</strong> · ${TOKENS_POR_USDT} tokens = 1 USDT</p>
            <p class="muted">Ganaste ${nf.format(r.ganados)} tokens y canjeaste ${nf.format(r.canjeados)}.</p>
          </section>
          <form class="cr-card cr-canje" novalidate>
            <h2>Canjear tokens por USDT</h2>
            <label>Tokens a canjear
              <input name="tokens" type="number" min="${CANJE_MINIMO_TOKENS}" step="${TOKENS_POR_USDT}" max="${r.saldo}" value="${Math.max(CANJE_MINIMO_TOKENS, Math.floor(r.saldo / TOKENS_POR_USDT) * TOKENS_POR_USDT)}" ${r.saldo < CANJE_MINIMO_TOKENS ? 'disabled' : ''}>
              <span class="cr-ayuda cr-recibes" aria-live="polite"></span>
              <span class="cr-err" data-err="tokens"></span>
            </label>
            <label>Red de tu billetera
              <select name="red">${Object.entries(REDES_USDT).map(([k, v]) => `<option value="${k}">${esc(v.nombre)}</option>`).join('')}</select>
              <span class="cr-err" data-err="red"></span>
            </label>
            <label>Dirección de tu billetera USDT
              <input name="direccion" autocomplete="off" spellcheck="false" placeholder="${esc(REDES_USDT['TRC-20'].ejemplo)}">
              <span class="cr-err" data-err="direccion"></span>
            </label>
            <p class="cr-ayuda">Revisa la red y la dirección: un envío a una dirección equivocada no se puede recuperar. Al canjear, los tokens vuelven a la tesorería de Inmobo.</p>
            <button class="btn btn-primary" type="submit" ${r.saldo < CANJE_MINIMO_TOKENS ? 'disabled' : ''}>Canjear</button>
            ${r.saldo < CANJE_MINIMO_TOKENS ? `<p class="muted">Necesitas al menos ${CANJE_MINIMO_TOKENS} tokens (1 USDT) para canjear.</p>` : ''}
          </form>
          <section class="cr-card">
            <h2>Historial de canjes</h2>
            ${canjes.length ? `<table class="cr-tabla"><thead><tr><th>Fecha</th><th>Tokens</th><th>USDT</th><th>Red</th><th>Estado</th></tr></thead><tbody>
              ${canjes.map((c) => `<tr><td>${new Intl.DateTimeFormat('es-BO', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(c.fecha))}</td><td>${nf.format(c.tokens)}</td><td>${formatUSDT(c.usdt)}</td><td>${esc(c.red)}</td><td>${c.estado === 'demo' ? 'Demostración (sin envío)' : c.estado === 'pagado' ? 'Pagado' : 'Solicitado'}</td></tr>`).join('')}
            </tbody></table>` : '<p class="cr-vacio">Todavía no hiciste canjes.</p>'}
          </section>
        </div>
      </div>`;

    const form = container.querySelector('.cr-canje');
    const recibes = form.querySelector('.cr-recibes');
    const pintarRecibes = () => { recibes.textContent = `Recibes ${formatUSDT(usdtPorTokens(Math.floor(Number(form.tokens.value) || 0)))}`; };
    form.tokens.addEventListener('input', pintarRecibes);
    form.red.addEventListener('change', () => { form.direccion.placeholder = REDES_USDT[form.red.value].ejemplo; });
    pintarRecibes();
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const res = solicitarCanje(Object.fromEntries(new FormData(form)));
      mostrarErrores(form, res.ok ? {} : res.errores, ['tokens', 'red', 'direccion']);
      if (!res.ok) { form.querySelector('[aria-invalid="true"]')?.focus(); return; }
      toast(`Canje de ${nf.format(res.canje.tokens)} tokens por ${formatUSDT(res.canje.usdt)} registrado.`);
      pintar();
    });
  };
  pintar();
}

function mostrarErrores(form, errores, campos) {
  for (const c of campos) {
    const el = form.elements[c];
    const msg = errores[c] || '';
    if (el) el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    const span = form.querySelector(`[data-err="${c}"]`);
    if (span) span.textContent = msg;
  }
}
