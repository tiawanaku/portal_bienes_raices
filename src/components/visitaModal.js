// Modal "Agendar visita" (HU-41). Dueño: Dev 2.
// CONTRATO (adenda A-3): abrirAgendarVisita(propiedad) → void
import { agendarVisita } from '../data/store.js';
import { openModal, toast, esc, h, normalizarCelularBO, waLink, formatFecha } from './ui.js';
import '../styles/propiedad.css';

const FRANJAS = {
  manana: { etiqueta: 'Mañana', horas: ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00'] },
  tarde: { etiqueta: 'Tarde', horas: ['14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00'] },
};
const DIAS_MAX = 30;

const isoLocal = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function diaMas(n) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; }
function fechaDesde(dia, hora) {
  const [y, m, d] = dia.split('-').map(Number);
  const [hh, mm] = hora.split(':').map(Number);
  return new Date(y, m - 1, d, hh, mm);
}

let contador = 0;

/** Abre el modal para solicitar una visita a la propiedad `p`. */
export function abrirAgendarVisita(p) {
  if (!p) return;
  const uid = `visita-${++contador}`;
  const disparador = document.activeElement;
  const tiene360 = (p.media?.panoramas360?.length ?? 0) > 0;
  const min = isoLocal(diaMas(1));
  const max = isoLocal(diaMas(DIAS_MAX));
  const tieneTelefono = String(p.publicador?.telefono ?? '').replace(/\D/g, '').length >= 8;

  const opcionesHora = (franja) => FRANJAS[franja].horas.map((x) => `<option value="${x}">${x}</option>`).join('');

  const contenido = h(`
    <div class="visita">
      <h2 id="${uid}-titulo" class="visita-titulo">Agendar visita</h2>
      <p class="visita-sub muted">${esc(p.titulo)} · ${esc(p.ubicacion?.zona ?? '')}, ${esc(p.ubicacion?.ciudad ?? '')}</p>
      <form class="visita-form" novalidate>
        <div class="field">
          <label for="${uid}-nombre">Nombre completo</label>
          <input id="${uid}-nombre" name="nombre" autocomplete="name" maxlength="80" required aria-describedby="${uid}-nombre-err" />
          <p class="visita-error" id="${uid}-nombre-err" aria-live="polite"></p>
        </div>
        <div class="field">
          <label for="${uid}-cel">Celular</label>
          <input id="${uid}-cel" name="celular" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="7xxxxxxx" maxlength="16" required aria-describedby="${uid}-cel-ayuda ${uid}-cel-err" />
          <p class="visita-ayuda muted" id="${uid}-cel-ayuda">8 dígitos, empieza con 6 o 7. Te confirmarán por WhatsApp.</p>
          <p class="visita-error" id="${uid}-cel-err" aria-live="polite"></p>
        </div>
        <div class="visita-fila">
          <div class="field">
            <label for="${uid}-fecha">Fecha</label>
            <input id="${uid}-fecha" name="fecha" type="date" min="${min}" max="${max}" value="${min}" required aria-describedby="${uid}-fecha-err" />
            <p class="visita-error" id="${uid}-fecha-err" aria-live="polite"></p>
          </div>
          <div class="field">
            <label for="${uid}-hora">Hora</label>
            <select id="${uid}-hora" name="hora" aria-describedby="${uid}-hora-err">${opcionesHora('manana')}</select>
            <p class="visita-error" id="${uid}-hora-err" aria-live="polite"></p>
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
            ${tiene360 ? '<label class="visita-opcion"><input type="radio" name="modalidad" value="tour360" /> Tour 360° guiado</label>' : ''}
          </div>
        </fieldset>
        <div class="visita-acciones">
          <button type="button" class="btn visita-cancelar">Cancelar</button>
          <button type="submit" class="btn btn-primary">Solicitar visita</button>
        </div>
      </form>
    </div>`);

  const { el, close } = openModal(contenido, {
    onClose: () => {
      el.removeEventListener('keydown', trampaFoco);
      if (disparador && document.contains(disparador)) disparador.focus?.();
    },
  });
  el.classList.add('visita-modal');
  const dialogo = el.parentElement;
  dialogo.setAttribute('aria-labelledby', `${uid}-titulo`);

  // Mantener el foco dentro del modal (Tab / Shift+Tab)
  const trampaFoco = (e) => {
    if (e.key !== 'Tab') return;
    const foc = [...el.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex="0"]')]
      .filter((x) => x.offsetParent !== null);
    if (!foc.length) return;
    const [primero, ultimo] = [foc[0], foc[foc.length - 1]];
    if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
  };
  el.addEventListener('keydown', trampaFoco);

  const form = el.querySelector('.visita-form');
  const campo = (n) => form.elements[n];
  campo('nombre').focus();

  form.addEventListener('change', (e) => {
    if (e.target.name === 'franja') {
      campo('hora').innerHTML = opcionesHora(e.target.value);
    }
  });
  el.querySelector('.visita-cancelar').addEventListener('click', close);

  function marcar(input, errId, mensaje) {
    const err = el.querySelector(`#${errId}`);
    err.textContent = mensaje || '';
    if (mensaje) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    return !mensaje;
  }

  form.addEventListener('input', (e) => {
    // Al corregir un campo, se limpia su error
    if (e.target.getAttribute('aria-invalid') === 'true') {
      const ids = (e.target.getAttribute('aria-describedby') || '').split(' ').filter((x) => x.endsWith('-err'));
      ids.forEach((id) => { el.querySelector(`#${id}`).textContent = ''; });
      e.target.removeAttribute('aria-invalid');
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = campo('nombre').value.trim().replace(/\s+/g, ' ');
    const telefono = normalizarCelularBO(campo('celular').value);
    const dia = campo('fecha').value;
    const hora = campo('hora').value;
    const fecha = dia && hora ? fechaDesde(dia, hora) : null;
    const ahora = new Date();

    let errFecha = '';
    if (!dia || !fecha || Number.isNaN(fecha.getTime())) errFecha = 'Elige la fecha de la visita.';
    else if (fecha <= ahora) errFecha = 'La fecha y hora no pueden estar en el pasado.';
    else if (dia < min) errFecha = 'Las visitas se agendan desde mañana.';
    else if (dia > max) errFecha = `Puedes agendar hasta ${DIAS_MAX} días adelante.`;

    const ok = [
      marcar(campo('nombre'), `${uid}-nombre-err`, nombre.length < 3 ? 'Escribe tu nombre (mínimo 3 letras).' : ''),
      marcar(campo('celular'), `${uid}-cel-err`, telefono ? '' : 'Ingresa un celular boliviano válido: 8 dígitos que empiezan con 6 o 7.'),
      marcar(campo('fecha'), `${uid}-fecha-err`, errFecha),
    ];
    if (ok.includes(false)) {
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    const modalidad = form.elements.modalidad.value;
    agendarVisita({ propiedadId: p.id, nombre, telefono, fecha: fecha.toISOString(), modalidad });
    const fechaTexto = formatFecha(fecha.toISOString(), { dateStyle: 'full', timeStyle: 'short' });
    toast(`Visita solicitada para el ${fechaTexto}`);

    const etiquetaModalidad = { presencial: 'Presencial', videollamada: 'Virtual (videollamada)', tour360: 'Tour 360° guiado' }[modalidad];
    const mensaje = `Hola, agendé una visita para el ${fechaTexto} vía Inmobo.bo (${etiquetaModalidad}) para "${p.titulo}" (#${p.id}).`;
    const confirmacion = h(`
      <div class="visita visita-ok" role="status">
        <div class="visita-ok-icono" aria-hidden="true">✓</div>
        <h2 id="${uid}-titulo" class="visita-titulo" tabindex="-1">¡Visita solicitada!</h2>
        <p>Pediste una visita <strong>${esc(etiquetaModalidad.toLowerCase())}</strong> para el <strong>${esc(fechaTexto)}</strong>.</p>
        <p class="muted">${esc(p.publicador?.nombre ?? 'El publicador')} te confirmará al ${esc(telefono)}. Para acelerar, avísale por WhatsApp.</p>
        <div class="visita-acciones">
          <button type="button" class="btn visita-cerrar">Cerrar</button>
          ${tieneTelefono ? `<a class="btn btn-secondary" href="${esc(waLink(p.publicador.telefono, mensaje))}" target="_blank" rel="noopener">Avisar por WhatsApp</a>` : ''}
        </div>
      </div>`);
    contenido.replaceWith(confirmacion);
    confirmacion.querySelector('.visita-cerrar').addEventListener('click', close);
    confirmacion.querySelector('.visita-titulo').focus();
  });
}
