// Selector 3D de tipo de inmueble (épica E9: HU-51, HU-52, HU-53, HU-56). Referente: Pierret Dream House.
//
// createSelectorTipo(container, {
//   items: [{ id, label, sublabel?, modelo: { tipo, variante? } }],
//   indice = 0,
//   entorno = 'neutro',              // 'neutro' | 'altiplano' | 'llanura' | 'valle'
//   onSelect(i),                     // clic/toque en un modelo vecino, o deslizar en móvil (i = índice pedido)
//   onConfirm(i),                    // clic/toque en el modelo central
// }) → { setItems(items, indice), setIndice(i), setCartel(i, sublabel), setEntorno(id), dispose() }
//
// Cada modelo es una malla low-poly procedural (generadores compartidos con el hero) sobre una isla de
// césped, con un cartel flotante. Una sola escena para todo el asistente. Sin WebGL devuelve la misma API
// sin efecto (la página dibuja la versión 2D, HU-60).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { supportsWebGL, prefersReducedMotion } from './webgl.js';
import { mulberry32, hashString } from './panoramaProcedural.js';
import { preparar, caja, techo, arbol, cordillera } from './generadores.js';

const SEP = 11;            // separación entre modelos del carrusel
const ESCALA_VECINO = 0.6;
const TRANSICION = 0.45;   // s (≤ 500 ms)
const FUNDIDO_ENTORNO = 0.55; // s (≤ 600 ms)

const FONDOS = { neutro: '#d8ebf4', altiplano: '#dfe7ee', llanura: '#f5e8d2', valle: '#e2efe3' };

// ---------------------------------------------------------------- modelos
function cilindro(rt, rb, h, seg, x, y, z, color) {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg);
  g.translate(x, y + h / 2, z);
  return preparar(g, color);
}

function isla(out, radio = 5.2) {
  out.push(cilindro(radio, radio * 0.96, 0.5, 14, 0, -0.5, 0, '#8cc06a'));
  const base = new THREE.ConeGeometry(radio * 0.96, 2.6, 14, 1, true);
  base.rotateX(Math.PI);
  base.translate(0, -0.5 - 1.3, 0);
  out.push(preparar(base, '#b0825a'));
}

function cerco(out, w, d, color = '#f4efe6', alto = 0.5) {
  for (let k = 0; k <= 8; k++) {
    const t = -w / 2 + (w * k) / 8, u = -d / 2 + (d * k) / 8;
    out.push(caja(0.12, alto, 0.12, t, 0, -d / 2, color), caja(0.12, alto, 0.12, t, 0, d / 2, color));
    out.push(caja(0.12, alto, 0.12, -w / 2, 0, u, color), caja(0.12, alto, 0.12, w / 2, 0, u, color));
  }
  out.push(caja(w, 0.08, 0.06, 0, alto * 0.7, -d / 2, color), caja(w, 0.08, 0.06, 0, alto * 0.7, d / 2, color));
  out.push(caja(0.06, 0.08, d, -w / 2, alto * 0.7, 0, color), caja(0.06, 0.08, d, w / 2, alto * 0.7, 0, color));
}

function ventanas(out, x, z, w, d, pisos, h = 1.2, color = '#6f8796', resaltar = -1) {
  for (let p = 0; p < pisos; p++) {
    const c = p === resaltar ? '#f2b134' : color;
    out.push(caja(w + 0.04, 0.42, d * 0.62, x, p * h + 0.45, z, c));
    out.push(caja(w * 0.62, 0.42, d + 0.04, x, p * h + 0.45, z, c));
  }
}

function casaBase(out, { pisos = 1, x = 0, z = 0, w = 3.6, d = 3.2, pared = '#f1e6d2', teja = '#b5654a', s = 1 } = {}) {
  const h = 2.2 * pisos * s;
  out.push(caja(w * s, h, d * s, x, 0, z, pared));
  out.push(techo((w + 0.5) * s, (d + 0.5) * s, 1.3 * s, x, h, z, teja));
  out.push(caja(0.7 * s, 1.4 * s, 0.06, x, 0, z + (d * s) / 2 + 0.02, '#7a4b2e'));        // puerta
  for (let p = 0; p < pisos; p++) {
    for (const sx of [-1, 1]) out.push(caja(0.7 * s, 0.6 * s, 0.06, x + sx * w * 0.28 * s, (p * 2.2 + 0.9) * s, z + (d * s) / 2 + 0.02, '#6f8796'));
  }
  return h + 1.3 * s;
}

