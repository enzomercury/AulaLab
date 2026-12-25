/** Esquemas propios de las fichas. `sim:id?var=valor&t=tiempo` muestra la escena real de un experimento. */
import { CATALOGO } from '../../../lab/catalogo';
import { inicial } from '../../../lab/tipos';
import { F1 } from './fisica1';
import { F2 } from './fisica2';
import { Q1 } from './quimica1';
import { Q2 } from './quimica2';
export const DIBUJOS = { ...F1, ...F2, ...Q1, ...Q2 };
export function simulacion(d: string) {
  const u = new URL(d), e = CATALOGO.find(x => x.id === u.pathname); if (!e) return null;
  const v = inicial(e); let t = 0;
  u.searchParams.forEach((z, k) => { if (k === 't') t = Number(z); else v[k] = typeof v[k] === 'number' ? Number(z) : typeof v[k] === 'boolean' ? z === 'si' : z; });
  return { e, v, t };
}
export function Dibujo({ d, titulo }: { d: string; titulo: string }) {
  if (d.startsWith('sim:')) { const s = simulacion(d); return s ? <div className="dib-recurso" inert><s.e.Escena v={s.v} t={s.t} c={s.e.calc(s.v, s.t)} set={() => {}} andando={false} /></div> : null; }
  const f = DIBUJOS[d]; return f ? <svg className="dib-recurso" viewBox="0 0 640 360" role="img" aria-label={titulo}>{f()}</svg> : null;
}
