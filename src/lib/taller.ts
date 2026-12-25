/** Taller de investigación: datos, controles y guardado. Todo queda en el dispositivo; nada se envía. */
import { proyectoPorId } from '../content/proyectos';
import type { DatosCuaderno, Tabla } from './tipos';
export const TEXTOS = ['titulo', 'club', 'lugar', 'grado', 'area', 'pregunta', 'objetivo', 'hipotesis', 'indep', 'dep', 'fijas', 'materiales', 'pasos', 'observaciones', 'resultados', 'discusion', 'conclusion', 'fuentes', 'resumen'] as const;
export type Clave = (typeof TEXTOS)[number];
export type Trabajo = Record<Clave, string> & { proyecto: string; tabla: Tabla; grafico: { x: number; y: number } };
export const AREAS = ['Ciencias Naturales y Exactas', 'Tecnológica', 'Ciencias Sociales'], MAX_RESUMEN = 250;
export const nuevo = (id = ''): Trabajo => { const p = proyectoPorId(id), t = Object.fromEntries(TEXTOS.map(k => [k, ''])) as Record<Clave, string>;
  return { ...t, proyecto: p?.id ?? '', tabla: { columnas: p?.taller.columnas ?? ['Medición', 'Resultado'], filas: Array.from({ length: 4 }, () => (p?.taller.columnas ?? ['', '']).map(() => '')) }, grafico: { x: 0, y: 1 }, ...(p ? { titulo: p.t, grado: p.grados[0], area: p.area, objetivo: p.taller.objetivo, indep: p.taller.indep, dep: p.taller.dep, fijas: p.taller.fijas } : { area: AREAS[0] }) }; };
