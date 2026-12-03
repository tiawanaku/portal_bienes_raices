// Herramientas financieras (HU-36, HU-37, HU-38) — Dev 3.
// Parámetros de URL (adenda A-5): ?h=credito&precio=&moneda=USD|BOB · ?h=anticretico&monto= · ?h=conversor
import '../styles/herramientas.css';
import { TIPO_CAMBIO } from '../data/store.js';
import { esc, h } from '../components/ui.js';

/**
 * Tasas REFERENCIALES (editables en la página y aquí). Las valida el PO con el cliente (riesgo R-11).
 * Vivienda de interés social: tasas máximas por tramo de valor del inmueble en UFV (Ley 393 y su reglamento, DS 1842).
 * Crédito comercial: tasa promedio referencial de la banca para vivienda sin subsidio.
 */
export const TASAS_REFERENCIALES = Object.freeze({
  ufv: 3.0, // Bs por UFV (referencial; verificar el valor del día en el BCB)
  social: Object.freeze([
    Object.freeze({ hastaUFV: 255000, tasa: 5.5 }),
    Object.freeze({ hastaUFV: 380000, tasa: 6 }),
    Object.freeze({ hastaUFV: 460000, tasa: 6.5 }),
  ]),
  topeDepartamentoUFV: 400000, // los departamentos tienen un tope menor que las casas
  comercial: 9,
});

const TABS = [
  { id: 'credito', label: 'Crédito de vivienda', icono: '🏦' },
  { id: 'anticretico', label: 'Anticrético vs. alquiler', icono: '🔑' },
  { id: 'conversor', label: 'Conversor Bs ⇄ $us', icono: '💱' },
];

