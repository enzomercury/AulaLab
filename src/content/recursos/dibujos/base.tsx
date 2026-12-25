/** Piezas para los esquemas de las fichas. Escena de 640 × 360, texto de 16 para que se lea en el teléfono y en el papel. */
import { createElement as h, type ReactNode } from 'react';
import { Flecha, T } from '../../../lab/piezas';
export const AZ = '#2f7fc1', NA = '#d9822b', VE = '#2f9e6e', RO = '#c8433a', VI = '#8557c2', AM = '#e2b93b', GR = '#8296a1', TI = 'var(--tinta)', T2 = 'var(--tinta-2)', PA = 'var(--papel)', LI = 'var(--linea)';
export type Dib = () => ReactNode;
export type Nodo = ReactNode;
export const g = (...n: ReactNode[]) => h('g', null, ...n);
export const en = (x: number, y: number, s: number, ...n: ReactNode[]) => h('g', { transform: `translate(${x} ${y}) scale(${s})` }, ...n);
export const gir = (a: number, x: number, y: number, ...n: ReactNode[]) => h('g', { transform: `rotate(${a} ${x} ${y})` }, ...n);
export const cada = <X,>(l: X[], f: (x: X, i: number) => ReactNode) => g(...l.map(f));
export const van = (n: number, f: (i: number) => ReactNode) => g(...Array.from({ length: n }, (_, i) => f(i)));
type OT = { s?: number; a?: 'start' | 'middle' | 'end'; w?: number; c?: string };
/** `v_x` se escribe con la x como subíndice. */
const sub = (r: string, s: number): any => { const p = r.split(/_(\S)/); return p.length < 2 ? r : p.map((q, i) => i % 2 ? <tspan key={i} dy={s * 0.22} fontSize={s * 0.72}>{q}</tspan> : i ? <tspan key={i} dy={-s * 0.22}>{q}</tspan> : q); };
/** Texto; con `|` se parte en renglones. */
export const t = (x: number, y: number, txt: string, o: OT = {}) => g(...txt.split('|').map((r, i) => <T x={x} y={y + i * (o.s ?? 16) * 1.22} s={o.s ?? 16} a={o.a} w={o.w} c={o.c}>{sub(r, o.s ?? 16)}</T>));
export const fl = (x1: number, y1: number, x2: number, y2: number, c = AZ, l?: string, lx?: number, ly?: number, gr = 3.5) => g(<Flecha {...{ x1, y1, x2, y2, c }} g={gr} />, l && t(lx ?? x2, ly ?? y2 - 10, l, { w: 700 }));
export const ln = (d: string, c = TI, w = 2.5, dash?: string) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" strokeLinejoin="round" />;
export const fo = (d: string, f = AZ, o = 1, c = 'none', w = 2) => <path d={d} fill={f} fillOpacity={o} stroke={c} strokeWidth={w} strokeLinejoin="round" />;
export const ci = (x: number, y: number, r: number, f = AZ, c = 'none', o = 1, w = 2) => <circle cx={x} cy={y} r={r} fill={f} fillOpacity={o} stroke={c} strokeWidth={w} />;
export const el = (x: number, y: number, rx: number, ry: number, f = 'none', c = TI, w = 2, o = 1, dash?: string) => <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={f} fillOpacity={o} stroke={c} strokeWidth={w} strokeDasharray={dash} />;
export const re = (x: number, y: number, w: number, a: number, f = AZ, c = 'none', rx = 4, o = 1, sw = 2) => <rect x={x} y={y} width={w} height={a} rx={rx} fill={f} fillOpacity={o} stroke={c} strokeWidth={sw} />;
export const caja = (x: number, y: number, w: number, a: number, txt: string, c = AZ, o: OT = {}) => { const n = txt.split('|').length, s = o.s ?? 16; return g(re(x, y, w, a, c, c, 10, 0.16), t(x + w / 2, y + a / 2 + s * 0.35 - (n - 1) * s * 0.61, txt, { w: 600, ...o })); };
export const EJ = { x: 78, y: 296, w: 500, h: 236 };
type Mk = { x: number; y: number; w: number; h: number };
/** Ejes con nombre; `xt` y `yt` son marcas [fracción, texto]. */
export const ejes = (xl: string, yl: string, xt: [number, string][] = [], yt: [number, string][] = [], m: Mk = EJ) => g(
  cada(yt, ([f, l]) => g(ln(`M${m.x} ${m.y - f * m.h}h${m.w}`, LI, 1), t(m.x - 8, m.y - f * m.h + 5, l, { s: 14, a: 'end', c: T2 }))),
  cada(xt, ([f, l]) => g(ln(`M${m.x + f * m.w} ${m.y}v5`, T2, 1.5), t(m.x + f * m.w, m.y + 20, l, { s: 14, c: T2 }))),
  ln(`M${m.x} ${m.y - m.h - 8}V${m.y}H${m.x + m.w + 10}`, T2, 2), t(m.x + m.w / 2, m.y + (xt.length ? 42 : 24), xl, { s: 15 }), t(m.x - 10, m.y - m.h - 20, yl, { s: 15, a: 'start' }));