export const palabras = (s: string) => s.trim() ? s.trim().split(/\s+/).length : 0;
/** Categorías del reglamento de Ferias de Clubes de Ciencia 2026 para la educación formal. */
export const categoria = (g: string) => ['7', '8', '9'].includes(g) ? 'Churrinche' : ['E1', 'E2', 'E3'].includes(g) ? 'Chajá' : '';
export const numero = (s: string | number) => { if (typeof s === 'number') return s; const k = Number(s.trim().replace(',', '.')); return s.trim() && isFinite(k) ? k : s; };
export const conDatos = (t: Trabajo) => t.tabla.filas.filter(f => f.some(c => String(c).trim()));
export interface Control { ok: boolean; t: string; ayuda: string }
/** Controles simples por paso. Miran la forma, no si la ciencia está bien: eso lo conversa el grupo con su docente. */
export const PASOS: { id: string; t: string; ver: (t: Trabajo) => Control[] }[] = [
  { id: 'pregunta', t: 'Pregunta', ver: t => { const q = t.pregunta.trim(); return [
    { ok: /\?$/.test(q) && palabras(q) >= 5, t: 'Es una pregunta completa', ayuda: 'Escribila con signos de interrogación y nombrá qué van a estudiar.' },
    { ok: !!q && !/^¿?\s*(qué es|que es|quién|quien|cuándo se|cuando se)\b/i.test(q), t: 'No se responde solo buscando en internet', ayuda: 'Cambiá “¿Qué es…?” por “¿Cómo cambia… cuando…?” o “¿Cuánto…?”.' },
    { ok: !!t.lugar.trim(), t: 'Dice dónde o con qué se investiga', ayuda: 'Elegí un lugar o un caso concreto que puedan visitar o medir.' }]; } },
  { id: 'variables', t: 'Variables e hipótesis', ver: t => [
    { ok: !!t.indep.trim() && !!t.dep.trim(), t: 'Está claro qué cambia y qué se mide', ayuda: 'Completá las dos variables.' },
    { ok: !!t.fijas.trim(), t: 'Dice qué se mantiene igual', ayuda: 'Si cambian dos cosas a la vez, no van a saber cuál causó el resultado.' },
    { ok: palabras(t.hipotesis) >= 6 && /porque|debido|ya que|dado que|si .+ entonces/i.test(t.hipotesis), t: 'La hipótesis da una razón', ayuda: 'Probá con “Creemos que… porque…”.' }] },
  { id: 'plan', t: 'Plan', ver: t => [
    { ok: !!t.materiales.trim(), t: 'Hay lista de materiales', ayuda: 'Uno por renglón.' },
    { ok: t.pasos.split('\n').filter(x => x.trim()).length >= 3, t: 'El procedimiento tiene al menos tres pasos', ayuda: 'Un paso por renglón, para que otro grupo pueda repetirlo.' },
    { ok: /repet|repit|tres|3|promedi|veces|cada (día|hora|punto)/i.test(t.pasos), t: 'Prevé repetir las mediciones', ayuda: 'Una sola medida puede estar mal y no lo sabrían.' }] },
  { id: 'datos', t: 'Datos', ver: t => { const f = conDatos(t); return [
    { ok: f.length >= 3, t: 'Hay al menos tres renglones con datos', ayuda: 'Cargá sus mediciones, no las que esperaban.' },
    { ok: t.tabla.columnas.every(c => c.trim()) && t.tabla.columnas.some(c => /\(|%/.test(c)), t: 'Las columnas dicen magnitud y unidad', ayuda: 'Por ejemplo: Temperatura (°C).' },
    { ok: !!t.observaciones.trim(), t: 'Anotaron qué pasó mientras medían', ayuda: 'Clima, errores, cosas raras: después ayudan a explicar.' }]; } },
  { id: 'conclusion', t: 'Conclusión', ver: t => [
    { ok: /\d/.test(t.resultados), t: 'Los resultados citan números propios', ayuda: 'Usá al menos un dato de la tabla.' },
    { ok: palabras(t.conclusion) >= 10, t: 'La conclusión responde la pregunta', ayuda: 'Digan si la hipótesis se sostuvo. Que no se sostenga también es un resultado.' },
    { ok: palabras(t.discusion) >= 10, t: 'Reconoce límites', ayuda: '¿Qué no pueden asegurar? ¿Qué harían distinto?' }] },
  { id: 'comunicar', t: 'Comunicar', ver: t => { const n = palabras(t.resumen); return [
    { ok: !!t.titulo.trim() && t.titulo.trim().toLowerCase() !== t.club.trim().toLowerCase(), t: 'El título no repite el nombre del club', ayuda: 'El reglamento pide que sean distintos.' },
    { ok: n >= 60 && n <= MAX_RESUMEN, t: `El resumen tiene hasta ${MAX_RESUMEN} palabras`, ayuda: n > MAX_RESUMEN ? `Sobran ${n - MAX_RESUMEN}.` : 'Contá problema, pregunta, objetivo, resultado y conclusión, en un solo párrafo.' },
    { ok: !!t.fuentes.trim(), t: 'Cita sus fuentes', ayuda: 'Una por renglón, incluidas las de las imágenes.' }]; } },
];
/** Un archivo ajeno puede traer cualquier cosa: solo se copian los campos conocidos y con límite de tamaño. */
export function leer(x: any): Trabajo {
  if (!x || typeof x !== 'object' || Array.isArray(x)) throw new Error('Ese archivo no es un trabajo del taller.');
  const r = nuevo(); if (!TEXTOS.some(k => typeof x[k] === 'string')) throw new Error('Ese archivo no es un trabajo del taller.');
  for (const k of TEXTOS) r[k] = typeof x[k] === 'string' ? x[k].slice(0, 8000) : ''; r.proyecto = proyectoPorId(x.proyecto)?.id ?? '';
  const c = x.tabla?.columnas, f = x.tabla?.filas; if (Array.isArray(c) && c.length >= 1 && c.length <= 8 && Array.isArray(f)) { r.tabla = { columnas: c.map((z: any) => String(z ?? '').slice(0, 80)), filas: f.slice(0, 200).filter(Array.isArray).map((y: any[]) => c.map((_: any, i: number) => String(y[i] ?? '').slice(0, 80))) }; }
  const g = x.grafico, n = r.tabla.columnas.length, eje = (v: any, d: number) => Number.isInteger(v) && v >= 0 && v < n ? v : Math.min(d, n - 1); r.grafico = { x: eje(g?.x, 0), y: eje(g?.y, 1) }; return r;
}
const K = 'aulalab-taller', ME = 'aulalab-proyectos';
const todo = (k: string): Record<string, any> => { try { const x = JSON.parse(localStorage.getItem(k) ?? '{}'); return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; } catch { return {}; } };
const poner = (k: string, id: string, v: any) => { try { const x = todo(k); if (v === undefined) delete x[id]; else x[id] = v; localStorage.setItem(k, JSON.stringify(x)); return true; } catch { return false; } };
export const abrir = (id: string) => { const x = todo(K)[id || 'libre']; if (!x) return null; try { return leer(x); } catch { return null; } };
export const guardar = (id: string, t: Trabajo) => poner(K, id || 'libre', t), borrar = (id: string) => poner(K, id || 'libre', undefined);
export const hechas = (id: string): string[] => { const x = todo(ME)[id]; return Array.isArray(x) ? x.filter(y => typeof y === 'string') : []; };
export const marcar = (id: string, l: string[]) => poner(ME, id, l.length ? l : undefined);
/** Pasa el trabajo al cuaderno científico, que es lo que se adjunta a una entrega. */
export const aCuaderno = (t: Trabajo): DatosCuaderno => { const u = (...x: [string, string][]) => x.filter(y => y[1].trim()).map(y => `${y[0]}${y[1].trim()}`).join('\n\n');
  return { hipotesis: u(['Pregunta: ', t.pregunta], ['Hipótesis: ', t.hipotesis], ['Qué cambia: ', t.indep], ['Qué se mide: ', t.dep], ['Qué queda igual: ', t.fijas]), materiales: u(['', t.materiales], ['Procedimiento:\n', t.pasos]), observaciones: t.observaciones, tabla: { columnas: t.tabla.columnas, filas: conDatos(t).map(f => f.map(numero)) }, grafico: t.grafico, resultados: t.resultados, conclusiones: t.conclusion, reflexion: u(['', t.discusion], ['Fuentes:\n', t.fuentes]), modalidad: 'Proyecto de investigación' }; };
