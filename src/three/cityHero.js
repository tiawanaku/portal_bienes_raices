// Hero 3D de la home (HU-01): ciudad low-poly de inspiración boliviana con scrollytelling (estilo TimBrik).
//
// createCityHero(canvasContainer, { onReady? }) → { setStep(index), dispose() }
//
// Pasos (índice de setStep):
//   0 Vista general · 1 Comprar · 2 Alquilar o Anticrético · 3 Remates · 4 Constructoras · 5 Publicar
// En cada paso la cámara se interpola (lerp) hacia su encuadre y el inmueble foco se tiñe de rojo.
// Con prefers-reduced-motion el cambio de encuadre es instantáneo y no hay animaciones automáticas.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { supportsWebGL, prefersReducedMotion } from './webgl.js';
import { mulberry32 } from './panoramaProcedural.js';

export const PASOS_HERO = ['general', 'comprar', 'alquilar', 'remates', 'constructoras', 'publicar'];

const FONDO = '#f6f4ef';
const ROJO = '#d6452f';
const PITCH = 12;    // separación entre centros de manzana
const MANZANA = 9;   // tamaño de la manzana

// ---------------------------------------------------------------- utilidades de geometría
function preparar(geo, color) {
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

function caja(w, h, d, x, y, z, color, rotY = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rotY) g.rotateY(rotY);
  g.translate(x, y + h / 2, z);
  return preparar(g, color);
}

