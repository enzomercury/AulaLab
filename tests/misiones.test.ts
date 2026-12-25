import { describe, expect, it } from 'vitest';
import { porId } from '../src/lab/catalogo';
import { inicial, type Vars } from '../src/lab/tipos';
import { EN_3D } from '../src/lab3d/ids';
import { MISIONES } from '../src/lab3d/misiones';
/** Una solución posible de cada misión: [variables, tiempo]. */
const SOL: Record<string, [Vars, number?]> = {
  'q-iman': [{ iman: 'neodimio', h: 1, x: 100 }], 'q-aceite': [{ sal: 75 }, 10], 'q-yerba': [{}, 60], 'q-titula': [{ Vb: 20 }], 'q-gas': [{ V: 16 }],
  'f-luz2': [{ n: '2', a1: 126, a2: 129 }], 'f-luz3': [{ n: '3', a1: 143, a2: 159, a3: 179 }], 'f-pendulo': [{ L: 0.6 }], 'f-circuito': [{ t: 'paralelo', q: 'no' }], 'f-luna': [{ d: 15 }], 'f-empuje': [{ c: 'pino', s: 100 }],
  'b-peces': [{ pe: 8, aire: true }, 48], 'b-natural': [{ pe: 6, pl: 4, com: 2, T: 24 }, 48], 'b-arana': [{ cada: 6 }, 90], 'b-llena': [{ cada: 2 }, 60], 'b-foco': [{ ob: '40', z: 62 }], 'b-boca': [{ mu: 'boca', z: 74 }], 'b-burbujas': [{ d: 10, co2: 2, T: 28 }],
};
describe('misiones 3D', () => {
  for (const m of MISIONES) it(m.id, () => {
    expect(EN_3D).toContain(m.est); const e = porId(m.est)!, v0 = inicial(e), T = e.tiempo?.max(v0) ?? 0;
    for (const t of [0, T / 2, T]) if (m.id !== 'q-yerba') expect(m.ok(v0, e.calc(v0, t), t), `sin hacer nada, t=${t}`).toBe(false); else expect(m.ok(v0, e.calc(v0, 0), 0)).toBe(false);
    const [d, t = 0] = SOL[m.id], v = { ...v0, ...d }; for (const [k, x] of Object.entries(d)) { const q = e.controles.find(c => c.k === k)!; if (q.t === 'num') { expect(x).toBeGreaterThanOrEqual(q.min); expect(x).toBeLessThanOrEqual(q.max); } }
    expect(m.ok(v, e.calc(v, t), t), 'con la solución').toBe(true);
  });
});
