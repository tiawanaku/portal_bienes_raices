// Detección de capacidades 3D compartida por todos los módulos Three.js (adenda A-3).

let cacheWebGL = null;

function forzadoSinWebGL() {
  try {
    if (new URLSearchParams(location.search).get('nowebgl') === '1') return true;
    const q = location.hash.split('?')[1];
    return q ? new URLSearchParams(q).get('nowebgl') === '1' : false;
  } catch {
    return false;
  }
}

/** true si el navegador puede crear un contexto WebGL (respeta ?nowebgl=1 en la URL o en la query del hash). */
export function supportsWebGL() {
  if (forzadoSinWebGL()) return false;
  if (cacheWebGL !== null) return cacheWebGL;
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl');
    cacheWebGL = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    cacheWebGL = false;
  }
  return cacheWebGL;
}

/** true si el usuario pidió reducir el movimiento (prefers-reduced-motion: reduce). */
export function prefersReducedMotion() {
  try {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  } catch {
    return false;
  }
}