const nf0 = new Intl.NumberFormat('es-BO', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const nfPct = new Intl.NumberFormat('es-BO', { maximumFractionDigits: 2 });
const sim = (m) => (m === 'USD' ? '$us' : 'Bs');
const dinero = (n, m, dec = 0) => `${sim(m)} ${(dec ? nf2 : nf0).format(n)}`;
const convertir = (n, de, a, tc = TIPO_CAMBIO) => (de === a ? n : de === 'USD' ? n * tc : n / tc);
const otra = (m) => (m === 'USD' ? 'BOB' : 'USD');
const num = (v) => {
  const n = Number(String(v ?? '').trim().replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : NaN;
};

/** Sistema francés: cuota fija. P = monto, tasaAnual en %, n = meses. */
export function cuotaFrancesa(P, tasaAnual, n) {
  const i = tasaAnual / 100 / 12;
  if (i === 0) return P / n;
  return (P * i) / (1 - (1 + i) ** -n);
}

export function tablaAmortizacion(P, tasaAnual, n) {
  const i = tasaAnual / 100 / 12;
  const cuota = cuotaFrancesa(P, tasaAnual, n);
  let saldo = P;
  const filas = [];
  for (let m = 1; m <= n; m++) {
    const interes = saldo * i;
    let capital = cuota - interes;
    if (m === n) capital = saldo; // ajuste de redondeo en la última cuota
    saldo = Math.max(0, saldo - capital);
    filas.push({ mes: m, cuota: capital + interes, interes, capital, saldo });
  }
  return filas;
}

/** Anticrético vs. alquiler (HU-37). Costo de oportunidad con interés simple. */
export function compararAnticretico({ montoUSD, meses, alquilerBs, rendimiento, tc = TIPO_CAMBIO }) {
  const ahorroBs = alquilerBs * meses;
  const costoUSD = montoUSD * (rendimiento / 100) * (meses / 12);
  const costoBs = costoUSD * tc;
  const beneficioBs = ahorroBs - costoBs;
  const costoMensualBs = costoBs / meses;
  const rendimientoImplicito = montoUSD > 0 ? ((alquilerBs * 12) / (montoUSD * tc)) * 100 : 0;
  return { ahorroBs, costoUSD, costoBs, beneficioBs, costoMensualBs, rendimientoImplicito };
}

export function render(container, { query }) {
  const inicial = TABS.some((t) => t.id === query.get('h')) ? query.get('h') : 'credito';
  const tasas = { ufv: TASAS_REFERENCIALES.ufv, social: TASAS_REFERENCIALES.social.map((t) => ({ ...t })), topeDepartamentoUFV: TASAS_REFERENCIALES.topeDepartamentoUFV, comercial: TASAS_REFERENCIALES.comercial };

  const precioQ = num(query.get('precio'));
  const monedaQ = query.get('moneda') === 'BOB' ? 'BOB' : 'USD';
  const montoQ = num(query.get('monto'));

  const root = h(`
    <section class="herr container section">
      <header class="herr-head">
        <p class="herr-eyebrow">Herramientas</p>
        <h1>Calcula antes de decidir</h1>
        <p class="herr-lead">Simula tu crédito de vivienda, compara el anticrético con el alquiler y convierte entre bolivianos y dólares. Todos los cálculos son referenciales.</p>
      </header>
      <div class="herr-tabs" role="tablist" aria-label="Herramientas">
        ${TABS.map((t) => `<button type="button" role="tab" class="herr-tab" id="herr-tab-${t.id}" data-tab="${t.id}" aria-controls="herr-panel-${t.id}" aria-selected="${t.id === inicial}" tabindex="${t.id === inicial ? 0 : -1}"><span aria-hidden="true">${t.icono}</span> ${t.label}</button>`).join('')}
      </div>
      <div class="herr-panel" role="tabpanel" id="herr-panel-credito" aria-labelledby="herr-tab-credito" ${inicial === 'credito' ? '' : 'hidden'}></div>
      <div class="herr-panel" role="tabpanel" id="herr-panel-anticretico" aria-labelledby="herr-tab-anticretico" ${inicial === 'anticretico' ? '' : 'hidden'}></div>
      <div class="herr-panel" role="tabpanel" id="herr-panel-conversor" aria-labelledby="herr-tab-conversor" ${inicial === 'conversor' ? '' : 'hidden'}></div>
    </section>`);
  container.appendChild(root);

  montarCredito(root.querySelector('#herr-panel-credito'), tasas, {
    precio: precioQ > 0 ? precioQ : 100000,
    moneda: monedaQ,
  });
  montarAnticretico(root.querySelector('#herr-panel-anticretico'), { monto: montoQ > 0 ? montoQ : 20000 });
  montarConversor(root.querySelector('#herr-panel-conversor'));

  // Pestañas accesibles (flechas, Inicio, Fin) sincronizadas con ?h=
  const $tabs = [...root.querySelectorAll('.herr-tab')];
  function activar(id, { foco = false } = {}) {
    $tabs.forEach((t) => {
      const on = t.dataset.tab === id;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && foco) t.focus();
    });
    root.querySelectorAll('.herr-panel').forEach((p) => { p.hidden = p.id !== `herr-panel-${id}`; });
    const q = new URLSearchParams({ h: id });
    if (id === 'credito' && precioQ > 0) { q.set('precio', String(precioQ)); q.set('moneda', monedaQ); }
    if (id === 'anticretico' && montoQ > 0) q.set('monto', String(montoQ));
    history.replaceState(history.state, '', `#/herramientas?${q}`);
  }
  $tabs.forEach((t, i) => {
    t.addEventListener('click', () => activar(t.dataset.tab));
    t.addEventListener('keydown', (e) => {
      const map = { ArrowRight: (i + 1) % $tabs.length, ArrowLeft: (i - 1 + $tabs.length) % $tabs.length, Home: 0, End: $tabs.length - 1 };
      if (!(e.key in map)) return;
      e.preventDefault();
      activar($tabs[map[e.key]].dataset.tab, { foco: true });
    });
  });
}

// ---------------- HU-36 · Simulador de crédito ----------------
function montarCredito(panel, tasas, pre) {
  const st = { precio: pre.precio, moneda: pre.moneda, inicial: 20, tasa: tasas.comercial, plazo: 20, monedaCredito: pre.moneda, tipoVivienda: 'departamento', preset: 'comercial' };
  const el = h(`
    <div class="herr-grid">
      <form class="herr-form card" novalidate aria-labelledby="cr-titulo">
        <h2 id="cr-titulo">Simulador de crédito de vivienda</h2>
        <div class="herr-row">
          <div class="field herr-grow"><label for="cr-precio">Precio del inmueble</label>
            <input id="cr-precio" type="number" inputmode="decimal" min="0" step="any" value="${st.precio}" aria-describedby="cr-precio-err" /></div>
          <div class="field"><label for="cr-moneda">Moneda</label>
            <select id="cr-moneda"><option value="USD">$us</option><option value="BOB">Bs</option></select></div>
        </div>
        <p class="herr-err" id="cr-precio-err" hidden></p>
        <div class="field">
          <label for="cr-inicial">Cuota inicial: <output id="cr-inicial-out" for="cr-inicial">${st.inicial} %</output></label>
          <input id="cr-inicial" type="range" min="10" max="90" step="1" value="${st.inicial}" aria-describedby="cr-inicial-hint" />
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
            <input id="cr-tasa" type="number" inputmode="decimal" min="0.1" max="30" step="0.01" value="${st.tasa}" aria-describedby="cr-tasa-err" /></div>
          <div class="field"><label for="cr-plazo">Plazo (años)</label>
            <input id="cr-plazo" type="number" inputmode="numeric" min="5" max="30" step="1" value="${st.plazo}" aria-describedby="cr-plazo-err" /></div>
          <div class="field"><label for="cr-mcred">Moneda del crédito</label>
            <select id="cr-mcred"><option value="BOB">Bs</option><option value="USD">$us</option></select></div>
        </div>
        <p class="herr-err" id="cr-tasa-err" hidden></p>
        <p class="herr-err" id="cr-plazo-err" hidden></p>

        <details class="herr-tasas">
          <summary>Tasas referenciales (editables)</summary>
          <p class="herr-hint">Valores referenciales para la simulación. Cada entidad financiera fija su tasa dentro de los topes de la normativa: confírmala con tu banco.</p>
          <div class="herr-tasas-grid">
            <div class="field"><label for="tx-ufv">Valor de la UFV (Bs)</label><input id="tx-ufv" type="number" step="0.00001" min="0.1" value="${tasas.ufv}" /></div>
            ${tasas.social.map((t, i) => `<div class="field"><label for="tx-s${i}">Social hasta UFV ${nf0.format(t.hastaUFV)} (%)</label><input id="tx-s${i}" data-social="${i}" type="number" step="0.01" min="0" value="${t.tasa}" /></div>`).join('')}
            <div class="field"><label for="tx-com">Comercial (%)</label><input id="tx-com" type="number" step="0.01" min="0" value="${tasas.comercial}" /></div>
          </div>
          <button type="button" class="btn btn-sm" data-restablecer-tasas>Restablecer valores</button>
        </details>
      </form>

      <div class="herr-res card" aria-live="polite" aria-atomic="false">
        <div class="herr-res-body"></div>
      </div>
    </div>`);
  panel.appendChild(el);

  const $ = (s) => el.querySelector(s);
  $('#cr-moneda').value = st.moneda;
  $('#cr-mcred').value = st.monedaCredito;
  const $res = $('.herr-res-body');

  function valorUFV() {
    const precioBs = convertir(st.precio, st.moneda, 'BOB');
    return precioBs / tasas.ufv;
  }
  function tasaSocial() {
    const v = valorUFV();
    const tope = st.tipoVivienda === 'departamento' ? tasas.topeDepartamentoUFV : tasas.social[tasas.social.length - 1].hastaUFV;
    if (!(v > 0) || v > tope) return null;
    return tasas.social.find((t) => v <= t.hastaUFV)?.tasa ?? null;
  }
  function aplicarPreset() {
    el.querySelectorAll('[data-preset]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.preset === st.preset)));
    $('.herr-social-opts').hidden = st.preset !== 'social';
    const $nota = $('.herr-preset-nota');
    if (st.preset === 'social') {
      const t = tasaSocial();
      const ufv = nf0.format(valorUFV());
      if (t == null) {
        $nota.innerHTML = `<span class="herr-warn">El inmueble (≈ UFV ${esc(ufv)}) supera el tope de vivienda social para ${st.tipoVivienda === 'casa' ? 'casas' : 'departamentos'}. Usa la tasa comercial.</span>`;
      } else {
        st.tasa = t;
        $('#cr-tasa').value = t;
        $nota.innerHTML = `Valor ≈ UFV ${esc(ufv)} → tasa máxima referencial <strong>${nfPct.format(t)} %</strong>. Requisito habitual: que sea tu única vivienda. Este crédito se otorga en bolivianos.`;
        if (st.monedaCredito !== 'BOB') { st.monedaCredito = 'BOB'; $('#cr-mcred').value = 'BOB'; }
      }
    } else if (st.preset === 'comercial') {
      st.tasa = tasas.comercial;
      $('#cr-tasa').value = st.tasa;
      $nota.textContent = `Tasa referencial de ${nfPct.format(tasas.comercial)} % para vivienda sin subsidio.`;
    } else {
      $nota.textContent = 'Tasa personalizada.';
    }
  }

  function errores() {
    const e = {};
    if (!(st.precio > 0)) e.precio = `Ingresa el precio del inmueble en ${sim(st.moneda)}.`;
    if (!(st.tasa > 0 && st.tasa <= 30)) e.tasa = 'La tasa debe estar entre 0,1 % y 30 %.';
    if (!(Number.isInteger(st.plazo) && st.plazo >= 5 && st.plazo <= 30)) e.plazo = 'El plazo debe ser de 5 a 30 años.';
    return e;
  }

  function mostrarErrores(e) {
    [['precio', '#cr-precio'], ['tasa', '#cr-tasa'], ['plazo', '#cr-plazo']].forEach(([k, sel]) => {
      const p = $(`#cr-${k}-err`);
      p.hidden = !e[k];
      p.textContent = e[k] ?? '';
      if (e[k]) $(sel).setAttribute('aria-invalid', 'true'); else $(sel).removeAttribute('aria-invalid');
    });
  }

  function calcular() {
    const e = errores();
    mostrarErrores(e);
    if (Object.keys(e).length) {
      $res.innerHTML = '<p class="herr-vacio">Completa los datos del simulador para ver tu cuota.</p>';
      return;
    }
    const mc = st.monedaCredito;
    const precioCred = convertir(st.precio, st.moneda, mc);
    const inicial = precioCred * (st.inicial / 100);
    const P = precioCred - inicial;
    const n = st.plazo * 12;
    const cuota = cuotaFrancesa(P, st.tasa, n);
    const total = cuota * n;
    const intereses = total - P;
    const ingreso = cuota / 0.3;
    const tabla = tablaAmortizacion(P, st.tasa, n);
    const pctCap = (P / total) * 100;
    const anual = [];
    for (let a = 0; a < st.plazo; a++) {
      const f = tabla.slice(a * 12, a * 12 + 12);
      anual.push({ anio: a + 1, capital: f.reduce((s, x) => s + x.capital, 0), interes: f.reduce((s, x) => s + x.interes, 0), saldo: f[f.length - 1].saldo });
    }
    const alt = (v, dec = 0) => dinero(convertir(v, mc, otra(mc)), otra(mc), dec);
    $res.innerHTML = `
      <h3 class="herr-res-lbl">Tu cuota mensual</h3>
      <p class="herr-cuota"><strong>${dinero(cuota, mc, 2)}</strong><span>≈ ${alt(cuota, 2)}</span></p>
      <dl class="herr-datos">
        <div><dt>Cuota inicial (${st.inicial} %)</dt><dd>${dinero(inicial, mc)}<span>≈ ${alt(inicial)}</span></dd></div>
        <div><dt>Monto financiado</dt><dd>${dinero(P, mc)}<span>≈ ${alt(P)}</span></dd></div>
        <div><dt>Total pagado en ${st.plazo} años</dt><dd>${dinero(total, mc)}<span>≈ ${alt(total)}</span></dd></div>
        <div><dt>Total de intereses</dt><dd>${dinero(intereses, mc)}<span>≈ ${alt(intereses)}</span></dd></div>
        <div class="herr-dato-destacado"><dt>Ingreso familiar mínimo sugerido</dt><dd>${dinero(ingreso, mc)}<span>≈ ${alt(ingreso)} · la cuota no debería pasar del 30 % de tus ingresos</span></dd></div>
      </dl>
      <figure class="herr-barra-fig">
        <figcaption>¿Cuánto de lo que pagas es capital y cuánto interés?</figcaption>
        <div class="herr-barra" role="img" aria-label="Capital ${nfPct.format(pctCap)} %, intereses ${nfPct.format(100 - pctCap)} % del total pagado">
          <span class="herr-barra-cap" style="width:${pctCap}%"></span><span class="herr-barra-int" style="width:${100 - pctCap}%"></span>
        </div>
        <ul class="herr-leyenda">
          <li><span class="herr-sw herr-sw-cap" aria-hidden="true"></span> Capital ${nf0.format(pctCap)} % · ${dinero(P, mc)}</li>
          <li><span class="herr-sw herr-sw-int" aria-hidden="true"></span> Intereses ${nf0.format(100 - pctCap)} % · ${dinero(intereses, mc)}</li>
        </ul>
      </figure>
      <details class="herr-detalle">
        <summary>Tabla de amortización del primer año</summary>
        <div class="herr-tabla-scroll" tabindex="0" role="region" aria-label="Tabla de amortización del primer año">
          <table class="herr-tabla">
            <thead><tr><th scope="col">Mes</th><th scope="col">Cuota</th><th scope="col">Interés</th><th scope="col">Capital</th><th scope="col">Saldo</th></tr></thead>
            <tbody>${tabla.slice(0, 12).map((f) => `<tr><th scope="row">${f.mes}</th><td>${nf2.format(f.cuota)}</td><td>${nf2.format(f.interes)}</td><td>${nf2.format(f.capital)}</td><td>${nf0.format(f.saldo)}</td></tr>`).join('')}</tbody>
          </table>
        </div>
        <p class="herr-hint">Montos en ${sim(mc)}.</p>
      </details>
      <details class="herr-detalle">
        <summary>Resumen por año</summary>
        <div class="herr-tabla-scroll" tabindex="0" role="region" aria-label="Resumen de pagos por año">
          <table class="herr-tabla">
            <thead><tr><th scope="col">Año</th><th scope="col">Capital</th><th scope="col">Interés</th><th scope="col">Saldo al cierre</th></tr></thead>
            <tbody>${anual.map((f) => `<tr><th scope="row">${f.anio}</th><td>${nf0.format(f.capital)}</td><td>${nf0.format(f.interes)}</td><td>${nf0.format(f.saldo)}</td></tr>`).join('')}</tbody>
          </table>
        </div>
        <p class="herr-hint">Montos en ${sim(mc)}.</p>
      </details>
      <p class="herr-aviso" role="note">Simulación referencial con el sistema francés (cuota fija) y tasa fija. No incluye seguros de desgravamen e inmueble, comisiones ni gastos de trámite. Las tasas son referenciales: consulte las condiciones vigentes con su entidad financiera. Tipo de cambio Bs ${nf2.format(TIPO_CAMBIO)}.</p>`;
  }

  const onNum = (sel, key, { entero = false, preset } = {}) => $(sel).addEventListener('input', (e) => {
    const v = num(e.target.value);
    st[key] = entero ? (Number.isFinite(v) ? Math.round(v) === v ? v : NaN : NaN) : v;
    if (preset) { st.preset = preset; aplicarPreset(); }
    if (key === 'precio' && st.preset === 'social') aplicarPreset();
    calcular();
  });
  onNum('#cr-precio', 'precio');
  onNum('#cr-tasa', 'tasa', { preset: 'personalizada' });
  onNum('#cr-plazo', 'plazo', { entero: true });
  $('#cr-inicial').addEventListener('input', (e) => {
    st.inicial = Math.max(10, Math.min(90, Number(e.target.value)));
    $('#cr-inicial-out').textContent = `${st.inicial} %`;
    calcular();
  });
  $('#cr-moneda').addEventListener('change', (e) => {
    // Al cambiar la moneda se convierte el precio para no alterar el valor del inmueble.
    const nueva = e.target.value;
    if (st.precio > 0) { st.precio = Math.round(convertir(st.precio, st.moneda, nueva)); $('#cr-precio').value = st.precio; }
    st.moneda = nueva;
    if (st.preset === 'social') aplicarPreset();
    calcular();
  });
  $('#cr-mcred').addEventListener('change', (e) => { st.monedaCredito = e.target.value; if (st.preset === 'social' && st.monedaCredito === 'USD') $('.herr-preset-nota').insertAdjacentHTML('beforeend', ' <span class="herr-warn">Ojo: la vivienda social se financia en bolivianos.</span>'); calcular(); });
  $('#cr-tipo-viv').addEventListener('change', (e) => { st.tipoVivienda = e.target.value; aplicarPreset(); calcular(); });
  el.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => { st.preset = b.dataset.preset; aplicarPreset(); calcular(); }));
  // Tasas editables
  $('#tx-ufv').addEventListener('input', (e) => { const v = num(e.target.value); if (v > 0) { tasas.ufv = v; if (st.preset === 'social') { aplicarPreset(); calcular(); } } });
  $('#tx-com').addEventListener('input', (e) => { const v = num(e.target.value); if (v > 0) { tasas.comercial = v; if (st.preset === 'comercial') { aplicarPreset(); calcular(); } } });
  el.querySelectorAll('[data-social]').forEach((inp) => inp.addEventListener('input', (e) => {
    const v = num(e.target.value);
    if (v > 0) { tasas.social[Number(inp.dataset.social)].tasa = v; if (st.preset === 'social') { aplicarPreset(); calcular(); } }
  }));
  $('[data-restablecer-tasas]').addEventListener('click', () => {
    tasas.ufv = TASAS_REFERENCIALES.ufv;
    tasas.comercial = TASAS_REFERENCIALES.comercial;
    TASAS_REFERENCIALES.social.forEach((t, i) => { tasas.social[i].tasa = t.tasa; $(`#tx-s${i}`).value = t.tasa; });
    $('#tx-ufv').value = tasas.ufv;
    $('#tx-com').value = tasas.comercial;
    if (st.preset !== 'personalizada') aplicarPreset();
    calcular();
  });
  $('form').addEventListener('submit', (e) => e.preventDefault());

  aplicarPreset();
  calcular();
}

