// Visor 360° (HU-15) con soporte de video 360° (HU-16). Contrato: contratos-tecnicos.md + adenda A-1.
//
// createViewer360(container, { panorama: { titulo, seed?, url?, videoUrl?, videoEl? }, autoRotate = true, onHotspot? })
//   → { setPanorama(panorama), dispose() }
//
// Prioridad de la fuente: videoEl > videoUrl > url > seed (procedural).
import * as THREE from 'three';
import '../styles/viewer360.css';
import { supportsWebGL, prefersReducedMotion } from './webgl.js';
import { generarPanorama, hashString } from './panoramaProcedural.js';

const RADIO = 500;
const FOV_MIN = 30, FOV_MAX = 90, FOV_INICIAL = 75;
const FUNDIDO_MS = 380;
const DEG = Math.PI / 180;

const escHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function seedDe(p) {
  if (p?.seed !== undefined && p.seed !== null) return Number(p.seed) || hashString(p.seed);
  return hashString(p?.url || p?.videoUrl || p?.titulo || 'inmobo');
}

function fallback(container, panorama) {
  container.innerHTML = '';
  const el = document.createElement('div');
  el.className = 'v360 v360-fallback';
  el.setAttribute('role', 'img');
  const titulo = () => panorama?.titulo ? ` (${escHtml(panorama.titulo)})` : '';
  el.setAttribute('aria-label', 'Tu dispositivo no soporta la vista 3D');
  el.innerHTML = `<div class="v360-fallback-msg"><strong>Tu dispositivo no soporta la vista 3D</strong><span>Revisa las fotos del inmueble${titulo()}.</span></div>`;
  container.appendChild(el);
  return {
    setPanorama(p) { panorama = p; const s = el.querySelector('span'); if (s) s.textContent = `Revisa las fotos del inmueble${p?.titulo ? ` (${p.titulo})` : ''}.`; },
    dispose() { el.remove(); },
  };
}

