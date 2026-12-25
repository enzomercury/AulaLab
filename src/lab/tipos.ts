import type { ReactElement } from 'react';
export type Vars = Record<string, any>;
export type Grado = '7' | '8' | '9' | 'E1' | 'E2' | 'E3';
export type Area = 'quimica' | 'fisica' | 'biologia' | 'general';
interface Base { k: string; l: string; ayuda?: string; si?: (v: Vars) => boolean }
export type Control =
  | Base & { t: 'num'; min: number; max: number; paso: number; u?: string; def: number; /** Botones para sumar cantidades fijas. */ saltos?: [string, number][] }
  | Base & { t: 'op'; ops: [string, string][]; def: string }
  | Base & { t: 'si'; def: boolean };
/** `res`: resolución del instrumento. `ruido`: desvío típico de la medición (misma unidad). */
export interface Lectura { k: string; l: string; u?: string; res?: number; ruido?: number; oculta?: boolean }
export type Fila = Record<string, any>;
export interface Ctx { v: Vars; t: number; filas: Fila[] }
export interface Paso { t: string; ok?: (c: Ctx) => boolean }
export interface EscenaProps { v: Vars; t: number; c: Record<string, any>; set: (k: string, x: any) => void; andando: boolean }
export interface Experimento {
  id: string; titulo: string; area: Area; grados: Grado[]; caracter: 'programa' | 'complementario'; tema: string;
  pregunta: string; conceptos: string[]; instrumentos: string[]; materiales?: string[];
  modelo: string; limites: string[]; seguridad?: string; fuentes: string[];
  controles: Control[];
  /** Si existe, el fenómeno evoluciona: `max` en unidades de simulación, `vel` = unidades por segundo real. */
  tiempo?: { max: (v: Vars) => number; vel: (v: Vars) => number; u: string };
  /** Controles que no reinician el tiempo al cambiar (`true`: ninguno lo reinicia, para fenómenos estacionarios). */
  continuo?: true | string[];
  /** Modelo científico puro: sin interfaz, comprobado en tests/modelos.test.ts. */
  calc: (v: Vars, t: number) => Record<string, any>;
  lecturas: Lectura[];
  /** Ejes sugeridos. Se omite si el fenómeno no se estudia con un gráfico. */
  grafico?: { x: string; y: string; recta?: boolean };
  Escena: (p: EscenaProps) => ReactElement;
  guia: Paso[];
  reto: { q: string; ops: string[]; ok: number; porque: string };
}
export const filas = (n: number) => (c: Ctx) => c.filas.length >= n;
export const distintos = (k: string, n: number) => (c: Ctx) => new Set(c.filas.map(f => f[k])).size >= n;
export const NOMBRE_GRADO: Record<string, string> = { '7': '7.º', '8': '8.º', '9': '9.º', E1: '1.º EMS', E2: '2.º EMS', E3: '3.º EMS', otro: 'Otro' };
export const NOMBRE_AREA: Record<Area, string> = { quimica: 'Química y materia', fisica: 'Física', biologia: 'Biología', general: 'Tierra, cielo y energía' };
export const G = 9.8;
export const lim = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
export const num = (x: any, d = 2) => typeof x === 'number' && isFinite(x) ? x.toLocaleString('es-UY', { maximumFractionDigits: d }) : x === undefined || x === null || (typeof x === 'number') ? '—' : String(x);
export const decimales = (res = 0.01) => Math.max(0, Math.min(6, Math.ceil(-Math.log10(res) - 1e-9)));
export const redondear = (x: number, res = 0.01) => Number((Math.round(x / res) * res).toFixed(decimales(res)));
export const lectura = (x: any, res = 0.01) => typeof x === 'number' ? (isFinite(x) ? redondear(x, res).toLocaleString('es-UY', { minimumFractionDigits: decimales(res), maximumFractionDigits: decimales(res) }) : '—') : String(x ?? '—');
export const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
export const inicial = (e: Experimento): Vars => Object.fromEntries(e.controles.map(c => [c.k, c.def]));

/** Una medición: variables, tiempo y lecturas con la variación propia del instrumento. La usan la versión 2D y la 3D. */
export const medir = (e: Experimento, v: Vars, t: number, c: Record<string, any>): Fila => {
  const f: Fila = {}; for (const q of e.controles) if (!q.si || q.si(v)) f[q.k] = v[q.k];
  if (e.tiempo) f.t = redondear(t, 0.01);
  for (const l of e.lecturas) { const z = c[l.k]; f[l.k] = typeof z === 'number' && isFinite(z) ? redondear(z + (l.ruido ? gauss() * l.ruido : 0), l.res ?? 0.01) : typeof z === 'number' ? '—' : z; }
  return f;
};
/** Ajusta un valor numérico al rango y al paso de su control. */
export const ajustar = (e: Experimento, k: string, val: any) => { const c = e.controles.find(q => q.k === k); return c?.t === 'num' ? redondear(Math.min(c.max, Math.max(c.min, val)), c.paso) : val; };
export const reinicia = (e: Experimento, k: string) => !!e.tiempo && !(e.continuo === true || e.continuo?.includes(k));
