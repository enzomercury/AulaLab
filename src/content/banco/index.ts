/** Actividades listas a partir de los experimentos. Son un punto de partida: el docente saca, cambia o agrega lo que quiera. */
import { porId } from '../../lab/catalogo';
import type { Actividad, Pregunta } from '../../lib/tipos';
import { FISICA } from './fisica';
import { MATERIA } from './materia';
export const BANCO = { ...MATERIA, ...FISICA };
export interface Lista { q: Pregunta; clave?: number | boolean }
/** Orden fijo por experimento, para que la correcta no quede siempre en el mismo lugar. */
const giro = (s: string) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 3;
export function preguntas(id: string): Lista[] {
  const b = BANCO[id]; if (!b) return [];
  const g = giro(id), ops = [b[1], b[2], b[3]], op = [0, 1, 2].map(i => ops[(i + g) % 3]), k = (n: number) => `${id}-${n}`;
  return [{ q: { id: k(1), tipo: 'opcion', texto: b[0], opciones: op }, clave: op.indexOf(b[1]) }, { q: { id: k(2), tipo: 'vf', texto: b[4][0] }, clave: b[4][1] }, { q: { id: k(3), tipo: 'vf', texto: b[5][0] }, clave: b[5][1] }, { q: { id: k(4), tipo: 'abierta', texto: b[6] } }, { q: { id: k(5), tipo: 'abierta', texto: b[7] } }];
}
export const respuesta = (l: Lista) => l.q.tipo === 'opcion' ? l.q.opciones![l.clave as number] : l.q.tipo === 'vf' ? (l.clave ? 'Verdadero' : 'Falso') : '';
export function propuesta(id: string): Partial<Actividad> {
  const e = porId(id)!;
  return { kind: 'experimento', experiment_id: id, title: e.titulo, instructions: `**${e.pregunta}**\n\n1. Antes de empezar, escribí qué creés que va a pasar.\n2. Abrí el experimento con el botón de abajo y seguí la guía.\n3. Registrá tus mediciones y guardá el informe en tu cuaderno: se une solo a esta entrega.\n4. Volvé acá y respondé las preguntas con lo que viste y mediste.`,
    criteria: 'Se tiene en cuenta que registres tus datos con sus unidades, que respondas usando lo que mediste y que expliques con tus palabras.' };
}
