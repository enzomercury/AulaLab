import { describe, expect, it } from 'vitest';
import { agregar, estado, puede, trasvasar, VACIO, type Mezcla } from '../src/lab/mesa';
const m = (o: Record<string, number>) => ({ calor: 0, ...o }) as Mezcla;
describe('mesa de laboratorio', () => {
  it('pH de referencia', () => {
    expect(estado(m({ agua: 100 })).pH).toBeCloseTo(7, 1);
    expect(estado(m({ hcl: 100 })).pH).toBeCloseTo(1, 2); expect(estado(m({ naoh: 100 })).pH).toBeCloseTo(13, 1);
    expect(estado(m({ vinagre: 100 })).pH).toBeCloseTo(2.42, 1);        // √(Ka·c)
    expect(estado(m({ hcl: 50, naoh: 50 })).pH).toBeCloseTo(7, 1);
    expect(estado(m({ agua: 100, bicarbonato: 1 })).pH).toBeCloseTo(8.3, 0);
  });
  it('mezclar agua fría y caliente conserva la energía', () => expect(estado(m({ agua: 100, caliente: 100 })).T).toBeCloseTo(44.7, 0));
  it('ácido en exceso libera el CO₂ esperado y la masa baja en esa cantidad', () => {
    const e = estado(m({ vinagre: 100, bicarbonato: 1 })), total = 1 / 84.01;
    expect(e.co2).toBeCloseTo(total - 0.034 * 0.1, 4); expect(e.m).toBeCloseTo(100.5 + 1 - e.co2 * 44.01, 2);
  });
  it('satura y conduce según los iones', () => {
    const e = estado(m({ agua: 100, nacl: 50 })); expect(e.solido[0].g).toBeCloseTo(50 - 35.9 * 0.998, 1);
    expect(estado(m({ agua: 100, azucar: 20 })).kappa).toBeLessThan(0.01); expect(estado(m({ agua: 100, nacl: 1 })).kappa).toBeGreaterThan(15);
  });
  it('bloquea combinaciones sin validar, también al trasvasar', () => {
    expect(puede(m({ agua: 50, cuso4: 1 }), 'naoh', 5)).toBeTruthy(); expect(puede(m({ agua: 240 }), 'hcl', 25)).toBeTruthy(); expect(puede(VACIO, 'agua', 50)).toBeNull();
    expect(typeof trasvasar(m({ agua: 50, cuso4: 1 }), m({ naoh: 20 }), 10)).toBe('string');
  });
  it('trasvasar conserva la masa total', () => { const a = m({ agua: 100, nacl: 5 }), b = m({ agua: 20 }), r = trasvasar(a, b, 40) as [Mezcla, Mezcla]; expect(estado(r[0]).m + estado(r[1]).m).toBeCloseTo(estado(a).m + estado(b).m, 6); });
  it('calentar 100 g de agua con 20,9 kJ la eleva 50 °C', () => expect(estado(agregar(m({ agua: 100 }), 'calor', 100 * 0.998 * 4.18 * 50)).T).toBeCloseTo(70, 3));
});
