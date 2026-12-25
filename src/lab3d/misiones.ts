/** Misiones de cada sala. Se cumplen por el resultado del modelo, sostenido un segundo: pasar de largo no alcanza. */
import type { Vars } from '../lab/tipos';
export interface Mision { id: string; est: string; t: string; pista: string; ok: (v: Vars, c: Record<string, any>, t: number) => boolean }
export const MISIONES: Mision[] = [
  { id: 'q-iman', est: 'imantacion', t: 'Rescatá más del 95 % del hierro', pista: 'La altura y el tipo de imán importan. Después arrastralo por toda la bandeja.', ok: (_, c) => c.por > 95 },
  { id: 'q-aceite', est: 'decantacion', t: 'Sacá al menos 72 mL de agua sin que pase aceite', pista: 'Tocá el embudo para que repose. Cuando veas dos capas, tocá la llave, y cerrala a tiempo.', ok: (v, c) => v.mez === 'aceite' && c.agua >= 72 && c.pur >= 98 },
  { id: 'q-yerba', est: 'tamizacion', t: 'Sacale el palo a la yerba', pista: 'Sacudí el tamiz de un lado al otro hasta que arriba quede solo palo.', ok: (v, c) => v.mez === 'yerba' && c.arr === 'palo' },
  { id: 'q-titula', est: 'titulacion', t: 'Cerrá la bureta justo cuando cambia el color (±0,5 mL)', pista: 'Cerca del cambio, agregá de a poco con el botón + del panel.', ok: v => Math.abs(v.Vb - Number(v.inc) * 250) <= 0.5 },
  { id: 'q-gas', est: 'gases', t: 'Llevá el gas a 300 kPa o más', pista: 'Tenés tres caminos: menos volumen, más temperatura o más gas.', ok: (_, c) => c.P >= 300 },
  { id: 'f-luz2', est: 'laberinto-luz', t: 'Llevá el láser al blanco con dos espejos', pista: 'Tocá el láser para cambiar de nivel y arrastrá cada espejo para girarlo.', ok: (v, c) => v.n === '2' && c.gano },
  { id: 'f-luz3', est: 'laberinto-luz', t: 'Resolvé el laberinto de tres espejos', pista: 'Andá de a uno: primero que el rayo llegue al espejo 2, después al 3.', ok: (v, c) => v.n === '3' && c.gano },
  { id: 'f-pendulo', est: 'pendulo', t: 'Armá un péndulo que tarde 1,5 s en ir y volver', pista: 'Probá qué cambia el período: ¿la masa, la amplitud o el largo?', ok: (_, c) => Math.abs(c.P - 1.5) <= 0.06 },
  { id: 'f-circuito', est: 'serie-paralelo', t: 'Que una lámpara siga prendida aunque la otra se queme', pista: 'Tocá la pila para cambiar la conexión y la lámpara 2 para quemarla.', ok: (v, c) => v.q === 'no' && c.I1 > 0 },
  { id: 'f-luna', est: 'fases-luna', t: 'Poné la Luna llena', pista: 'La Tierra tiene que quedar entre el Sol y la Luna.', ok: (_, c) => c.fase === 'luna llena' },
  { id: 'f-empuje', est: 'empuje-arquimedes', t: 'Hacé flotar un cuerpo por sí solo', pista: 'Elegí un material menos denso que el líquido y bajalo hasta que el dinamómetro marque cero.', ok: (_, c) => c.D < 0.005 },
  { id: 'b-peces', est: 'pecera', t: 'Salvá la pecera: 8 peces o más, 48 horas, sin bajar de 5 mg/L al final', pista: 'Mirá qué gasta oxígeno y qué lo repone. Tocá la pecera para que pase el tiempo.', ok: (v, c, t) => v.pe >= 8 && t >= 47.9 && c.O >= 5 },
  { id: 'b-natural', est: 'pecera', t: 'Lográ lo mismo con 6 peces y sin aireador', pista: 'Las plantas ayudan de día y gastan de noche. Cuidado con la comida que sobra.', ok: (v, c, t) => v.pe >= 6 && !v.aire && t >= 47.9 && c.O >= 5 },
  { id: 'b-arana', est: 'terrario', t: 'Cuidá a la araña 90 días: que termine entre 9,5 y 11 g, con 15 grillos o menos', pista: 'Si le das de más, rechaza la comida. Cambiá cada cuántos días le das un grillo.', ok: (_, c, t) => t >= 90 && c.m >= 9.5 && c.m <= 11 && c.ofr <= 15 },
  { id: 'b-llena', est: 'terrario', t: 'Hacé que la araña no quiera más comida', pista: 'Soltá grillos muy seguido.', ok: (_, c) => c.rech > 0 },
  { id: 'b-foco', est: 'microscopio-optico', t: 'Enfocá un preparado a 400×', pista: 'Empezá en 4×. El enfoque queda casi en el mismo lugar al pasar a 10× y a 40×.', ok: (v, c) => v.ob === '40' && c.ve },
  { id: 'b-boca', est: 'microscopio-optico', t: 'Encontrá las células de la boca', pista: 'Cambiá el preparado y volvé a enfocar.', ok: (v, c) => v.mu === 'boca' && c.ve },
  { id: 'b-burbujas', est: 'fotosintesis', t: 'Hacé que la elodea largue 40 burbujas por minuto', pista: 'Acercá la lámpara. Si no alcanza, buscá qué otra cosa le falta.', ok: (_, c) => c.r >= 40 },
];
const K = 'aulalab-misiones';
export const cumplidas = (): string[] => { try { const x = JSON.parse(localStorage.getItem(K) ?? '[]'); return Array.isArray(x) ? x : []; } catch { return []; } };
export const guardarCumplidas = (l: string[]) => { try { localStorage.setItem(K, JSON.stringify(l)); } catch { /* sin almacenamiento: se pierde al salir */ } };
