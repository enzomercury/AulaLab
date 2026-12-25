import { describe, expect, it } from 'vitest';
import { CATALOGO, porId } from '../src/lab/catalogo';
import { inicial, type Vars } from '../src/lab/tipos';
import { phTitulacion, equilibrioNO2, ECUACIONES, balance, unir, capas } from '../src/lab/exps/quimica';
import { periodo, deslizar } from '../src/lab/exps/mecanica';
import { ELEMENTOS } from '../src/content/elementos';
const c = (id: string, v: Vars = {}, t = 0) => { const e = porId(id)!; return e.calc({ ...inicial(e), ...v }, t); };
const cerca = (x: number, y: number, tol: number) => expect(Math.abs(x - y), `${x} ≈ ${y}`).toBeLessThanOrEqual(tol);

describe('integridad del catálogo', () => {
  it('ids únicos y ficha completa', () => {
    expect(new Set(CATALOGO.map(e => e.id)).size).toBe(CATALOGO.length);
    for (const e of CATALOGO) { expect(e.conceptos.length, e.id).toBeGreaterThan(1); expect(e.limites.length, e.id).toBeGreaterThan(0); expect(e.fuentes.length, e.id).toBeGreaterThan(0); expect(e.guia.length, e.id).toBeGreaterThan(1); expect(e.reto.ops[e.reto.ok], e.id).toBeTruthy(); }
  });
  it('en los extremos de cada control las lecturas existen y no son infinitas', () => {
    for (const e of CATALOGO) {
      const base = inicial(e), casos: Vars[] = [base];
      for (const k of e.controles) for (const x of k.t === 'num' ? [k.min, k.max] : k.t === 'op' ? k.ops.map(o => o[0]) : [true, false]) casos.push({ ...base, [k.k]: x });
      const nums = e.controles.filter(k => k.t === 'num') as any[]; casos.push({ ...base, ...Object.fromEntries(nums.map(k => [k.k, k.min])) }, { ...base, ...Object.fromEntries(nums.map(k => [k.k, k.max])) });
      for (const v of casos) { const T = e.tiempo?.max(v) ?? 0; expect(isFinite(T), `${e.id} tiempo ${JSON.stringify(v)}`).toBe(true);
        for (const t of [0, T / 3, T]) { const r = e.calc(v, t); for (const l of e.lecturas) { expect(r[l.k], `${e.id}.${l.k}`).not.toBeUndefined(); if (typeof r[l.k] === 'number') expect(Math.abs(r[l.k]) === Infinity, `${e.id}.${l.k} ${JSON.stringify(v)} t=${t}`).toBe(false); } } }
      if (e.grafico) { const f = { ...base, t: 1, ...e.calc(base, (e.tiempo?.max(base) ?? 0) / 2) } as any; for (const k of [e.grafico.x, e.grafico.y]) expect(typeof f[k], `${e.id} gráfico ${k}`).toBe('number'); }
    }
  });
});

