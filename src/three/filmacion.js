// Filmación simulada de un recorrido (HU-16). Contrato: adenda A-3.
//
// createFilmacion({ seed, ambientes: string[] }) → { video: HTMLVideoElement, play(), pause(), dispose() }
//   + (aditivo) canvas: HTMLCanvasElement, streamSoportado: boolean
//
// Un canvas 1280×720 se anima como si una cámara recorriera los ambientes (los mismos panoramas
// procedurales del visor 360°, misma semilla) y se convierte en video con canvas.captureStream(30)
// → video.srcObject. Sin sonido. Si el navegador no soporta captureStream (R-07), `streamSoportado`
// es false y el consumidor puede mostrar `canvas` directamente: play/pause siguen funcionando.
import { generarPanorama, hashString } from './panoramaProcedural.js';
import { prefersReducedMotion } from './webgl.js';

const W = 1280, H = 720;           // salida
const RW = 640, RH = 360;          // render interno (luego se escala con suavizado)
const PANO = 2048;                 // ancho del panorama fuente
const HFOV = 72 * Math.PI / 180;
const PITCH = -6 * Math.PI / 180;
const DURACION = 6.5;              // segundos por ambiente
const CRUCE = 0.9;                 // segundos de fundido entre ambientes

// Tabla de consulta: para cada píxel de salida, desfase de columna (en px del panorama) y fila.
let LUT = null;
function lut() {
  if (LUT) return LUT;
  const ph = PANO / 2;
  const col = new Float32Array(RW * RH), fila = new Int32Array(RW * RH);
  const f = (RW / 2) / Math.tan(HFOV / 2);
  const cp = Math.cos(PITCH), sp = Math.sin(PITCH);
  for (let j = 0; j < RH; j++) {
    for (let i = 0; i < RW; i++) {
      const x = (i + 0.5 - RW / 2) / f, y = -(j + 0.5 - RH / 2) / f;
      // cámara mirando a +x (lon = 0), derecha = +z, arriba = +y; luego cabeceo
      const dx = cp - y * sp;
      const dy = sp + y * cp;
      const dz = x;
      const phi = Math.atan2(dz, dx);
      const th = Math.acos(dy / Math.hypot(dx, dy, dz));
      const k = j * RW + i;
      col[k] = (phi / (2 * Math.PI)) * PANO;
      fila[k] = Math.min(ph - 1, Math.max(0, Math.floor((th / Math.PI) * ph))) * PANO;
    }
  }
  LUT = { col, fila };
  return LUT;
}

