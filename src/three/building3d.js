// STUB temporal (Dev 1). Firma real según adenda A-2.
export function createBuilding3D(container) {
  container.innerHTML = '<div style="padding:2rem;text-align:center">Edificio 3D</div>';
  return { setFiltro() {}, dispose() { container.innerHTML = ''; } };
}
