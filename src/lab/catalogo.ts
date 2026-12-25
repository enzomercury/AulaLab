/** Catálogo único: agregar un experimento = exportarlo en un módulo de exps/ y sumarlo acá (ver docs/AGREGAR-EXPERIMENTOS.md). */
import type { Experimento } from './tipos';
import * as materia from './exps/materia';
import * as quimica from './exps/quimica';
import * as luz from './exps/luz-sonido-calor';
import * as mecanica from './exps/mecanica';
import * as elec from './exps/electricidad-ondas';
import * as cielo from './exps/tierra-cielo';
const esExp = (x: any): x is Experimento => !!x && typeof x === 'object' && 'Escena' in x && 'calc' in x;
export const CATALOGO: Experimento[] = [materia, quimica, luz, mecanica, elec, cielo].flatMap(m => Object.values(m).filter(esExp));
export const porId = (id?: string | null) => CATALOGO.find(e => e.id === id);
/** Lo que falta, dicho explícitamente. No aparece como experimento disponible. */
export const PENDIENTES: { titulo: string; grados: string[]; estado: 'en desarrollo' | 'pendiente'; nota: string }[] = [
  { titulo: 'Espejos y formación de imágenes; periscopio', grados: ['7'], estado: 'pendiente', nota: 'Mencionado en CFQ 7.º. Requiere un trazador de rayos con dos espejos móviles.' },
  { titulo: 'Volumen de cuerpos regulares con calibre', grados: ['7'], estado: 'pendiente', nota: 'La medición por desplazamiento ya está disponible.' },
  { titulo: 'Convección en líquidos', grados: ['8', 'E3'], estado: 'pendiente', nota: 'Necesita un modelo de fluido 2D verificable.' },
  { titulo: 'Poleas y aparejos', grados: ['9'], estado: 'pendiente', nota: 'Mencionado en Física 9.º entre los mecanismos simples.' },
  { titulo: 'Decantación y tamización', grados: ['9'], estado: 'pendiente', nota: 'Completa la serie de separación de fases.' },
  { titulo: 'Movimiento circular', grados: ['E2'], estado: 'pendiente', nota: 'Contenido de Leyes de Newton, 2.º EMS.' },
  { titulo: 'Geometría molecular en 3D', grados: ['E2'], estado: 'pendiente', nota: 'Requiere un visor tridimensional liviano y accesible.' },
  { titulo: 'Modelos de sustancias orgánicas', grados: ['E1', 'E3'], estado: 'pendiente', nota: 'Química del carbono (1.º EMS) y biomoléculas (3.º EMS).' },
  { titulo: 'Calorimetría de reacción y ley de Hess', grados: ['E3'], estado: 'pendiente', nota: 'Transformaciones energéticas, Química 3.º EMS.' },
  { titulo: 'Fuerza de Lorentz', grados: ['E3'], estado: 'pendiente', nota: 'Electromagnetismo, Física 3.º EMS.' },
  { titulo: 'Diagrama HR y evolución estelar', grados: ['E1'], estado: 'pendiente', nota: 'Astronomía, 1.º EMS.' },
];
