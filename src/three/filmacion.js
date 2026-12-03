// STUB temporal (Dev 1). Firma real según adenda A-3.
export function createFilmacion() {
  const video = document.createElement('video');
  video.muted = true; video.playsInline = true;
  return { video, play() {}, pause() {}, dispose() {} };
}
