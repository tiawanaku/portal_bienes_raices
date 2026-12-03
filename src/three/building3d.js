// Edificio volumétrico de un proyecto (HU-32). Contrato: contratos-tecnicos.md + adenda A-2.
//
// createBuilding3D(container, {
//   pisos, unidadesPorPiso = 4, vendidas: Set<"piso-unidad">, color, onSelect,
//   reservadas?, avanceObra?, enConstruccion?, etiquetas?: Map<id, string>
// }) → { dispose(), setFiltro(predicado | null) }
//
// onSelect({ piso, unidad, id, vendida, estado: 'disponible'|'reservada'|'vendida', etiqueta })
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import '../styles/building3d.css';
import { supportsWebGL, prefersReducedMotion } from './webgl.js';

const COLOR_ESTADO = { disponible: '#2f9e62', reservada: '#f2b134', vendida: '#a3a8ad' };
const TEXTO_ESTADO = { disponible: 'Disponible', reservada: 'Reservada', vendida: 'Vendida' };
const UW = 3.2, UD = 3.0, FH = 3.0, UH = 2.55, SLAB = 0.25, GAP = 0.12;

const escHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const leyendaHtml = () => `
  <ul class="b3d-leyenda" aria-label="Leyenda de estados">
    <li><i class="b3d-sw b3d-sw-disponible"></i>Disponible</li>
    <li><i class="b3d-sw b3d-sw-reservada"></i>Reservada</li>
    <li><i class="b3d-sw b3d-sw-vendida"></i>Vendida</li>
  </ul>`;

function fallback(container) {
  container.innerHTML = '';
  const el = document.createElement('div');
  el.className = 'b3d b3d-fallback';
  el.innerHTML = '<div class="b3d-fallback-msg"><strong>Tu dispositivo no soporta la vista 3D</strong><span>Consulta la tabla de unidades por piso.</span></div>';
  container.appendChild(el);
  return { setFiltro() {}, dispose() { el.remove(); } };
}

