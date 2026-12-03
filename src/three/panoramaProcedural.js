// Generador determinista de panoramas equirectangulares de ambientes interiores (Dev 1).
// Se usa en el visor 360° (HU-15) y en la filmación simulada (HU-16).
//
// Técnica: por cada píxel de la imagen equirectangular se lanza un rayo desde la cámara
// (a la altura de los ojos) contra la "caja" del ambiente y contra unos pocos muebles
// (cajas alineadas a los ejes). Así las paredes, el piso y el techo salen con la perspectiva
// correcta al envolverse en la esfera. La misma semilla + título producen siempre la misma imagen.
//
// Convención de direcciones (igual que SphereGeometry con scale(-1, 1, 1)):
//   columna px → φ = 2π·px/W ; fila py → θ = π·py/H ; d = (cos φ · sin θ, cos θ, sin φ · sin θ)

export function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(s) {
  let h = 2166136261;
  for (const ch of String(s ?? '')) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return h >>> 0;
}

// Hash entero rápido → [0, 1)
function hash2(a, b) {
  let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];

const PINTURAS = ['#efe6d6', '#e7ecee', '#f2dfc4', '#dde7d9', '#f0d8cc', '#e3dfee', '#f4ecd9', '#d9e4ec'];
const MADERAS = ['#b07a4a', '#c08f5c', '#8f5f3a', '#a8714a', '#cfa274'];
const CERAMICAS = ['#e9e5df', '#d8d2c8', '#cfd6d9', '#efe9dd'];
const TELAS = ['#5b6f7a', '#8a5a44', '#3f5d52', '#6c6a7d', '#9c7b56', '#2f4858'];

function tipoAmbiente(titulo) {
  const t = String(titulo ?? '').toLowerCase();
  if (/dormitorio|cuarto|habitaci|suite/.test(t)) return 'dormitorio';
  if (/cocina/.test(t)) return 'cocina';
  if (/baño|bano/.test(t)) return 'bano';
  if (/comedor/.test(t)) return 'comedor';
  if (/oficina|estudio|local/.test(t)) return 'oficina';
  return 'sala';
}

