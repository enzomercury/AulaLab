/** Instrumentos dibujados en SVG. Coordenadas de escena: 640 × 360; la mesada está en y = 310. */
import type { ReactNode } from 'react';
import { lectura } from './tipos';
export const MESA = 310;
const V = { fill: 'var(--vidrio)', stroke: 'var(--trazo)', strokeWidth: 2.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
export const AGUA = '#5aa9dd';

export const Escenario = ({ children, mesa = true, titulo, cielo }: { children: ReactNode; mesa?: boolean; titulo: string; cielo?: string }) =>
  <svg viewBox="0 0 640 360" className="escena" role="img" aria-label={titulo}>
    {cielo && <rect width="640" height="360" fill={cielo} />}
    {children}
    {mesa && <g><rect x="0" y={MESA} width="640" height="50" fill="var(--mesada)" /><rect x="0" y={MESA} width="640" height="5" fill="var(--mesada-borde)" /></g>}
  </svg>;

export const T = ({ x, y, children, s = 13, a = 'middle', w = 500, c = 'var(--tinta)', mono }: { x: number; y: number; children: ReactNode; s?: number; a?: 'start' | 'middle' | 'end'; w?: number; c?: string; mono?: boolean }) =>
  <text x={x} y={y} fontSize={s} textAnchor={a} fontWeight={w} fill={c} style={mono ? { fontFamily: 'var(--mono)' } : undefined}>{children}</text>;

export const Pantalla = ({ x, y, w = 92, valor, u, l }: { x: number; y: number; w?: number; valor: string; u?: string; l?: string }) =>
  <g>{l && <T x={x + w / 2} y={y - 6} s={12} c="var(--tinta-2)">{l}</T>}
    <rect x={x} y={y} width={w} height="28" rx="4" fill="#13232e" stroke="var(--trazo)" strokeWidth="1.500" />
    <text x={x + w - 8} y={y + 19} fontSize="15" textAnchor="end" fill="#bff3d4" style={{ fontFamily: 'var(--mono)' }}>{valor}{u ? ' ' + u : ''}</text></g>;

export const Vaso = ({ x, y = MESA, w = 90, h = 100, n = 0.6, color = AGUA, children, op = 0.75 }: { x: number; y?: number; w?: number; h?: number; n?: number; color?: string; children?: ReactNode; op?: number }) =>
  <g><path d={`M${x} ${y - h}v${h - 8}q0 8 8 8h${w - 16}q8 0 8 -8v${-(h - 8)}`} {...V} />
    {n > 0 && <path d={`M${x + 2} ${y - n * (h - 6)}v${Math.max(0, n * (h - 6) - 8)}q0 6 6 6h${w - 16}q6 0 6 -6v${-Math.max(0, n * (h - 6) - 8)}z`} fill={color} opacity={op} />}
    {children}
    <path d={`M${x - 4} ${y - h - 2}l4 2M${x + w} ${y - h}l4 -2`} {...V} />
    {[0.25, 0.5, 0.75].map(f => <path key={f} d={`M${x + w - 14} ${y - f * (h - 6)}h10`} stroke="var(--trazo)" strokeWidth="1.500" />)}</g>;

export const Erlen = ({ x, y = MESA, s = 1, n = 0.4, color = AGUA, children }: { x: number; y?: number; s?: number; n?: number; color?: string; children?: ReactNode }) => {
  const H = 62, yl = -n * H, half = 42 - (n * H) * 0.5;
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-11 -100v32L-42 -8q-4 8 5 8h74q9 0 5 -8L11 -68v-32" {...V} />
    {n > 0 && <path d={`M${-half} ${yl}L-40 -7q-3 5 4 5h72q7 0 4 -5L${half} ${yl}z`} fill={color} opacity="0.800" />}
    {children}<path d="M-15 -100h30" {...V} /></g>;
};

export const Probeta = ({ x, y = MESA, w = 44, h = 200, max = 100, vol, color = AGUA, div = 10, children }: { x: number; y?: number; w?: number; h?: number; max?: number; vol: number; color?: string; div?: number; children?: ReactNode }) => {
  const e = (h - 20) / max, b = y - 8;
  return <g><path d={`M${x - 14} ${y}h${w + 28}M${x} ${y - h}V${b}h${w}V${y - h}`} {...V} />
    <rect x={x + 2} y={b - vol * e} width={w - 4} height={vol * e} fill={color} opacity="0.750" />
    {vol > 0 && <path d={`M${x + 2} ${b - vol * e - 3}q${w / 2 - 2} 6 ${w - 4} 0`} fill={color} opacity="0.900" />}
    {children}
    {Array.from({ length: Math.floor(max / div) * 2 + 1 }, (_, i) => i * div / 2).map((v, i) => <g key={v}><path d={`M${x} ${b - v * e}h${i % 2 ? 8 : 14}`} stroke="var(--trazo)" strokeWidth="1.300" />
      {i % 2 === 0 && i > 0 && <T x={x - 6} y={b - v * e + 4} s={11} a="end">{v}</T>}</g>)}
    <T x={x + w / 2} y={y - h - 8} s={11} c="var(--tinta-2)">mL</T></g>;
};

export const Termometro = ({ x, y, h = 150, t, min = -10, max = 110 }: { x: number; y: number; h?: number; t: number; min?: number; max?: number }) => {
  const f = Math.min(1, Math.max(0, (t - min) / (max - min))), L = h - 22;
  return <g><rect x={x - 5} y={y - h} width="10" height={h - 6} rx="5" {...V} fill="var(--papel)" /><circle cx={x} cy={y - 8} r="8" fill="#d3263f" stroke="var(--trazo)" strokeWidth="2" />
    <rect x={x - 2} y={y - 14 - f * L} width="4" height={f * L + 4} fill="#d3263f" />
    {[0, 0.25, 0.5, 0.75, 1].map(k => <path key={k} d={`M${x + 5} ${y - 14 - k * L}h5`} stroke="var(--trazo)" strokeWidth="1.300" />)}</g>;
};

export const Balanza = ({ x, y = MESA, w = 130, valor, u = 'g', children }: { x: number; y?: number; w?: number; valor: string; u?: string; children?: ReactNode }) =>
  <g><rect x={x + 10} y={y - 52} width={w - 20} height="6" rx="3" fill="var(--metal)" stroke="var(--trazo)" strokeWidth="1.500" /><rect x={x + w / 2 - 8} y={y - 46} width="16" height="8" fill="var(--metal-2)" />
    <path d={`M${x} ${y}l8 -38h${w - 16}l8 38z`} fill="var(--metal)" stroke="var(--trazo)" strokeWidth="2" /><Pantalla x={x + 16} y={y - 33} w={w - 32} valor={valor} u={u} />
    <g transform={`translate(${x + w / 2} ${y - 52})`}>{children}</g></g>;

export const Mechero = ({ x, y = MESA, on = true, p = 1 }: { x: number; y?: number; on?: boolean; p?: number }) =>
  <g><path d={`M${x - 26} ${y}h52l-8 -9h-36z`} fill="var(--metal-2)" stroke="var(--trazo)" strokeWidth="2" /><rect x={x - 6} y={y - 48} width="12" height="40" fill="var(--metal)" stroke="var(--trazo)" strokeWidth="2" />
    {on && <g className="llama" style={{ transformOrigin: `${x}px ${y - 48}px` }}><path d={`M${x - 9} ${y - 49}q-4 ${-16 * p} 9 ${-36 * p}q13 ${20 * p} 9 ${36 * p}z`} fill="#4aa3ff" opacity="0.800" /><path d={`M${x - 4} ${y - 49}q-1 ${-8 * p} 4 ${-18 * p}q5 ${10 * p} 4 ${18 * p}z`} fill="#d6f0ff" /></g>}</g>;
export const Tripode = ({ x, y = MESA, w = 110, h = 92 }: { x: number; y?: number; w?: number; h?: number }) =>
  <path d={`M${x - w / 2} ${y - h}h${w}M${x - w / 2 + 8} ${y - h}l-12 ${h}M${x + w / 2 - 8} ${y - h}l12 ${h}`} fill="none" stroke="var(--metal-3)" strokeWidth="4" strokeLinecap="round" />;
export const Soporte = ({ x, y = MESA, h = 250, brazo = 90, yb }: { x: number; y?: number; h?: number; brazo?: number; yb?: number }) =>
  <g stroke="var(--metal-3)" strokeWidth="5" strokeLinecap="round"><path d={`M${x} ${y - 4}V${y - h}`} /><path d={`M${x - 30} ${y - 3}h70`} strokeWidth="7" />{brazo !== 0 && <path d={`M${x} ${yb ?? y - h + 14}h${brazo}`} />}</g>;

export const Flecha = ({ x1, y1, x2, y2, c = 'var(--sulfato)', l, g = 3.5, lx, ly }: { x1: number; y1: number; x2: number; y2: number; c?: string; l?: string; g?: number; lx?: number; ly?: number }) => {
  const d = Math.hypot(x2 - x1, y2 - y1); if (d < 3) return null;
  const a = Math.atan2(y2 - y1, x2 - x1), k = Math.min(11, d * 0.6), p = (s: number) => `${x2 - k * Math.cos(a + s)} ${y2 - k * Math.sin(a + s)}`;
  return <g><path d={`M${x1} ${y1}L${x2 - k * 0.7 * Math.cos(a)} ${y2 - k * 0.7 * Math.sin(a)}`} stroke={c} strokeWidth={g} /><path d={`M${x2} ${y2}L${p(0.45)}L${p(-0.45)}z`} fill={c} />
    {l && <T x={lx ?? x2 + 8 * Math.cos(a)} y={ly ?? y2 + (Math.sin(a) > 0.3 ? 16 : -7)} s={13} w={700} c="var(--tinta)">{l}</T>}</g>;
};
export const Regla = ({ x, y, w, max, u = 'cm', paso = 10 }: { x: number; y: number; w: number; max: number; u?: string; paso?: number }) =>
  <g><rect x={x - 6} y={y} width={w + 12} height="24" rx="2" fill="#f3d98b" stroke="#a9873a" strokeWidth="1.500" />
    {Array.from({ length: Math.floor(max / paso) * 2 + 1 }, (_, i) => i * paso / 2).map((v, i) => <g key={v}><path d={`M${x + v / max * w} ${y}v${i % 2 ? 5 : 9}`} stroke="#4c3b10" strokeWidth="1.200" />{i % 2 === 0 && <T x={x + v / max * w} y={y + 20} s={10} c="#4c3b10">{v}{v === 0 ? ' ' + u : ''}</T>}</g>)}</g>;
export const Reloj = ({ x, y, t, u = 's', res = 0.01 }: { x: number; y: number; t: number; u?: string; res?: number }) => <Pantalla x={x} y={y} w={104} valor={lectura(t, res)} u={u} l="cronómetro" />;
/** Agarre arrastrable: el valor también se cambia con los controles (alternativa accesible). */
export const Arrastre = ({ children, alMover }: { children: ReactNode; alMover: (x: number, y: number) => void }) =>
  <g className="arrastre" onPointerDown={e => (e.currentTarget as any).setPointerCapture(e.pointerId)} onPointerMove={e => {
    if (!(e.currentTarget as any).hasPointerCapture(e.pointerId)) return;
    const s = e.currentTarget.ownerSVGElement!, p = new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM()!.inverse()); alMover(p.x, p.y);
  }}>{children}</g>;
/** Pseudoazar estable para dibujar granos y partículas sin parpadeos. */
export const azar = (i: number) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
