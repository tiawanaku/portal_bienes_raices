// Programa de creadores de TikTok con tokens Inmobo (E12: HU-73, HU-74, HU-76, HU-78, HU-79, HU-82).
// Reglas del cliente (2026-12-15):
//   - El creador pega el link de su video de TikTok asociado a un inmueble y elige el periodo de la campaña.
//   - El sistema revisa las vistas periódicamente (una vez por día) dentro del periodo y paga tokens.
//   - 1 token = 10 vistas · 1 USDT = 200 tokens · suministro total fijo de 1.000.000 tokens.
//   - Los tokens se canjean por USDT dentro de la plataforma.
// MVP sin backend: promociones, lecturas, saldo y canjes en localStorage. En MODO_DEMO las vistas las
// genera un simulador determinístico. En producción las lee un proceso del backend con la API oficial
// de TikTok (Display API, con el permiso del creador) y el canje lo paga la tesorería de Inmobo.
import { getPropiedad } from './store.js';
import { REDES_USDT, hoyISO, sumarDias, formatUSDT } from './temporal.js';

export const MODO_DEMO = true;
export const VISTAS_POR_TOKEN = 10;
export const TOKENS_POR_USDT = 200;
export const SUMINISTRO_TOTAL = 1_000_000;
export const CANJE_MINIMO_TOKENS = TOKENS_POR_USDT; // 1 USDT
export const PERIODO_MAX_DIAS = 90;
export const NOMBRE_TOKEN = 'token Inmobo';
export { REDES_USDT, formatUSDT };

/** Tokens que se ganan por un número de vistas (solo bloques completos de 10). */
export const tokensPorVistas = (vistas) => Math.floor(Math.max(0, vistas) / VISTAS_POR_TOKEN);
/** USDT que valen unos tokens, redondeado a centavos hacia abajo. */
export const usdtPorTokens = (tokens) => Math.floor((Math.max(0, tokens) / TOKENS_POR_USDT) * 100) / 100;