/** Parámetros del ambiente (deterministas). Se exponen para que la filmación reutilice la escena. */
export function disenarAmbiente({ seed = 1, titulo = 'Sala' } = {}) {
  const tipo = tipoAmbiente(titulo);
  const r = mulberry32((Number(seed) || hashString(seed)) * 9301 + hashString(tipo));
  const pick = (arr) => arr[Math.floor(r() * arr.length)];
  const W = tipo === 'bano' ? 2.6 + r() * 0.8 : 4.4 + r() * 2.0; // ancho (x)
  const D = tipo === 'bano' ? 2.4 + r() * 0.8 : 4.0 + r() * 2.0; // fondo (z)
  const H = 2.5 + r() * 0.3;
  const eye = 1.55;
  // cámara un poco descentrada para que no se vea "de manual"
  const cx = (r() - 0.5) * W * 0.25, cz = (r() - 0.5) * D * 0.25;
  const room = { x0: -W / 2 - cx, x1: W / 2 - cx, y0: -eye, y1: H - eye, z0: -D / 2 - cz, z1: D / 2 - cz };
  const ceramica = tipo === 'cocina' || tipo === 'bano';
  const amb = {
    tipo, room, H,
    pared: hex(pick(PINTURAS)),
    acento: r() < 0.5 ? hex(pick(PINTURAS)) : null,
    piso: hex(ceramica ? pick(CERAMICAS) : pick(MADERAS)),
    ceramica,
    tablon: 0.16 + r() * 0.06,
    techo: hex('#f7f5f0'),
    tela: hex(pick(TELAS)),
    madera: hex(pick(MADERAS)),
    // ventana en la pared z0 (al frente); puerta en la pared x1 (derecha)
    ventana: { u0: 0.18 + r() * 0.12, u1: 0.62 + r() * 0.2, v0: 0.85, v1: 2.15 },
    puerta: { z: room.z0 + (room.z1 - room.z0) * (0.55 + r() * 0.25), ancho: 0.9, alto: 2.05 },
    cielo: r() < 0.5 ? [hex('#8ec5e8'), hex('#e8f2f8')] : [hex('#f2b98a'), hex('#f8e6cf')],
    montanaFase: r() * Math.PI * 2,
    muebles: [],
    alfombra: null,
  };
  const { x0, x1, y0, z0, z1 } = room;
  const box = (ax, bx, ay, by, az, bz, color, kind = 'mueble') => amb.muebles.push({ ax, bx, ay: y0 + ay, by: y0 + by, az, bz, color, kind });
  const tela = amb.tela, madera = amb.madera, blanco = hex('#f3f1ec'), oscuro = hex('#2a2d31');
  if (tipo === 'sala' || tipo === 'oficina') {
    // sofá contra la pared izquierda (x0)
    const sz = (z0 + z1) / 2 + (r() - 0.5) * 0.6;
    box(x0, x0 + 0.9, 0, 0.45, sz - 1.1, sz + 1.1, tela);
    box(x0, x0 + 0.22, 0.45, 0.9, sz - 1.1, sz + 1.1, tela.map((c) => c * 0.85));
    box(x0, x0 + 0.9, 0.45, 0.65, sz - 1.1, sz - 0.92, tela.map((c) => c * 0.9));
    box(x0, x0 + 0.9, 0.45, 0.65, sz + 0.92, sz + 1.1, tela.map((c) => c * 0.9));
    // mesa de centro
    box(x0 + 1.3, x0 + 1.9, 0, 0.4, sz - 0.5, sz + 0.5, madera);
    amb.alfombra = { ax: x0 + 1.0, bx: x0 + 2.3, az: sz - 1.2, bz: sz + 1.2, color: hex(pick(['#c9b79c', '#9e3b2f', '#d8cbb3', '#7d8a6e'])) };
    // mueble de TV en la pared de enfrente del sofá (x1), lejos de la puerta
    const tz = amb.puerta.z > (z0 + z1) / 2 ? z0 + 0.9 : z1 - 2.1;
    box(x1 - 0.4, x1, 0, 0.5, tz, tz + 1.4, madera);
    box(x1 - 0.06, x1, 0.95, 1.65, tz + 0.05, tz + 1.35, oscuro, 'tv');
    // planta
    box(x1 - 0.5, x1 - 0.1, 0, 0.45, z1 - 0.5, z1 - 0.1, hex('#b5653e'));
    box(x1 - 0.55, x1 - 0.05, 0.45, 1.2, z1 - 0.55, z1 - 0.05, hex('#4f7a46'), 'planta');
  } else if (tipo === 'dormitorio') {
    const bz = (z0 + z1) / 2 + (r() - 0.5) * 0.4;
    box(x0, x0 + 2.0, 0, 0.5, bz - 0.8, bz + 0.8, blanco);
    box(x0 + 0.25, x0 + 2.0, 0.5, 0.58, bz - 0.82, bz + 0.82, tela);
    box(x0, x0 + 0.08, 0.5, 1.15, bz - 0.85, bz + 0.85, madera);
    box(x0 + 0.1, x0 + 0.45, 0.5, 0.66, bz - 0.7, bz - 0.1, blanco);
    box(x0 + 0.1, x0 + 0.45, 0.5, 0.66, bz + 0.1, bz + 0.7, blanco);
    box(x0, x0 + 0.45, 0, 0.55, bz - 1.35, bz - 0.9, madera);
    box(x0, x0 + 0.45, 0, 0.55, bz + 0.9, bz + 1.35, madera);
    // ropero en la pared trasera (z1)
    box(x0 + 0.3, x0 + 1.9, 0, 2.2, z1 - 0.6, z1, madera.map((c) => c * 0.92));
    amb.alfombra = { ax: x0 + 1.6, bx: x0 + 2.6, az: bz - 1.0, bz: bz + 1.0, color: hex(pick(['#d8cbb3', '#c9b79c', '#b9c3c9'])) };
  } else if (tipo === 'cocina') {
    box(x0, x1, 0, 0.9, z1 - 0.6, z1, blanco);
    box(x0, x1, 0.9, 0.94, z1 - 0.62, z1, hex('#3b3b3b'));
    box(x0, x1, 1.5, 2.2, z1 - 0.35, z1, madera);
    box(x0, x0 + 0.7, 0, 1.85, z1 - 1.4, z1 - 0.7, hex('#d9dcdf'));
    box(x0 + 1.4, x0 + 2.6, 0, 0.92, (z0 + z1) / 2 - 0.4, (z0 + z1) / 2 + 0.4, madera);
  } else if (tipo === 'bano') {
    box(x0, x0 + 0.5, 0, 0.85, z1 - 0.9, z1 - 0.3, blanco);
    box(x0, x0 + 0.05, 1.1, 1.8, z1 - 0.9, z1 - 0.3, hex('#cfe0ea'), 'espejo');
    box(x1 - 0.9, x1, 0, 0.05, z1 - 0.9, z1, hex('#e6e6e6'));
    box(x0, x0 + 0.6, 0, 0.42, z0 + 0.4, z0 + 0.8, blanco);
  } else {
    // comedor: mesa y sillas
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    box(mx - 0.9, mx + 0.9, 0.72, 0.77, mz - 0.5, mz + 0.5, madera);
    box(mx - 0.8, mx - 0.7, 0, 0.72, mz - 0.4, mz - 0.3, madera);
    box(mx + 0.7, mx + 0.8, 0, 0.72, mz + 0.3, mz + 0.4, madera);
    for (const s of [-0.5, 0.5]) for (const k of [-1, 1]) box(mx + s - 0.22, mx + s + 0.22, 0, 0.45, mz + k * 0.75 - 0.2, mz + k * 0.75 + 0.2, tela);
  }
  return amb;
}

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