/** Arma el modelo de un tipo/variante. Devuelve { geo, alto }. */
function construirModelo({ tipo, variante } = {}) {
  const out = [];
  const rnd = mulberry32(hashString(`${tipo}|${variante}`));
  isla(out);
  let alto = 3;
  switch (tipo) {
    case 'casa': {
      if (variante === '2-plantas') {
        alto = casaBase(out, { pisos: 2, pared: '#efe2c6' });
        out.push(caja(1.6, 0.12, 0.8, 0, 2.2, 2.0, '#d9d2c4'));
        arbol(-3.4, 1.6, 0.9, rnd, out);
      } else if (variante === 'condominio') {
        for (const [x, z] of [[-2.4, -1.2], [0, -1.4], [2.4, -1.2]]) casaBase(out, { x, z, w: 2.0, d: 2.2, s: 1, pared: '#f4ede1', teja: '#9c5c42' });
        alto = 3.5;
        // muralla con portón
        out.push(caja(8.6, 1.1, 0.25, 0, 0, 2.6, '#e2d9c8'), caja(0.25, 1.1, 5.2, -4.2, 0, 0, '#e2d9c8'), caja(0.25, 1.1, 5.2, 4.2, 0, 0, '#e2d9c8'));
        out.push(caja(1.8, 1.3, 0.3, 0, 0, 2.62, '#5a6168'));
        out.push(caja(0.35, 1.6, 0.35, -1.05, 0, 2.6, '#cfc6b4'), caja(0.35, 1.6, 0.35, 1.05, 0, 2.6, '#cfc6b4'));
      } else if (variante === 'piscina') {
        alto = casaBase(out, { x: -1.0, z: -1.2, w: 4.2, d: 3.0, pared: '#ffffff', teja: '#8f6b55' });
        out.push(caja(3.0, 0.08, 1.8, 1.6, 0.02, 2.2, '#d9d2c4'));
        out.push(caja(2.6, 0.1, 1.4, 1.6, 0.04, 2.2, '#5fc3e4'));
        arbol(-3.6, 2.4, 0.8, rnd, out);
      } else {
        // casa de campo (o genérica): techo a dos aguas y cerco
        alto = casaBase(out, { z: -0.4 });
        cerco(out, 8, 6.6);
        arbol(3.0, 1.9, 0.8, rnd, out);
        arbol(-3.0, -2.4, 0.9, rnd, out);
      }
      break;
    }
    case 'departamento': {
      const pisos = variante === 'monoambiente' ? 4 : variante === 'penthouse' ? 9 : 7;
      const h = pisos * 1.2;
      out.push(caja(3.8, h, 3.6, 0, 0, 0, '#efe4d0'));
      ventanas(out, 0, 0, 3.8, 3.6, pisos, 1.2, '#6f8796', variante === 'monoambiente' ? 2 : -1);
      out.push(caja(4.0, 0.2, 3.8, 0, h, 0, '#e2d9c8'));
      alto = h + 0.2;
      if (variante === 'penthouse') {
        out.push(caja(2.6, 1.3, 2.4, -0.4, h + 0.2, -0.4, '#ffffff'));
        out.push(caja(2.7, 0.5, 0.06, -0.4, h + 0.75, 0.82, '#7fb3c9'));
        // baranda de la terraza
        for (const t of [-1.9, -0.9, 0.1, 1.1, 1.9]) out.push(caja(0.06, 0.6, 0.06, t, h + 0.2, 1.85, '#3b4246'));
        out.push(caja(3.9, 0.06, 0.06, 0, h + 0.75, 1.85, '#3b4246'), caja(0.06, 0.06, 3.7, 1.95, h + 0.75, 0, '#3b4246'));
        alto = h + 1.6;
      }
      out.push(caja(1.4, 1.0, 0.1, 0, 0, 1.82, '#9fb7c6'));
      arbol(-3.2, 2.2, 0.8, rnd, out);
      break;
    }
    case 'terreno': {
      if (variante === 'urbanizacion') {
        out.push(caja(9, 0.04, 1.6, 0, 0.02, 0, '#8d8a85'));                       // calle
        for (let k = -3; k <= 3; k += 2) out.push(caja(0.8, 0.05, 0.12, k, 0.04, 0, '#f4efe6'));
        for (const z of [-2.3, 2.3]) for (const x of [-3, 0, 3]) {
          out.push(caja(2.6, 0.06, 2.6, x, 0.01, z, (x + z) % 2 ? '#d9c7a4' : '#cdb991'));
          for (const [a, b] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) out.push(caja(0.1, 0.55, 0.1, x + a, 0, z + b, '#d6452f'));
        }
        alto = 1.5;
      } else if (variante === 'agricola') {
        out.push(caja(8, 0.06, 6.4, 0, 0.01, 0, '#9a7650'));
        for (let k = 0; k < 8; k++) out.push(caja(7.6, 0.25, 0.35, 0, 0.04, -2.8 + k * 0.8, k % 2 ? '#7fae5a' : '#6d9c4c'));
        cerco(out, 8.4, 6.8, '#8a6a4a', 0.7);
        alto = 1.5;
      } else {
        // terreno urbano: lote con muro de ladrillo y estacas
        out.push(caja(7.4, 0.06, 6, 0, 0.01, 0, '#d9c7a4'));
        out.push(caja(7.6, 0.9, 0.3, 0, 0, -3.0, '#c0805e'), caja(0.3, 0.9, 6, -3.8, 0, 0, '#c0805e'), caja(0.3, 0.9, 6, 3.8, 0, 0, '#c0805e'));
        for (const [a, b] of [[-3.2, 2.6], [3.2, 2.6]]) out.push(caja(0.14, 0.8, 0.14, a, 0, b, '#8a6a4a'));
        out.push(caja(0.12, 1.4, 0.12, 2.2, 0, 2.6, '#5a4636'), caja(1.6, 0.8, 0.08, 2.2, 1.2, 2.6, '#1f6f5c'));
        alto = 2.2;
      }
      break;
    }
    case 'local': {
      out.push(caja(6, 3.2, 4, 0, 0, 0, '#f2efe8'));
      out.push(caja(5.2, 2.0, 0.08, 0, 0.2, 2.02, '#9fc3d3'));                     // vidriera
      for (let k = 0; k < 6; k++) out.push(caja(1.0, 0.18, 1.1, -2.5 + k, 2.45, 2.45, k % 2 ? '#ffffff' : '#d6452f')); // toldo
      out.push(caja(3.4, 0.6, 0.1, 0, 3.3, 2.05, '#1d2327'));                       // letrero
      out.push(caja(6.2, 0.2, 4.2, 0, 3.2, 0, '#e2d9c8'));
      alto = 4;
      break;
    }
    case 'oficina': {
      const pisos = 9, hp = 1.15;
      out.push(caja(3.4, pisos * hp, 3.4, 0, 0, 0, '#5d7f93'));
      for (let p = 0; p <= pisos; p++) out.push(caja(3.5, 0.12, 3.5, 0, p * hp, 0, '#e9eef1'));
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) out.push(caja(0.18, pisos * hp, 0.18, sx * 1.7, 0, sz * 1.7, '#e9eef1'));
      out.push(caja(1.2, 0.8, 1.2, 0.6, pisos * hp, -0.5, '#cfd6da'));
      alto = pisos * hp + 0.8;
      arbol(-3, 2.4, 0.8, rnd, out);
      arbol(3, 2.4, 0.8, rnd, out);
      break;
    }
    default:
      alto = casaBase(out, {});
  }
  const geo = mergeGeometries(out, false);
  out.forEach((g) => g.dispose());
  return { geo, alto };
}

