/** Devuelve el enlace solo si es http(s) y absoluto; si no (javascript:, data:, mailto:, relativo…), undefined.
 *  Así ningún enlace guardado en la base puede ejecutar código al abrirlo. */
export const urlSegura = (u?: string | null): string | undefined => {
  if (!u) return undefined;
  try { const p = new URL(u).protocol; return p === 'http:' || p === 'https:' ? u : undefined; }
  catch { return undefined; }
};
