/**
 * Opciones para planificar. Los contenidos salen de los programas oficiales (revisión 2026), que hablan de objetivos de enseñanza y de aprendizaje:
 * ya no traen «competencias específicas» ni «criterios de logro». El resto son sugerencias de AulaLab, salvo lo que se indica.
 */
import type { FilaPlan } from '../lib/tipos';
import { porId } from '../lab/catalogo';
import { CURRICULO, type Nucleo, type Programa } from './curriculo';
export type TipoPlan = FilaPlan['kind'];
export const TIPOS: Record<TipoPlan, { n: string; d: string }> = {
  anual: { n: 'Anual', d: 'Todo el curso: unidades, meses, objetivos y evaluación.' },
  unidad: { n: 'Por unidad', d: 'Un núcleo o unidad del programa, con su secuencia de clases.' },
  tema: { n: 'Por tema o contenido', d: 'Unas pocas clases sobre un contenido.' },
  clase: { n: 'De una clase', d: 'El día a día: inicio, desarrollo y cierre, con tiempos.' },
};
export const MESES = ['Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Setiembre', 'Octubre', 'Noviembre', 'Diciembre'];
export interface NucleoPlan { i: number; contenidos: string[]; desde: number; hasta: number }
/** Un tema que el docente suma por su cuenta, esté o no en el programa. */
export interface TemaPropio { n: string; contenidos: string[]; desde: number; hasta: number }
export interface PasoPlan { t: string; act: string; min: string }
export interface DatosPlan {
  programa: string; docente: string; centro: string; grupo: string; anio: string; horas: string; fecha: string; duracion: string;
  nucleos: NucleoPlan[]; propios: TemaPropio[]; diagnostico: string; fundamentacion: string; tarea: string; ajustes: string; notas: string;
  objetivos: string[]; estrategias: string[]; recursos: string[]; instrumentos: string[]; criterios: string[]; apoyos: string[]; competencias: string[]; bibliografia: string[]; exps: string[]; proyectos: string[]; secuencia: PasoPlan[];
}
export type ClaveLista = 'objetivos' | 'estrategias' | 'recursos' | 'instrumentos' | 'criterios' | 'apoyos' | 'competencias' | 'bibliografia';
export const programa = (id: string): Programa => CURRICULO.find(p => p.id === id) ?? CURRICULO[0];
const ASIG: Record<string, RegExp> = { cfq: /Físico-Químicas/, fisica: /^Física/, quimica: /^Química/, astronomia: /^Astronomía/ };
/** El programa que corresponde al grado y la asignatura del aula; si no hay uno exacto, el primero del grado. */
export const programaDe = (grado: string, asig: string) => { const g = CURRICULO.filter(p => p.grado === grado); return (g.find(p => ASIG[asig]?.test(p.asignatura)) ?? g[0] ?? CURRICULO[0]).id; };
type Familia = 'cfq' | 'fisica' | 'quimica' | 'astronomia';
export const familia = (id: string): Familia => id.startsWith('cfq') ? 'cfq' : id.startsWith('fis') ? 'fisica' : id.startsWith('ast') ? 'astronomia' : 'quimica';

