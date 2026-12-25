import type { Propia } from './tipos';
/** Las preguntas propias se cargan recién cuando alguien abre el ayudante. */
export const cargarPropias = async (): Promise<Record<string, Propia[]>> => { const m = await Promise.all([import('./uno'), import('./dos'), import('./tres')]); return Object.assign({}, ...m.map(x => x.default)); };
