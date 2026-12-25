import { useMemo, useRef, useState } from 'react';
import { num } from './tipos';
export function ajuste(p: [number, number][]) {
  const n = p.length, mx = p.reduce((a, q) => a + q[0], 0) / n, my = p.reduce((a, q) => a + q[1], 0) / n;
  const sxx = p.reduce((a, q) => a + (q[0] - mx) ** 2, 0), sxy = p.reduce((a, q) => a + (q[0] - mx) * (q[1] - my), 0), syy = p.reduce((a, q) => a + (q[1] - my) ** 2, 0);
  if (n < 2 || sxx === 0) return null;
  const m = sxy / sxx; return { m, b: my - m * mx, r2: syy ? sxy * sxy / (sxx * syy) : 1 };
}
const cifras = (x: number) => Number(x.toPrecision(3)).toLocaleString('es-UY', { maximumFractionDigits: 8 });
function marcas(a: number, b: number) {
  const p = 10 ** Math.floor(Math.log10((b - a) / 4)), s = [1, 2, 5, 10].map(k => k * p).find(k => (b - a) / k <= 5.5)!, r = [];
  for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + s * 1e-6; v += s) r.push(Number(v.toPrecision(10))); return r;
}
export function Grafico({ datos, lx, ly, recta }: { datos: [any, any][]; lx: string; ly: string; recta?: boolean }) {
  const [i, setI] = useState<number | null>(null), ref = useRef<SVGSVGElement>(null);
  const p = useMemo(() => datos.filter(([x, y]) => typeof x === 'number' && typeof y === 'number' && isFinite(x) && isFinite(y)) as [number, number][], [datos]);
  if (p.length < 2) return <p className="vacio">Con dos o más mediciones numéricas aparece acá el gráfico de {ly} en función de {lx}.</p>;
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
  const rango = (v: number[]) => { let a = Math.min(...v), b = Math.max(...v); if (a > 0 && a < b * 0.7) a = 0; if (a === b) { a -= Math.abs(a) * 0.1 || 1; b += Math.abs(b) * 0.1 || 1; } const m = (b - a) * 0.06; return [a === 0 ? 0 : a - m, b + m]; };
  const [x0, x1] = rango(xs), [y0, y1] = rango(ys), X = (x: number) => 62 + (x - x0) / (x1 - x0) * 480, Y = (y: number) => 252 - (y - y0) / (y1 - y0) * 226;
  const a = recta ? ajuste(p) : null;
  const cerca = (e: React.PointerEvent) => { const s = ref.current!, q = new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM()!.inverse()); let m = 1e9, k = 0; p.forEach((z, j) => { const d = Math.hypot(X(z[0]) - q.x, Y(z[1]) - q.y); if (d < m) { m = d; k = j; } }); setI(m < 60 ? k : null); };
  return <figure className="grafico"><svg ref={ref} viewBox="0 0 560 300" role="img" aria-label={`Gráfico de ${ly} en función de ${lx}, ${p.length} puntos. Los valores están en la tabla.`} onPointerMove={cerca} onPointerLeave={() => setI(null)}>
    {marcas(y0, y1).map(v => <g key={'y' + v}><path d={`M62 ${Y(v)}H542`} stroke="var(--linea)" /><text x="54" y={Y(v) + 4} textAnchor="end">{num(v, 4)}</text></g>)}
    {marcas(x0, x1).map(v => <g key={'x' + v}><path d={`M${X(v)} 252v5`} stroke="var(--tinta-2)" /><text x={X(v)} y="270" textAnchor="middle">{num(v, 4)}</text></g>)}
    <path d="M62 252H542" stroke="var(--tinta-2)" />
    <text x="302" y="292" textAnchor="middle" className="eje">{lx}</text><text x="8" y="14" className="eje">{ly}</text>
    <clipPath id="marco"><rect x="62" y="20" width="482" height="234" /></clipPath>
    {a && <path clipPath="url(#marco)" d={`M${X(x0)} ${Y(a.m * x0 + a.b)}L${X(x1)} ${Y(a.m * x1 + a.b)}`} stroke="var(--tinta-2)" strokeWidth="2" strokeDasharray="6 5" />}
    {p.map((q, j) => <circle key={j} cx={X(q[0])} cy={Y(q[1])} r={i === j ? 7 : 5} fill="var(--sulfato)" stroke="var(--papel)" strokeWidth="2" />)}
    {i !== null && p[i] && <g pointerEvents="none" transform={`translate(${Math.min(410, X(p[i][0]) + 10)} ${Math.max(22, Y(p[i][1]) - 34)})`}><rect width="132" height="26" rx="4" fill="var(--tinta)" /><text x="66" y="17" textAnchor="middle" style={{ fill: 'var(--papel)' }}>({num(p[i][0], 3)}; {num(p[i][1], 3)})</text></g>}
  </svg>{a && <figcaption>Recta de ajuste: y = {cifras(a.m)}·x {a.b < 0 ? '−' : '+'} {cifras(Math.abs(a.b))} <span>(R² = {num(a.r2, 4)})</span></figcaption>}</figure>;
}