const FUND: Record<Familia, string> = {
  cfq: 'La enseñanza de las Ciencias Físico-Químicas busca una alfabetización científica que permita comprender los fenómenos del entorno, analizarlos con sentido crítico y actuar con responsabilidad social y ambiental. El aula se piensa como un espacio de diálogo, exploración y construcción colectiva, donde los contenidos se relacionan con situaciones reales de los estudiantes.',
  fisica: 'La enseñanza de la Física busca que los estudiantes interpreten fenómenos reales con modelos, conozcan sus límites y usen datos para fundamentar lo que afirman. Se parte de situaciones cercanas y de la actividad experimental, entendida como experiencia compartida: preguntar, anticipar, medir, comparar y comunicar.',
  quimica: 'La enseñanza de la Química busca que los estudiantes expliquen las propiedades y los cambios de los materiales con modelos de partículas y con el lenguaje propio de la disciplina. No alcanza con transmitir fórmulas: la duda, el error, la indagación y el trabajo con otros son parte de aprender ciencia. Los contenidos se profundizan de a poco y en contexto.',
  astronomia: 'La enseñanza de la Astronomía propone observar el cielo del lugar, construir explicaciones con modelos y distinguir el conocimiento científico de la pseudociencia. Integra la observación, los recursos digitales y las distintas miradas culturales sobre el cielo.',
};
/** Todo lo que se va a trabajar, del programa y propio, con el mismo formato. */
export const temas = (d: DatosPlan): TemaPropio[] => [...d.nucleos.flatMap(x => { const n = programa(d.programa).nucleos[x.i]; return n ? [{ ...x, n: n.n }] : []; }), ...d.propios.filter(x => x.n.trim() || x.contenidos.length).map(x => ({ ...x, n: x.n.trim() || x.contenidos[0] }))];
const comillas = (l: { n: string }[]) => l.map(x => `«${x.n}»`).join(', ').replace(/, (?=[^,]*$)/, ' y ');
export const fundamentacion = (t: TipoPlan, d: DatosPlan) => {
  const p = programa(d.programa), todo = temas(d), n = todo.slice(0, todo.length - temas({ ...d, nucleos: [] }).length), mios = todo.slice(n.length), c = todo.flatMap(x => x.contenidos), de = `programa de ${p.asignatura} (ANEP-DGES, revisión 2026)`;
  const suma = mios.length ? `${n.length ? 'Se suma' : 'Se trabaja'} ${comillas(mios)}, por decisión docente, según los intereses y las características del grupo.` : '';
  if (t === 'anual') return `${FUND[familia(p.id)]}\n\n${[n.length && `El curso se organiza alrededor de «${p.eje}» y recorre ${n.length === 1 ? 'la unidad' : 'las unidades'} ${comillas(n)}, según el ${de}.`, suma].filter(Boolean).join(' ')}`;
  return `${n.length ? `${t === 'clase' ? 'La clase' : t === 'tema' ? 'El tema' : 'La unidad'} forma parte de ${comillas(n)}, dentro del ${de}, cuyo eje es «${p.eje}». ` : ''}${suma && suma + ' '}${c.length ? `Se trabaja: ${c.join('; ')}. ` : ''}Se parte de una pregunta sobre una situación cercana, se ponen a prueba las ideas previas con una experiencia y se construye una explicación con los datos obtenidos.`;
};
const OBJ: Record<Familia, string[]> = {
  cfq: ['Formula preguntas que se pueden investigar y anticipa una respuesta', 'Mide, registra datos con sus unidades y los organiza en tablas y gráficos', 'Explica fenómenos cotidianos con modelos sencillos', 'Trabaja con otros respetando las normas de seguridad', 'Toma decisiones sobre el ambiente y la salud con argumentos'],
  fisica: ['Describe un fenómeno e identifica las variables que intervienen', 'Usa modelos físicos y reconoce hasta dónde sirven', 'Interpreta y construye gráficos a partir de mediciones', 'Resuelve situaciones reales y evalúa si el resultado es razonable', 'Comunica resultados con vocabulario científico, unidades e incertidumbre'],
  quimica: ['Relaciona lo que se observa con lo que ocurre entre las partículas', 'Usa fórmulas y ecuaciones químicas para representar sustancias y cambios', 'Planifica y realiza experiencias con seguridad', 'Interpreta datos y saca conclusiones fundamentadas', 'Evalúa el impacto de los materiales y las reacciones en la vida cotidiana y el ambiente'],
  astronomia: ['Reconoce la organización del Universo en diferentes niveles, con modelos y representaciones adecuadas', 'Construye explicaciones cualitativas de fenómenos astronómicos, distinguiendo entre observar, investigar y modelizar', 'Planifica y realiza observaciones sencillas del cielo y comunica sus resultados', 'Analiza información de distintas fuentes y diferencia el conocimiento científico de la pseudociencia'],
};
export const objetivos = (t: TipoPlan, d: DatosPlan) => { const p = programa(d.programa), l = d.nucleos.flatMap(x => p.nucleos[x.i]?.logros ?? []); return [...new Set(t === 'anual' ? [...OBJ[familia(p.id)], ...l] : [...l, ...OBJ[familia(p.id)]])]; };
export const expsDe = (d: DatosPlan) => { const p = programa(d.programa); return [...new Set(d.nucleos.flatMap(x => p.nucleos[x.i]?.exps ?? []))].filter(porId); };