// ---------------- HU-37 · Anticrético vs. alquiler ----------------
function montarAnticretico(panel, pre) {
  const st = { monto: pre.monto, meses: 24, alquiler: 2000, rend: 4 };
  const el = h(`
    <div class="herr-grid">
      <form class="herr-form card" novalidate aria-labelledby="an-titulo">
        <h2 id="an-titulo">¿Anticrético o alquiler?</h2>
        <p class="herr-hint herr-intro">En el anticrético entregas un monto al propietario y vives sin pagar alquiler; al final te devuelven el monto. Lo que “pagas” es lo que ese dinero dejó de ganar en otro lado (por ejemplo, un DPF).</p>
        <div class="field"><label for="an-monto">Monto del anticrético ($us)</label>
          <input id="an-monto" type="number" inputmode="decimal" min="0" step="any" value="${st.monto}" /><p class="herr-err" id="an-monto-err" hidden></p></div>
        <div class="herr-row">
          <div class="field"><label for="an-meses">Plazo (meses)</label>
            <input id="an-meses" type="number" inputmode="numeric" min="1" max="120" step="1" value="${st.meses}" /><p class="herr-err" id="an-meses-err" hidden></p></div>
          <div class="field"><label for="an-alq">Alquiler mensual equivalente (Bs)</label>
            <input id="an-alq" type="number" inputmode="decimal" min="0" step="any" value="${st.alquiler}" /><p class="herr-err" id="an-alq-err" hidden></p></div>
        </div>
        <div class="field"><label for="an-rend">Rendimiento alternativo del dinero (% anual)</label>
          <input id="an-rend" type="number" inputmode="decimal" min="0" max="50" step="0.1" value="${st.rend}" aria-describedby="an-rend-hint" />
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
    </aside>`);
  panel.appendChild(el);
  const $ = (s) => el.querySelector(s);
  const $res = $('.herr-res-body');

  function calcular() {
    const e = {};
    if (!(st.monto > 0)) e.monto = 'Ingresa el monto del anticrético en $us.';
    if (!(Number.isInteger(st.meses) && st.meses >= 1 && st.meses <= 120)) e.meses = 'El plazo debe estar entre 1 y 120 meses.';
    if (!(st.alquiler >= 0)) e.alq = 'Ingresa el alquiler mensual en Bs.';
    if (!(st.rend >= 0 && st.rend <= 50)) e.rend = 'El rendimiento debe estar entre 0 % y 50 %.';
    ['monto', 'meses', 'alq', 'rend'].forEach((k) => {
      const p = $(`#an-${k}-err`);
      p.hidden = !e[k]; p.textContent = e[k] ?? '';
      const inp = $(`#an-${k}`);
      if (e[k]) { inp.setAttribute('aria-invalid', 'true'); inp.setAttribute('aria-describedby', `${k === 'rend' ? 'an-rend-hint ' : ''}an-${k}-err`); } else inp.removeAttribute('aria-invalid');
    });
    if (Object.keys(e).length) { $res.innerHTML = '<p class="herr-vacio">Completa los datos para ver la comparación.</p>'; return; }
    const r = compararAnticretico({ montoUSD: st.monto, meses: st.meses, alquilerBs: st.alquiler, rendimiento: st.rend });
    const conviene = r.beneficioBs > 0;
    const usd = (bs) => `$us ${nf0.format(bs / TIPO_CAMBIO)}`;
    const max = Math.max(r.ahorroBs, r.costoBs, 1);
    $res.innerHTML = `
      <p class="herr-veredicto ${conviene ? 'is-pos' : 'is-neg'}">${conviene
        ? `En este escenario, el anticrético te ahorra <strong>Bs ${nf0.format(r.beneficioBs)}</strong> (≈ ${usd(r.beneficioBs)}) en ${st.meses} meses.`
        : r.beneficioBs === 0 ? 'En este escenario da lo mismo: el ahorro en alquiler y lo que deja de ganar tu dinero se compensan.'
          : `En este escenario te conviene seguir alquilando: el anticrético te cuesta <strong>Bs ${nf0.format(-r.beneficioBs)}</strong> más (≈ ${usd(-r.beneficioBs)}).`}</p>
      <dl class="herr-datos">
        <div><dt>Alquiler que te ahorras (${st.meses} meses)</dt><dd>Bs ${nf0.format(r.ahorroBs)}<span>≈ ${usd(r.ahorroBs)}</span></dd></div>
        <div><dt>Costo de oportunidad (${nfPct.format(st.rend)} % anual)</dt><dd>Bs ${nf0.format(r.costoBs)}<span>≈ $us ${nf0.format(r.costoUSD)}</span></dd></div>
        <div class="herr-dato-destacado"><dt>Beneficio neto del anticrético</dt><dd>Bs ${nf0.format(r.beneficioBs)}<span>≈ ${usd(r.beneficioBs)}</span></dd></div>
        <div><dt>Equivale a pagar un alquiler de</dt><dd>Bs ${nf0.format(r.costoMensualBs)} / mes<span>frente a Bs ${nf0.format(st.alquiler)} / mes de alquiler real</span></dd></div>
        <div><dt>Rendimiento implícito del anticrético</dt><dd>${nfPct.format(r.rendimientoImplicito)} % anual<span>alquiler anual ÷ monto entregado</span></dd></div>
      </dl>
      <figure class="herr-comp">
        <figcaption>Comparación en el plazo</figcaption>
        <div class="herr-comp-fila"><span>Alquiler ahorrado</span><div class="herr-comp-track"><span class="herr-comp-bar herr-comp-ahorro" style="width:${(r.ahorroBs / max) * 100}%"></span></div><strong>Bs ${nf0.format(r.ahorroBs)}</strong></div>
        <div class="herr-comp-fila"><span>Costo de oportunidad</span><div class="herr-comp-track"><span class="herr-comp-bar herr-comp-costo" style="width:${(r.costoBs / max) * 100}%"></span></div><strong>Bs ${nf0.format(r.costoBs)}</strong></div>
      </figure>
      <p class="herr-aviso" role="note">Cálculo referencial con interés simple y tipo de cambio Bs ${nf2.format(TIPO_CAMBIO)}. No considera la inflación ni el riesgo de que el monto no le sea devuelto.</p>`;
  }

  [['#an-monto', 'monto'], ['#an-meses', 'meses', true], ['#an-alq', 'alquiler'], ['#an-rend', 'rend']].forEach(([sel, k, entero]) => {
    $(sel).addEventListener('input', (e) => {
      const v = num(e.target.value);
      st[k] = entero ? (Number.isInteger(v) ? v : NaN) : v;
      calcular();
    });
  });
  $('form').addEventListener('submit', (e) => e.preventDefault());
  calcular();
}

