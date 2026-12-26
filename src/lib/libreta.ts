import type { Actividad, Entrega } from './tipos';
export interface Valor { done: boolean | null; score: number | null }
/** Mes de la libreta (3 a 12): el de la entrega o, si no hay fecha, el de creación. Enero y febrero van a marzo. */
export const mesDe = (a: Pick<Actividad, 'due_at' | 'created_at'>) => Math.max(3, new Date(a.due_at ?? a.created_at).getMonth() + 1);
/** Puntaje llevado a la escala de 1 a 10, en proporción. */
export const aDiez = (s: number, max: number) => Math.min(10, Math.max(1, Math.round(s / max * 10)));
export const deEntrega = (a: Pick<Actividad, 'due_at' | 'max_score'>, e?: Pick<Entrega, 'status' | 'score'>, ahora = Date.now()): Valor => e ? { done: true, score: e.status === 'corregida' && e.score !== null ? aDiez(Number(e.score), Number(a.max_score)) : null } : { done: a.due_at && +new Date(a.due_at) < ahora ? false : null, score: null };
/** Insuficiente en la escala uruguaya de 1 a 10: de 1 a 4. Un promedio se redondea antes de decidir. */
export const baja = (n: number | null) => n !== null && Math.round(n) <= 4;
/** Solo promedia lo que tiene nota: «no hizo» no cuenta como un 1. */
export const promedio = (l: (number | null)[]) => { const n = l.filter((x): x is number => x !== null); return n.length ? n.reduce((a, b) => a + b, 0) / n.length : null; };