// ---------- Link de TikTok ----------
// Acepta: https://www.tiktok.com/@usuario/video/1234567890123456789 (también m.tiktok.com y sin https)
// y enlaces cortos para compartir: https://vm.tiktok.com/ZMabc123/ · https://vt.tiktok.com/ZSabc123/
const RE_LARGO = /^(?:https?:\/\/)?(?:www\.|m\.)?tiktok\.com\/@([A-Za-z0-9._]{2,24})\/video\/(\d{15,21})\/?(?:[?#].*)?$/i;
const RE_CORTO = /^(?:https?:\/\/)?(vm|vt)\.tiktok\.com\/([A-Za-z0-9]{5,15})\/?(?:[?#].*)?$/i;

/** Valida el link y devuelve { ok, url, usuario, videoId, corto } o { ok: false, error }. */
export function analizarLinkTikTok(texto) {
  const s = String(texto || '').trim();
  if (!s) return { ok: false, error: 'Pega el link de tu video de TikTok.' };
  let m = s.match(RE_LARGO);
  if (m) return { ok: true, url: `https://www.tiktok.com/@${m[1]}/video/${m[2]}`, usuario: m[1].toLowerCase(), videoId: m[2], corto: false };
  m = s.match(RE_CORTO);
  if (m) return { ok: true, url: `https://${m[1].toLowerCase()}.tiktok.com/${m[2]}/`, usuario: '', videoId: `${m[1].toLowerCase()}-${m[2]}`, corto: true };
  if (/tiktok\.com/i.test(s)) return { ok: false, error: 'Ese link de TikTok no es de un video. Abre tu video, toca «Compartir» y luego «Copiar enlace».' };
  return { ok: false, error: 'El link debe ser de un video de TikTok (tiktok.com/@usuario/video/… o vm.tiktok.com/…).' };
}

// ---------- Persistencia ----------
const LS_PROMOS = 'inmobo.creadores.promociones';
const LS_CANJES = 'inmobo.creadores.canjes';
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const escribir = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };

export const getPromociones = () => leer(LS_PROMOS, []);
export const getPromocion = (id) => getPromociones().find((p) => p.id === id);
export const getCanjes = () => leer(LS_CANJES, []);
const guardarPromo = (promo) => escribir(LS_PROMOS, getPromociones().map((p) => (p.id === promo.id ? promo : p)));

// ---------- Tesorería y saldo ----------
// Los 1.000.000 de tokens existen desde el inicio en la tesorería de Inmobo. Pagar a un creador los mueve
// de la tesorería a su saldo; canjearlos por USDT los devuelve a la tesorería. Nunca se crean tokens nuevos.
export function resumenTokens() {
  const ganados = getPromociones().reduce((s, p) => s + p.tokensPagados, 0);
  const canjeados = getCanjes().reduce((s, c) => s + c.tokens, 0);
  const saldo = ganados - canjeados;
  return { ganados, canjeados, saldo, enCirculacion: saldo, tesoreria: SUMINISTRO_TOTAL - saldo, suministro: SUMINISTRO_TOTAL };
}

// ---------- Periodo ----------
export function estadoPromo(p, hoy = hoyISO()) {
  if (hoy < p.desde) return 'programada';
  if (hoy > p.hasta) return 'finalizada';
  return 'activa';
}
const diasEntre = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);

// ---------- Lectura de vistas ----------
// DEMO: curva de crecimiento determinística por video (no son datos de TikTok). Devuelve vistas acumuladas.
function semilla(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function vistasSimuladas(videoId, dia) {
  const h = semilla(videoId);
  const previas = h % 4 === 0 ? 300 + (h % 2500) : 0;     // a veces el video ya tenía vistas antes del periodo
  const potencial = 1500 + (h % 60000);                    // vistas que alcanzaría con el tiempo
  const ritmo = 0.12 + ((h >>> 8) % 20) / 100;             // qué tan rápido crece
  const ruido = ((semilla(`${videoId}:${dia}`) % 1000) / 1000) * 0.03;
  return previas + Math.round(potencial * (1 - Math.exp(-ritmo * dia)) * (1 + ruido));
}

/**
 * Vistas acumuladas del video en una fecha. En producción esto lo responde el backend con la API de TikTok,
 * que devuelve el total de vistas y la fecha de publicación del video (así se sabe qué vistas son del periodo).
 * El simulador de la demo supone que el video empezó a circular el primer día del periodo.
 */
function leerVistas(promo, fechaISO) {
  if (!MODO_DEMO) throw new Error('La lectura de vistas reales requiere el backend con la API de TikTok.');
  return vistasSimuladas(promo.videoId, Math.max(0, diasEntre(promo.desde, fechaISO)));
}

/**
 * Revisión periódica: toma una lectura por cada día del periodo que ya pasó y aún no se leyó,
 * y paga los tokens de las vistas nuevas. Las vistas que el video tenía antes de empezar el periodo
 * (línea base = lectura del primer día del periodo) no se pagan. Si la tesorería no alcanza, se paga lo que queda y el resto queda pendiente.
 */
export function revisarVistas(id, hoy = hoyISO()) {
  const promo = getPromocion(id);
  if (!promo) return null;
  const ultimoDia = hoy < promo.hasta ? hoy : promo.hasta;
  let dia = promo.lecturas.length ? sumarDias(promo.lecturas.at(-1).fecha, 1) : promo.desde;
  let nuevas = 0;
  while (dia <= ultimoDia) {
    const acumuladas = leerVistas(promo, dia);
    if (promo.lineaBase === null) promo.lineaBase = acumuladas; // primera lectura del periodo
    const vistasPeriodo = Math.max(0, acumuladas - promo.lineaBase);
    const debidos = tokensPorVistas(vistasPeriodo) - promo.tokensPagados;
    const disponibles = resumenTokens().tesoreria;
    const pago = Math.max(0, Math.min(debidos, disponibles));
    promo.tokensPagados += pago;
    promo.lecturas.push({ fecha: dia, acumuladas, vistasPeriodo, tokens: pago, pendientes: Math.max(0, debidos - pago) });
    guardarPromo(promo);
    nuevas++;
    dia = sumarDias(dia, 1);
  }
  promo.ultimaRevision = new Date().toISOString();
  guardarPromo(promo);
  return { promo, nuevas };
}

/** Revisa todas las promociones (lo que haría el proceso diario del backend). */
export function revisarTodas(hoy = hoyISO()) {
  return getPromociones().reduce((n, p) => n + (revisarVistas(p.id, hoy)?.nuevas || 0), 0);
}

export function vistasDelPeriodo(p) { return p.lecturas.at(-1)?.vistasPeriodo ?? 0; }

// ---------- Registro ----------
export function validarPromocion({ propiedadId, link, desde, hasta }, hoy = hoyISO()) {
  const errores = {};
  if (!getPropiedad(propiedadId)) errores.propiedadId = 'Elige el inmueble que promocionas.';
  const l = analizarLinkTikTok(link);
  if (!l.ok) errores.link = l.error;
  else if (getPromociones().some((p) => p.videoId === l.videoId && p.propiedadId === propiedadId)) errores.link = 'Ese video ya está registrado para este inmueble.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(desde || '')) errores.desde = 'Indica la fecha de inicio.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(hasta || '')) errores.hasta = 'Indica la fecha de fin.';
  if (!errores.desde && !errores.hasta) {
    if (hasta < desde) errores.hasta = 'La fecha de fin debe ser igual o posterior a la de inicio.';
    else if (diasEntre(desde, hasta) + 1 > PERIODO_MAX_DIAS) errores.hasta = `El periodo puede durar hasta ${PERIODO_MAX_DIAS} días.`;
    else if (hasta < hoy) errores.hasta = 'El periodo ya terminó: elige fechas que incluyan hoy o días futuros.';
  }
  return { ok: Object.keys(errores).length === 0, errores, link: l };
}

export function registrarPromocion(datos, hoy = hoyISO()) {
  const v = validarPromocion(datos, hoy);
  if (!v.ok) return v;
  const promo = {
    id: `cp${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    propiedadId: datos.propiedadId,
    url: v.link.url,
    usuario: v.link.usuario,
    videoId: v.link.videoId,
    desde: datos.desde,
    hasta: datos.hasta,
    registrada: hoy,
    lineaBase: null,       // vistas acumuladas al empezar a medir: no se pagan
    lecturas: [],          // una por día del periodo
    tokensPagados: 0,
    ultimaRevision: null,
    demo: MODO_DEMO,
  };
  escribir(LS_PROMOS, [promo, ...getPromociones()]);
  revisarVistas(promo.id, hoy);
  return { ok: true, promo: getPromocion(promo.id) };
}

export function eliminarPromocion(id) {
  const p = getPromocion(id);
  if (!p || p.tokensPagados > 0) return false; // con pagos hechos queda en el historial
  escribir(LS_PROMOS, getPromociones().filter((x) => x.id !== id));
  return true;
}

// ---------- Canje por USDT ----------
export function validarCanje({ tokens, red, direccion }) {
  const errores = {};
  const n = Number(tokens);
  const { saldo } = resumenTokens();
  if (!Number.isInteger(n) || n <= 0) errores.tokens = 'Indica cuántos tokens quieres canjear (número entero).';
  else if (n < CANJE_MINIMO_TOKENS) errores.tokens = `El canje mínimo es de ${CANJE_MINIMO_TOKENS} tokens (1 USDT).`;
  else if (n > saldo) errores.tokens = `Tu saldo es de ${saldo} tokens.`;
  const r = REDES_USDT[red];
  if (!r) errores.red = 'Elige la red de tu billetera.';
  else if (!r.direccion.test(String(direccion || '').trim())) errores.direccion = `La dirección no es válida para ${r.nombre}. Formato: ${r.ejemplo}.`;
  return { ok: Object.keys(errores).length === 0, errores };
}

export function solicitarCanje({ tokens, red, direccion }) {
  const v = validarCanje({ tokens, red, direccion });
  if (!v.ok) return v;
  const n = Number(tokens);
  const canje = {
    id: `cj${Date.now().toString(36)}`,
    fecha: new Date().toISOString(),
    tokens: n,
    usdt: usdtPorTokens(n),
    red,
    direccion: String(direccion).trim(),
    estado: MODO_DEMO ? 'demo' : 'solicitado', // en producción: solicitado → pagado (con hash) o rechazado
  };
  escribir(LS_CANJES, [canje, ...getCanjes()]);
  return { ok: true, canje };
}
