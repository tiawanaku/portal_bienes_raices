// Alquiler temporal entre particulares con pago directo en USDT (HU-53 a HU-55). Dueño: Dev 3.
// Rutas: #/temporal (listado) · #/temporal/:id (detalle y reserva) · #/temporal/reserva/:id (pago) ·
//        #/temporal/reservas (mis reservas y mis anuncios) · #/temporal/publicar (nuevo anuncio)
import {
  NOMBRE_TEMPORAL, FEE_PLATAFORMA, MODO_DEMO, RESERVA_MINUTOS_PAGO, REDES_USDT, BILLETERA_PLATAFORMA,
  TIPOS_TEMPORAL, COMODIDADES, getAnunciosTemporales, getAnuncioTemporal, getMisAnunciosTemporales,
  publicarAnuncioTemporal, getMisReservas, crearReserva, informarPago, cancelarReserva,
  fechasOcupadas, disponible, cotizar, noches, hoyISO, sumarDias, formatUSDT,
} from '../data/temporal.js';
import { CIUDADES } from '../data/ciudades.js';
import { tarjetaTemporal } from '../components/tarjetaTemporal.js';
import { thumbnail, esc, h, toast, normalizarCelularBO } from '../components/ui.js';

const nf = new Intl.NumberFormat('es-BO');
const pct = `${Math.round(FEE_PLATAFORMA * 100)} %`;
const fechaCorta = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Intl.DateTimeFormat('es-BO', { day: 'numeric', month: 'short' }).format(new Date(y, m - 1, d)); };
const AVISO_DEMO = MODO_DEMO
  ? `<div class="tmp-demo" role="note"><strong>Versión de demostración.</strong> Los anuncios y las billeteras son de ejemplo: no envíes USDT reales.</div>` : '';

const ESTADOS = {
  pendiente_pago: ['Pendiente de pago', 'pend'],
  pago_informado: ['Pago informado · en verificación', 'info'],
  confirmada: ['Confirmada', 'ok'],
  vencida: ['Vencida (no se informó el pago)', 'off'],
  cancelada: ['Cancelada', 'off'],
};

function cabecera(activo) {
  return `
    <div class="tmp-top">
      <div class="container tmp-top-in">
        <a class="tmp-marca" href="#/temporal">${esc(NOMBRE_TEMPORAL)}</a>
        <nav class="tmp-nav" aria-label="${esc(NOMBRE_TEMPORAL)}">
          <a href="#/temporal" ${activo === 'listado' ? 'aria-current="page"' : ''}>Buscar estadías</a>
          <a href="#/temporal/reservas" ${activo === 'reservas' ? 'aria-current="page"' : ''}>Mis reservas</a>
          <a class="btn btn-primary btn-sm" href="#/temporal/publicar">Publicar por noches</a>
        </nav>
      </div>
    </div>`;
}

export function render(container, { path, query }) {
  const [a, b] = path;
  if (!a) return listado(container, query);
  if (a === 'publicar') return publicarForm(container);
  if (a === 'reservas') return misReservas(container);
  if (a === 'reserva' && b) return pago(container, b);
  return detalle(container, a, query);
}