/** Techo a dos aguas: prisma triangular con la cumbrera a lo largo de x. */
function techo(w, d, h, x, y, z, color, rotY = 0) {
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

function arbol(x, z, s, rnd, out) {
  out.push(caja(0.25 * s, 1.0 * s, 0.25 * s, x, 0, z, '#8a6a4a'));
  const copa = new THREE.IcosahedronGeometry(0.9 * s, 0);
  copa.translate(x, 1.6 * s, z);
  out.push(preparar(copa, ['#7fa36b', '#8fb27a', '#6d9460'][Math.floor(rnd() * 3)]));
}

function casa(x, z, rnd, out, { color, colorTecho, rot = 0 } = {}) {
  const w = 3 + rnd() * 1.2, d = 3 + rnd() * 1.0, h = 2.2 + (rnd() < 0.35 ? 2.2 : 0);
  out.push(caja(w, h, d, x, 0, z, color, rot));
  out.push(techo(w + 0.4, d + 0.4, 1.1 + rnd() * 0.4, x, h, z, colorTecho, rot));
}

function edificio(x, z, rnd, out, { color, pisos, ancho = 3.6, fondo = 3.6 } = {}) {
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
function cordillera(rnd) {
  const Z0 = -230, Z1 = -255, Z2 = -280;
  const alto = (x) => {
    let y = 26 + 9 * Math.sin(x * 0.013 + 1) + 5 * Math.sin(x * 0.041 + 2) + 3 * Math.sin(x * 0.09);
    for (const [cx, hp, w] of [[-45, 52, 26], [8, 62, 24], [58, 46, 22]]) y += hp * Math.exp(-((x - cx) ** 2) / (2 * w * w)); // Illimani
    return y;
  };
  const xs = [];
  for (let x = -460; x <= 460; x += 14) xs.push(x + (rnd() - 0.5) * 6);
  const filas = xs.map((x) => {
    const h = alto(x) + (rnd() - 0.5) * 4;
    return [new THREE.Vector3(x, -2, Z0), new THREE.Vector3(x + (rnd() - 0.5) * 6, h * (0.5 + rnd() * 0.12), Z1), new THREE.Vector3(x, h, Z2)];
  });
  const pos = [], col = [];
  const roca = new THREE.Color('#c7cad2'), base = new THREE.Color('#ddd3c3'), nieve = new THREE.Color('#fbfcfd'), c = new THREE.Color();
  const tri = (a, b, d) => {
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z, d.x, d.y, d.z);
    const ym = (a.y + b.y + d.y) / 3;
    if (ym > 62) c.copy(nieve);
    else c.copy(base).lerp(roca, Math.min(1, ym / 50)).offsetHSL(0, 0, (rnd() - 0.5) * 0.03);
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

function texturaCartel(texto, fondo = ROJO) {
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

// ---------------------------------------------------------------- módulo
export function createCityHero(container, { onReady } = {}) {
  const noop = { setStep() {}, dispose() {} };
  if (!container || !supportsWebGL()) return noop;
  const reduced = prefersReducedMotion();
  const rnd = mulberry32(591);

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
  renderer.setClearColor(FONDO);
  const cv = renderer.domElement;
  cv.className = 'home-hero-canvas';
  cv.setAttribute('aria-hidden', 'true');
  container.appendChild(cv);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(FONDO);
  scene.fog = new THREE.Fog(FONDO, 55, 175);

  const geos = [], mats = [], texs = [];
  const G = (x) => (geos.push(x), x);
  const M = (x) => (mats.push(x), x);

  // ---------- Suelo
  const matSuelo = M(new THREE.MeshStandardMaterial({ color: '#e7e1d5', roughness: 1 }));
  const suelo = new THREE.Mesh(G(new THREE.PlaneGeometry(700, 700)), matSuelo);
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  scene.add(suelo);

  // ---------- Focos (inmuebles que se resaltan en cada paso)
  const focos = {
    comprar: { bloque: [-3, 2] },
    alquilar: { bloque: [3, 1] },
    remates: { bloque: [-3, -1] },
    constructoras: { bloque: [3, -2] },
    publicar: { bloque: [-4, 1] },
  };
  for (const f of Object.values(focos)) { f.x = f.bloque[0] * PITCH; f.z = f.bloque[1] * PITCH; }
  const bloquesFoco = new Set(Object.values(focos).map((f) => f.bloque.join(',')));

  // ---------- Ciudad procedural (una sola malla con colores por vértice)
  const partes = [];
  const PINTURAS = ['#f1ece2', '#efe2c6', '#e8d3b5', '#dfe6e3', '#f3dccb', '#e9e9e4'];
  const LADRILLO = ['#c58a68', '#b87a5a', '#cf9877'];
  const TEJAS = ['#a9674a', '#9c5c42', '#b5775a', '#8f6b55'];
  const EDIF = ['#f2efe8', '#e6e1d7', '#d9dee0', '#efe4d0', '#e2d6c4'];
  for (let i = -5; i <= 5; i++) {
    for (let j = -5; j <= 3; j++) {
      const cx = i * PITCH, cz = j * PITCH;
      // vereda de la manzana
      partes.push(caja(MANZANA + 0.6, 0.12, MANZANA + 0.6, cx, 0, cz, '#ddd6c8'));
      if (bloquesFoco.has(`${i},${j}`)) continue;
      const dist = Math.hypot(i * 0.9, j * 1.1);
      if (i === 0 && j === 0) {
        // plaza principal con árboles y fuente
        partes.push(caja(MANZANA, 0.18, MANZANA, cx, 0, cz, '#cfdcbc'));
        partes.push(caja(1.6, 0.6, 1.6, cx, 0.18, cz, '#d8d2c6'));
        for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3], [0, -3.4], [0, 3.4], [-3.4, 0], [3.4, 0]]) arbol(cx + a, cz + b, 1, rnd, partes);
        continue;
      }
      if (i === 1 && j === -1) {
        // iglesia colonial (dos torres) frente a la plaza
        partes.push(caja(5, 4.2, 7, cx, 0, cz, '#f2ead9'));
        partes.push(techo(5.4, 7.4, 1.6, cx, 4.2, cz, '#b5775a', Math.PI / 2));
        for (const s of [-1, 1]) {
          partes.push(caja(1.6, 7, 1.6, cx + s * 1.9, 0, cz + 3.4, '#f2ead9'));
          const cup = new THREE.ConeGeometry(1.0, 1.6, 6);
          cup.translate(cx + s * 1.9, 7.8, cz + 3.4);
          partes.push(preparar(cup, '#c9a46a'));
        }
        continue;
      }
      if (rnd() < 0.06 && dist > 2) {
        // parque de barrio
        partes.push(caja(MANZANA, 0.16, MANZANA, cx, 0, cz, '#d3dfc1'));
        for (let k = 0; k < 5; k++) arbol(cx + (rnd() - 0.5) * 7, cz + (rnd() - 0.5) * 7, 0.8 + rnd() * 0.4, rnd, partes);
        continue;
      }
      // 2×2 lotes por manzana
      for (const [ox, oz] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]]) {
        const x = cx + ox, z = cz + oz;
        const r = rnd();
        if (dist < 2.2) {
          edificio(x, z, rnd, partes, { color: EDIF[Math.floor(rnd() * EDIF.length)], pisos: 7 + Math.floor(rnd() * 12) });
        } else if (dist < 3.6) {
          if (r < 0.45) edificio(x, z, rnd, partes, { color: rnd() < 0.5 ? LADRILLO[Math.floor(rnd() * 3)] : EDIF[Math.floor(rnd() * EDIF.length)], pisos: 3 + Math.floor(rnd() * 5) });
          else casa(x, z, rnd, partes, { color: rnd() < 0.45 ? LADRILLO[Math.floor(rnd() * 3)] : PINTURAS[Math.floor(rnd() * PINTURAS.length)], colorTecho: TEJAS[Math.floor(rnd() * TEJAS.length)], rot: rnd() < 0.5 ? 0 : Math.PI / 2 });
        } else if (r < 0.12) {
          // lote baldío con estacas
          partes.push(caja(3.6, 0.05, 3.6, x, 0.12, z, '#d9c7a4'));
          for (const [a, b] of [[-1.7, -1.7], [1.7, -1.7], [-1.7, 1.7], [1.7, 1.7]]) partes.push(caja(0.12, 0.7, 0.12, x + a, 0.1, z + b, '#8a6a4a'));
        } else {
          // casas de ladrillo visto (típicas de El Alto y las laderas) y casas pintadas
          const ladrillo = rnd() < 0.55;
          if (ladrillo && rnd() < 0.5) {
            const pisos = 2 + Math.floor(rnd() * 3);
            partes.push(caja(3.4, pisos * 1.1, 3.4, x, 0, z, LADRILLO[Math.floor(rnd() * 3)]));
            if (rnd() < 0.6) for (const [a, b] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) partes.push(caja(0.15, 0.8, 0.15, x + a, pisos * 1.1, z + b, '#9a9690')); // fierros en espera
          } else {
            casa(x, z, rnd, partes, { color: ladrillo ? LADRILLO[Math.floor(rnd() * 3)] : PINTURAS[Math.floor(rnd() * PINTURAS.length)], colorTecho: TEJAS[Math.floor(rnd() * TEJAS.length)], rot: rnd() < 0.5 ? 0 : Math.PI / 2 });
          }
          if (rnd() < 0.3) arbol(x + (rnd() - 0.5) * 3, z + 2.2, 0.6, rnd, partes);
        }
      }
    }
  }
  // Teleférico: torres
  const linea = [new THREE.Vector3(-74, 0, 30), new THREE.Vector3(-42, 0, 45), new THREE.Vector3(-6, 0, 46), new THREE.Vector3(30, 0, 45), new THREE.Vector3(76, 0, 18)];
  const alturas = [24, 15, 12, 15, 26];
  linea.forEach((p, k) => {
    partes.push(caja(0.6, alturas[k], 0.6, p.x, 0, p.z, '#7c8288'));
    partes.push(caja(2.6, 0.4, 0.6, p.x, alturas[k], p.z, '#7c8288'));
  });
  const geoCiudad = G(mergeGeometries(partes, false));
  partes.forEach((p) => p.dispose());
  const matCiudad = M(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, flatShading: true }));
  const ciudad = new THREE.Mesh(geoCiudad, matCiudad);
  ciudad.castShadow = true; ciudad.receiveShadow = true;
  scene.add(ciudad);

  // Cable y cabinas del teleférico
  const puntosCable = linea.map((p, k) => new THREE.Vector3(p.x, alturas[k] + 0.2, p.z));
  const curva = new THREE.CatmullRomCurve3(puntosCable, false, 'catmullrom', 0.1);
  const geoCable = G(new THREE.BufferGeometry().setFromPoints(curva.getPoints(160)));
  const matCable = M(new THREE.LineBasicMaterial({ color: '#4b5157' }));
  scene.add(new THREE.Line(geoCable, matCable));
  const NCAB = 9;
  const geoCab = G(new THREE.BoxGeometry(1.1, 1.0, 1.1));
  const matCab = M(new THREE.MeshStandardMaterial({ color: '#f2b134', roughness: 0.5 }));
  const cabinas = new THREE.InstancedMesh(geoCab, matCab, NCAB);
  cabinas.castShadow = true;
  scene.add(cabinas);
  const dummy = new THREE.Object3D();
  function moverCabinas(t) {
    for (let k = 0; k < NCAB; k++) {
      const u = Math.min(0.999, Math.max(0, (k / NCAB + t * 0.012) % 1));
      curva.getPointAt(u, dummy.position);
      dummy.position.y -= 1.0;
      dummy.updateMatrix();
      cabinas.setMatrixAt(k, dummy.matrix);
    }
    cabinas.instanceMatrix.needsUpdate = true;
  }
  moverCabinas(0);

  // ---------- Cordillera: Illimani (tres cumbres nevadas) y serranías, lejos y sin niebla, con colores ya "brumosos"
  const geoMontes = G(cordillera(mulberry32(1976)));
  const matMontes = M(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, fog: false }));
  const montanas = new THREE.Mesh(geoMontes, matMontes);
  scene.add(montanas);

  // ---------- Focos
  const ROJO_C = new THREE.Color(ROJO);
  function crearFoco(nombre, piezas, baseColor, extras = []) {
    const geo = G(mergeGeometries(piezas, false));
    piezas.forEach((p) => p.dispose());
    const mat = M(new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.75, flatShading: true }));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true; mesh.receiveShadow = true;
    scene.add(mesh, ...extras);
    Object.assign(focos[nombre], { mesh, mat, base: new THREE.Color(baseColor), k: 0 });
  }
  const sinColor = (g) => { g.deleteAttribute('color'); return g; };
  {
    // Comprar: casa de dos plantas con techo a dos aguas
    const f = focos.comprar;
    crearFoco('comprar', [
      sinColor(caja(5, 4.2, 4.4, f.x, 0, f.z)),
      sinColor(techo(5.6, 5.0, 2.0, f.x, 4.2, f.z)),
      sinColor(caja(2.4, 2.2, 2.4, f.x + 3.6, 0, f.z + 1)),
      sinColor(techo(2.8, 2.8, 1.0, f.x + 3.6, 2.2, f.z + 1, null, Math.PI / 2)),
    ], '#f1ece2');
    const pz = [];
    arbol(f.x - 3.4, f.z + 3, 1, rnd, pz); arbol(f.x + 3.2, f.z - 3, 0.9, rnd, pz);
    pz.push(caja(MANZANA, 0.14, MANZANA, f.x, 0, f.z, '#d3dfc1'));
    const geo = G(mergeGeometries(pz, false)); pz.forEach((p) => p.dispose());
    const jardin = new THREE.Mesh(geo, matCiudad); jardin.receiveShadow = true; jardin.castShadow = true;
    scene.add(jardin);
  }
  {
    // Alquilar / Anticrético: edificio de departamentos de 9 pisos con balcones
    const f = focos.alquilar;
    const piezas = [sinColor(caja(5.5, 10, 5.5, f.x, 0, f.z))];
    for (let p = 1; p < 9; p++) piezas.push(sinColor(caja(5.9, 0.18, 6.3, f.x, p * 1.1, f.z)));
    piezas.push(sinColor(caja(6, 0.3, 6, f.x, 10, f.z)));
    crearFoco('alquilar', piezas, '#efe4d0');
  }
  {
    // Remates: inmueble con cartel "REMATE" y martillo
    const f = focos.remates;
    crearFoco('remates', [sinColor(caja(5, 5.5, 5, f.x, 0, f.z)), sinColor(caja(5.4, 0.3, 5.4, f.x, 5.5, f.z))], '#e6e1d7');
    const tex = texturaCartel('REMATE'); texs.push(tex);
    const matCartel = M(new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
    const cartel = new THREE.Mesh(G(new THREE.PlaneGeometry(4.2, 1.6)), matCartel);
    cartel.position.set(f.x, 7.6, f.z + 1);
    const matPalo = M(new THREE.MeshStandardMaterial({ color: '#5a4636' }));
    const palo = new THREE.Mesh(G(new THREE.BoxGeometry(0.15, 1.6, 0.15)), matPalo);
    palo.position.set(f.x, 6.4, f.z + 1);
    // martillo de juez
    const martillo = new THREE.Group();
    const cabeza = new THREE.Mesh(G(new THREE.CylinderGeometry(0.55, 0.55, 2.0, 10)), matPalo);
    cabeza.rotation.z = Math.PI / 2;
    const mango = new THREE.Mesh(G(new THREE.CylinderGeometry(0.15, 0.15, 2.6, 6)), matPalo);
    mango.position.y = -1.3;
    martillo.add(cabeza, mango);
    martillo.position.set(f.x + 3.6, 9.5, f.z + 1);
    martillo.rotation.z = -0.6;
    cabeza.castShadow = mango.castShadow = true;
    scene.add(cartel, palo, martillo);
    f.martillo = martillo;
  }
  {
    // Constructoras: torre en obra con pisos en estructura y grúa
    const f = focos.constructoras;
    const piezas = [];
    for (let p = 0; p < 8; p++) piezas.push(sinColor(caja(6, 1.0, 6, f.x, p * 1.2, f.z)));
    crearFoco('constructoras', piezas, '#e9e4da');
    const matObra = M(new THREE.MeshBasicMaterial({ color: '#8d9399', wireframe: true }));
    const obra = new THREE.Mesh(G(new THREE.BoxGeometry(6, 8.4, 6, 2, 7, 2)), matObra);
    obra.position.set(f.x, 9.6 + 4.2, f.z);
    const matGrua = M(new THREE.MeshStandardMaterial({ color: '#f2b134', roughness: 0.6 }));
    const gr = [];
    gr.push(sinColor(caja(0.7, 24, 0.7, f.x + 5, 0, f.z - 4)));
    gr.push(sinColor(caja(17, 0.6, 0.6, f.x - 1.5, 24, f.z - 4)));
    gr.push(sinColor(caja(1.2, 1.2, 1.2, f.x + 5, 22.8, f.z - 3.2)));
    gr.push(sinColor(caja(0.08, 6, 0.08, f.x - 6, 18.2, f.z - 4)));
    const grua = new THREE.Mesh(G(mergeGeometries(gr, false)), matGrua);
    gr.forEach((p) => p.dispose());
    grua.castShadow = true;
    scene.add(obra, grua);
  }
  {
    // Publicar: terreno con cerco de estacas y letrero "SE VENDE"
    const f = focos.publicar;
    const piezas = [sinColor(caja(8, 0.12, 8, f.x, 0.12, f.z))];
    for (let k = 0; k <= 8; k++) {
      const t = -4 + k;
      piezas.push(sinColor(caja(0.16, 0.9, 0.16, f.x + t, 0.12, f.z - 4)));
      piezas.push(sinColor(caja(0.16, 0.9, 0.16, f.x + t, 0.12, f.z + 4)));
      piezas.push(sinColor(caja(0.16, 0.9, 0.16, f.x - 4, 0.12, f.z + t)));
      piezas.push(sinColor(caja(0.16, 0.9, 0.16, f.x + 4, 0.12, f.z + t)));
    }
    crearFoco('publicar', piezas, '#d9c7a4');
    const tex = texturaCartel('SE VENDE', '#1f6f5c'); texs.push(tex);
    const matL = M(new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
    const letrero = new THREE.Mesh(G(new THREE.PlaneGeometry(3.4, 1.3)), matL);
    letrero.position.set(f.x + 1, 2.4, f.z + 4.2);
    const matPalo = M(new THREE.MeshStandardMaterial({ color: '#5a4636' }));
    const palo = new THREE.Mesh(G(new THREE.BoxGeometry(0.15, 1.8, 0.15)), matPalo);
    palo.position.set(f.x + 1, 0.9, f.z + 4.15);
    scene.add(letrero, palo);
  }

  // ---------- Pin marcador
  const matPin = M(new THREE.MeshStandardMaterial({ color: ROJO, roughness: 0.4, emissive: ROJO, emissiveIntensity: 0.25 }));
  const pin = new THREE.Group();
  const pinCono = new THREE.Mesh(G(new THREE.ConeGeometry(0.9, 2.2, 16)), matPin);
  pinCono.rotation.x = Math.PI;
  const pinBola = new THREE.Mesh(G(new THREE.SphereGeometry(1.05, 16, 12)), matPin);
  pinBola.position.y = 1.2;
  pin.add(pinCono, pinBola);
  pin.visible = false;
  scene.add(pin);
  const ALTURA_PIN = { comprar: 9, alquilar: 13, remates: 12.5, constructoras: 20, publicar: 5 };

  // ---------- Luces cálidas
  scene.add(new THREE.HemisphereLight('#fbf3e6', '#c8bba5', 1.5));
  const sol = new THREE.DirectionalLight('#ffe3bf', 2.4);
  sol.position.set(60, 80, 45);
  sol.castShadow = true;
  const sm = window.innerWidth > 900 ? 2048 : 1024;
  sol.shadow.mapSize.set(sm, sm);
  Object.assign(sol.shadow.camera, { left: -80, right: 80, top: 80, bottom: -80, near: 10, far: 260 });
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.02;
  sol.shadow.radius = 3;
  scene.add(sol);

  // ---------- Cámara y encuadres
  const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 900);
  const v = (x, y, z) => new THREE.Vector3(x, y, z);
  const ENCUADRES = [
    { pos: v(0, 30, 98), mira: v(4, 9, -30), lado: 1 },                                                          // 0 general
    { pos: v(focos.comprar.x + 17, 15, focos.comprar.z + 22), mira: v(focos.comprar.x, 2.5, focos.comprar.z), lado: 1 },
    { pos: v(focos.alquilar.x - 15, 21, focos.alquilar.z + 25), mira: v(focos.alquilar.x, 5, focos.alquilar.z), lado: -1 },
    { pos: v(focos.remates.x - 20, 18, focos.remates.z + 20), mira: v(focos.remates.x, 5, focos.remates.z), lado: 1 },
    { pos: v(focos.constructoras.x + 22, 24, focos.constructoras.z + 24), mira: v(focos.constructoras.x, 9, focos.constructoras.z), lado: -1 },
    { pos: v(focos.publicar.x + 10, 21, focos.publicar.z + 19), mira: v(focos.publicar.x, 0.5, focos.publicar.z), lado: 1 },
  ];
  const ORDEN_FOCOS = [null, 'comprar', 'alquilar', 'remates', 'constructoras', 'publicar'];
  let paso = 0;
  const posActual = ENCUADRES[0].pos.clone();
  const miraActual = ENCUADRES[0].mira.clone();
  const posMeta = new THREE.Vector3(), miraMeta = new THREE.Vector3();
  const parallax = { x: 0, y: 0, tx: 0, ty: 0 };

  const ARRIBA = new THREE.Vector3(0, 1, 0), _f = new THREE.Vector3(), _r = new THREE.Vector3();
  function metas(t) {
    const e = ENCUADRES[paso];
    const movil = (camera.aspect || 1) < 1;
    // en pantallas angostas la cámara se aleja un poco para que el foco no quede cortado
    posMeta.copy(e.pos).sub(e.mira).multiplyScalar(movil ? 1.22 : 1).add(e.mira);
    miraMeta.copy(e.mira);
    _f.subVectors(e.mira, e.pos);
    const dist = _f.length();
    if (paso > 0) {
      if (movil) {
        // el texto va abajo: bajar el punto de mira sube el foco en el encuadre
        miraMeta.y -= dist * 0.2;
      } else {
        // el texto va a un costado: desplazar la mira deja el foco del lado libre
        _r.crossVectors(_f, ARRIBA).normalize();
        miraMeta.addScaledVector(_r, -dist * 0.26 * e.lado);
      }
    }
    if (!reduced) {
      posMeta.x += Math.sin(t * 0.18) * 1.6 + parallax.x * 2.5;
      posMeta.y += Math.cos(t * 0.13) * 0.6 + parallax.y * 1.5;
    }
  }

  // ---------- Bucle
  let raf = 0, visible = true, paginaVisible = !document.hidden, disposed = false, listo = false;
  let ultimo = performance.now(), reloj = 0;
  const activo = () => visible && paginaVisible && !disposed;
  function pedir() { if (!raf && activo()) raf = requestAnimationFrame(frame); }

  function actualizarFocos(dt, instantaneo) {
    const activoNombre = ORDEN_FOCOS[paso];
    for (const [nombre, f] of Object.entries(focos)) {
      if (!f.mat) continue;
      const meta = nombre === activoNombre ? 1 : 0;
      f.k = instantaneo ? meta : f.k + (meta - f.k) * (1 - Math.exp(-dt * 5));
      f.mat.color.copy(f.base).lerp(ROJO_C, f.k);
      f.mat.emissive.copy(ROJO_C).multiplyScalar(0.18 * f.k);
    }
    if (activoNombre) {
      const f = focos[activoNombre];
      const meta = new THREE.Vector3(f.x, ALTURA_PIN[activoNombre], f.z);
      if (!pin.visible || instantaneo) pin.position.copy(meta);
      else pin.position.lerp(meta, 1 - Math.exp(-dt * 4));
      pin.visible = true;
    } else {
      pin.visible = false;
    }
  }

  function frame(now) {
    raf = 0;
    if (!activo()) return;
    const dt = Math.min(0.1, (now - ultimo) / 1000);
    ultimo = now;
    reloj += dt;
    metas(reloj);
    if (reduced) {
      posActual.copy(posMeta); miraActual.copy(miraMeta);
      actualizarFocos(dt, true);
    } else {
      const k = 1 - Math.exp(-dt * 2.2);
      parallax.x += (parallax.tx - parallax.x) * k;
      parallax.y += (parallax.ty - parallax.y) * k;
      posActual.lerp(posMeta, k);
      miraActual.lerp(miraMeta, k);
      actualizarFocos(dt, false);
      moverCabinas(reloj);
      pin.rotation.y += dt * 1.2;
      pin.position.y += Math.sin(reloj * 2.4) * 0.012;
      const m = focos.remates.martillo;
      if (m) m.rotation.z = -0.6 + Math.max(0, Math.sin(reloj * 3)) * 0.5;
    }
    camera.position.copy(posActual);
    camera.lookAt(miraActual);
    renderer.render(scene, camera);
    if (!listo) { listo = true; try { onReady?.(); } catch (e) { console.error(e); } }
    if (!reduced) pedir();
  }

  function ajustar() {
    const w = container.clientWidth || 1, h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 1 ? 52 : 38;
    camera.updateProjectionMatrix();
    pedir();
  }
  const ro = new ResizeObserver(ajustar);
  ro.observe(container);
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) { ultimo = performance.now(); pedir(); }
  }, { threshold: 0 });
  io.observe(container);
  const onVis = () => { paginaVisible = !document.hidden; if (paginaVisible) { ultimo = performance.now(); pedir(); } };
  document.addEventListener('visibilitychange', onVis);
  const onPointer = (e) => {
    if (e.pointerType !== 'mouse') return;
    parallax.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    parallax.ty = (e.clientY / window.innerHeight - 0.5) * 2;
  };
  if (!reduced) window.addEventListener('pointermove', onPointer, { passive: true });

  ajustar();
  metas(0);
  posActual.copy(posMeta); miraActual.copy(miraMeta);
  pedir();

  return {
    setStep(i) {
      if (disposed) return;
      const n = Math.max(0, Math.min(ENCUADRES.length - 1, Math.round(Number(i) || 0)));
      if (n === paso) return;
      paso = n;
      pedir();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf); raf = 0;
      ro.disconnect(); io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointermove', onPointer);
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      texs.forEach((t) => t.dispose());
      cabinas.dispose();
      sol.shadow.map?.dispose();
      scene.clear();
      renderer.dispose();
      renderer.forceContextLoss();
      cv.remove();
    },
  };
}
