// Alquiler temporal entre particulares con pago directo en USDT (HU-53 a HU-55). Dueño de los datos: SM.
// Modelo de cobro: el huésped paga DIRECTO al propietario (subtotal) y aparte la tarifa de la plataforma
// (FEE_PLATAFORMA sobre el subtotal) a la billetera de Inmobo. La plataforma no custodia el dinero del alquiler.
// MVP sin backend: anuncios semilla + anuncios y reservas propios en localStorage. MODO_DEMO impide mostrar
// direcciones que alguien pudiera usar para enviar fondos reales.
import { CIUDADES } from './ciudades.js';

/** Nombre comercial del servicio: provisional, el cliente lo cambiará (se usa en todo el sitio desde aquí). */
export const NOMBRE_TEMPORAL = 'Alquiler temporal';
export const FEE_PLATAFORMA = 0.03; // 3 % por transacción
export const MODO_DEMO = true;      // poner en false solo con billeteras reales y verificación on-chain (backend)
export const RESERVA_MINUTOS_PAGO = 30; // tiempo para informar el pago antes de liberar las fechas

/** Redes de USDT aceptadas y formato de dirección / hash de transacción. */
export const REDES_USDT = {
  'TRC-20': { nombre: 'Tron (TRC-20)', direccion: /^T[1-9A-HJ-NP-Za-km-z]{33}$/, hash: /^[0-9a-fA-F]{64}$/, ejemplo: 'T… (34 caracteres)' },
  'BEP-20': { nombre: 'BNB Smart Chain (BEP-20)', direccion: /^0x[0-9a-fA-F]{40}$/, hash: /^0x[0-9a-fA-F]{64}$/, ejemplo: '0x… (42 caracteres)' },
  'ERC-20': { nombre: 'Ethereum (ERC-20)', direccion: /^0x[0-9a-fA-F]{40}$/, hash: /^0x[0-9a-fA-F]{64}$/, ejemplo: '0x… (42 caracteres)' },
};

/** Billeteras de cobro de la tarifa de la plataforma. Vacías hasta que el cliente las entregue (R-18). */
export const BILLETERA_PLATAFORMA = { 'TRC-20': '', 'BEP-20': '', 'ERC-20': '' };

export const TIPOS_TEMPORAL = {
  departamento: 'Departamento entero',
  casa: 'Casa entera',
  habitacion: 'Habitación privada',
  cabana: 'Cabaña',
};
export const COMODIDADES = {
  wifi: 'Wifi', cocina: 'Cocina equipada', parqueo: 'Parqueo', lavanderia: 'Lavandería', tv: 'TV',
  aguaCaliente: 'Agua caliente', calefaccion: 'Calefacción', aire: 'Aire acondicionado', piscina: 'Piscina', escritorio: 'Espacio de trabajo',
};

// ---------- Semilla determinística ----------
function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const TITULOS = {
  departamento: ['Departamento con vista a la ciudad', 'Monoambiente moderno y céntrico', 'Departamento amoblado cerca de todo'],
  casa: ['Casa con jardín para familias', 'Casa acogedora en zona tranquila'],
  habitacion: ['Habitación privada con baño propio', 'Habitación luminosa en casa de familia'],
  cabana: ['Cabaña rodeada de naturaleza', 'Cabaña con chimenea'],
};
const ANFITRIONES = ['Mariela', 'Jorge', 'Carla', 'Ronald', 'Patricia', 'Luis', 'Ximena', 'Fernando', 'Daniela', 'Rodrigo'];

function generar(n) {
  const r = mulberry32(2026);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const entre = (a, b) => Math.round(a + r() * (b - a));
  const out = [];
  for (let i = 1; i <= n; i++) {
    const ciudad = r() < 0.7 ? pick(CIUDADES.slice(0, 5)) : pick(CIUDADES);
    const zona = pick(ciudad.zonas);
    const tipo = pick(['departamento', 'departamento', 'departamento', 'casa', 'habitacion', 'cabana']);
    const dormitorios = tipo === 'habitacion' ? 1 : tipo === 'casa' ? entre(2, 4) : entre(1, 3);
    const huespedes = tipo === 'habitacion' ? entre(1, 2) : dormitorios * 2;
    const base = { departamento: 28, casa: 55, habitacion: 14, cabana: 40 }[tipo];
    const precioNoche = Math.round((base + dormitorios * 8) * (0.8 + r() * 0.6));
    const com = Object.keys(COMODIDADES).filter(() => r() < 0.55);
    if (!com.includes('wifi')) com.unshift('wifi');
    out.push({
      id: `t${i}`,
      titulo: pick(TITULOS[tipo]),
      tipo,
      descripcion: `Espacio ${tipo === 'habitacion' ? 'privado' : 'completo'} en ${zona.nombre}, ideal para viajes de trabajo o turismo. Check-in desde las 14:00 y check-out hasta las 11:00.`,
      ubicacion: { ciudad: ciudad.nombre, zona: zona.nombre, lat: zona.lat + (r() - 0.5) * 0.01, lng: zona.lng + (r() - 0.5) * 0.01 },
      huespedes, dormitorios, camas: Math.max(1, dormitorios + (r() < 0.4 ? 1 : 0)), banos: Math.max(1, Math.round(dormitorios / 2)),
      precioNoche, limpieza: r() < 0.6 ? entre(3, 10) : 0, nochesMin: pick([1, 1, 2, 2, 3]),
      comodidades: com,
      calificacion: Math.round((4.2 + r() * 0.8) * 10) / 10, resenas: entre(0, 85),
      anfitrion: { nombre: pick(ANFITRIONES), desde: entre(2021, 2026), celular: `+591 7${entre(1000000, 9999999)}` },
      pago: { red: pick(['TRC-20', 'TRC-20', 'BEP-20']), direccion: '' /* anuncio de demostración: sin billetera */ },
      ocupadas: Array.from({ length: entre(2, 6) }, () => entre(1, 55)), // días desde hoy ocupados (semilla)
      demo: true,
    });
  }
  return out;
}
const SEED = generar(36);