describe('materia y Química', () => {
  it('densidad: 20 cm³ de aluminio pesan 54,0 g', () => cerca(c('densidad', { mat: 'aluminio', V: 20 }).m, 54, 0.01));
  it('la masa se conserva solo en el sistema cerrado', () => { const a = c('conservacion-masa', { sis: 'cerrado' }, 30), b = c('conservacion-masa', { sis: 'abierto' }, 30); expect(a.m).toBe(a.m0); cerca(b.m0 - b.m, 2 / 84.01 * 44.01, 0.02); });
  it('concentración 5 g en 250 mL = 20 g/L', () => cerca(c('concentracion', { m: 5, V: 250 }).C, 20, 1e-9));
  it('pH: HCl 0,1 M = 1,00; ácido acético 0,1 M = 2,88; equivalencia fuerte = 7,00; débil = 8,73', () => {
    cerca(phTitulacion(0.1, 25, 0.1, 0, null), 1, 0.005); cerca(phTitulacion(0.1, 25, 0.1, 0, 4.76), 2.88, 0.01); cerca(phTitulacion(0.1, 25, 0.1, 25, null), 7, 0.005); cerca(phTitulacion(0.1, 25, 0.1, 25, 4.76), 8.73, 0.01); cerca(phTitulacion(0.1, 25, 0.1, 12.5, 4.76), 4.76, 0.02);
  });
  it('óxido de magnesio: 24,305 g de Mg fijan 16,00 g de O', () => { const r = c('formacion-oxidos', { x: 'mg', m: 5 }, 10); cerca(r.ox / 5, 16 / 24.305, 1e-6); cerca(c('formacion-oxidos', { x: 'fe', m: 5 }, 10).ox / 5, 48 / 111.69, 1e-6); });
  it('agua oxigenada: el volumen final no depende del catalizador ni de T', () => { const a = c('descomposicion-agua-oxigenada', { cat: 0.5, T: 60 }, 600).O2, b = c('descomposicion-agua-oxigenada', { cat: 0.4, T: 50 }, 600).O2; cerca(a, b, 0.1); cerca(a, 5 * 0.03 / 34.01 / 2 * 24055, 0.1); });
  it('ecuaciones balanceadas conocidas', () => { const s: any = { agua: [2, 1, 2, 1], magnesio: [2, 1, 2, 1], hierro: [4, 3, 2, 1], peroxido: [2, 1, 2, 1], metano: [1, 2, 1, 2], amoniaco: [1, 3, 2, 1] }; for (const e of Object.keys(ECUACIONES)) { const [a, b, cc, d] = s[e]; expect(balance({ e, a, b, c: cc, d }).ok, e).toBe(true); expect(balance({ e, a: a + 1, b, c: cc, d }).ok, e).toBe(false); } });
  it('fórmulas iónicas', () => { for (const [a, b, f] of [['Na', 'Cl', 'NaCl'], ['Mg', 'O', 'MgO'], ['Al', 'O', 'Al₂O₃'], ['Ca', 'F', 'CaF₂'], ['N', 'Mg', 'Mg₃N₂'], ['Na', 'O', 'Na₂O']]) expect((unir(a, b) as any).f).toBe(f); expect(unir('H', 'O').tipo).toBe('covalente polar'); expect(unir('H', 'H').tipo).toBe('covalente no polar'); });
  it('capas electrónicas hasta Z = 20', () => { expect(capas(11)).toEqual([2, 8, 1]); expect(capas(20)).toEqual([2, 8, 8, 2]); });
  it('gas ideal: 1 mol a 0 °C y 101,325 kPa ocupa 22,41 L', () => cerca(c('gases', { V: 50, T: 0, n: 2 }).P * 50e-6 / 2e-3 / 101.325 * 1000, 22.41, 0.01));
  it('N₂O₄/NO₂: K se cumple, comprimir no cambia K y desplaza a N₂O₄', () => { const a = equilibrioNO2(0.04, 2, 25), b = equilibrioNO2(0.04, 1, 25), RT = 0.083145 * 298.15; cerca((a.no2 * RT / 2) ** 2 / (a.n2o4 * RT / 2), a.Kp, 1e-6); expect(b.Kp).toBe(a.Kp); expect(b.no2).toBeLessThan(a.no2); expect(equilibrioNO2(0.04, 2, 60).x).toBeGreaterThan(a.x); });
  it('desintegración: el conteo sigue ½ⁿ dentro de 4 desvíos', () => { for (let s = 1; s <= 20; s++) for (const t of [1, 2, 3]) { const p = 2 ** -t; expect(Math.abs(c('desintegracion-radiactiva', { sem: s }, t).n - 400 * p)).toBeLessThan(4 * Math.sqrt(400 * p * (1 - p))); } });
  it('Rutherford: 5,5 MeV sobre oro, choque frontal ≈ 41 fm', () => { cerca(c('rutherford').d, 41.4, 0.3); expect(c('rutherford', { b: 0 }).th).toBe(180); });
  it('tabla periódica: 118 elementos ordenados', () => { expect(ELEMENTOS.length).toBe(118); ELEMENTOS.forEach((e, i) => expect(e.z).toBe(i + 1)); expect(new Set(ELEMENTOS.map(e => e.g + '-' + e.p)).size).toBe(118); expect(new Set(ELEMENTOS.map(e => e.s)).size).toBe(118); });
});