// ---------------- HU-38 · Conversor Bs ⇄ $us ----------------
function montarConversor(panel) {
  const st = { tc: TIPO_CAMBIO, ultimo: 'usd', usd: 10000 };
  const el = h(`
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
            <input id="cv-tc" type="number" inputmode="decimal" min="0.01" step="0.01" value="${TIPO_CAMBIO}" /><p class="herr-err" id="cv-tc-err" hidden></p></div>
          <button type="button" class="btn btn-sm" data-tc-oficial>Restablecer oficial (${nf2.format(TIPO_CAMBIO)})</button>
        </div>
        <p class="herr-hint">El tipo de cambio oficial del BCB es Bs ${nf2.format(TIPO_CAMBIO)} por dólar. En el mercado paralelo puede ser distinto: escribe el que te ofrezcan para comparar.</p>
      </form>
      <div class="herr-res card">
        <h3 class="herr-res-lbl">Equivalencias rápidas</h3>
        <div class="herr-tabla-scroll"><table class="herr-tabla herr-tabla-eq"><thead><tr><th scope="col">$us</th><th scope="col">Bs</th></tr></thead><tbody></tbody></table></div>
      </div>
    </div>`);
  panel.appendChild(el);
  const $ = (s) => el.querySelector(s);
  const redondear = (n) => Math.round(n * 100) / 100;

  function pintar() {
    const usd = num($('#cv-usd').value);
    const bs = num($('#cv-bs').value);
    $('#cv-usd-fmt').textContent = Number.isFinite(usd) && $('#cv-usd').value !== '' ? `$us ${nf2.format(usd)}` : '';
    $('#cv-bs-fmt').textContent = Number.isFinite(bs) && $('#cv-bs').value !== '' ? `Bs ${nf2.format(bs)}` : '';
    $('.herr-tabla-eq tbody').innerHTML = [100, 1000, 5000, 10000, 50000, 100000]
      .map((v) => `<tr><td>$us ${nf0.format(v)}</td><td>Bs ${nf0.format(v * st.tc)}</td></tr>`).join('');
  }
  function desdeUSD() {
    const v = num($('#cv-usd').value);
    $('#cv-bs').value = Number.isFinite(v) && $('#cv-usd').value !== '' ? redondear(v * st.tc) : '';
    pintar();
  }
  function desdeBs() {
    const v = num($('#cv-bs').value);
    $('#cv-usd').value = Number.isFinite(v) && $('#cv-bs').value !== '' ? redondear(v / st.tc) : '';
    pintar();
  }
  $('#cv-usd').addEventListener('input', () => { st.ultimo = 'usd'; desdeUSD(); });
  $('#cv-bs').addEventListener('input', () => { st.ultimo = 'bs'; desdeBs(); });
  $('#cv-tc').addEventListener('input', (e) => {
    const v = num(e.target.value);
    const ok = v > 0;
    $('#cv-tc-err').hidden = ok;
    $('#cv-tc-err').textContent = ok ? '' : 'Ingresa un tipo de cambio mayor a 0.';
    if (ok) e.target.removeAttribute('aria-invalid'); else { e.target.setAttribute('aria-invalid', 'true'); e.target.setAttribute('aria-describedby', 'cv-tc-err'); return; }
    st.tc = v;
    st.ultimo === 'usd' ? desdeUSD() : desdeBs();
  });
  $('[data-tc-oficial]').addEventListener('click', () => {
    st.tc = TIPO_CAMBIO;
    $('#cv-tc').value = TIPO_CAMBIO;
    $('#cv-tc').removeAttribute('aria-invalid');
    $('#cv-tc-err').hidden = true;
    st.ultimo === 'usd' ? desdeUSD() : desdeBs();
  });
  $('form').addEventListener('submit', (e) => e.preventDefault());
  desdeUSD();
}