export const DIAGNOSTICO = [
  'Al comenzar se realiza una evaluación diagnóstica para conocer intereses, ideas previas y habilidades del grupo, y se ajusta esta planificación con lo que surja.',
  'El grupo participa en clase y trabaja bien en equipos. Se observan diferencias en lectura, cálculo y manejo de unidades.',
  'Es un grupo numeroso y heterogéneo. Se prevén consignas en etapas, trabajo en equipos y tiempos flexibles.',
  'Hay estudiantes con la asignatura del año anterior en proceso: se prevén actividades de acompañamiento.',
];
/** Se arman con lo elegido en la planificación, para no escribir desde cero. */
export const LISTAS: Record<Exclude<ClaveLista, 'objetivos' | 'bibliografia'>, string[]> = {
  estrategias: ['Preguntas investigables', 'Trabajo experimental en equipos', 'Laboratorio virtual con registro de datos', 'Clase demostrativa interactiva: predecir, observar y explicar', 'Resolución de problemas en contexto', 'Aprendizaje basado en proyectos', 'Estudio de casos', 'Debate con argumentos y evidencia', 'Lectura y análisis de textos o noticias científicas', 'Salida de campo o relevamiento en el barrio', 'Uso de analogías y modelos', 'Trabajo coordinado con otra asignatura'],
  recursos: ['AulaLab: experimentos virtuales', 'AulaLab: fichas y recursos', 'Laboratorio del centro', 'Materiales caseros', 'Computadoras o tabletas de Ceibal', 'Celulares de los estudiantes', 'Proyector o pantalla', 'Pizarrón', 'Material impreso', 'Libros de texto', 'Videos con subtítulos'],
  instrumentos: ['Evaluación diagnóstica', 'Registro de observación en clase', 'Informe de laboratorio', 'Cuaderno de clase o digital', 'Cuestionario breve', 'Prueba escrita', 'Presentación oral', 'Producto o proyecto', 'Rúbrica compartida antes de empezar', 'Lista de cotejo', 'Autoevaluación', 'Coevaluación', 'Preguntas de salida al final de la clase'],
  criterios: ['Explica con sus palabras y usa los conceptos trabajados', 'Registra datos completos, con unidades', 'Relaciona los datos con la conclusión', 'Interpreta tablas y gráficos', 'Resuelve problemas y justifica el procedimiento', 'Participa y colabora con su equipo', 'Cumple las normas de seguridad', 'Revisa su trabajo a partir de la devolución', 'Comunica con claridad, en forma oral o escrita'],
  apoyos: ['Presentar la información en más de un formato: texto, imagen, audio o video', 'Permitir distintas formas de mostrar lo aprendido', 'Dividir la tarea en etapas cortas', 'Dar más tiempo cuando haga falta', 'Usar materiales con buen contraste y letra grande', 'Agregar subtítulos o transcripción a videos y audios', 'Formar equipos con roles definidos', 'Ofrecer un desafío adicional', 'Coordinar con especialistas del centro', 'Prever una versión en papel para quien no tenga conexión'],
  competencias: ['Comunicación', 'Pensamiento científico', 'Pensamiento crítico', 'Pensamiento creativo', 'Pensamiento computacional', 'Metacognitiva', 'Intrapersonal', 'Iniciativa y orientación a la acción', 'Relacionamiento con los otros', 'Ciudadanía local, global y digital'],
};
const BIB: Record<Familia, string[]> = {
  cfq: ['Furman, M. (2021). Enseñar distinto. Guía para innovar sin perderse en el camino. Siglo Veintiuno.', 'Anijovich, R. y Cappelletti, G. (2017). La evaluación como oportunidad. Paidós.'],
  fisica: ['Hewitt, P. (2007). Física conceptual (10.ª ed.). Pearson.', 'Egaña, E., Berruti, M. y González, A. (2024). Interacciones, fuerzas y energía (9.ª ed.). Contexto.', 'Furman, M. (2021). Enseñar distinto. Guía para innovar sin perderse en el camino. Siglo Veintiuno.', 'Anijovich, R. y Cappelletti, G. (2017). La evaluación como oportunidad. Paidós.'],
  quimica: ['OpenStax. Química 2ed. Licencia CC BY.', 'Furman, M. (2021). Enseñar distinto. Guía para innovar sin perderse en el camino. Siglo Veintiuno.', 'Anijovich, R. y Cappelletti, G. (2017). La evaluación como oportunidad. Paidós.'],
  astronomia: ['OpenStax. Astronomy 2e. Licencia CC BY (en inglés).', 'Furman, M. (2021). Enseñar distinto. Guía para innovar sin perderse en el camino. Siglo Veintiuno.'],
};
export const citaPrograma = (id: string) => { const p = programa(id); return `ANEP-DGES (2026). Programa de ${p.asignatura}, ${({ '7': '7.º EBI', '8': '8.º EBI', '9': '9.º EBI', E1: '1.º EMS', E2: '2.º EMS', E3: '3.º EMS' } as Record<string, string>)[p.grado]}. Revisión 2026.`; };
export const bibliografia = (id: string) => [citaPrograma(id), ...BIB[familia(id)]];