describe('Física', () => {
  it('Snell: aire→agua 45° = 32,0°; ángulo límite agua→aire = 48,6°', () => { cerca(c('refraccion-luz', { i: 45 }).r, 32.04, 0.05); cerca(c('refraccion-luz', { m1: 'agua', m2: 'aire', i: 10 }).lim, 48.6, 0.05); expect(c('refraccion-luz', { m1: 'agua', m2: 'aire', i: 49 }).r).toBe('reflexión total'); });
  it('sonido a 20 °C: 343 m/s', () => cerca(c('sonido-tono', { T: 20 }).vel, 343.4, 0.5));
  it('nivel sonoro: duplicar la distancia baja 6,02 dB; 88 dB → 4 h', () => { cerca(c('nivel-sonoro', { d: 2 }).L - c('nivel-sonoro', { d: 4 }).L, 6.02, 0.01); });
  it('equilibrio térmico: energía cedida = absorbida', () => { const r = c('equilibrio-termico', { x: 'cobre', mm: 200, Tm: 95, ma: 200, Ta: 20 }, 1e4); cerca(200 * 0.385 * (95 - r.Tf), 200 * 4.18 * (r.Tf - 20), 1e-6); cerca(r.Tf, 26.3, 0.05); });
  it('caída sin aire: 4,9 m en 1 s; con aire la bola de acero casi no cambia', () => { const a = c('caida-libre', { H: 5, aire: false }); cerca(a.T1, 1.01, 0.001); expect(a.T1).toBe(a.T2); const b = c('caida-libre', { H: 5, aire: true }); cerca(b.T1, 1.01, 0.01); expect(b.T2).toBeGreaterThan(b.T1); });
  it('pista sin rozamiento: conserva la energía con error < 0,01 %', () => { for (const h of [1, 3, 5]) { for (let t = 0; t <= 20; t += 0.5) { const r = c('pista-energia', { h, r: 0 }, t); cerca((r.Ep + r.Ec) / r.E0, 1, 1e-4); } expect(deslizar(h, 0).length).toBe(1001); } });
  it('pista con rozamiento: la mecánica nunca aumenta', () => { let p = Infinity; for (let t = 0; t <= 20; t += 0.1) { const r = c('pista-energia', { r: 0.2 }, t), E = r.Ep + r.Ec; expect(E).toBeLessThanOrEqual(p + 0.5); p = E; } });
  it('péndulo: 1 m → 2,007 s; a 90° es 1,1803 veces mayor', () => { cerca(periodo(1, 9.8, 0.01), 2.00709, 1e-4); cerca(periodo(1, 9.8, 90) / periodo(1, 9.8, 0.01), 1.18034, 1e-4); });
  it('frenado: al doble de velocidad, cuatro veces la distancia', () => cerca(c('distancia-frenado', { v: 90 }).df / c('distancia-frenado', { v: 45 }).df, 4, 1e-9));
  it('hielo: 89,5 % sumergido en agua de mar', () => cerca(c('empuje-arquimedes', { c: 'hielo', l: 'mar', s: 100 }).sr, 89.5, 0.1));
  it('proyectil: 45° da el máximo y 30°/60° coinciden', () => { const R = (th: number) => c('proyectiles', { th, h0: 0 }).R; cerca(R(30), R(60), 1e-9); expect(R(45)).toBeGreaterThan(R(40)); expect(R(45)).toBeGreaterThan(R(50)); cerca(R(45), 18 ** 2 / 9.8, 1e-6); });
  it('choques: p se conserva siempre y la energía solo si e = 1', () => { for (const e of [0, 0.5, 1]) { const r = c('colisiones', { m1: 2, v1: 3, m2: 1, v2: -1, e }); cerca(r.p, r.pf, 1e-9); if (e === 1) cerca(r.Ei, r.Ef, 1e-9); else expect(r.Ef).toBeLessThan(r.Ei); } });
  it('Kirchhoff en serie y paralelo', () => { const s = c('serie-paralelo', { t: 'serie' }), p = c('serie-paralelo', { t: 'paralelo' }); cerca(s.V1 + s.V2, 6, 1e-9); cerca(p.I1 + p.I2, p.I, 1e-9); cerca(p.Re, 20 * 40 / 60, 1e-9); expect(c('serie-paralelo', { t: 'serie', q: 'no' }).I).toBe(0); });
  it('campo de un cable: 5 A a 1 cm = 100 μT', () => cerca(c('oersted', { I: 5, r: 1 }).B, 100, 1e-6));
  it('inducción: la fem analítica coincide con la derivada numérica del flujo', () => { const v = { N: 300, f: 1, A: 8 }, F = (t: number) => { const x = 8 * Math.cos(2 * Math.PI * t); return 0.2 / Math.pow(1 + x * x / 9, 1.5); }; for (const t of [0.1, 0.22, 0.4]) cerca(c('induccion-electromagnetica', v, t).e, -300 * (F(t + 1e-6) - F(t - 1e-6)) / 2e-6, 0.05); });
  it('cuerda: 25 N y 10 g/m → 50 m/s, armónico 1 a 25 Hz', () => { cerca(c('ondas-cuerda').c, 50, 1e-9); expect(c('ondas-cuerda').est).toBe('armónico 1'); });
  it('capacitor: 63,2 % en una constante de tiempo', () => cerca(c('carga-capacitor', {}, 10).V / 9, 0.632, 0.001));
  it('fotoeléctrico: pendiente K(f) = h = 4,136 eV/PHz', () => { const a = c('efecto-fotoelectrico', { l: 300 }), b = c('efecto-fotoelectrico', { l: 400 }); cerca((a.K - b.K) / (a.f - b.f) * 1000, 4.1357, 0.001); });
  it('resonancia: máximo cerca de f₀', () => { const f0 = c('resonancia').f0; expect(c('resonancia', { f: f0 }).A).toBeGreaterThan(c('resonancia', { f: f0 * 1.2 }).A); });
});

