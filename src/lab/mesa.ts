/** Mesa de laboratorio: modelo de disoluciones acuosas diluidas. Catálogo cerrado: lo que no está validado no se simula. */
export interface Frasco { id: string; n: string; f: string; tipo: 'liquido' | 'solido' | 'gotas'; u: 'mL' | 'g' | 'gotas'; dosis: number[]; color: string; nota?: string }
export const FRASCOS: Frasco[] = [
  { id: 'agua', n: 'Agua destilada', f: 'H₂O', tipo: 'liquido', u: 'mL', dosis: [10, 50, 100], color: '#9fd0ee' },
  { id: 'caliente', n: 'Agua a 70 °C', f: 'H₂O', tipo: 'liquido', u: 'mL', dosis: [10, 50, 100], color: '#9fd0ee', nota: 'Quema: manipular con pinza.' },
  { id: 'hcl', n: 'Ácido clorhídrico 0,1 mol/L', f: 'HCl(ac)', tipo: 'liquido', u: 'mL', dosis: [1, 5, 25], color: '#d9e6ea', nota: 'Irritante: lentes y guantes.' },
  { id: 'vinagre', n: 'Vinagre (0,83 mol/L)', f: 'CH₃COOH(ac)', tipo: 'liquido', u: 'mL', dosis: [1, 5, 25], color: '#ece3bd' },
  { id: 'naoh', n: 'Hidróxido de sodio 0,1 mol/L', f: 'NaOH(ac)', tipo: 'liquido', u: 'mL', dosis: [1, 5, 25], color: '#d9e6ea', nota: 'Irritante: lentes y guantes.' },
  { id: 'nacl', n: 'Cloruro de sodio', f: 'NaCl', tipo: 'solido', u: 'g', dosis: [1, 5, 20], color: '#ffffff' },
  { id: 'azucar', n: 'Sacarosa', f: 'C₁₂H₂₂O₁₁', tipo: 'solido', u: 'g', dosis: [1, 5, 20], color: '#fbf6ea' },
  { id: 'bicarbonato', n: 'Bicarbonato de sodio', f: 'NaHCO₃', tipo: 'solido', u: 'g', dosis: [0.5, 1, 5], color: '#ffffff' },
  { id: 'cuso4', n: 'Sulfato de cobre(II) pentahidratado', f: 'CuSO₄·5H₂O', tipo: 'solido', u: 'g', dosis: [0.5, 1, 5], color: '#1f74d1', nota: 'Nocivo y peligroso para el ambiente: juntar los residuos.' },
  { id: 'fenol', n: 'Fenolftaleína', f: 'indicador', tipo: 'gotas', u: 'gotas', dosis: [2], color: '#f3e8ee' },
  { id: 'btb', n: 'Azul de bromotimol', f: 'indicador', tipo: 'gotas', u: 'gotas', dosis: [2], color: '#3f8f5f' },
];
export type Mezcla = Record<string, number> & { calor: number };
export const VACIO: Mezcla = { calor: 0 };
const frasco = (id: string) => FRASCOS.find(f => f.id === id)!;
/** Combinaciones fuera del modelo. Se informa el motivo y no se ejecutan. */
const NO: [string, string[], string][] = [
  ['cuso4', ['naoh', 'bicarbonato', 'vinagre'], 'El cobre forma precipitados o complejos que este modelo todavía no calcula. En un laboratorio, además, ese residuo no va a la pileta.'],
  ['cuso4', ['fenol', 'btb'], 'El color del cobre taparía el del indicador: la lectura no sería confiable.'],
  ['fenol', ['btb'], 'Con dos indicadores mezclados no se puede interpretar el color. Usá un recipiente para cada uno.'],
];
export const CAPACIDAD = 250;
export function puede(m: Mezcla, id: string, q: number): string | null {
  for (const [a, bs, por] of NO) for (const b of bs) if ((id === a && m[b]) || (id === b && m[a])) return por;
  const f = frasco(id);
  if (f.tipo === 'liquido' && volumen(m) + q > CAPACIDAD) return `No entra: el vaso tiene ${CAPACIDAD} mL de capacidad.`;
  if (f.tipo === 'solido' && (m[id] ?? 0) + q > 100) return 'Más de 100 g no aporta nada al estudio: sería un desperdicio de material.';
  return null;
}
const LIQ = ['agua', 'caliente', 'hcl', 'vinagre', 'naoh'], SOL = ['nacl', 'azucar', 'bicarbonato', 'cuso4'], C = 4.18;
const DEN: Record<string, number> = { agua: 0.998, caliente: 0.978, hcl: 1, vinagre: 1.005, naoh: 1.003 };
export const volumen = (m: Mezcla) => LIQ.reduce((a, k) => a + (m[k] ?? 0), 0);
/** Solubilidad en g/100 g de agua (CRC, interpolación lineal). */
const SOLUB: Record<string, [number, number][]> = { nacl: [[0, 35.7], [20, 35.9], [60, 37.1], [100, 39.2]], azucar: [[0, 179], [20, 204], [50, 260], [80, 362], [100, 487]], bicarbonato: [[0, 6.9], [20, 9.6], [40, 12.7], [60, 16.4], [100, 23.6]], cuso4: [[0, 23.1], [20, 32], [40, 44.6], [60, 61.8], [100, 114]] };
const interp = (p: [number, number][], x: number) => { const i = p.findIndex(q => q[0] >= x); if (i <= 0) return p[i < 0 ? p.length - 1 : 0][1]; const [a, b] = [p[i - 1], p[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
const KA = 1.75e-5, K1 = 4.45e-7, K2 = 4.69e-11, KW = 1.008e-14, CO2MAX = 0.034;
export interface Estado { V: number; m: number; T: number; pH: number | null; kappa: number; co2: number; solido: { id: string; g: number }[]; color: string; op: number; notas: string[]; disuelto: Record<string, number> }
export function estado(m: Mezcla, ambiente = 20): Estado {
  const V = volumen(m), L = V / 1000, notas: string[] = [];
  const masaLiq = LIQ.reduce((a, k) => a + (m[k] ?? 0) * DEN[k], 0), masaSol = SOL.reduce((a, k) => a + (m[k] ?? 0), 0);
  if (!V) return { V, m: masaSol, T: ambiente, pH: null, kappa: 0, co2: 0, solido: SOL.filter(k => m[k]).map(k => ({ id: k, g: m[k] })), color: 'transparent', op: 0, notas: masaSol ? ['Sólido seco: sin agua, los iones no pueden moverse y no hay pH que medir.'] : [], disuelto: {} };
  const nH = (m.hcl ?? 0) * 1e-4, nOH = (m.naoh ?? 0) * 1e-4, nAc = (m.vinagre ?? 0) * 0.83e-3;
  // Neutralización: −57 kJ por mol de agua formada (ácido fuerte o débil, aproximado).
  const neutr = Math.min(nOH, nH + nAc) * 57000;
  let T = (LIQ.reduce((a, k) => a + (m[k] ?? 0) * DEN[k] * C * (k === 'caliente' ? 70 : ambiente), 0) + neutr + (m.calor ?? 0)) / (masaLiq * C);
  if (T >= 100) { T = 100; notas.push('Hierve: la energía que siga recibiendo no aumenta la temperatura.'); }
  const dis: Record<string, number> = {}, solido: Estado['solido'] = [];
  for (const k of SOL) if (m[k]) { dis[k] = Math.min(m[k], interp(SOLUB[k], T) * masaLiq / 100); }
  // Balance de cargas. El CO₂ que supera su solubilidad a 1 atm escapa.
  const Na = ((dis.nacl ?? 0) / 58.44 + nOH) / L, Cl = ((dis.nacl ?? 0) / 58.44 + nH) / L, Ac = nAc / L;
  const resolver = (CT: number) => {
    const carbon = (h: number) => { const d = 1 + K1 / h + K1 * K2 / h / h, co2 = Math.min(CT / d, CO2MAX); return { co2, h1: co2 * K1 / h, h2: co2 * K1 * K2 / h / h }; };
    let a = -1, b = 15; for (let i = 0; i < 70; i++) { const p = (a + b) / 2, h = 10 ** -p, c = carbon(h); if (h + Na + CT - KW / h - Cl - Ac * KA / (KA + h) - c.h1 - 2 * c.h2 > 0) a = p; else b = p; }
    const pH = (a + b) / 2; return { pH, ...carbon(10 ** -pH) };
  };
  // Si el ácido consume bicarbonato, el sólido sobrante sigue disolviéndose.
  let CT = (dis.bicarbonato ?? 0) / 84.01 / L, r = resolver(CT);
  if (m.bicarbonato > (dis.bicarbonato ?? 0)) { const consumido = Math.max(0, CT - r.h1 - r.h2) * L * 84.01; dis.bicarbonato = Math.min(m.bicarbonato, dis.bicarbonato + consumido); CT = dis.bicarbonato / 84.01 / L; r = resolver(CT); }
  for (const k of SOL) if (m[k] && m[k] - dis[k] > 0.005) solido.push({ id: k, g: m[k] - dis[k] });
  const co2 = Math.max(0, CT - r.co2 - r.h1 - r.h2) * L, h = 10 ** -r.pH, Cu = (dis.cuso4 ?? 0) / 249.69 / L;
  const kappa = 349.8 * h + 198 * KW / h + 50.1 * (Na + CT) + 76.3 * Cl + 40.9 * Ac * KA / (KA + h) + 44.5 * r.h1 + 138.6 * r.h2 + (107.2 + 160) * Cu;
  if (co2 > 1e-5) notas.push('Efervescencia: se desprende dióxido de carbono y la masa del sistema abierto disminuye.');
  if (solido.length) notas.push('Queda sólido sin disolver: la disolución está saturada.');
  if (neutr > 50) notas.push('Neutralización: la reacción libera energía y la temperatura sube un poco.');
  if (m.azucar && !m.nacl && kappa < 1) notas.push('La sacarosa se disuelve sin formar iones: casi no conduce.');
  let color = '#9fd0ee', op = 0.45;
  if (Cu) { color = '#1f74d1'; op = Math.min(0.9, 0.25 + Cu * 2); }
  if (m.vinagre) { color = '#e5dca9'; }
  if (m.fenol) { const f = 1 / (1 + 10 ** (9.3 - r.pH)); if (f > 0.02) { color = '#d81b74'; op = 0.2 + 0.65 * f; } }
  if (m.btb) { color = r.pH < 6 ? '#f0cf2f' : r.pH > 7.6 ? '#2368c4' : '#4b9f5b'; op = 0.6; }
  return { V, m: masaLiq + masaSol - co2 * 44.01, T, pH: Cu ? null : r.pH, kappa, co2, solido, color, op, notas, disuelto: dis };
}
export const agregar = (m: Mezcla, id: string, q: number): Mezcla => ({ ...m, [id]: (m[id] ?? 0) + q });
/** Vierte V mL de `a` en `b`; se asume mezcla homogénea y el sólido queda en `a`. Devuelve el motivo si no está permitido. */
export function trasvasar(a: Mezcla, b: Mezcla, V: number): [Mezcla, Mezcla] | string {
  const va = volumen(a), f = Math.min(1, V / va); if (!va) return 'El vaso de origen no tiene líquido.';
  const e = estado(a), na: Mezcla = { ...a }, nb: Mezcla = { ...b };
  for (const k of Object.keys(a)) { if (k === 'calor' || !a[k]) continue; const q = (e.disuelto[k] ?? a[k]) * f; const no = puede(nb, k, q); if (no) return no; na[k] = a[k] - q; nb[k] = (nb[k] ?? 0) + q; }
  na.calor = a.calor * (1 - f); nb.calor = (b.calor ?? 0) + a.calor * f; return [na, nb];
}
export const describir = (m: Mezcla) => Object.entries(m).filter(([k, q]) => k !== 'calor' && q > 0.001).map(([k, q]) => `${Number(q.toFixed(1)).toLocaleString('es-UY')} ${frasco(k).u} de ${frasco(k).n.toLowerCase()}`);
