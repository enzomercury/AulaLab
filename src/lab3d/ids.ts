/** Salas y estaciones del laboratorio 3D. Archivo aparte para no cargar el motor 3D en el resto del sitio. */
export type IdSala = 'quimica' | 'fisica' | 'biologia';
export const SALAS: Record<IdSala, { n: string; d: string; c: string; pared: string; muestra: string; ids: string[] }> = {
  quimica: { n: 'Química', d: 'Pasá un imán por la arena, abrí el embudo de decantación, sacudí el tamiz y titulá.', c: '#b3401c', pared: '#e2d2c6', muestra: 'imantacion', ids: ['imantacion', 'decantacion', 'tamizacion', 'titulacion', 'gases'] },
  fisica: { n: 'Física', d: 'Girá espejos para guiar un láser, soltá un péndulo, armá circuitos y mové la Luna.', c: '#0a5fa3', pared: '#b9d0d8', muestra: 'laberinto-luz', ids: ['pendulo', 'laberinto-luz', 'serie-paralelo', 'fases-luna', 'empuje-arquimedes'] },
  biologia: { n: 'Biología', d: 'Alimentá una araña, cuidá una pecera, enfocá células con el microscopio y contá las burbujas de una planta.', c: '#1b7f5c', pared: '#c8dccb', muestra: 'pecera', ids: ['microscopio-optico', 'pecera', 'terrario', 'fotosintesis'] },
};
export const EN_3D = Object.values(SALAS).flatMap(s => s.ids);
export const salaDe = (id?: string | null) => (Object.keys(SALAS) as IdSala[]).find(k => SALAS[k].ids.includes(id ?? ''));