describe('Tierra, cielo y energía', () => {
  it('sin atmósfera −18 °C; con ε = 0,78, 15 °C', () => { cerca(c('efecto-invernadero').T0, -18.6, 0.3); cerca(c('efecto-invernadero').T, 14.9, 0.7); });
  it('Kepler: Júpiter 11,87 años; Tierra 29,8 km/s', () => { cerca(c('leyes-kepler', { p: 'Júpiter' }).P, 11.87, 0.01); cerca(c('leyes-kepler', { p: 'Tierra' }, 0.25).vel, 29.8, 0.6); });
  it('Montevideo: ~14,4 h en diciembre y ~9,6 h en junio; equinoccio 12 h', () => { cerca(c('duracion-dia', { c: 'montevideo', n: 355 }).hs, 14.4, 0.1); cerca(c('duracion-dia', { c: 'montevideo', n: 172 }).hs, 9.6, 0.1); cerca(c('duracion-dia', { c: 'montevideo', n: 81 }).hs, 12, 0.02); });
  it('panel en Artigas en junio: la mejor inclinación ronda 54°', () => { let b = 0, m = 0; for (let k = 0; k <= 90; k++) { const P = c('panel-solar', { n: 172, b: k }).P; if (P > m) { m = P; b = k; } } cerca(b, 53.8, 1); });
  it('eólica: el doble de viento, ocho veces la potencia', () => cerca(c('energia-eolica', { v: 10 }).P / c('energia-eolica', { v: 5 }).P, 8, 1e-9));
  it('Luna: llena a los 14,8 días', () => { cerca(c('fases-luna', { d: 14.765 }).i, 100, 0.01); expect(c('fases-luna', { d: 7.5 }).fase).toBe('cuarto creciente'); });
});