function vistaExterior(amb, dx, dy, dz, out) {
  // cielo + cordillera (Illimani) + edificios de la ciudad
  const az = Math.atan2(dz, dx) + amb.montanaFase;
  const el = dy / Math.hypot(dx, dz);
  const h0 = -0.06; // horizonte aparente (el ambiente está en un piso alto)
  const m = h0 + 0.07 + 0.11 * Math.abs(Math.sin(az * 1.7)) + 0.05 * Math.abs(Math.sin(az * 4.3 + 1)) + 0.015 * Math.sin(az * 13);
  const col = Math.floor(az * 9);
  const hb = hash2(col, 3);
  const techo = h0 - 0.02 + hb * 0.13;
  if (el < techo && hb > 0.25) {
    // fachada: ladrillo visto o pintada, con ventanas
    const ladrillo = hash2(col, 5) < 0.55;
    const fx = az * 9 - col, fy = (el - h0) * 40;
    const ventana = fx > 0.15 && fx < 0.85 && ((fx * 4) % 1) < 0.6 && ((fy % 1) + 1) % 1 < 0.45;
    const sombra = 0.85 + 0.15 * hash2(col, 9);
    if (ventana) { out[0] = 92 * sombra; out[1] = 112 * sombra; out[2] = 128 * sombra; }
    else if (ladrillo) { out[0] = 186 * sombra; out[1] = 118 * sombra; out[2] = 86 * sombra; }
    else { out[0] = 232 * sombra; out[1] = 224 * sombra; out[2] = 210 * sombra; }
  } else if (el < h0) {
    const n = hash2(Math.floor(az * 40), Math.floor(el * 60));
    out[0] = 200 + n * 25; out[1] = 160 + n * 25; out[2] = 128 + n * 20; // ladera lejana
  } else if (el < m) {
    const nieve = el > m - 0.03 && m > h0 + 0.16;
    if (nieve) { out[0] = 246; out[1] = 248; out[2] = 251; }
    else { const k = 0.88 + 0.12 * ((el - h0) / (m - h0)); out[0] = 150 * k; out[1] = 158 * k; out[2] = 176 * k; }
  } else {
    const t = clamp((el - h0) / 0.6, 0, 1);
    const [a, b] = amb.cielo;
    out[0] = b[0] + (a[0] - b[0]) * t; out[1] = b[1] + (a[1] - b[1]) * t; out[2] = b[2] + (a[2] - b[2]) * t;
  }
}

/**
 * Pinta el panorama en un ImageData de W×(W/2).
 * Devuelve { canvas, puerta: {x,y,z}, ventana: {x,y,z} } con direcciones normalizadas desde la cámara.
 */
