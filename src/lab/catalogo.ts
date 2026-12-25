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
import * as moleculas from './exps/moleculas';
import * as vivos from './exps/seres-vivos';
import * as campos from './exps/fluidos-campos-estrellas';
const esExp = (x: any): x is Experimento => !!x && typeof x === 'object' && 'Escena' in x && 'calc' in x;
export const CATALOGO: Experimento[] = [materia, quimica, luz, mecanica, elec, cielo, tanda, iman, vida, lluvia, moleculas, campos, vivos].flatMap(m => Object.values(m).filter(esExp));
export const porId = (id?: string | null) => CATALOGO.find(e => e.id === id);
/** Lo que falta, dicho explícitamente. No aparece como experimento disponible. */
export const PENDIENTES: { titulo: string; grados: string[]; estado: 'en desarrollo' | 'pendiente'; nota: string }[] = [];
