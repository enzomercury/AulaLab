import type { Control, Vars } from '../tipos';
export const N = (k: string, l: string, min: number, max: number, paso: number, def: number, u = '', si?: (v: Vars) => boolean): Control => ({ t: 'num', k, l, min, max, paso, def, u, si });
export const O = (k: string, l: string, ops: [string, string][], def = ops[0][0], si?: (v: Vars) => boolean): Control => ({ t: 'op', k, l, ops, def, si });
export const S = (k: string, l: string, def = false, si?: (v: Vars) => boolean): Control => ({ t: 'si', k, l, def, si });
export const mezcla = (a: string, b: string, f: number) => { const p = (s: string) => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b), k = Math.min(1, Math.max(0, f)); return '#' + A.map((x, i) => Math.round(x + (B[i] - x) * k).toString(16).padStart(2, '0')).join(''); };