function texturaLetrero(label, sublabel) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 220;
  const g = c.getContext('2d');
  const r = 26;
  g.fillStyle = 'rgba(29,35,39,0.18)';
  g.beginPath(); g.roundRect(14, 22, 484, 172, r); g.fill();     // sombra inferior estilo juego
  g.fillStyle = '#ffffff';
  g.beginPath(); g.roundRect(14, 10, 484, 172, r); g.fill();
  g.fillStyle = '#d6452f';
  g.beginPath(); g.roundRect(14, 10, 484, 14, [r, r, 0, 0]); g.fill();
  g.fillStyle = '#1d2327';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = 64;
  g.font = `700 ${size}px Fraunces, Georgia, serif`;
  while (g.measureText(label).width > 450 && size > 30) { size -= 4; g.font = `700 ${size}px Fraunces, Georgia, serif`; }
  g.fillText(label, 256, sublabel ? 82 : 100);
  if (sublabel) {
    g.font = '600 32px Inter, system-ui, sans-serif';
    g.fillStyle = '#6b7378';
    g.fillText(sublabel, 256, 140);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------------------------------------------------------------- entornos (HU-56)
function palmera(x, z, s, out) {
  const tronco = [];
  for (let k = 0; k < 5; k++) tronco.push(caja(0.32 * s, 0.9 * s, 0.32 * s, x + k * 0.08 * s, k * 0.88 * s, z, '#9c7b56'));
  out.push(...tronco);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const hoja = new THREE.BoxGeometry(2.2 * s, 0.08 * s, 0.6 * s);
    hoja.translate(1.1 * s, 0, 0);
    hoja.rotateZ(-0.35);
    hoja.rotateY(a);
    hoja.translate(x + 0.4 * s, 4.5 * s, z);
    out.push(preparar(hoja, k % 2 ? '#5f9b45' : '#6fae52'));
  }
}