export function generarPanorama({ seed = 1, titulo = 'Sala', ancho = 2048 } = {}) {
  const amb = disenarAmbiente({ seed, titulo });
  const W = ancho, Hh = ancho / 2;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = Hh;
  const g = canvas.getContext('2d');
  const img = g.createImageData(W, Hh);
  const px = img.data;
  const { room, muebles, ventana, puerta } = amb;
  const { x0, x1, y0, y1, z0, z1 } = room;
  const col = [0, 0, 0];
  const sinT = new Float32Array(Hh), cosT = new Float32Array(Hh);
  for (let y = 0; y < Hh; y++) { const t = (Math.PI * (y + 0.5)) / Hh; sinT[y] = Math.sin(t); cosT[y] = Math.cos(t); }
  const cosP = new Float32Array(W), sinP = new Float32Array(W);
  for (let x = 0; x < W; x++) { const p = (2 * Math.PI * (x + 0.5)) / W; cosP[x] = Math.cos(p); sinP[x] = Math.sin(p); }
  const lampY = y1;
  const winCx = x0 + (x1 - x0) * (ventana.u0 + ventana.u1) / 2;

  for (let y = 0; y < Hh; y++) {
    const dy = cosT[y], st = sinT[y];
    for (let x = 0; x < W; x++) {
      const dx = cosP[x] * st, dz = sinP[x] * st;
      // --- caja del ambiente
      const tx = dx > 0 ? x1 / dx : dx < 0 ? x0 / dx : Infinity;
      const ty = dy > 0 ? y1 / dy : dy < 0 ? y0 / dy : Infinity;
      const tz = dz > 0 ? z1 / dz : dz < 0 ? z0 / dz : Infinity;
      let t = tx, eje = 0;
      if (ty < t) { t = ty; eje = 1; }
      if (tz < t) { t = tz; eje = 2; }
      // --- muebles
      let mHit = null, mEje = 0;
      for (let i = 0; i < muebles.length; i++) {
        const b = muebles[i];
        let tn = 0, tf = t, ej = -1;
        // eje x
        if (dx !== 0) {
          let a = b.ax / dx, c = b.bx / dx; if (a > c) { const s = a; a = c; c = s; }
          if (a > tn) { tn = a; ej = 0; } if (c < tf) tf = c;
        } else if (b.ax > 0 || b.bx < 0) continue;
        if (dy !== 0) {
          let a = b.ay / dy, c = b.by / dy; if (a > c) { const s = a; a = c; c = s; }
          if (a > tn) { tn = a; ej = 1; } if (c < tf) tf = c;
        } else if (b.ay > 0 || b.by < 0) continue;
        if (dz !== 0) {
          let a = b.az / dz, c = b.bz / dz; if (a > c) { const s = a; a = c; c = s; }
          if (a > tn) { tn = a; ej = 2; } if (c < tf) tf = c;
        } else if (b.az > 0 || b.bz < 0) continue;
        if (tn < tf && ej >= 0 && tn < t) { t = tn; mHit = b; mEje = ej; }
      }
      const hx = dx * t, hy = dy * t, hz = dz * t;
      let sombra = 1;
      if (mHit) {
        const c = mHit.color;
        let k = mEje === 1 ? (dy < 0 ? 1.0 : 0.7) : mEje === 0 ? 0.86 : 0.78;
        if (mHit.kind === 'tv') { k = mEje === 0 ? 1 : 0.8; }
        if (mHit.kind === 'planta') { const n = hash2(Math.floor(hx * 30 + hz * 30), Math.floor(hy * 30)); k *= 0.75 + n * 0.45; }
        if (mHit.kind === 'mueble') {
          // bordes suaves
          const ex = Math.min(Math.abs(hx - mHit.ax), Math.abs(hx - mHit.bx));
          const ey = Math.min(Math.abs(hy - mHit.ay), Math.abs(hy - mHit.by));
          const ez = Math.min(Math.abs(hz - mHit.az), Math.abs(hz - mHit.bz));
          const e = mEje === 0 ? Math.min(ey, ez) : mEje === 1 ? Math.min(ex, ez) : Math.min(ex, ey);
          if (e < 0.012) k *= 0.82;
        }
        if (mHit.kind === 'espejo') { const s = 0.9 + 0.1 * Math.sin((hy + hz) * 9); k = s; }
        col[0] = c[0] * k; col[1] = c[1] * k; col[2] = c[2] * k;
      } else if (eje === 1 && dy < 0) {
        // --- piso
        const al = amb.alfombra;
        if (al && hx > al.ax && hx < al.bx && hz > al.az && hz < al.bz) {
          const borde = Math.min(hx - al.ax, al.bx - hx, hz - al.az, al.bz - hz) < 0.08;
          const n = hash2(Math.floor(hx * 80), Math.floor(hz * 80)) * 0.08;
          const k = (borde ? 0.82 : 1) * (0.94 + n);
          col[0] = al.color[0] * k; col[1] = al.color[1] * k; col[2] = al.color[2] * k;
        } else if (amb.ceramica) {
          const s = 0.45, fx = ((hx % s) + s) % s, fz = ((hz % s) + s) % s;
          const junta = fx < 0.012 || fz < 0.012;
          const n = hash2(Math.floor(hx / s) + 99, Math.floor(hz / s)) * 0.06;
          const k = junta ? 0.78 : 0.96 + n;
          col[0] = amb.piso[0] * k; col[1] = amb.piso[1] * k; col[2] = amb.piso[2] * k;
        } else {
          const w = amb.tablon, fila = Math.floor(hz / w);
          const off = hash2(fila, 7) * 1.2;
          const largo = (hx + off) / 1.2, tab = Math.floor(largo);
          const fz = hz / w - fila, fl = largo - tab;
          const junta = fz < 0.05 || fl < 0.008;
          const tono = 0.82 + hash2(fila, tab) * 0.28;
          const veta = 0.035 * Math.sin(hx * 23 + hash2(tab, fila) * 30 + Math.sin(hx * 3) * 2);
          const k = junta ? 0.62 : tono + veta;
          col[0] = amb.piso[0] * k; col[1] = amb.piso[1] * k; col[2] = amb.piso[2] * k;
        }
        // luz de la ventana y sombra de contacto bajo los muebles
        const dv = Math.hypot(hx - winCx, (hz - z0) * 0.8);
        sombra *= 0.88 + 0.2 * Math.exp(-dv * 0.55);
        for (let i = 0; i < muebles.length; i++) {
          const b = muebles[i];
          if (b.ay > y0 + 0.05) continue;
          const ddx = Math.max(b.ax - hx, 0, hx - b.bx), ddz = Math.max(b.az - hz, 0, hz - b.bz);
          const d = Math.hypot(ddx, ddz);
          if (d < 0.35) sombra *= 0.72 + 0.28 * (d / 0.35);
        }
      } else if (eje === 1) {
        // --- techo con lámpara
        const d = Math.hypot(hx, hz);
        const k = d < 0.18 ? 1.06 : d < 0.22 ? 0.85 : 0.97 - Math.min(0.12, d * 0.025);
        col[0] = amb.techo[0] * k; col[1] = amb.techo[1] * k; col[2] = amb.techo[2] * k;
        if (d < 0.18) { col[0] = 255; col[1] = 250; col[2] = 236; }
      } else {
        // --- paredes
        const altura = hy - y0; // desde el piso
        let base = amb.pared;
        if (amb.acento && eje === 0 && dx < 0) base = amb.acento;
        let k = eje === 0 ? 0.95 : 0.9;
        let hecho = false;
        // ventana en z0
        if (eje === 2 && dz < 0) {
          const u = (hx - x0) / (x1 - x0);
          if (u > ventana.u0 && u < ventana.u1 && altura > ventana.v0 && altura < ventana.v1) {
            const fu = Math.min(u - ventana.u0, ventana.u1 - u) * (x1 - x0);
            const fv = Math.min(altura - ventana.v0, ventana.v1 - altura);
            const mid = Math.abs(u - (ventana.u0 + ventana.u1) / 2) * (x1 - x0);
            if (fu < 0.06 || fv < 0.06 || mid < 0.025) { col[0] = col[1] = col[2] = 236; }
            else { vistaExterior(amb, dx, dy, dz, col); }
            hecho = true;
          } else if (u > ventana.u0 - 0.03 && u < ventana.u1 + 0.03 && altura > ventana.v0 - 0.08 && altura < ventana.v0) {
            col[0] = col[1] = col[2] = 240; hecho = true; // alféizar
          }
          // cortinas a los lados
          const cu0 = ventana.u0 - 0.07, cu1 = ventana.u1 + 0.07;
          if (!hecho && ((u > cu0 && u < ventana.u0) || (u > ventana.u1 && u < cu1)) && altura > 0.1 && altura < ventana.v1 + 0.25) {
            const pl = 0.85 + 0.15 * Math.sin(u * 420);
            col[0] = 232 * pl; col[1] = 226 * pl; col[2] = 214 * pl; hecho = true;
          }
        }
        // puerta en x1
        if (!hecho && eje === 0 && dx > 0) {
          const dzp = Math.abs(hz - puerta.z);
          if (dzp < puerta.ancho / 2 + 0.07 && altura < puerta.alto + 0.07) {
            if (dzp > puerta.ancho / 2 || altura > puerta.alto) { col[0] = 240; col[1] = 236; col[2] = 228; }
            else {
              const m = amb.madera;
              const panel = (Math.abs(dzp - puerta.ancho / 4) < 0.012 && altura > 0.2 && altura < puerta.alto - 0.2) || Math.abs(altura - 1.0) < 0.012;
              const manija = Math.abs(hz - (puerta.z - puerta.ancho / 2 + 0.1)) < 0.05 && Math.abs(altura - 1.0) < 0.025;
              const kk = manija ? 1.6 : panel ? 0.75 : 0.95 + 0.03 * Math.sin(altura * 50);
              col[0] = Math.min(255, m[0] * kk); col[1] = Math.min(255, m[1] * kk); col[2] = Math.min(255, m[2] * kk);
            }
            hecho = true;
          }
        }
        if (!hecho) {
          if (altura < 0.09) k *= 0.78; // zócalo
          else if (y1 - hy < 0.06) k *= 1.02; // moldura
          // cuadro en la pared trasera (z1) en salas y dormitorios
          if ((amb.tipo === 'sala' || amb.tipo === 'comedor') && eje === 2 && dz > 0 && Math.abs(hx - (x0 + x1) / 2) < 0.6 && altura > 1.3 && altura < 2.0) {
            const fr = Math.min(0.6 - Math.abs(hx - (x0 + x1) / 2), Math.min(altura - 1.3, 2.0 - altura)) < 0.04;
            if (fr) { col[0] = 60; col[1] = 48; col[2] = 40; }
            else { const s = Math.sin(hx * 4 + altura * 3); col[0] = 214 + 30 * s; col[1] = 120 + 40 * s; col[2] = 70 + 30 * s; }
            hecho = true;
          }
          if (!hecho) {
            const n = hash2(Math.floor(hx * 120 + hz * 120), Math.floor(hy * 120)) * 0.025;
            col[0] = base[0] * (k + n); col[1] = base[1] * (k + n); col[2] = base[2] * (k + n);
          }
        }
        // luz de la ventana en las paredes laterales
        if (eje === 0) sombra *= 0.9 + 0.14 * Math.exp(-(hz - z0) * 0.7);
      }
      // oclusión ambiental aproximada cerca de las aristas del ambiente
      if (!mHit) {
        const ex = Math.min(hx - x0, x1 - hx), ey = Math.min(hy - y0, y1 - hy), ez = Math.min(hz - z0, z1 - hz);
        const e = eje === 0 ? Math.min(ey, ez) : eje === 1 ? Math.min(ex, ez) : Math.min(ex, ey);
        sombra *= 1 - 0.22 * Math.exp(-e / 0.25);
      }
      // calidez general por la lámpara
      const dl = Math.hypot(hx, hy - lampY, hz);
      sombra *= 0.93 + 0.1 * Math.exp(-dl * 0.4);
      const o = (y * W + x) * 4;
      px[o] = clamp(col[0] * sombra, 0, 255);
      px[o + 1] = clamp(col[1] * sombra * 0.995, 0, 255);
      px[o + 2] = clamp(col[2] * sombra * 0.98, 0, 255);
      px[o + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const norm = (x, y, z) => { const l = Math.hypot(x, y, z); return { x: x / l, y: y / l, z: z / l }; };
  return {
    canvas,
    ambiente: amb,
    puerta: norm(x1, y0 + puerta.alto * 0.55, puerta.z),
    ventana: norm(winCx, y0 + (ventana.v0 + ventana.v1) / 2, z0),
  };
}
