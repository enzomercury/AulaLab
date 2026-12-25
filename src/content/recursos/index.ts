/** Índice de las fichas. Los textos de cada programa se descargan recién al abrir una de sus fichas. */
import { sinTildes } from '../../ui';
import { CURRICULO, type Nucleo, type Programa } from '../curriculo';
import type { Ficha } from './tipos';
type M = () => Promise<{ default: Ficha[] }>;
const CARGA: Record<string, M> = {
  cfq7: () => import('./cfq7'), cfq8: () => import('./cfq8'), fis9: () => import('./fis9'), qui9: () => import('./qui9'), fis10: () => import('./fis10'), qui10: () => import('./qui10'), ast10: () => import('./ast10'),
  fis11: () => import('./fis11'), qui11: () => import('./qui11'), fis12: () => import('./fis12'), fis12cv: () => import('./fis12cv'), fis12cad: () => import('./fis12cad'), qui12: () => import('./qui12'),
};
export const fichasDe = async (prog: string) => (await CARGA[prog]?.())?.default ?? [];
export const slug = (s: string) => sinTildes(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70).replace(/-$/, '');
export const rutaFicha = (p: Programa, n: Nucleo, c?: string) => `/recursos/${p.id}/${slug(n.n)}${c ? '/' + slug(c) : ''}`;
export const programa = (id = '') => CURRICULO.find(p => p.id === id);
export const nucleo = (p?: Programa, s = '') => p?.nucleos.find(n => slug(n.n) === s);
export const TOTAL_FICHAS = CURRICULO.reduce((a, p) => a + p.nucleos.reduce((b, n) => b + n.contenidos.length, 0), 0);