function construirEntorno(id) {
  const out = [];
  const rnd = mulberry32(hashString(id));
  if (id === 'altiplano') {
    out.push(cilindro(140, 140, 0.2, 24, 0, -3.6, 0, '#d8c29c'));
    for (let k = 0; k < 14; k++) {
      const a = rnd() * Math.PI * 2, r = 18 + rnd() * 30;
      const x = Math.cos(a) * r, z = Math.sin(a) * r - 10;
      if (Math.abs(x) < 26 && z > -14) continue;
      out.push(caja(1.8, 1.2 + rnd() * 2.4, 1.8, x, -3.4, z, rnd() < 0.6 ? '#c58a68' : '#e6dfd2'));
    }
    const m = cordillera(rnd, { z: -70, ancho: 160, escala: 0.55 });
    m.translate(0, -3.4, 0);
    out.push(m);
  } else if (id === 'llanura') {
    out.push(cilindro(140, 140, 0.2, 24, 0, -3.6, 0, '#9ccc6a'));
    for (let k = 0; k < 22; k++) {
      const x = (rnd() - 0.5) * 110, z = -12 - rnd() * 50;
      if (Math.abs(x) < 8 && z > -18) continue;
      const g = [];
      palmera(x, z, 0.9 + rnd() * 0.6, g);
      g.forEach((p) => p.translate(0, -3.4, 0));
      out.push(...g);
    }
  } else if (id === 'valle') {
    out.push(cilindro(140, 140, 0.2, 24, 0, -3.6, 0, '#b6d38f'));
    for (let k = 0; k < 7; k++) {
      const colina = new THREE.SphereGeometry(10 + rnd() * 8, 9, 6, 0, Math.PI * 2, 0, Math.PI / 2);
      colina.scale(1.6, 0.5 + rnd() * 0.3, 1);
      colina.translate(-60 + k * 20 + (rnd() - 0.5) * 6, -3.5, -45 - rnd() * 20);
      out.push(preparar(colina, k % 2 ? '#9cc27a' : '#8bb56b'));
    }
    for (let k = 0; k < 16; k++) {
      const x = (rnd() - 0.5) * 90, z = -14 - rnd() * 30;
      if (Math.abs(x) < 8) continue;
      const g = [];
      arbol(x, z, 1.2 + rnd() * 0.6, rnd, g);
      g.forEach((p) => p.translate(0, -3.4, 0));
      out.push(...g);
    }
  } else {
    return null;
  }
  const geo = mergeGeometries(out, false);
  out.forEach((g) => g.dispose());
  return geo;
}