export function createBuilding3D(container, {
  pisos = 6,
  unidadesPorPiso = 4,
  vendidas = new Set(),
  reservadas = new Set(),
  color = '#d6452f',
  onSelect,
  avanceObra = 100,
  enConstruccion = false,
  etiquetas = new Map(),
} = {}) {
  if (!container) throw new Error('createBuilding3D: falta el contenedor');
  if (!supportsWebGL()) return fallback(container);
  pisos = Math.max(1, Math.min(60, Math.round(Number(pisos) || 1)));
  unidadesPorPiso = Math.max(1, Math.min(12, Math.round(Number(unidadesPorPiso) || 4)));
  vendidas = vendidas instanceof Set ? vendidas : new Set(vendidas || []);
  reservadas = reservadas instanceof Set ? reservadas : new Set(reservadas || []);
  etiquetas = etiquetas instanceof Map ? etiquetas : new Map(Object.entries(etiquetas || {}));
  const reduced = prefersReducedMotion();

  // ---------- DOM
  container.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'b3d';
  root.innerHTML = `${leyendaHtml()}<div class="b3d-tip" role="status" hidden></div>
    <p class="b3d-ayuda" aria-hidden="true">Arrastra para girar · rueda o pellizco para acercar · toca una unidad</p>`;
  container.appendChild(root);
  const tip = root.querySelector('.b3d-tip');

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  } catch {
    root.remove();
    return fallback(container);
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.className = 'b3d-canvas';
  renderer.domElement.setAttribute('aria-label', `Edificio 3D de ${pisos} pisos con ${pisos * unidadesPorPiso} unidades`);
  renderer.domElement.setAttribute('role', 'img');
  root.prepend(renderer.domElement);

  const BG = new THREE.Color('#eef0ec');
  const scene = new THREE.Scene();
  scene.background = BG;

  // ---------- Geometría del edificio
  const cols = unidadesPorPiso > 1 ? Math.ceil(unidadesPorPiso / 2) : 1;
  const filas = unidadesPorPiso > 1 ? 2 : 1;
  const BX = cols * UW, BZ = filas * UD;
  const alto = pisos * FH;
  const construidos = enConstruccion ? Math.max(0, Math.min(pisos, Math.ceil(pisos * (Math.max(0, Math.min(100, Number(avanceObra) || 0)) / 100)))) : pisos;

  const geos = [];
  const mats = [];
  const g = (geo) => (geos.push(geo), geo);
  const m = (mat) => (mats.push(mat), mat);

  const matConcreto = m(new THREE.MeshStandardMaterial({ color: '#ece8df', roughness: 0.9 }));
  const matConcretoWire = m(new THREE.MeshBasicMaterial({ color: '#8d9399', wireframe: true }));
  const matAcento = m(new THREE.MeshStandardMaterial({ color, roughness: 0.6 }));
  const matPasto = m(new THREE.MeshStandardMaterial({ color: '#cfdcbf', roughness: 1 }));
  const matVereda = m(new THREE.MeshStandardMaterial({ color: '#dedad2', roughness: 1 }));
  const matVidrio = m(new THREE.MeshStandardMaterial({ color: '#9fb7c6', roughness: 0.2, metalness: 0.1 }));

  // Lote
  const lote = new THREE.Mesh(g(new THREE.BoxGeometry(BX + 14, 0.2, BZ + 14)), matPasto);
  lote.position.y = -0.1; lote.receiveShadow = true;
  scene.add(lote);
  const vereda = new THREE.Mesh(g(new THREE.BoxGeometry(BX + 4, 0.25, BZ + 4)), matVereda);
  vereda.position.y = -0.05; vereda.receiveShadow = true;
  scene.add(vereda);

  // Losas
  const geoLosa = g(new THREE.BoxGeometry(BX + 0.5, SLAB, BZ + 0.5));
  for (let p = 0; p <= pisos; p++) {
    const obra = p > construidos;
    const losa = new THREE.Mesh(geoLosa, p === pisos && !obra ? matAcento : obra ? matConcretoWire : matConcreto);
    losa.position.y = p * FH + SLAB / 2;
    losa.castShadow = !obra; losa.receiveShadow = !obra;
    scene.add(losa);
  }
  // Columnas de esquina
  const geoCol = g(new THREE.BoxGeometry(0.35, alto, 0.35));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const c = new THREE.Mesh(geoCol, construidos < pisos ? matConcreto : matAcento);
    c.position.set(sx * (BX / 2 + 0.1), alto / 2, sz * (BZ / 2 + 0.1));
    c.castShadow = true;
    scene.add(c);
  }
  // Ingreso
  const ingreso = new THREE.Mesh(g(new THREE.BoxGeometry(2.2, 2.4, 0.3)), matVidrio);
  ingreso.position.set(0, 1.2, BZ / 2 + 0.4);
  scene.add(ingreso);

  // ---------- Unidades
  const cacheMat = new Map();
  function material(estado, { atenuado = false, hover = false, sel = false, obra = false } = {}) {
    const k = `${estado}|${atenuado}|${hover}|${sel}|${obra}`;
    if (cacheMat.has(k)) return cacheMat.get(k);
    const base = new THREE.Color(COLOR_ESTADO[estado]);
    const mat = new THREE.MeshStandardMaterial({
      color: base,
      roughness: 0.55,
      metalness: 0.05,
      transparent: atenuado || obra,
      opacity: atenuado ? 0.15 : obra ? 0.55 : 1,
      depthWrite: !atenuado,
      wireframe: obra && !hover && !sel,
      emissive: sel ? new THREE.Color('#d6452f') : hover ? base.clone().multiplyScalar(0.55) : new THREE.Color(0),
      emissiveIntensity: sel ? 0.55 : hover ? 0.9 : 0,
    });
    mats.push(mat);
    cacheMat.set(k, mat);
    return mat;
  }
  const geoUnidad = g(new THREE.BoxGeometry(UW - GAP * 2, UH, UD - GAP * 2));
  const unidades = [];
  for (let piso = 1; piso <= pisos; piso++) {
    for (let u = 1; u <= unidadesPorPiso; u++) {
      const id = `${piso}-${u}`;
      const estado = vendidas.has(id) ? 'vendida' : reservadas.has(id) ? 'reservada' : 'disponible';
      const i = u - 1;
      const cx = (i % cols) - (cols - 1) / 2;
      const fz = filas > 1 ? (i < cols ? -0.5 : 0.5) : 0;
      const mesh = new THREE.Mesh(geoUnidad);
      mesh.position.set(cx * UW, (piso - 1) * FH + SLAB + UH / 2, fz * UD);
      mesh.castShadow = true; mesh.receiveShadow = true;
      const info = { piso, unidad: u, id, vendida: estado === 'vendida', estado, etiqueta: etiquetas.get(id) ?? '' };
      const un = { mesh, info, obra: piso > construidos, atenuado: false };
      mesh.userData.unidad = un;
      unidades.push(un);
      scene.add(mesh);
    }
  }
  let hoverU = null, selU = null;
  function pintar(un) {
    un.mesh.material = material(un.info.estado, { atenuado: un.atenuado, hover: un === hoverU, sel: un === selU, obra: un.obra });
  }
  unidades.forEach(pintar);

  // ---------- Grúa
  if (enConstruccion) {
    const amarillo = m(new THREE.MeshStandardMaterial({ color: '#f2b134', roughness: 0.6 }));
    const gris = m(new THREE.MeshStandardMaterial({ color: '#4a4f55', roughness: 0.7 }));
    const altoG = alto + FH * 3;
    const gx = BX / 2 + 3, gz = -BZ / 2 - 1.5;
    const torre = new THREE.Mesh(g(new THREE.BoxGeometry(0.7, altoG, 0.7)), amarillo);
    torre.position.set(gx, altoG / 2, gz); torre.castShadow = true;
    const largoPluma = BX + 10;
    const pluma = new THREE.Mesh(g(new THREE.BoxGeometry(largoPluma, 0.5, 0.5)), amarillo);
    pluma.position.set(gx - largoPluma / 2 + 3, altoG, gz); pluma.castShadow = true;
    const contrapeso = new THREE.Mesh(g(new THREE.BoxGeometry(1.6, 1.0, 1.0)), gris);
    contrapeso.position.set(gx + 2.4, altoG - 0.6, gz);
    const cabina = new THREE.Mesh(g(new THREE.BoxGeometry(1.0, 1.0, 1.0)), gris);
    cabina.position.set(gx, altoG - 1, gz + 0.8);
    const largoCable = FH * 3.5;
    const cable = new THREE.Mesh(g(new THREE.CylinderGeometry(0.04, 0.04, largoCable, 4)), gris);
    cable.position.set(gx - largoPluma * 0.55, altoG - largoCable / 2, gz);
    const gancho = new THREE.Mesh(g(new THREE.BoxGeometry(0.5, 0.5, 0.5)), gris);
    gancho.position.set(cable.position.x, altoG - largoCable, gz);
    const base = new THREE.Mesh(g(new THREE.BoxGeometry(2.2, 0.6, 2.2)), gris);
    base.position.set(gx, 0.3, gz);
    scene.add(torre, pluma, contrapeso, cabina, cable, gancho, base);
  }

  // ---------- Luces
  scene.add(new THREE.HemisphereLight('#f4f1ea', '#b9b2a2', 1.4));
  const sol = new THREE.DirectionalLight('#fff1dc', 2.0);
  const R = Math.max(alto, BX, BZ) * 0.9 + 10;
  sol.position.set(R * 0.8, alto + R, R * 0.9);
  sol.target.position.set(0, alto / 3, 0);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: R * 5 });
  sol.shadow.bias = -0.0005;
  sol.shadow.radius = 4;
  scene.add(sol, sol.target);

  // ---------- Cámara y órbita
  const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 4000);
  // Volumen a encuadrar: edificio (+ grúa si está en obra) con su esfera envolvente.
  const altoTotal = enConstruccion ? alto + FH * 3 + 0.5 : alto + SLAB;
  const anchoX = enConstruccion ? BX + 2 * (BX / 2 + 4) : BX + 1;
  const fondoZ = enConstruccion ? BZ + 2 * (BZ / 2 + 2.5) : BZ + 1;
  const radio = 0.5 * Math.hypot(altoTotal, anchoX, fondoZ);
  const centro = new THREE.Vector3(0, altoTotal / 2, 0);
  const DIR_INICIAL = new THREE.Vector3(0.62, 0.32, 0.72).normalize();
  /** Distancia para que la esfera envolvente quepa en el encuadre (vertical y horizontal) con margen. */
  function distanciaEncuadre(aspect) {
    const vfov = (camera.fov * Math.PI) / 180;
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
    return (radio / Math.sin(Math.min(vfov, hfov) / 2)) * 1.08;
  }
  let dist = distanciaEncuadre(1);
  camera.position.copy(centro).addScaledVector(DIR_INICIAL, dist);
  scene.fog = new THREE.Fog(BG, dist * 2, dist * 5);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(centro);
  controls.enableDamping = !reduced;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minPolarAngle = 0.12 * Math.PI;
  controls.maxPolarAngle = 0.49 * Math.PI;
  controls.rotateSpeed = 0.7;
  function encuadrar(aspect) {
    dist = distanciaEncuadre(aspect);
    const dir = camera.position.clone().sub(controls.target).normalize();
    camera.position.copy(controls.target).addScaledVector(dir.lengthSq() ? dir : DIR_INICIAL, dist);
    controls.minDistance = Math.max(8, radio * 0.9);
    controls.maxDistance = dist * 1.8;
    scene.fog.near = dist * 2; scene.fog.far = dist * 5;
  }
  encuadrar(1);
  controls.update();

  // ---------- Bucle (bajo demanda)
  let raf = 0, visible = true, paginaVisible = !document.hidden, disposed = false;
  const activo = () => visible && paginaVisible && !disposed;
  function pedir() { if (!raf && activo()) raf = requestAnimationFrame(frame); }
  function frame() {
    raf = 0;
    if (!activo()) return;
    const cambio = controls.update();
    renderer.render(scene, camera);
    if (cambio) pedir();
  }
  controls.addEventListener('change', pedir);

  function ajustar() {
    const w = root.clientWidth || 1, h = root.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    encuadrar(camera.aspect);
    controls.update();
    pedir();
  }
  const ro = new ResizeObserver(ajustar);
  ro.observe(root);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; pedir(); }, { threshold: 0 });
  io.observe(root);
  const onVis = () => { paginaVisible = !document.hidden; pedir(); };
  document.addEventListener('visibilitychange', onVis);

  // ---------- Interacción
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const meshes = unidades.map((u) => u.mesh);
  function pick(e) {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(meshes, false);
    for (const h of hits) { const un = h.object.userData.unidad; if (!un.atenuado) return un; }
    return null;
  }
  function textoUnidad(un) {
    const { piso, unidad, estado, etiqueta } = un.info;
    return `<strong>Piso ${piso} · Unidad ${unidad}</strong><span class="b3d-tip-estado b3d-tip-${estado}">${TEXTO_ESTADO[estado]}</span>${etiqueta ? `<span>${escHtml(etiqueta)}</span>` : ''}`;
  }
  function setHover(un, e) {
    if (un !== hoverU) {
      const prev = hoverU;
      hoverU = un;
      if (prev) pintar(prev);
      if (un) pintar(un);
      renderer.domElement.style.cursor = un ? 'pointer' : '';
      pedir();
    }
    if (un && e) {
      tip.innerHTML = textoUnidad(un);
      tip.hidden = false;
      const r = root.getBoundingClientRect();
      const x = Math.min(r.width - 190, Math.max(8, e.clientX - r.left + 14));
      const y = Math.max(8, e.clientY - r.top - 64);
      tip.style.transform = `translate(${x}px, ${y}px)`;
    } else if (!un) {
      tip.hidden = true;
    }
  }
  let down = null;
  const onDown = (e) => { down = { x: e.clientX, y: e.clientY }; };
  const onMove = (e) => {
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) { setHover(null); return; }
    if (e.pointerType === 'touch') return;
    setHover(pick(e), e);
  };
  const onUp = (e) => {
    const tap = down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6;
    down = null;
    if (!tap) return;
    const un = pick(e);
    if (!un) return;
    const prev = selU;
    selU = un;
    if (prev) pintar(prev);
    pintar(un);
    setHover(un, e);
    pedir();
    onSelect?.({ ...un.info });
  };
  const onLeave = () => { down = null; setHover(null); };
  const cv = renderer.domElement;
  cv.addEventListener('pointerdown', onDown);
  cv.addEventListener('pointermove', onMove);
  cv.addEventListener('pointerup', onUp);
  cv.addEventListener('pointerleave', onLeave);

  ajustar();

  return {
    setFiltro(pred) {
      if (disposed) return;
      for (const un of unidades) {
        let ok = true;
        if (typeof pred === 'function') { try { ok = !!pred({ ...un.info }); } catch { ok = true; } }
        un.atenuado = !ok;
        if (un.atenuado && hoverU === un) { hoverU = null; tip.hidden = true; }
        pintar(un);
      }
      pedir();
    },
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
      controls.removeEventListener('change', pedir);
      controls.dispose();
      geos.forEach((x) => x.dispose());
      mats.forEach((x) => x.dispose());
      cacheMat.clear();
      sol.shadow.map?.dispose();
      scene.clear();
      renderer.dispose();
      renderer.forceContextLoss();
      root.remove();
    },
  };
}