function texturaFlecha() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(214,69,47,0.92)';
  g.beginPath(); g.arc(64, 64, 58, 0, Math.PI * 2); g.fill();
  g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke();
  g.fillStyle = '#fff';
  g.beginPath(); g.moveTo(40, 40); g.lineTo(84, 64); g.lineTo(40, 88); g.lineTo(52, 64); g.closePath(); g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createViewer360(container, { panorama, autoRotate = true, onHotspot } = {}) {
  if (!container) throw new Error('createViewer360: falta el contenedor');
  if (!supportsWebGL()) return fallback(container, panorama);

  const reduced = prefersReducedMotion();
  let girando = autoRotate && !reduced;

  // ---------- DOM
  container.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'v360';
  root.tabIndex = 0;
  root.setAttribute('role', 'application');
  root.innerHTML = `
    <div class="v360-hud">
      <span class="v360-titulo"></span>
      <span class="v360-ayuda" aria-hidden="true">Arrastra para mirar · rueda o pellizco para acercar</span>
    </div>
    <div class="v360-cargando" hidden>Cargando…</div>
    ${onHotspot ? '<button type="button" class="v360-siguiente">Siguiente ambiente →</button>' : ''}`;
  container.appendChild(root);
  const elTitulo = root.querySelector('.v360-titulo');
  const elAyuda = root.querySelector('.v360-ayuda');
  const elCargando = root.querySelector('.v360-cargando');
  const btnSiguiente = root.querySelector('.v360-siguiente');

  // ---------- Three
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    root.remove();
    return fallback(container, panorama);
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = 'v360-canvas';
  root.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV_INICIAL, 16 / 9, 1, 1100);
  const geo = new THREE.SphereGeometry(RADIO, 60, 40);
  geo.scale(-1, 1, 1);

  // Capa actual y capa entrante (para el fundido)
  const capas = []; // { mesh, material, texture, video?, propio?, opacidad }
  function crearCapa(texture) {
    const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: 0, depthWrite: false });
    const mesh = new THREE.Mesh(geo, material);
    mesh.renderOrder = capas.length;
    scene.add(mesh);
    return { mesh, material, texture, video: null, propio: false };
  }
  function liberarCapa(c) {
    scene.remove(c.mesh);
    c.material.dispose();
    c.texture?.dispose();
    if (c.video && c.propio) { c.video.pause(); c.video.removeAttribute('src'); c.video.load(); }
  }

  // Hotspot (flecha sobre la puerta)
  const flechaTex = texturaFlecha();
  const flechaMat = new THREE.SpriteMaterial({ map: flechaTex, depthTest: false, transparent: true });
  const flecha = new THREE.Sprite(flechaMat);
  flecha.scale.set(34, 34, 1);
  flecha.renderOrder = 10;
  flecha.visible = false;
  scene.add(flecha);

  // ---------- Estado de vista
  let lon = 0, lat = 0, fov = FOV_INICIAL;
  let fundido = null; // { desde, capa, inicio }
  let token = 0;
  let disposed = false;

  function colocarHotspot(dir) {
    if (!onHotspot) { flecha.visible = false; return; }
    const d = dir || { x: 0.94, y: -0.12, z: 0.32 };
    flecha.position.set(d.x * RADIO * 0.8, d.y * RADIO * 0.8, d.z * RADIO * 0.8);
    flecha.visible = true;
  }

  function mirarHacia(dir) {
    if (!dir) return;
    lon = Math.atan2(dir.z, dir.x) / DEG;
    lat = 0;
  }

  function texturaCanvas(canvas) {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
    t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return t;
  }

  function mostrarTextura(texture, extra = {}) {
    const nueva = crearCapa(texture);
    Object.assign(nueva, extra);
    capas.push(nueva);
    const previas = capas.filter((c) => c !== nueva);
    if (!previas.length || reduced) {
      nueva.material.opacity = 1;
      previas.forEach((c) => { liberarCapa(c); capas.splice(capas.indexOf(c), 1); });
    } else {
      fundido = { capa: nueva, previas, inicio: performance.now() };
    }
    pedirFrame();
    return nueva;
  }

  // Reemplaza in situ la textura de la capa (mejora de resolución sin fundido)
  function mejorarTextura(capa, texture) {
    if (!capas.includes(capa)) { texture.dispose(); return; }
    const vieja = capa.texture;
    capa.texture = texture;
    capa.material.map = texture;
    capa.material.needsUpdate = true;
    vieja?.dispose();
    pedirFrame();
  }

  function cargar(p) {
    const mi = ++token;
    panorama = p || {};
    const titulo = panorama.titulo || 'Ambiente';
    elTitulo.textContent = titulo;
    root.setAttribute('aria-label', `Vista 360° de ${titulo}. Usa las flechas para girar`);
    elCargando.hidden = true;

    if (panorama.videoEl || panorama.videoUrl) {
      let video = panorama.videoEl, propio = false;
      if (!video) {
        propio = true;
        video = document.createElement('video');
        video.crossOrigin = 'anonymous';
        video.loop = true; video.muted = true; video.playsInline = true;
        video.setAttribute('playsinline', '');
        video.src = panorama.videoUrl;
        elCargando.hidden = false;
        video.addEventListener('loadeddata', () => { if (mi === token) elCargando.hidden = true; }, { once: true });
        video.addEventListener('error', () => { if (mi === token) { elCargando.textContent = 'No se pudo cargar el video 360°'; } }, { once: true });
        video.play().catch(() => {});
      }
      const tex = new THREE.VideoTexture(video);
      tex.colorSpace = THREE.SRGBColorSpace;
      mostrarTextura(tex, { video, propio });
      colocarHotspot(null);
      return;
    }

    // Procedural de baja resolución inmediato (también como "cargando" de una url)
    const seed = seedDe(panorama);
    const bajo = generarPanorama({ seed, titulo, ancho: panorama.url ? 512 : 1024 });
    const capa = mostrarTextura(texturaCanvas(bajo.canvas));
    if (!panorama.url) { mirarHacia(bajo.ventana); colocarHotspot(bajo.puerta); }
    else colocarHotspot(null);

    if (panorama.url) {
      elCargando.hidden = false;
      new THREE.TextureLoader().load(
        panorama.url,
        (t) => {
          if (disposed || mi !== token) { t.dispose(); return; }
          t.colorSpace = THREE.SRGBColorSpace;
          elCargando.hidden = true;
          mejorarTextura(capa, t);
        },
        undefined,
        () => { if (mi === token) elCargando.textContent = 'No se pudo cargar la foto 360°; se muestra una vista referencial'; setTimeout(() => { if (mi === token) elCargando.hidden = true; }, 2500); },
      );
    } else {
      // Alta resolución (2048×1024) cuando el navegador quede libre
      const alta = () => {
        if (disposed || mi !== token) return;
        const hi = generarPanorama({ seed, titulo, ancho: 2048 });
        if (disposed || mi !== token) return;
        mejorarTextura(capa, texturaCanvas(hi.canvas));
      };
      if ('requestIdleCallback' in window) idleId = requestIdleCallback(alta, { timeout: 800 });
      else idleId = setTimeout(alta, 120);
    }
  }
  let idleId = null;

  // ---------- Bucle de render
  let raf = 0, visible = true, paginaVisible = !document.hidden, ultimo = performance.now();
  function activo() { return visible && paginaVisible && !disposed; }
  function pedirFrame() { if (!raf && activo()) raf = requestAnimationFrame(frame); }
  function frame(now) {
    raf = 0;
    if (!activo()) return;
    const dt = Math.min(0.1, (now - ultimo) / 1000);
    ultimo = now;
    if (girando && !arrastrando) lon += 4 * dt;
    if (fundido) {
      const k = Math.min(1, (now - fundido.inicio) / FUNDIDO_MS);
      fundido.capa.material.opacity = k;
      if (k >= 1) {
        fundido.previas.forEach((c) => { liberarCapa(c); const i = capas.indexOf(c); if (i >= 0) capas.splice(i, 1); });
        fundido = null;
      }
    }
    lat = Math.max(-85, Math.min(85, lat));
    const phi = lat * DEG, th = lon * DEG;
    camera.fov += (fov - camera.fov) * (reduced ? 1 : 0.25);
    camera.updateProjectionMatrix();
    camera.lookAt(Math.cos(phi) * Math.cos(th), Math.sin(phi), Math.cos(phi) * Math.sin(th));
    renderer.render(scene, camera);
    const hayVideo = capas.some((c) => c.video);
    const animando = girando || fundido || hayVideo || Math.abs(fov - camera.fov) > 0.05;
    if (animando || arrastrando) pedirFrame();
  }

  // ---------- Tamaño y visibilidad
  function ajustar() {
    const w = root.clientWidth || 1, h = root.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    pedirFrame();
  }
  const ro = new ResizeObserver(ajustar);
  ro.observe(root);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { ultimo = performance.now(); pedirFrame(); } }, { threshold: 0 });
  io.observe(root);
  const onVis = () => { paginaVisible = !document.hidden; if (paginaVisible) { ultimo = performance.now(); pedirFrame(); } };
  document.addEventListener('visibilitychange', onVis);

  // ---------- Interacción
  const punteros = new Map();
  let arrastrando = false, inicio = null, pinchDist = 0, pinchFov = fov, movido = 0;
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  function primeraInteraccion() {
    if (girando) girando = false;
    elAyuda?.classList.add('oculta');
  }

  function onDown(e) {
    root.focus({ preventScroll: true });
    punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    root.setPointerCapture?.(e.pointerId);
    if (punteros.size === 1) {
      arrastrando = true; movido = 0;
      inicio = { x: e.clientX, y: e.clientY, lon, lat };
    } else if (punteros.size === 2) {
      const [a, b] = [...punteros.values()];
      pinchDist = Math.hypot(a.x - b.x, a.y - b.y); pinchFov = fov;
    }
    primeraInteraccion();
    pedirFrame();
  }
  function onMove(e) {
    if (!punteros.has(e.pointerId)) {
      // hover sobre el hotspot (solo puntero fino)
      if (onHotspot && flecha.visible && e.pointerType === 'mouse') root.classList.toggle('sobre-hotspot', !!intersectaHotspot(e));
      return;
    }
    punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (punteros.size >= 2) {
      const [a, b] = [...punteros.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDist > 0) fov = Math.max(FOV_MIN, Math.min(FOV_MAX, pinchFov * (pinchDist / d)));
      movido = 99;
    } else if (inicio) {
      const k = (camera.fov / root.clientHeight) || 0.1;
      const dx = e.clientX - inicio.x, dy = e.clientY - inicio.y;
      movido = Math.max(movido, Math.abs(dx) + Math.abs(dy));
      lon = inicio.lon - dx * k;
      lat = inicio.lat + dy * k;
    }
    pedirFrame();
  }
  function onUp(e) {
    const eraTap = punteros.size === 1 && movido < 6;
    punteros.delete(e.pointerId);
    if (punteros.size === 0) { arrastrando = false; inicio = null; }
    else if (punteros.size === 1) {
      const [p] = [...punteros.values()];
      inicio = { x: p.x, y: p.y, lon, lat };
    }
    if (eraTap && e.type === 'pointerup' && onHotspot && intersectaHotspot(e)) onHotspot();
    pedirFrame();
  }
  function intersectaHotspot(e) {
    if (!flecha.visible) return null;
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    return raycaster.intersectObject(flecha)[0] || null;
  }
  function onWheel(e) {
    e.preventDefault();
    fov = Math.max(FOV_MIN, Math.min(FOV_MAX, fov + Math.sign(e.deltaY) * 4));
    primeraInteraccion();
    pedirFrame();
  }
  function onKey(e) {
    const paso = 5;
    let ok = true;
    switch (e.key) {
      case 'ArrowLeft': lon -= paso; break;
      case 'ArrowRight': lon += paso; break;
      case 'ArrowUp': lat += paso; break;
      case 'ArrowDown': lat -= paso; break;
      case '+': case '=': fov = Math.max(FOV_MIN, fov - 5); break;
      case '-': case '_': fov = Math.min(FOV_MAX, fov + 5); break;
      default: ok = false;
    }
    if (ok) { e.preventDefault(); primeraInteraccion(); pedirFrame(); }
  }
  const onSiguiente = (e) => { e.stopPropagation(); onHotspot?.(); };
  const stopDown = (e) => e.stopPropagation();

  const cv = renderer.domElement;
  cv.addEventListener('pointerdown', onDown);
  root.addEventListener('pointermove', onMove);
  root.addEventListener('pointerup', onUp);
  root.addEventListener('pointercancel', onUp);
  cv.addEventListener('wheel', onWheel, { passive: false });
  root.addEventListener('keydown', onKey);
  btnSiguiente?.addEventListener('click', onSiguiente);
  btnSiguiente?.addEventListener('pointerdown', stopDown);

  ajustar();
  cargar(panorama);

  return {
    setPanorama(p) {
      if (disposed) return;
      if (idleId !== null) { (window.cancelIdleCallback || clearTimeout)(idleId); idleId = null; }
      cargar(p);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf); raf = 0;
      if (idleId !== null) { (window.cancelIdleCallback || clearTimeout)(idleId); idleId = null; }
      ro.disconnect(); io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      cv.removeEventListener('pointerdown', onDown);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerup', onUp);
      root.removeEventListener('pointercancel', onUp);
      cv.removeEventListener('wheel', onWheel);
      root.removeEventListener('keydown', onKey);
      btnSiguiente?.removeEventListener('click', onSiguiente);
      btnSiguiente?.removeEventListener('pointerdown', stopDown);
      capas.splice(0).forEach(liberarCapa);
      scene.remove(flecha);
      flechaMat.dispose(); flechaTex.dispose();
      geo.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      root.remove();
    },
  };
}