// ---------------------------------------------------------------- módulo
export const ENTORNO_POR_CIUDAD = {
  'La Paz': 'altiplano', 'El Alto': 'altiplano', Oruro: 'altiplano', 'Potosí': 'altiplano',
  'Santa Cruz de la Sierra': 'llanura', Trinidad: 'llanura', Cobija: 'llanura',
  Cochabamba: 'valle', Sucre: 'valle', Tarija: 'valle',
};

export function createSelectorTipo(container, { items = [], indice = 0, entorno = 'neutro', onSelect, onConfirm } = {}) {
  const noop = { setItems() {}, setIndice() {}, setCartel() {}, setEntorno() {}, dispose() {} };
  if (!container || !supportsWebGL()) return noop;
  const reduced = prefersReducedMotion();

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  } catch {
    return noop;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const cv = renderer.domElement;
  cv.className = 'sel3d-canvas';
  cv.setAttribute('role', 'img');
  container.appendChild(cv);

  const scene = new THREE.Scene();
  const fondo = new THREE.Color(FONDOS[entorno] || FONDOS.neutro);
  const fondoMeta = fondo.clone();
  scene.background = fondo;
  scene.fog = new THREE.Fog(fondo, 45, 120);

  scene.add(new THREE.HemisphereLight('#ffffff', '#b7c4a6', 1.6));
  const sol = new THREE.DirectionalLight('#fff1da', 2.3);
  sol.position.set(14, 26, 18);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 });
  sol.shadow.bias = -0.0008;
  scene.add(sol);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 400);
  const mira = new THREE.Vector3(0, 3.6, 0);

  // ---------- elementos del carrusel
  let elems = []; // { grupo, mesh, mat, sprite, spriteMat, tex, item, alto, pos, escala, rotY, aparicion }
  let actual = 0;
  let hover = null;
  const BLANCO = new THREE.Color('#ffffff'), LAVADO = new THREE.Color('#aab6bf');

  function crearElem(item, i) {
    const { geo, alto } = construirModelo(item.modelo || {});
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85, emissive: '#000000' });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true; mesh.receiveShadow = true;
    const tex = texturaLetrero(item.label, item.sublabel);
    const spriteMat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.scale.set(5.6, 2.4, 1);
    sprite.position.set(0, alto + 2.4, 0);
    const grupo = new THREE.Group();
    grupo.add(mesh, sprite);
    mesh.userData.indice = i;
    const e = { grupo, mesh, mat, geo, sprite, spriteMat, tex, item, alto, x: (i - actual) * SEP, escala: 0, rot: 0.5, flot: Math.random() * 6 };
    grupo.position.x = e.x;
    grupo.scale.setScalar(reduced ? 1 : 0.01);
    scene.add(grupo);
    return e;
  }
  function liberarElem(e) {
    scene.remove(e.grupo);
    e.geo.dispose(); e.mat.dispose(); e.spriteMat.dispose(); e.tex.dispose();
  }

  // ---------- entornos (cacheados por región)
  const entornos = new Map(); // id → { mesh, mat }
  let entornoId = 'neutro';
  function obtenerEntorno(id) {
    if (entornos.has(id)) return entornos.get(id);
    const geo = construirEntorno(id);
    if (!geo) return null;
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, transparent: true, opacity: 0 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    scene.add(mesh);
    const e = { mesh, mat, geo, op: 0 };
    entornos.set(id, e);
    return e;
  }
  function setEntorno(id) {
    entornoId = FONDOS[id] ? id : 'neutro';
    obtenerEntorno(entornoId);
    fondoMeta.set(FONDOS[entornoId]);
    if (reduced) {
      fondo.copy(fondoMeta);
      entornos.forEach((e, k) => { e.op = k === entornoId ? 1 : 0; e.mat.opacity = e.op; e.mesh.visible = e.op > 0; e.mat.transparent = e.op < 1; });
    }
    pedir();
  }

  // ---------- encuadre: la cámara se ajusta a la altura del modelo central (con su cartel) y al aspect
  const camPos = new THREE.Vector3(0, 9, 30), camMeta = new THREE.Vector3(0, 9, 30);
  const miraMeta = mira.clone();
  function calcularEncuadre() {
    const e = elems[actual];
    const alto = e ? e.alto : 4;
    const arriba = alto + 3.8, abajo = -2.8;          // cartel flotante / base de la isla
    const H = arriba - abajo, W = 12;                 // ancho de la isla con margen
    const vfov = (camera.fov * Math.PI) / 180;
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
    const d = Math.max((H / 2) / Math.tan(vfov / 2), (W / 2) / Math.tan(hfov / 2)) * 1.15 + 4;
    miraMeta.set(0, (arriba + abajo) / 2, 0);
    camMeta.set(0, miraMeta.y + d * 0.2, d);
    scene.fog.near = d + 15; scene.fog.far = d + 100;
  }
  function ajustar() {
    const w = container.clientWidth || 1, h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    calcularEncuadre();
    camPos.copy(camMeta); mira.copy(miraMeta);
    pedir();
  }

  // ---------- bucle
  let raf = 0, visible = true, paginaVisible = !document.hidden, disposed = false, ultimo = performance.now(), reloj = 0;
  const activo = () => visible && paginaVisible && !disposed;
  function pedir() { if (!raf && activo()) raf = requestAnimationFrame(frame); }
  function frame(now) {
    raf = 0;
    if (!activo()) return;
    const dt = Math.min(0.1, (now - ultimo) / 1000);
    ultimo = now;
    reloj += dt;
    const k = reduced ? 1 : 1 - Math.exp(-dt * (4.6 / TRANSICION));
    let moviendo = false;
    camPos.lerp(camMeta, k); mira.lerp(miraMeta, k);
    if (camPos.distanceToSquared(camMeta) > 1e-4) moviendo = true;
    camera.position.copy(camPos);
    camera.lookAt(mira);
    elems.forEach((e, i) => {
      const d = i - actual;
      const centro = d === 0;
      const metaX = d * SEP, metaZ = -Math.abs(d) * 5;
      const metaS = Math.abs(d) > 2 ? 0.01 : centro ? 1 : ESCALA_VECINO;
      const metaRot = centro ? (reduced ? 0.45 : e.rot + dt * 0.35) : 0.45 + d * -0.25;
      e.grupo.position.x += (metaX - e.grupo.position.x) * k;
      e.grupo.position.z += (metaZ - e.grupo.position.z) * k;
      const s = e.grupo.scale.x + (metaS * (hover === e ? 1.05 : 1) - e.grupo.scale.x) * k;
      e.grupo.scale.setScalar(s);
      e.rot = centro && !reduced ? metaRot : e.rot + (metaRot - e.rot) * k;
      e.mesh.rotation.y = e.rot;
      e.grupo.position.y = reduced ? 0 : Math.sin(reloj * 1.3 + e.flot) * 0.12 + (hover === e ? 0.25 : 0);
      e.grupo.visible = s > 0.02;
      e.mat.color.copy(BLANCO).lerp(LAVADO, centro ? 0 : 0.55);
      e.mat.emissive.setScalar(hover === e ? 0.08 : 0);
      e.spriteMat.opacity = centro ? 1 : 0.75;
      if (Math.abs(metaX - e.grupo.position.x) > 0.01 || Math.abs(metaS - s) > 0.005) moviendo = true;
    });
    // entorno y fondo
    const ke = reduced ? 1 : 1 - Math.exp(-dt * (4.6 / FUNDIDO_ENTORNO));
    fondo.lerp(fondoMeta, ke);
    entornos.forEach((e, id) => {
      const meta = id === entornoId ? 1 : 0;
      e.op += (meta - e.op) * ke;
      if (Math.abs(meta - e.op) < 0.01) e.op = meta; else moviendo = true;
      e.mat.opacity = e.op;
      e.mat.transparent = e.op < 1;
      e.mat.depthWrite = e.op > 0.5;
      e.mesh.visible = e.op > 0;
    });
    renderer.render(scene, camera);
    if (!reduced || moviendo) pedir();
  }

  function etiquetaAria() {
    const e = elems[actual];
    cv.setAttribute('aria-label', e ? `Modelo 3D: ${e.item.label}${e.item.sublabel ? `, ${e.item.sublabel}` : ''}` : 'Selector 3D de inmuebles');
  }

  function setItems(nuevos, i = 0) {
    elems.forEach(liberarElem);
    hover = null;
    actual = Math.max(0, Math.min(nuevos.length - 1, i | 0));
    elems = nuevos.map((it, k) => crearElem(it, k));
    if (reduced) elems.forEach((e, k) => { e.grupo.scale.setScalar(k === actual ? 1 : Math.abs(k - actual) > 2 ? 0.01 : ESCALA_VECINO); e.grupo.position.x = (k - actual) * SEP; });
    etiquetaAria();
    calcularEncuadre();
    pedir();
  }

  // ---------- interacción
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function pick(e) {
    const r = cv.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(elems.filter((x) => x.grupo.visible).flatMap((x) => [x.mesh, x.sprite]), false);
    if (!hits.length) return null;
    return elems.find((x) => x.mesh === hits[0].object || x.sprite === hits[0].object) || null;
  }
  let down = null;
  const onDown = (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; };
  const onMove = (e) => {
    if (e.pointerType !== 'mouse' || down) return;
    const p = pick(e);
    if (p !== hover) { hover = p; cv.style.cursor = p ? 'pointer' : ''; pedir(); }
  };
  const onUp = (e) => {
    if (!down) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    down = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      // deslizar en móvil (o arrastrar con el mouse)
      const n = Math.max(0, Math.min(elems.length - 1, actual + (dx < 0 ? 1 : -1)));
      if (n !== actual) onSelect?.(n);
      return;
    }
    if (Math.hypot(dx, dy) > 8) return;
    const p = pick(e);
    if (!p) return;
    const i = elems.indexOf(p);
    if (i === actual) onConfirm?.(i); else onSelect?.(i);
  };
  const onLeave = () => { down = null; if (hover) { hover = null; cv.style.cursor = ''; pedir(); } };
  cv.addEventListener('pointerdown', onDown);
  cv.addEventListener('pointermove', onMove);
  cv.addEventListener('pointerup', onUp);
  cv.addEventListener('pointerleave', onLeave);
  cv.style.touchAction = 'pan-y';

  const ro = new ResizeObserver(ajustar);
  ro.observe(container);
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) { ultimo = performance.now(); pedir(); } });
  io.observe(container);
  const onVis = () => { paginaVisible = !document.hidden; if (paginaVisible) { ultimo = performance.now(); pedir(); } };
  document.addEventListener('visibilitychange', onVis);

  ajustar();
  setEntorno(entorno);
  setItems(items, indice);

  return {
    setItems(nuevos, i = 0) { if (!disposed) setItems(nuevos, i); },
    setIndice(i) {
      if (disposed || !elems.length) return;
      actual = Math.max(0, Math.min(elems.length - 1, i | 0));
      etiquetaAria();
      calcularEncuadre();
      pedir();
    },
    setCartel(i, sublabel) {
      const e = elems[i];
      if (disposed || !e || e.item.sublabel === sublabel) return;
      e.item = { ...e.item, sublabel };
      const vieja = e.tex;
      e.tex = texturaLetrero(e.item.label, sublabel);
      e.spriteMat.map = e.tex;
      e.spriteMat.needsUpdate = true;
      vieja.dispose();
      if (i === actual) etiquetaAria();
      pedir();
    },
    setEntorno(id) { if (!disposed) setEntorno(id); },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf); raf = 0;
      ro.disconnect(); io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      cv.removeEventListener('pointerdown', onDown);
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointerup', onUp);
      cv.removeEventListener('pointerleave', onLeave);
      elems.forEach(liberarElem); elems = [];
      entornos.forEach((e) => { scene.remove(e.mesh); e.geo.dispose(); e.mat.dispose(); });
      entornos.clear();
      sol.shadow.map?.dispose();
      scene.clear();
      renderer.dispose();
      renderer.forceContextLoss();
      cv.remove();
    },
  };
}

