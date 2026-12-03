// Generadores procedurales low-poly compartidos (Dev 1): los usan el hero de la home (cityHero.js)
// y el selector 3D de tipo de inmueble (selectorTipo.js). Todas las piezas son BufferGeometry no indexadas
// con atributos position + normal (+ color por vértice) para poder fusionarse con mergeGeometries.
import * as THREE from 'three';

const ROJO = '#d6452f';

// ---------------------------------------------------------------- utilidades de geometría
export function preparar(geo, color) {
  let g = geo.index ? geo.toNonIndexed() : geo;
  if (g !== geo) geo.dispose();
  g.deleteAttribute('uv');
  if (!g.getAttribute('normal')) g.computeVertexNormals();
  if (color) {
    const c = new THREE.Color(color);
    const n = g.getAttribute('position').count;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  }
  return g;
}

export function caja(w, h, d, x, y, z, color, rotY = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rotY) g.rotateY(rotY);
  g.translate(x, y + h / 2, z);
  return preparar(g, color);
}

/** Techo a dos aguas: prisma triangular con la cumbrera a lo largo de x. */
export function techo(w, d, h, x, y, z, color, rotY = 0) {
  const a = [-w / 2, 0, -d / 2], b = [w / 2, 0, -d / 2], c = [w / 2, 0, d / 2], dd = [-w / 2, 0, d / 2];
  const e = [-w / 2, h, 0], f = [w / 2, h, 0];
  const tris = [dd, c, f, dd, f, e, b, a, e, b, e, f, a, dd, e, c, b, f];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(tris.flat(), 3));
  g.computeVertexNormals();
  if (rotY) g.rotateY(rotY);
  g.translate(x, y, z);
  return preparar(g, color);
}

export function arbol(x, z, s, rnd, out) {
  out.push(caja(0.25 * s, 1.0 * s, 0.25 * s, x, 0, z, '#8a6a4a'));
  const copa = new THREE.IcosahedronGeometry(0.9 * s, 0);
  copa.translate(x, 1.6 * s, z);
  out.push(preparar(copa, ['#7fa36b', '#8fb27a', '#6d9460'][Math.floor(rnd() * 3)]));
}

export function casa(x, z, rnd, out, { color, colorTecho, rot = 0 } = {}) {
  const w = 3 + rnd() * 1.2, d = 3 + rnd() * 1.0, h = 2.2 + (rnd() < 0.35 ? 2.2 : 0);
  out.push(caja(w, h, d, x, 0, z, color, rot));
  out.push(techo(w + 0.4, d + 0.4, 1.1 + rnd() * 0.4, x, h, z, colorTecho, rot));
}

export function edificio(x, z, rnd, out, { color, pisos, ancho = 3.6, fondo = 3.6 } = {}) {
  const h = pisos * 1.1;
  out.push(caja(ancho, h, fondo, x, 0, z, color));
  // franjas de ventanas (bandas oscuras levemente salidas)
  const vidrio = '#6f8796';
  for (let p = 0; p < pisos; p += 1) {
    if (rnd() < 0.15) continue;
    out.push(caja(ancho + 0.04, 0.35, fondo * 0.7, x, p * 1.1 + 0.45, z, vidrio));
    out.push(caja(ancho * 0.7, 0.35, fondo + 0.04, x, p * 1.1 + 0.45, z, vidrio));
  }
  out.push(caja(ancho + 0.2, 0.15, fondo + 0.2, x, h, z, '#e9e4da'));
  if (rnd() < 0.4) out.push(caja(0.9, 0.7, 0.9, x + ancho * 0.2, h + 0.15, z - fondo * 0.2, '#d7d1c4')); // tanque de agua
}

/** Silueta de la cordillera como una franja facetada (tres filas de vértices). */
export function cordillera(rnd, { z = -230, ancho = 460, escala = 1 } = {}) {
  const Z0 = z, Z1 = z - 25 * escala, Z2 = z - 50 * escala;
  const alto = (xx) => {
    const x = xx / escala;
    let y = 26 + 9 * Math.sin(x * 0.013 + 1) + 5 * Math.sin(x * 0.041 + 2) + 3 * Math.sin(x * 0.09);
    for (const [cx, hp, w] of [[-45, 52, 26], [8, 62, 24], [58, 46, 22]]) y += hp * Math.exp(-((x - cx) ** 2) / (2 * w * w)); // Illimani
    return y * escala;
  };
  const xs = [];
  for (let x = -ancho; x <= ancho; x += 14 * escala) xs.push(x + (rnd() - 0.5) * 6 * escala);
  const filas = xs.map((x) => {
    const h = alto(x) + (rnd() - 0.5) * 4;
    return [new THREE.Vector3(x, -2, Z0), new THREE.Vector3(x + (rnd() - 0.5) * 6, h * (0.5 + rnd() * 0.12), Z1), new THREE.Vector3(x, h, Z2)];
  });
  const pos = [], col = [];
  const roca = new THREE.Color('#c7cad2'), base = new THREE.Color('#ddd3c3'), nieve = new THREE.Color('#fbfcfd'), c = new THREE.Color();
  const tri = (a, b, d) => {
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z, d.x, d.y, d.z);
    const ym = (a.y + b.y + d.y) / 3;
    if (ym > 62 * escala) c.copy(nieve);
    else c.copy(base).lerp(roca, Math.min(1, ym / (50 * escala))).offsetHSL(0, 0, (rnd() - 0.5) * 0.03);
    for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b);
  };
  for (let i = 0; i < filas.length - 1; i++) {
    const A = filas[i], B = filas[i + 1];
    for (let r = 0; r < 2; r++) { tri(A[r], B[r], B[r + 1]); tri(A[r], B[r + 1], A[r + 1]); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

export function texturaCartel(texto, fondo = ROJO) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 192;
  const g = c.getContext('2d');
  g.fillStyle = fondo; g.fillRect(0, 0, 512, 192);
  g.strokeStyle = '#fff'; g.lineWidth = 10; g.strokeRect(12, 12, 488, 168);
  g.fillStyle = '#fff'; g.font = '700 84px Inter, system-ui, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(texto, 256, 100);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