// ======================================================= Listado
function listado(container, query) {
  const ciudades = CIUDADES.map((c) => c.nombre);
  const f = {
    ciudad: ciudades.includes(query.get('ciudad')) ? query.get('ciudad') : '',
    tipo: TIPOS_TEMPORAL[query.get('tipo')] ? query.get('tipo') : '',
    zona: (query.get('zona') || '').slice(0, 60),
    dorm: /^[1-4]$/.test(query.get('dorm') || '') ? query.get('dorm') : '',
    precioMax: Number(query.get('precioMax')) > 0 ? query.get('precioMax') : '',
    huespedes: /^\d{1,2}$/.test(query.get('huespedes') || '') ? query.get('huespedes') : '',
    entrada: /^\d{4}-\d{2}-\d{2}$/.test(query.get('entrada') || '') ? query.get('entrada') : '',
    salida: /^\d{4}-\d{2}-\d{2}$/.test(query.get('salida') || '') ? query.get('salida') : '',
  };
  const hoy = hoyISO();
  const el = h(`
    <div class="tmp">
      ${cabecera('listado')}
      <section class="tmp-hero">
        <div class="container">
          <h1>Estadías por noches, de particular a particular</h1>
          <p>Pagas <strong>directo al propietario en USDT</strong>, sin intermediarios. Inmobo cobra una tarifa de servicio del <strong>${pct}</strong> por reserva.</p>
          <ol class="tmp-pasos">
            <li><strong>Elige</strong> fechas y reserva: las noches quedan apartadas ${RESERVA_MINUTOS_PAGO} minutos.</li>
            <li><strong>Paga</strong> el alojamiento a la billetera del propietario y la tarifa a Inmobo.</li>
            <li><strong>Informa</strong> los hashes de las transacciones: se verifican en la blockchain.</li>
          </ol>
        </div>
      </section>
      <div class="container">${AVISO_DEMO}</div>
      <form class="container tmp-filtros" aria-label="Filtrar estadías">
        <label>Ciudad<select name="ciudad"><option value="">Todas</option>${ciudades.map((c) => `<option ${c === f.ciudad ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
        <label>Llegada<input type="date" name="entrada" min="${hoy}" value="${esc(f.entrada)}" /></label>
        <label>Salida<input type="date" name="salida" min="${sumarDias(hoy, 1)}" value="${esc(f.salida)}" /></label>
        <label>Huéspedes<select name="huespedes"><option value="">Cualquiera</option>${[1, 2, 3, 4, 5, 6, 8].map((n) => `<option value="${n}" ${String(n) === f.huespedes ? 'selected' : ''}>${n}${n === 8 ? ' o más' : ''}</option>`).join('')}</select></label>
        <label>Tipo<select name="tipo"><option value="">Todos</option>${Object.entries(TIPOS_TEMPORAL).map(([v, l]) => `<option value="${v}" ${v === f.tipo ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
        <label>Dormitorios<select name="dorm"><option value="">Todos</option>${['1', '2', '3', '4'].map((v) => `<option value="${v}" ${v === f.dorm ? 'selected' : ''}>${v}+</option>`).join('')}</select></label>
        <label>Máx. por noche<select name="precioMax"><option value="">Sin tope</option>${[20, 35, 50, 80].map((v) => `<option value="${v}" ${String(v) === f.precioMax ? 'selected' : ''}>${v} USDT</option>`).join('')}</select></label>
        ${f.zona ? `<label>Zona<input name="zona" value="${esc(f.zona)}" /></label>` : ''}
      </form>
      <section class="container tmp-res" aria-live="polite">
        <p class="tmp-res-n"></p>
        <div class="grid-cards tmp-grid"></div>
      </section>
    </div>`);
  container.appendChild(el);

  const form = el.querySelector('.tmp-filtros');
  function pintar() {
    const fechasOk = f.entrada && f.salida && noches(f.entrada, f.salida) > 0;
    const lista = getAnunciosTemporales().filter((x) => (!f.ciudad || x.ubicacion.ciudad === f.ciudad)
      && (!f.tipo || x.tipo === f.tipo) && (!f.zona || x.ubicacion.zona === f.zona)
      && (!f.dorm || x.dormitorios >= Number(f.dorm)) && (!f.precioMax || x.precioNoche <= Number(f.precioMax))
      && (!f.huespedes || x.huespedes >= Number(f.huespedes))
      && (!fechasOk || (noches(f.entrada, f.salida) >= x.nochesMin && disponible(x, f.entrada, f.salida))));
    el.querySelector('.tmp-res-n').innerHTML = `<strong>${nf.format(lista.length)}</strong> ${lista.length === 1 ? 'estadía' : 'estadías'}${f.ciudad ? ` en ${esc(f.ciudad)}` : ''}${fechasOk ? ` disponibles del ${esc(fechaCorta(f.entrada))} al ${esc(fechaCorta(f.salida))}` : ''}`;
    const grid = el.querySelector('.tmp-grid');
    grid.replaceChildren(...lista.map((x) => {
      const c = tarjetaTemporal(x);
      if (fechasOk) c.href += `?entrada=${f.entrada}&salida=${f.salida}${f.huespedes ? `&huespedes=${f.huespedes}` : ''}`;
      return c;
    }));
    if (!lista.length) grid.innerHTML = '<p class="tmp-vacio">No hay estadías con esos filtros. Prueba otras fechas u otra ciudad.</p>';
  }
  form.addEventListener('change', () => {
    const fd = new FormData(form);
    for (const k of Object.keys(f)) f[k] = String(fd.get(k) ?? '');
    if (f.entrada && f.salida && noches(f.entrada, f.salida) <= 0) f.salida = '';
    const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString().replace(/\+/g, '%20');
    history.replaceState(null, '', `#/temporal${qs ? `?${qs}` : ''}`);
    pintar();
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  pintar();
}

// ======================================================= Detalle y reserva
function calendario(anuncio, sel) {
  const ocupadas = fechasOcupadas(anuncio);
  const hoy = hoyISO();
  const [y, m] = hoy.split('-').map(Number);
  const meses = [0, 1].map((k) => new Date(y, m - 1 + k, 1));
  const dias = ['lu', 'ma', 'mi', 'ju', 'vi', 'sá', 'do'];
  return meses.map((d0) => {
    const nombre = new Intl.DateTimeFormat('es-BO', { month: 'long', year: 'numeric' }).format(d0);
    const offset = (d0.getDay() + 6) % 7;
    const total = new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getDate();
    const celdas = [];
    for (let i = 0; i < offset; i++) celdas.push('<span></span>');
    for (let d = 1; d <= total; d++) {
      const iso = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const pasado = iso < hoy, oc = ocupadas.has(iso);
      const enRango = sel.entrada && sel.salida && iso >= sel.entrada && iso < sel.salida;
      const cls = [pasado && 'pas', oc && 'oc', enRango && 'sel', iso === sel.entrada && 'ini', iso === sel.salida && 'fin'].filter(Boolean).join(' ');
      celdas.push(`<button type="button" class="tmp-dia ${cls}" data-dia="${iso}" ${pasado ? 'disabled' : ''} aria-label="${d} de ${esc(nombre)}${oc ? ', ocupado' : ''}" aria-pressed="${!!enRango}">${d}</button>`);
    }
    return `<div class="tmp-mes"><p class="tmp-mes-t">${esc(nombre)}</p><div class="tmp-mes-g">${dias.map((x) => `<span class="tmp-dow">${x}</span>`).join('')}${celdas.join('')}</div></div>`;
  }).join('');
}

function detalle(container, id, query) {
  const an = getAnuncioTemporal(id);
  if (!an) {
    container.appendChild(h(`<section class="container section"><h1>Estadía no encontrada</h1><p><a href="#/temporal">Ver todas las estadías</a></p></section>`));
    return;
  }
  const sel = { entrada: query.get('entrada') || '', salida: query.get('salida') || '', huespedes: Math.min(Number(query.get('huespedes')) || 1, an.huespedes) };
  if (sel.entrada && !(sel.salida && disponible(an, sel.entrada, sel.salida))) { sel.entrada = ''; sel.salida = ''; }
  const img = thumbnail({ id: an.id, tipo: an.tipo === 'casa' || an.tipo === 'cabana' ? 'casa' : 'departamento', media: an.media }, 960, 600);
  const red = REDES_USDT[an.pago.red];

  const el = h(`
    <div class="tmp">
      ${cabecera()}
      <div class="container tmp-det">
        ${AVISO_DEMO}
        <nav class="tmp-migas" aria-label="Ruta"><a href="#/temporal">${esc(NOMBRE_TEMPORAL)}</a> › <a href="#/temporal?ciudad=${encodeURIComponent(an.ubicacion.ciudad)}">${esc(an.ubicacion.ciudad)}</a> › ${esc(an.ubicacion.zona)}</nav>
        <h1>${esc(an.titulo)}</h1>
        <p class="tmp-det-sub">${esc(TIPOS_TEMPORAL[an.tipo])} · ${esc(an.ubicacion.zona)}, ${esc(an.ubicacion.ciudad)}${an.calificacion ? ` · ★ ${an.calificacion.toFixed(1)} (${an.resenas} reseñas)` : ' · Nuevo'}</p>
        <div class="tmp-det-grid">
          <div class="tmp-det-main">
            <img class="tmp-det-img" src="${img}" alt="${esc(an.titulo)}" />
            <ul class="tmp-specs" role="list">
              <li><strong>${an.huespedes}</strong> huésped${an.huespedes === 1 ? '' : 'es'}</li>
              <li><strong>${an.dormitorios}</strong> dorm.</li>
              <li><strong>${an.camas}</strong> cama${an.camas === 1 ? '' : 's'}</li>
              <li><strong>${an.banos}</strong> baño${an.banos === 1 ? '' : 's'}</li>
              <li>Mínimo <strong>${an.nochesMin}</strong> noche${an.nochesMin === 1 ? '' : 's'}</li>
            </ul>
            <p>${esc(an.descripcion)}</p>
            <h2 class="tmp-h2">Comodidades</h2>
            <ul class="tmp-com" role="list">${an.comodidades.map((c) => `<li>${esc(COMODIDADES[c] || c)}</li>`).join('')}</ul>
            <h2 class="tmp-h2">Disponibilidad</h2>
            <p class="muted tmp-cal-ayuda">Toca el día de llegada y luego el de salida. Los días tachados están ocupados.</p>
            <div class="tmp-cal"></div>
            <h2 class="tmp-h2">Anfitrión</h2>
            <p>${esc(an.anfitrion.nombre)} · en Inmobo desde ${esc(String(an.anfitrion.desde || new Date().getFullYear()))}. Recibe el pago en <strong>USDT por ${esc(red.nombre)}</strong>.</p>
          </div>
          <aside class="tmp-box" aria-label="Reservar">
            <p class="tmp-box-precio"><strong>${formatUSDT(an.precioNoche)}</strong> / noche</p>
            <form class="tmp-reserva" novalidate>
              <div class="tmp-fechas">
                <label>Llegada<input type="date" name="entrada" min="${hoyISO()}" value="${esc(sel.entrada)}" required /></label>
                <label>Salida<input type="date" name="salida" min="${sumarDias(hoyISO(), 1)}" value="${esc(sel.salida)}" required /></label>
              </div>
              <label>Huéspedes<select name="huespedes">${Array.from({ length: an.huespedes }, (_, k) => `<option ${k + 1 === sel.huespedes ? 'selected' : ''}>${k + 1}</option>`).join('')}</select></label>
              <div class="tmp-cotiza" aria-live="polite"></div>
              <label>Tu nombre<input name="nombre" autocomplete="name" required maxlength="60" /></label>
              <label>Tu celular<input name="celular" inputmode="tel" autocomplete="tel" placeholder="7xxxxxxx" required /></label>
              <p class="tmp-error" role="alert" hidden></p>
              <button class="btn btn-primary tmp-btn-reservar" type="submit">Reservar y pagar con USDT</button>
              <p class="tmp-letra">Pagas el alojamiento <strong>directo al propietario</strong> y la tarifa de servicio (${pct}) a Inmobo. Inmobo no custodia el dinero del alquiler.</p>
            </form>
          </aside>
        </div>
        <div class="tmp-barra"><span><strong>${formatUSDT(an.precioNoche)}</strong> / noche</span><button type="button" class="btn btn-primary tmp-ir-reserva">Reservar</button></div>
      </div>
    </div>`);
  container.appendChild(el);

  const form = el.querySelector('.tmp-reserva');
  el.querySelector('.tmp-ir-reserva').addEventListener('click', () => {
    el.querySelector('.tmp-box').scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => form.entrada.focus({ preventScroll: true }), 500);
  });
  const cal = el.querySelector('.tmp-cal');
  const err = el.querySelector('.tmp-error');

  function validarFechas() {
    if (!sel.entrada || !sel.salida) return 'Elige la fecha de llegada y la de salida.';
    const n = noches(sel.entrada, sel.salida);
    if (n <= 0) return 'La salida debe ser después de la llegada.';
    if (n < an.nochesMin) return `La estadía mínima es de ${an.nochesMin} noches.`;
    if (!disponible(an, sel.entrada, sel.salida)) return 'Hay noches ocupadas en ese rango. Elige otras fechas.';
    return '';
  }
  function pintarCotizacion() {
    const caja = el.querySelector('.tmp-cotiza');
    const problema = validarFechas();
    if (problema) { caja.innerHTML = `<p class="tmp-cotiza-msg">${esc(problema)}</p>`; return; }
    const c = cotizar(an, sel.entrada, sel.salida);
    caja.innerHTML = `
      <table class="tmp-tabla">
        <tr><td>${formatUSDT(an.precioNoche)} × ${c.noches} noche${c.noches === 1 ? '' : 's'}</td><td>${formatUSDT(c.alojamiento)}</td></tr>
        ${c.limpieza ? `<tr><td>Limpieza</td><td>${formatUSDT(c.limpieza)}</td></tr>` : ''}
        <tr class="tmp-tabla-sub"><td>Pago al propietario</td><td>${formatUSDT(c.subtotal)}</td></tr>
        <tr><td>Tarifa de servicio Inmobo (${pct})</td><td>${formatUSDT(c.fee)}</td></tr>
        <tr class="tmp-tabla-total"><td>Total</td><td>${formatUSDT(c.total)}</td></tr>
      </table>`;
  }
  function pintarCal() { cal.innerHTML = calendario(an, sel); }
  function sincronizarInputs() { form.entrada.value = sel.entrada; form.salida.value = sel.salida; }

  cal.addEventListener('click', (e) => {
    const b = e.target.closest('.tmp-dia');
    if (!b || b.disabled) return;
    const d = b.dataset.dia;
    if (!sel.entrada || sel.salida || d <= sel.entrada) {
      if (fechasOcupadas(an).has(d)) { toast('Esa noche está ocupada.'); return; }
      sel.entrada = d; sel.salida = '';
    } else {
      sel.salida = d;
      if (!disponible(an, sel.entrada, sel.salida)) { toast('Hay noches ocupadas en ese rango.'); sel.salida = ''; }
    }
    sincronizarInputs(); pintarCal(); pintarCotizacion();
    cal.querySelector(`[data-dia="${d}"]`)?.focus();
  });
  form.addEventListener('change', (e) => {
    if (e.target.name === 'entrada' || e.target.name === 'salida') {
      sel[e.target.name] = e.target.value;
      pintarCal(); pintarCotizacion();
    }
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const problema = validarFechas();
    const nombre = form.nombre.value.trim();
    const celular = normalizarCelularBO(form.celular.value);
    const errores = [problema, nombre.length < 3 && 'Ingresa tu nombre.', !celular && 'Ingresa un celular boliviano válido (8 dígitos, empieza con 6 o 7).'].filter(Boolean);
    form.nombre.setAttribute('aria-invalid', String(nombre.length < 3));
    form.celular.setAttribute('aria-invalid', String(!celular));
    if (errores.length) { err.hidden = false; err.textContent = errores[0]; (nombre.length < 3 ? form.nombre : !celular ? form.celular : form.entrada).focus(); return; }
    try {
      const r = crearReserva({ anuncioId: an.id, entrada: sel.entrada, salida: sel.salida, huespedes: Number(form.huespedes.value), nombre, celular });
      location.hash = `#/temporal/reserva/${r.id}`;
    } catch (ex) { err.hidden = false; err.textContent = ex.message; }
  });
  pintarCal();
  pintarCotizacion();
}

// ======================================================= Pago en USDT
function pago(container, id) {
  const r = getMisReservas().find((x) => x.id === id);
  const an = r && getAnuncioTemporal(r.anuncioId);
  if (!r || !an) {
    container.appendChild(h(`<section class="container section"><h1>Reserva no encontrada</h1><p><a href="#/temporal/reservas">Ver mis reservas</a></p></section>`));
    return;
  }
  const red = REDES_USDT[r.red];
  const dirProp = an.pago.direccion;
  const dirPlat = BILLETERA_PLATAFORMA[r.red];
  const [txt, cls] = ESTADOS[r.estado];
  const bloque = (n, titulo, monto, dir, rotulo) => `
    <li class="tmp-pago-paso">
      <span class="bg-num" aria-hidden="true">${n}</span>
      <div>
        <p class="tmp-pago-t">${titulo}</p>
        <p class="tmp-monto"><strong>${formatUSDT(monto)}</strong> <button type="button" class="tmp-copiar" data-copiar="${monto}">Copiar monto</button></p>
        <p class="tmp-red">Red: <strong>${esc(red.nombre)}</strong>. Enviar por otra red hace perder los fondos.</p>
        ${dir
          ? `<p class="tmp-dir"><code>${esc(dir)}</code> <button type="button" class="tmp-copiar" data-copiar="${esc(dir)}">Copiar dirección</button></p>`
          : `<p class="tmp-dir tmp-dir--demo">${rotulo}</p>`}
      </div>
    </li>`;
  const el = h(`
    <div class="tmp">
      ${cabecera('reservas')}
      <div class="container tmp-pago">
        ${AVISO_DEMO}
        <p class="tmp-estado tmp-estado--${cls}">${esc(txt)}</p>
        <h1>Reserva ${esc(r.id)}</h1>
        <p class="tmp-det-sub">${esc(an.titulo)} · ${esc(an.ubicacion.zona)}, ${esc(an.ubicacion.ciudad)} · ${esc(fechaCorta(r.entrada))} → ${esc(fechaCorta(r.salida))} · ${r.noches} noche${r.noches === 1 ? '' : 's'} · ${r.huespedes} huésped${r.huespedes === 1 ? '' : 'es'}</p>
        ${r.estado === 'pendiente_pago' ? `<p class="tmp-reloj" aria-live="off">Tienes <strong class="tmp-reloj-t">--:--</strong> para pagar e informar el pago. Después las noches se liberan.</p>
        <ol class="tmp-pago-pasos" role="list">
          ${bloque(1, 'Paga el alojamiento al propietario', r.subtotal, dirProp, 'Anuncio de demostración: el propietario no cargó una billetera real.')}
          ${bloque(2, `Paga la tarifa de servicio de Inmobo (${pct})`, r.fee, dirPlat, 'La billetera de cobro de Inmobo todavía no está configurada (demostración).')}
          <li class="tmp-pago-paso">
            <span class="bg-num" aria-hidden="true">3</span>
            <form class="tmp-hashes" novalidate>
              <p class="tmp-pago-t">Informa los hashes de las dos transacciones</p>
              <p class="muted">Los encuentras en tu billetera o exchange como «TxID» o «hash». Formato en ${esc(red.nombre)}: ${r.red === 'TRC-20' ? '64 caracteres hexadecimales' : '0x seguido de 64 caracteres hexadecimales'}.</p>
              <label>Hash del pago al propietario<input name="hashPropietario" spellcheck="false" autocomplete="off" required /></label>
              <label>Hash del pago de la tarifa<input name="hashPlataforma" spellcheck="false" autocomplete="off" required /></label>
              <p class="tmp-error" role="alert" hidden></p>
              <div class="tmp-acciones"><button class="btn btn-primary" type="submit">Informar pago</button><button class="btn tmp-cancelar" type="button">Cancelar reserva</button></div>
            </form>
          </li>
        </ol>` : ''}
        ${r.estado === 'pago_informado' ? `<div class="tmp-ok"><p><strong>¡Listo!</strong> Recibimos tus hashes. Cuando las dos transacciones se confirmen en la red ${esc(red.nombre)}, el anfitrión ${esc(an.anfitrion.nombre)} te escribirá al ${esc(r.celular)} para coordinar la llegada.</p>
          <p class="muted">Propietario: <code>${esc(r.hashPropietario.slice(0, 10))}…${esc(r.hashPropietario.slice(-6))}</code> · Tarifa: <code>${esc(r.hashPlataforma.slice(0, 10))}…${esc(r.hashPlataforma.slice(-6))}</code></p></div>` : ''}
        <table class="tmp-tabla tmp-tabla--resumen">
          <tr><td>Pago al propietario</td><td>${formatUSDT(r.subtotal)}</td></tr>
          <tr><td>Tarifa de servicio Inmobo (${pct})</td><td>${formatUSDT(r.fee)}</td></tr>
          <tr class="tmp-tabla-total"><td>Total</td><td>${formatUSDT(r.total)}</td></tr>
        </table>
        <p><a href="#/temporal/reservas">← Mis reservas</a></p>
      </div>
    </div>`);
  container.appendChild(el);

  el.addEventListener('click', async (e) => {
    const b = e.target.closest('.tmp-copiar');
    if (b) {
      try { await navigator.clipboard.writeText(b.dataset.copiar); toast('Copiado'); } catch { toast('No se pudo copiar: selecciónalo y cópialo a mano.'); }
    }
    if (e.target.closest('.tmp-cancelar')) { cancelarReserva(r.id); toast('Reserva cancelada.'); location.hash = '#/temporal/reservas'; }
  });
  const fh = el.querySelector('.tmp-hashes');
  fh?.addEventListener('submit', (e) => {
    e.preventDefault();
    const err = fh.querySelector('.tmp-error');
    const v = { hashPropietario: fh.hashPropietario.value.trim(), hashPlataforma: fh.hashPlataforma.value.trim() };
    const malos = Object.entries(v).filter(([, x]) => !red.hash.test(x)).map(([k]) => k);
    fh.hashPropietario.setAttribute('aria-invalid', String(malos.includes('hashPropietario')));
    fh.hashPlataforma.setAttribute('aria-invalid', String(malos.includes('hashPlataforma')));
    if (v.hashPropietario && v.hashPropietario === v.hashPlataforma) { err.hidden = false; err.textContent = 'Los dos pagos son transacciones distintas: los hashes no pueden ser iguales.'; return; }
    if (malos.length) { err.hidden = false; err.textContent = 'Revisa el formato del hash.'; fh[malos[0]].focus(); return; }
    try { informarPago(r.id, v); location.hash = `#/temporal/reserva/${r.id}?ok=${Date.now()}`; } catch (ex) { err.hidden = false; err.textContent = ex.message; }
  });

  let timer = null;
  const reloj = el.querySelector('.tmp-reloj-t');
  if (reloj) {
    const tick = () => {
      const ms = new Date(r.venceEl).getTime() - Date.now();
      if (ms <= 0) { clearInterval(timer); location.hash = `#/temporal/reserva/${r.id}?v=1`; return; }
      reloj.textContent = `${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
    };
    tick();
    timer = setInterval(tick, 1000);
  }
  return () => clearInterval(timer);
}

// ======================================================= Mis reservas y anuncios
function misReservas(container) {
  const reservas = getMisReservas();
  const anuncios = getMisAnunciosTemporales();
  const el = h(`
    <div class="tmp">
      ${cabecera('reservas')}
      <div class="container tmp-mis">
        <h1>Mis reservas</h1>
        ${reservas.length ? `<ul class="tmp-lista" role="list">${reservas.map((r) => {
          const an = getAnuncioTemporal(r.anuncioId);
          const [txt, cls] = ESTADOS[r.estado];
          return `<li><a class="tmp-item" href="#/temporal/reserva/${esc(r.id)}">
            <span><strong>${esc(an?.titulo || 'Estadía')}</strong><br><span class="muted">${esc(an?.ubicacion.ciudad || '')} · ${esc(fechaCorta(r.entrada))} → ${esc(fechaCorta(r.salida))} · ${formatUSDT(r.total)}</span></span>
            <span class="tmp-estado tmp-estado--${cls}">${esc(txt)}</span></a></li>`;
        }).join('')}</ul>` : '<p class="tmp-vacio">Todavía no tienes reservas. <a href="#/temporal">Busca una estadía</a>.</p>'}
        <h2 class="tmp-h2">Mis anuncios por noches</h2>
        ${anuncios.length ? '<div class="grid-cards tmp-grid"></div>' : '<p class="tmp-vacio">No publicaste anuncios. <a href="#/temporal/publicar">Publica tu inmueble por noches</a>.</p>'}
      </div>
    </div>`);
  container.appendChild(el);
  el.querySelector('.tmp-grid')?.append(...anuncios.map(tarjetaTemporal));
}

// ======================================================= Publicar
function publicarForm(container) {
  const c0 = CIUDADES[0];
  const el = h(`
    <div class="tmp">
      ${cabecera()}
      <div class="container tmp-pub">
        <h1>Publica tu inmueble por noches</h1>
        <p class="tmp-det-sub">Recibe el pago de tus huéspedes directo en tu billetera USDT. Publicar es gratis; Inmobo cobra al huésped una tarifa de servicio del ${pct} por reserva.</p>
        ${AVISO_DEMO}
        <form class="tmp-pub-form" novalidate>
          <fieldset><legend>El espacio</legend>
            <label class="tmp-full">Título del anuncio<input name="titulo" maxlength="70" required placeholder="Ej.: Departamento con vista al Illimani" /></label>
            <label>Tipo<select name="tipo">${Object.entries(TIPOS_TEMPORAL).map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('')}</select></label>
            <label>Ciudad<select name="ciudad">${CIUDADES.map((c) => `<option>${esc(c.nombre)}</option>`).join('')}</select></label>
            <label>Zona<select name="zona">${c0.zonas.map((z) => `<option>${esc(z.nombre)}</option>`).join('')}</select></label>
            <label>Huéspedes<input name="huespedes" type="number" min="1" max="16" value="2" required /></label>
            <label>Dormitorios<input name="dormitorios" type="number" min="1" max="10" value="1" required /></label>
            <label>Camas<input name="camas" type="number" min="1" max="20" value="1" required /></label>
            <label>Baños<input name="banos" type="number" min="1" max="10" value="1" required /></label>
            <label class="tmp-full">Descripción<textarea name="descripcion" rows="4" maxlength="800" required placeholder="Cuenta cómo es el lugar, el barrio y cómo es la llegada."></textarea></label>
          </fieldset>
          <fieldset><legend>Comodidades</legend>
            <div class="tmp-checks">${Object.entries(COMODIDADES).map(([v, l]) => `<label class="tmp-check"><input type="checkbox" name="comodidades" value="${v}" ${v === 'wifi' ? 'checked' : ''} /> ${esc(l)}</label>`).join('')}</div>
          </fieldset>
          <fieldset><legend>Precio en USDT</legend>
            <label>Precio por noche (USDT)<input name="precioNoche" type="number" min="5" max="1000" step="1" required /></label>
            <label>Limpieza (USDT, opcional)<input name="limpieza" type="number" min="0" max="200" step="1" value="0" /></label>
            <label>Noches mínimas<input name="nochesMin" type="number" min="1" max="30" value="1" required /></label>
            <p class="tmp-full tmp-ganancia muted" aria-live="polite"></p>
          </fieldset>
          <fieldset><legend>Cobro directo</legend>
            <label>Red de USDT<select name="red">${Object.entries(REDES_USDT).map(([v, x]) => `<option value="${v}">${esc(x.nombre)}</option>`).join('')}</select></label>
            <label class="tmp-full">Tu dirección de billetera USDT<input name="direccion" spellcheck="false" autocomplete="off" required placeholder="${esc(REDES_USDT['TRC-20'].ejemplo)}" /></label>
            <p class="tmp-full muted">Solo la verá el huésped que reserve, en la pantalla de pago. Verifica que la red coincida con la de tu billetera.</p>
            <label>Tu nombre<input name="nombre" autocomplete="name" required maxlength="40" /></label>
            <label>Tu celular (WhatsApp)<input name="celular" inputmode="tel" autocomplete="tel" required placeholder="7xxxxxxx" /></label>
          </fieldset>
          <label class="tmp-check tmp-acepto"><input type="checkbox" name="acepto" required /> Acepto que los huéspedes me paguen directo en USDT, que Inmobo cobra al huésped una tarifa del ${pct} por reserva y que soy responsable de declarar mis ingresos según la normativa boliviana.</label>
          <p class="tmp-error" role="alert" hidden></p>
          <button class="btn btn-primary" type="submit">Publicar anuncio</button>
        </form>
      </div>
    </div>`);
  container.appendChild(el);
  const f = el.querySelector('.tmp-pub-form');
  const err = f.querySelector('.tmp-error');

  f.ciudad.addEventListener('change', () => {
    const c = CIUDADES.find((x) => x.nombre === f.ciudad.value);
    f.zona.innerHTML = c.zonas.map((z) => `<option>${esc(z.nombre)}</option>`).join('');
  });
  f.red.addEventListener('change', () => { f.direccion.placeholder = REDES_USDT[f.red.value].ejemplo; });
  const ganancia = () => {
    const p = Number(f.precioNoche.value) || 0;
    f.querySelector('.tmp-ganancia').textContent = p ? `Por cada noche recibes ${formatUSDT(p)} completos; el huésped paga aparte ${formatUSDT(Math.round(p * FEE_PLATAFORMA * 100) / 100)} de tarifa de servicio.` : '';
  };
  f.precioNoche.addEventListener('input', ganancia);

  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const num = (n) => Number(f[n].value);
    const entre = (n, a, b) => Number.isInteger(num(n)) && num(n) >= a && num(n) <= b;
    const celular = normalizarCelularBO(f.celular.value);
    const checks = [
      ['titulo', f.titulo.value.trim().length >= 10, 'El título debe tener al menos 10 caracteres.'],
      ['huespedes', entre('huespedes', 1, 16), 'Huéspedes: entre 1 y 16.'],
      ['dormitorios', entre('dormitorios', 1, 10), 'Dormitorios: entre 1 y 10.'],
      ['camas', entre('camas', 1, 20), 'Camas: entre 1 y 20.'],
      ['banos', entre('banos', 1, 10), 'Baños: entre 1 y 10.'],
      ['descripcion', f.descripcion.value.trim().length >= 30, 'La descripción debe tener al menos 30 caracteres.'],
      ['precioNoche', num('precioNoche') >= 5 && num('precioNoche') <= 1000, 'El precio por noche debe estar entre 5 y 1.000 USDT.'],
      ['limpieza', num('limpieza') >= 0 && num('limpieza') <= 200, 'La limpieza debe estar entre 0 y 200 USDT.'],
      ['nochesMin', entre('nochesMin', 1, 30), 'Noches mínimas: entre 1 y 30.'],
      ['direccion', REDES_USDT[f.red.value].direccion.test(f.direccion.value.trim()), `La dirección no corresponde a la red ${REDES_USDT[f.red.value].nombre}.`],
      ['nombre', f.nombre.value.trim().length >= 2, 'Ingresa tu nombre.'],
      ['celular', !!celular, 'Ingresa un celular boliviano válido.'],
      ['acepto', f.acepto.checked, 'Debes aceptar las condiciones.'],
    ];
    checks.forEach(([n, ok]) => f[n].setAttribute('aria-invalid', String(!ok)));
    const mal = checks.find(([, ok]) => !ok);
    if (mal) { err.hidden = false; err.textContent = mal[2]; f[mal[0]].focus(); return; }
    const c = CIUDADES.find((x) => x.nombre === f.ciudad.value);
    const z = c.zonas.find((x) => x.nombre === f.zona.value) || c.zonas[0];
    const a = publicarAnuncioTemporal({
      titulo: f.titulo.value.trim(), tipo: f.tipo.value, descripcion: f.descripcion.value.trim(),
      ubicacion: { ciudad: c.nombre, zona: z.nombre, lat: z.lat, lng: z.lng },
      huespedes: num('huespedes'), dormitorios: num('dormitorios'), camas: num('camas'), banos: num('banos'),
      precioNoche: num('precioNoche'), limpieza: num('limpieza') || 0, nochesMin: num('nochesMin'),
      comodidades: [...f.querySelectorAll('[name="comodidades"]:checked')].map((x) => x.value),
      anfitrion: { nombre: f.nombre.value.trim(), desde: new Date().getFullYear(), celular },
      pago: { red: f.red.value, direccion: f.direccion.value.trim() },
    });
    toast('¡Anuncio publicado!');
    location.hash = `#/temporal/${a.id}`;
  });
  return () => {};
}

