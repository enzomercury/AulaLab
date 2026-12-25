/** Catálogo único: agregar un experimento = exportarlo en un módulo de exps/ y sumarlo acá (ver docs/AGREGAR-EXPERIMENTOS.md). */
import type { Experimento } from './tipos';
import * as materia from './exps/materia';
import * as quimica from './exps/quimica';
import * as luz from './exps/luz-sonido-calor';
import * as mecanica from './exps/mecanica';
import * as elec from './exps/electricidad-ondas';
import * as cielo from './exps/tierra-cielo';
import * as tanda from './exps/medir-separar-mover';
import * as iman from './exps/iman-y-luz';
import * as vida from './exps/vida';
import * as lluvia from './exps/lluvia';
const esExp = (x: any): x is Experimento => !!x && typeof x === 'object' && 'Escena' in x && 'calc' in x;
export const CATALOGO: Experimento[] = [materia, quimica, luz, mecanica, elec, cielo, tanda, iman, vida, lluvia].flatMap(m => Object.values(m).filter(esExp));
export const porId = (id?: string | null) => CATALOGO.find(e => e.id === id);
/** Lo que falta, dicho explícitamente. No aparece como experimento disponible. */
export const PENDIENTES: { titulo: string; grados: string[]; estado: 'en desarrollo' | 'pendiente'; nota: string }[] = [
  { titulo: 'Convección en líquidos', grados: ['8', 'E3'], estado: 'pendiente', nota: 'Necesita un modelo de fluido 2D verificable.' },
  { titulo: 'Geometría molecular en 3D', grados: ['E2'], estado: 'pendiente', nota: 'Requiere un visor tridimensional liviano y accesible.' },
  { titulo: 'Modelos de sustancias orgánicas', grados: ['E1', 'E3'], estado: 'pendiente', nota: 'Química del carbono (1.º EMS) y biomoléculas (3.º EMS).' },
  { titulo: 'Calorimetría de reacción y ley de Hess', grados: ['E3'], estado: 'pendiente', nota: 'Transformaciones energéticas, Química 3.º EMS.' },
  { titulo: 'Fuerza de Lorentz', grados: ['E3'], estado: 'pendiente', nota: 'Electromagnetismo, Física 3.º EMS.' },
  { titulo: 'Diagrama HR y evolución estelar', grados: ['E1'], estado: 'pendiente', nota: 'Astronomía, 1.º EMS.' },
];