export const cur = (f: (u: number) => number, c = AZ, o: { a?: number; b?: number; m?: Mk; w?: number; d?: string; n?: number } = {}) => { const { a = 0, b = 1, m = EJ, n = 80 } = o; return ln('M' + Array.from({ length: n + 1 }, (_, i) => { const u = a + (b - a) * i / n; return `${(m.x + u * m.w).toFixed(1)} ${(m.y - f(u) * m.h).toFixed(1)}`; }).join('L'), c, o.w ?? 3.5, o.d); };
export const px = (u: number, m: Mk = EJ) => m.x + u * m.w;
export const py = (v: number, m: Mk = EJ) => m.y - v * m.h;
/** Onda senoidal. */
export const onda = (x: number, y: number, w: number, a: number, lam: number, c = AZ, gr = 3.5, fase = 0) => ln('M' + Array.from({ length: Math.ceil(w / 3) + 1 }, (_, i) => { const p = Math.min(w, i * 3); return `${(x + p).toFixed(1)} ${(y - a * Math.sin(2 * Math.PI * p / lam + fase)).toFixed(1)}`; }).join('L'), c, gr);
const COL: Record<string, [string, number, string]> = { H: ['#f4f6f7', 13, '#13232e'], C: ['#4d5a62', 18, '#fff'], O: ['#d5453c', 17, '#fff'], N: ['#3b6fd1', 17, '#fff'], S: ['#e2b93b', 19, '#13232e'], Cl: ['#4fae62', 19, '#fff'], F: ['#7ccf8a', 16, '#13232e'], B: ['#e9a08e', 17, '#13232e'], Na: ['#8557c2', 20, '#fff'], Mg: ['#2f9e6e', 20, '#fff'], K: ['#7446b5', 22, '#fff'], X: ['#8296a1', 15, '#fff'], R: ['#d9822b', 18, '#fff'], P: ['#d9822b', 18, '#fff'] };
export const at = (e: string, x: number, y: number, k = 1, txt = true) => { const [f, r, c] = COL[e] ?? COL.X; return g(ci(x, y, r * k, f, 'var(--trazo)', 1, 1.5), txt && t(x, y + 5 * k, e === 'X' ? '' : e, { s: 14 * k, w: 700, c })); };
/** Molécula: átomos [elemento, x, y] y enlaces [i, j, orden]. */
export const mol = (x: number, y: number, a: [string, number, number][], b: [number, number, number?][], k = 1, txt = true) => g(
  cada(b, ([i, j, n = 1]) => { const [, x1, y1] = a[i], [, x2, y2] = a[j], d = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / d, ny = (x2 - x1) / d; return van(n, q => { const s = (q - (n - 1) / 2) * 7 * k; return ln(`M${x + x1 * k + nx * s} ${y + y1 * k + ny * s}L${x + x2 * k + nx * s} ${y + y2 * k + ny * s}`, 'var(--trazo)', 3.5 * k); }); }),
  cada(a, ([e, dx, dy]) => at(e, x + dx * k, y + dy * k, k, txt)));
export const H2O = (x: number, y: number, k = 1, txt = true) => mol(x, y, [['O', 0, 0], ['H', -24, 18], ['H', 24, 18]], [[0, 1], [0, 2]], k, txt);
export const O2 = (x: number, y: number, k = 1, txt = true) => mol(x, y, [['O', -17, 0], ['O', 17, 0]], [[0, 1, 2]], k, txt);
export const H2 = (x: number, y: number, k = 1, txt = true) => mol(x, y, [['H', -14, 0], ['H', 14, 0]], [[0, 1]], k, txt);
export const CO2 = (x: number, y: number, k = 1, txt = true) => mol(x, y, [['C', 0, 0], ['O', -36, 0], ['O', 36, 0]], [[0, 1, 2], [0, 2, 2]], k, txt);
/** Recipiente sencillo con líquido. */
export const vaso = (x: number, y: number, w: number, a: number, n = 0.7, c = AZ, o = 0.35) => g(fo(`M${x} ${y - a * n}h${w}V${y}H${x}z`, c, o), ln(`M${x} ${y - a}V${y}h${w}V${y - a}`, 'var(--trazo)', 3));
/** Resistencia, pila y lámpara sobre un conductor horizontal centrado en x. */
export const resi = (x: number, y: number, l = '') => g(re(x - 26, y - 11, 52, 22, PA, TI, 2, 1, 2.5), l && t(x, y - 18, l, { w: 600 }));
export const pila = (x: number, y: number, l = '') => g(re(x - 6, y - 24, 12, 48, PA), ln(`M${x - 6} ${y - 22}v44`, TI, 2.5), ln(`M${x + 6} ${y - 11}v22`, TI, 6), l && t(x, y + 42, l, { w: 600 }));
export const lamp = (x: number, y: number, brillo = 1) => g(ci(x, y, 30, AM, 'none', 0.35 * brillo), ci(x, y, 17, PA, TI, 1, 2.5), ln(`M${x - 12} ${y - 12}l24 24M${x + 12} ${y - 12}l-24 24`, TI, 2.5));
export const persona = (x: number, y: number, s = 1, c = TI) => en(x, y, s, ci(0, -58, 9, c), ln('M0 -48V-22M0 -22L-10 0M0 -22L10 0M-13 -36H13', c, 5));
export const sol = (x: number, y: number, r = 26) => g(ci(x, y, r, AM, NA, 1, 2), van(12, i => { const a = i * Math.PI / 6; return ln(`M${x + (r + 6) * Math.cos(a)} ${y + (r + 6) * Math.sin(a)}L${x + (r + 15) * Math.cos(a)} ${y + (r + 15) * Math.sin(a)}`, NA, 3); }));
export const tierra = (x: number, y: number, r = 24) => g(ci(x, y, r, AZ), fo(`M${x - r * 0.5} ${y - r * 0.6}q${r * 0.5} ${-r * 0.1} ${r * 0.5} ${r * 0.4}t${r * 0.2} ${r * 0.7}q${-r * 0.4} 0 ${-r * 0.6} ${-r * 0.4}z`, VE));