// ---------- Persistencia ----------
const LS_ANUNCIOS = 'inmobo.temporal.anuncios';
const LS_RESERVAS = 'inmobo.temporal.reservas';
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const escribir = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };

// ---------- Fechas (días locales, sin zona horaria) ----------
export const hoyISO = () => { const d = new Date(); return isoLocal(d); };
export function isoLocal(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
export function sumarDias(iso, n) { const [y, m, d] = iso.split('-').map(Number); return isoLocal(new Date(y, m - 1, d + n)); }
export function noches(entrada, salida) {
  if (!entrada || !salida) return 0;
  const [a, b] = [entrada, salida].map((s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); });
  return Math.round((b - a) / 86400000);
}

// ---------- API ----------
export function getAnunciosTemporales() { return [...leer(LS_ANUNCIOS, []), ...SEED]; }
export function getAnuncioTemporal(id) { return getAnunciosTemporales().find((a) => a.id === id); }
export function getMisAnunciosTemporales() { return leer(LS_ANUNCIOS, []); }

export function publicarAnuncioTemporal(datos) {
  const a = { ...datos, id: `tu${Date.now()}`, fechaPublicacion: new Date().toISOString(), calificacion: null, resenas: 0, ocupadas: [], demo: false };
  escribir(LS_ANUNCIOS, [a, ...leer(LS_ANUNCIOS, [])]);
  return a;
}

/** Reservas activas: confirmadas, informadas o pendientes que aún no vencieron. */
function reservasVigentes() {
  const ahora = Date.now();
  return leer(LS_RESERVAS, []).filter((r) => r.estado !== 'cancelada'
    && (r.estado !== 'pendiente_pago' || new Date(r.venceEl).getTime() > ahora));
}
export function getMisReservas() {
  const ahora = Date.now();
  return leer(LS_RESERVAS, []).map((r) => (r.estado === 'pendiente_pago' && new Date(r.venceEl).getTime() <= ahora ? { ...r, estado: 'vencida' } : r));
}

/** Set de fechas ISO ocupadas (noches) de un anuncio. */
export function fechasOcupadas(anuncio) {
  const hoy = hoyISO();
  const set = new Set((anuncio.ocupadas || []).map((n) => sumarDias(hoy, n)));
  for (const r of reservasVigentes()) {
    if (r.anuncioId !== anuncio.id) continue;
    for (let i = 0; i < noches(r.entrada, r.salida); i++) set.add(sumarDias(r.entrada, i));
  }
  return set;
}
export function disponible(anuncio, entrada, salida) {
  const n = noches(entrada, salida);
  if (n <= 0) return false;
  const oc = fechasOcupadas(anuncio);
  for (let i = 0; i < n; i++) if (oc.has(sumarDias(entrada, i))) return false;
  return true;
}

const r2 = (x) => Math.round(x * 100) / 100;
/** Desglose del pago en USDT: subtotal al propietario + tarifa (3 %) a la plataforma. */
export function cotizar(anuncio, entrada, salida) {
  const n = noches(entrada, salida);
  const alojamiento = r2(n * anuncio.precioNoche);
  const subtotal = r2(alojamiento + (n > 0 ? anuncio.limpieza || 0 : 0));
  const fee = r2(subtotal * FEE_PLATAFORMA);
  return { noches: n, alojamiento, limpieza: n > 0 ? anuncio.limpieza || 0 : 0, subtotal, fee, total: r2(subtotal + fee) };
}

export function crearReserva({ anuncioId, entrada, salida, huespedes, nombre, celular }) {
  const a = getAnuncioTemporal(anuncioId);
  if (!a) throw new Error('Anuncio inexistente');
  if (!disponible(a, entrada, salida)) throw new Error('Las fechas ya no están disponibles');
  const c = cotizar(a, entrada, salida);
  const r = {
    id: `R-${Date.now().toString(36).toUpperCase()}`,
    anuncioId, entrada, salida, huespedes, nombre, celular, ...c,
    red: a.pago.red, estado: 'pendiente_pago',
    creadaEl: new Date().toISOString(), venceEl: new Date(Date.now() + RESERVA_MINUTOS_PAGO * 60000).toISOString(),
    hashPropietario: '', hashPlataforma: '',
  };
  escribir(LS_RESERVAS, [r, ...leer(LS_RESERVAS, [])]);
  return r;
}

/** El huésped informa los dos hashes de transacción; queda "pago informado" hasta la verificación on-chain. */
export function informarPago(id, { hashPropietario, hashPlataforma }) {
  const lista = leer(LS_RESERVAS, []);
  const r = lista.find((x) => x.id === id);
  if (!r) throw new Error('Reserva inexistente');
  const red = REDES_USDT[r.red];
  if (!red.hash.test(hashPropietario) || !red.hash.test(hashPlataforma)) throw new Error('Hash de transacción inválido');
  Object.assign(r, { hashPropietario, hashPlataforma, estado: 'pago_informado', informadaEl: new Date().toISOString() });
  escribir(LS_RESERVAS, lista);
  return r;
}
export function cancelarReserva(id) {
  const lista = leer(LS_RESERVAS, []);
  const r = lista.find((x) => x.id === id);
  if (r && r.estado === 'pendiente_pago') { r.estado = 'cancelada'; escribir(LS_RESERVAS, lista); }
  return r;
}

export const formatUSDT = (n) => `${new Intl.NumberFormat('es-BO', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n)} USDT`;