export function createFilmacion({ seed = 1, ambientes = ['Sala', 'Dormitorio'] } = {}) {
  const semilla = Number(seed) || hashString(seed);
  const lista = (ambientes && ambientes.length ? ambientes : ['Sala']).map(String);
  const reduced = prefersReducedMotion();

  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d');
  const capa = document.createElement('canvas');
  capa.width = RW; capa.height = RH;
  const gc = capa.getContext('2d');
  const salida = gc.createImageData(RW, RH);
  const salida32 = new Uint32Array(salida.data.buffer);

  const video = document.createElement('video');
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.setAttribute('playsinline', '');
  video.setAttribute('muted', '');
  video.setAttribute('aria-label', `Video del recorrido: ${lista.join(', ')}`);
  video.className = 'filmacion-video';

  let stream = null;
  const streamSoportado = typeof canvas.captureStream === 'function';
  // ---------- panoramas (perezosos y cacheados)
  const panos = new Map();
  function pano(i) {
    const idx = ((i % lista.length) + lista.length) % lista.length;
    if (panos.has(idx)) return panos.get(idx);
    const titulo = lista[idx];
    // misma convención que la ficha: seed del ambiente = seed + 100·índice
    const { canvas: pc, ventana } = generarPanorama({ seed: semilla + idx * 100, titulo, ancho: PANO });
    const data = pc.getContext('2d').getImageData(0, 0, PANO, PANO / 2);
    const p = { px: new Uint32Array(data.data.buffer), lon0: Math.atan2(ventana.z, ventana.x), titulo };
    pc.width = pc.height = 0;
    panos.set(idx, p);
    return p;
  }
  let idle = null;
  function precargar(i) {
    if (i >= lista.length || panos.has(i)) return;
    const fn = () => { idle = null; if (!disposed) { pano(i); precargar(i + 1); } };
    idle = 'requestIdleCallback' in window ? { id: requestIdleCallback(fn, { timeout: 1500 }), idle: true } : { id: setTimeout(fn, 200), idle: false };
  }

  function renderVista(p, lonRad) {
    const { col, fila } = lut();
    const off = (lonRad / (2 * Math.PI)) * PANO;
    const src = p.px;
    for (let k = 0, n = RW * RH; k < n; k++) {
      let c = (col[k] + off) | 0;
      c %= PANO; if (c < 0) c += PANO;
      salida32[k] = src[fila[k] + c];
    }
    gc.putImageData(salida, 0, 0);
  }

  function dibujarToma(idx, tLocal, alpha) {
    const p = pano(idx);
    const avance = Math.min(1, Math.max(0, tLocal / DURACION));
    const suave = avance * avance * (3 - 2 * avance);
    const lon = p.lon0 - 0.9 + suave * 1.9;
    renderVista(p, lon);
    const zoom = 1 + 0.12 * suave;
    const sw = RW / zoom, sh = RH / zoom;
    g.globalAlpha = alpha;
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(capa, (RW - sw) / 2, (RH - sh) / 2, sw, sh, 0, 0, W, H);
    g.globalAlpha = 1;
  }

  function overlay(idx, t, total) {
    const p = pano(idx);
    // viñeta
    const v = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.85);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.35)');
    g.fillStyle = v; g.fillRect(0, 0, W, H);
    // rótulo del ambiente
    g.font = '600 40px Fraunces, Georgia, serif';
    const tw = g.measureText(p.titulo).width;
    g.fillStyle = 'rgba(29,35,39,0.72)';
    g.fillRect(48, H - 130, tw + 56, 72);
    g.fillStyle = '#d6452f'; g.fillRect(48, H - 130, 8, 72);
    g.fillStyle = '#fff'; g.fillText(p.titulo, 76, H - 80);
    // marca y "REC"
    g.font = '600 24px Inter, system-ui, sans-serif';
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.textAlign = 'right'; g.fillText('▲ Inmobo.bo · Recorrido', W - 40, 54); g.textAlign = 'left';
    if (Math.floor(t * 2) % 2 === 0) { g.fillStyle = '#e53935'; g.beginPath(); g.arc(52, 46, 9, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#fff';
    const s = Math.floor(t % total), mm = String(Math.floor(s / 60)).padStart(2, '0'), ss = String(s % 60).padStart(2, '0');
    g.fillText(`REC  ${mm}:${ss}`, 70, 54);
    // barra de progreso
    g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(0, H - 6, W, 6);
    g.fillStyle = '#d6452f'; g.fillRect(0, H - 6, W * ((t % total) / total), 6);
  }

  let tiempo = 0, raf = 0, reproduciendo = false, ultimo = 0, disposed = false;
  function dibujar() {
    const total = DURACION * lista.length;
    const t = tiempo % total;
    const idx = Math.floor(t / DURACION);
    const tl = t - idx * DURACION;
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    dibujarToma(idx, tl, 1);
    if (lista.length > 1 && tl > DURACION - CRUCE) {
      dibujarToma(idx + 1, tl - DURACION, (tl - (DURACION - CRUCE)) / CRUCE);
    }
    overlay(idx, tiempo, total);
  }
  function loop(now) {
    raf = 0;
    if (!reproduciendo || disposed) return;
    const dt = Math.min(0.1, (now - ultimo) / 1000);
    ultimo = now;
    tiempo += reduced ? dt * 0.6 : dt;
    dibujar();
    raf = requestAnimationFrame(loop);
  }

  // Primer cuadro (póster) para que el video no se vea negro antes de reproducir
  dibujar();
  precargar(1);
  if (streamSoportado) {
    try {
      stream = canvas.captureStream(30);
      video.srcObject = stream;
    } catch {
      stream = null;
    }
  }

  return {
    video,
    canvas,
    streamSoportado: !!stream,
    play() {
      if (disposed || reproduciendo) return;
      reproduciendo = true;
      ultimo = performance.now();
      raf = requestAnimationFrame(loop);
      if (stream) video.play().catch(() => {});
    },
    pause() {
      reproduciendo = false;
      cancelAnimationFrame(raf); raf = 0;
      if (stream) video.pause();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      reproduciendo = false;
      cancelAnimationFrame(raf); raf = 0;
      if (idle) { idle.idle ? cancelIdleCallback(idle.id) : clearTimeout(idle.id); idle = null; }
      try { video.pause(); } catch { /* noop */ }
      stream?.getTracks().forEach((t) => t.stop());
      video.srcObject = null;
      video.removeAttribute('src');
      panos.clear();
      canvas.width = canvas.height = 0;
      capa.width = capa.height = 0;
    },
  };
}
