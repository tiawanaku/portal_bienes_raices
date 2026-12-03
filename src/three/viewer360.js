// STUB temporal (Dev 1). Firma real según adenda A-1.
export function createViewer360(container, { panorama } = {}) {
  container.innerHTML = `<div style="padding:2rem;text-align:center">Vista 360° · ${panorama?.titulo ?? ''}</div>`;
  return { setPanorama() {}, dispose() { container.innerHTML = ''; } };
}