/** Reparte los núcleos entre marzo y noviembre, según cuántos contenidos tiene cada uno. */
export function repartir<T extends { contenidos: string[]; desde: number; hasta: number }>(n: T[]): T[] {
  const peso = n.map(x => Math.max(1, x.contenidos.length)), tot = peso.reduce((a, b) => a + b, 0); let ac = 0;
  return n.map((x, i) => { const a = ac / tot * 9; ac += peso[i]; const b = ac / tot * 9, desde = Math.min(11, 3 + Math.floor(a + 1e-6)); return { ...x, desde, hasta: Math.max(desde, Math.min(11, 2 + Math.ceil(b - 1e-6))) }; });
}
const nuc = (n: Nucleo, i: number, todos: boolean): NucleoPlan => ({ i, contenidos: todos ? [...n.contenidos] : [], desde: 3, hasta: 11 });
export function elegirPrograma(t: TipoPlan, d: DatosPlan, id: string): DatosPlan {
  const p = programa(id), n = t === 'anual' ? repartir(p.nucleos.map((x, i) => nuc(x, i, true))) : [nuc(p.nucleos[0], 0, t === 'unidad')];
  return { ...d, programa: id, horas: p.horas, nucleos: n, objetivos: [], exps: [], secuencia: [], fundamentacion: '', bibliografia: [citaPrograma(id)] };
}
/** Vuelve a repartir el año entre las unidades del programa y los temas propios. */
export const repartirTodo = (d: DatosPlan): DatosPlan => { const k = d.nucleos.length, l = repartir<NucleoPlan | TemaPropio>([...d.nucleos, ...d.propios]); return { ...d, nucleos: l.slice(0, k) as NucleoPlan[], propios: l.slice(k) as TemaPropio[] }; };
export const alternarNucleo = (t: TipoPlan, d: DatosPlan, i: number): DatosPlan => {
  const p = programa(d.programa), esta = d.nucleos.some(x => x.i === i), n = esta ? d.nucleos.filter(x => x.i !== i) : [...d.nucleos, nuc(p.nucleos[i], i, t === 'anual' || t === 'unidad')].sort((a, b) => a.i - b.i);
  const nuevo = { ...d, nucleos: n }, quedan = new Set(expsDe(nuevo)), antes = new Set(expsDe(d)), z = { ...nuevo, exps: d.exps.filter(e => quedan.has(e) || !antes.has(e)) }; return t === 'anual' ? repartirTodo(z) : z; // lo que se sumó aparte se queda
};
export const vacio = (t: TipoPlan, base: Partial<DatosPlan>, prog: string): DatosPlan => elegirPrograma(t, { programa: prog, docente: '', centro: '', grupo: '', anio: '', horas: '', fecha: '', duracion: t === 'clase' ? '80' : '', nucleos: [], propios: [], diagnostico: '', fundamentacion: '', tarea: '', ajustes: '', notas: '', objetivos: [], estrategias: [], recursos: [], instrumentos: [], criterios: [], apoyos: [], competencias: [], bibliografia: [], exps: [], proyectos: [], secuencia: [], ...base }, prog);

