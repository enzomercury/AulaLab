/**
 * Después de publicar una versión, una pestaña abierta (o guardada por la PWA) puede pedir archivos que ya no existen.
 * En ese caso se actualiza el service worker y se recarga una sola vez; si vuelve a fallar, el error se muestra.
 */
const CLAVE = 'aulalab-recarga', ESPERA = 60_000;
async function actualizar() {
  const r = await navigator.serviceWorker?.getRegistration(); if (!r) return;
  await r.update(); const n = r.installing ?? r.waiting;
  if (n && n.state !== 'activated') await new Promise<void>(ok => n.addEventListener('statechange', () => { if (n.state === 'activated' || n.state === 'redundant') ok(); }));
}
export function recuperarVersion() {
  window.addEventListener('vite:preloadError', () => {
    if (!navigator.onLine || Date.now() - Number(sessionStorage.getItem(CLAVE) ?? 0) < ESPERA) return;
    sessionStorage.setItem(CLAVE, String(Date.now()));
    Promise.race([actualizar().catch(() => {}), new Promise(ok => setTimeout(ok, 8000))]).then(() => location.reload());
  });
}
