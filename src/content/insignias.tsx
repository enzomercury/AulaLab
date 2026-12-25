/** Catálogo cerrado de insignias. Reconocen procesos de trabajo, no puntajes: no hay ranking ni comparación entre estudiantes. */
export interface Insignia { id: string; n: string; d: string; c: string; p: string }
export const INSIGNIAS: Insignia[] = [
  { id: 'buena-pregunta', n: 'Buena pregunta', d: 'Hizo una pregunta que abrió la discusión.', c: '#0a5fa3', p: 'M25 26a7 7 0 1 1 10.500 6c-2.400 1.400-3.500 2.700-3.500 5.500M32 43v.5' },
  { id: 'hipotesis-audaz', n: 'Hipótesis audaz', d: 'Arriesgó una explicación y la puso a prueba.', c: '#6741b8', p: 'M32 18a9.500 9.500 0 0 0-5.500 17.300V39h11v-3.700A9.500 9.500 0 0 0 32 18zM28 43.500h8' },
  { id: 'ojo-de-lince', n: 'Ojo de lince', d: 'Observó un detalle que los demás pasaron por alto.', c: '#0b6e7a', p: 'M18 31c4-6.500 8.700-9.500 14-9.500S42 24.500 46 31c-4 6.500-8.700 9.500-14 9.500S22 37.500 18 31zM32 35.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9z' },
  { id: 'medicion-precisa', n: 'Medición precisa', d: 'Midió con cuidado, con unidad e incertidumbre.', c: '#b3401c', p: 'M19 37L37 19l8 8-18 18zM24 32l3 3M28 28l4 4M32 24l3 3' },
  { id: 'datos-claros', n: 'Datos claros', d: 'Presentó tablas y gráficos fáciles de interpretar.', c: '#1b7f5c', p: 'M20 20v23h25M25 37l6-8 5 4 7-11' },
  { id: 'argumento-solido', n: 'Argumento sólido', d: 'Sostuvo su conclusión con evidencia.', c: '#3b4fa8', p: 'M32 19v24M24 43h16M20 25h24M20 25l-4 9h8zM44 25l-4 9h8z' },
  { id: 'aprendi-del-error', n: 'Aprendí del error', d: 'Revisó lo que no salió y lo volvió a intentar.', c: '#a3156b', p: 'M44 31a12 12 0 1 1-4-8.900M41 16v7h-7' },
  { id: 'trabajo-en-equipo', n: 'Trabajo en equipo', d: 'Colaboró para que el grupo llegara más lejos.', c: '#8a4b08', p: 'M25 28a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zM39 28a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zM16.500 42c.5-6 3.500-9 8.500-9 3 0 5.500 1.300 7 4 1.500-2.700 4-4 7-4 5 0 8 3 8.500 9' },
  { id: 'mano-amiga', n: 'Mano amiga', d: 'Ayudó a otra persona a entender o a resolver.', c: '#a3156b', p: 'M32 43S18 35 18 26.500a7 7 0 0 1 14-2.500 7 7 0 0 1 14 2.500C46 35 32 43 32 43z' },
  { id: 'gran-progreso', n: 'Gran progreso', d: 'Avanzó mucho respecto de donde empezó.', c: '#1b7f5c', p: 'M18 42h7v-6h7v-7h7v-7h7M38 17h8v8' },
  { id: 'laboratorio-seguro', n: 'Laboratorio seguro', d: 'Cuidó las normas y a sus compañeros al experimentar.', c: '#0b6e7a', p: 'M32 17l12 5v8c0 7-4.800 12-12 14.500C24.800 42 20 37 20 30v-8zM26 31l4 4 8-8.500' },
  { id: 'mente-creativa', n: 'Mente creativa', d: 'Encontró un camino original para resolver.', c: '#6741b8', p: 'M32 17l3.500 9.500L45 30l-9.500 3.500L32 43l-3.500-9.500L19 30l9.500-3.500zM44 17v6M41 20h6' },
];
export const insignia = (id: string) => INSIGNIAS.find(i => i.id === id);
export const Medalla = ({ id, t = 64 }: { id: string; t?: number }) => { const i = insignia(id); return i ? <svg className="medalla" width={t} height={t * 76 / 64} viewBox="0 0 64 76" aria-hidden>
  <path d="M19 50l-5 24 9-4 6 6 4-20zM45 50l5 24-9-4-6 6-4-20z" fill={i.c} opacity=".65" /><path d="M32 2l7 4.500 8.300-.4 3.700 7.400 7.200 4.100-.5 8.300L62 33l-4.300 7.100.5 8.300-7.200 4.100-3.700 7.400-8.300-.4L32 64l-7-4.500-8.300.4-3.700-7.400-7.200-4.100.5-8.300L2 33l4.300-7.100-.5-8.300 7.200-4.100 3.700-7.400 8.300.4z" fill="#ffd23f" />
  <circle cx="32" cy="32" r="22" fill={i.c} /><path d={i.p} transform="translate(32 32) scale(.86) translate(-32 -31)" fill="none" stroke="#fff" strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round" /></svg> : null; };