/** Una secuencia de partida hecha con los contenidos y experimentos elegidos. */
export function secuenciaSugerida(t: TipoPlan, d: DatosPlan): PasoPlan[] {
  const e = d.exps.map(porId).filter(x => !!x), c = temas(d).flatMap(x => x.contenidos.length ? x.contenidos : [x.n]), p = programa(d.programa);
  if (t === 'clase') {
    const m = Math.max(30, Number(d.duracion) || 80), ini = Math.round(m * .15 / 5) * 5, fin = Math.round(m * .2 / 5) * 5, x = e[0];
    return [{ t: 'Inicio', min: String(ini), act: x ? `Presentar la pregunta «${x.pregunta}». Cada estudiante escribe qué cree que va a pasar y por qué.` : 'Presentar una situación cercana y una pregunta. Anotar las ideas previas en el pizarrón.' },
      { t: 'Desarrollo', min: String(m - ini - fin), act: x ? `En equipos, trabajar con el experimento «${x.titulo}»: cambiar una variable por vez, registrar los datos y comparar con lo que habían anticipado.` : `En equipos, trabajar ${c.length ? `sobre ${c.join(', ').toLowerCase()}` : 'con la actividad central'} y registrar lo que observan.` },
      { t: 'Cierre', min: String(fin), act: 'Puesta en común: volver a la pregunta inicial, comparar resultados y escribir una conclusión. Preguntas de salida: ¿qué aprendí?, ¿qué me queda por entender?' }];
  }
  // Cada experimento va con una sola clase; los que sobran se suman a la última de contenidos.
  const l: PasoPlan[] = [{ t: 'Clase 1', min: '', act: `Diagnóstico y presentación. Pregunta inicial${e[0] ? `: «${e[0].pregunta}»` : ''}. Relevar ideas previas y compartir objetivos y criterios de evaluación.` }];
  const cs = c.length ? c : ['Desarrollo del tema'];
  cs.forEach((x, i) => { const mios = e.filter((_, j) => Math.min(j, cs.length - 1) === i); l.push({ t: `Clase ${l.length + 1}`, min: '', act: `${x}.${mios.length ? ` Experimento${mios.length > 1 ? 's' : ''}: ${mios.map(z => `«${z.titulo}»`).join(', ')}, con registro de datos y puesta en común.` : ' Trabajo en equipos y puesta en común.'}` }); });
  const act = t === 'unidad' ? d.nucleos.map(x => p.nucleos[x.i]?.actividad).filter(Boolean).join(' ') : '';
  l.push({ t: `Clase ${l.length + 1}`, min: '', act: `${act ? `Actividad integradora: ${act} ` : 'Actividad integradora. '}Evaluación, devolución y autoevaluación.` }); return l;
}
export const tituloPlan = (t: TipoPlan, d: DatosPlan) => { const p = programa(d.programa), l = temas(d), n = l.map(x => x.n); return (t === 'anual' ? `Planificación anual de ${p.asignatura}` : t === 'unidad' ? `Unidad: ${n.join(' y ') || p.asignatura}` : `${t === 'tema' ? 'Tema' : 'Clase'}: ${l.flatMap(x => x.contenidos)[0] ?? n[0] ?? p.asignatura}`).slice(0, 200); };
