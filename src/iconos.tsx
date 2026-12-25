/** Íconos propios de 24×24, a trazo. Son decorativos: el texto o el aria-label los acompaña siempre. */
const D = {
  inicio: 'M4 11l8-7 8 7v8.500a1 1 0 0 1-1 1h-4.500v-6h-5v6H5a1 1 0 0 1-1-1z',
  matraz: 'M9 3h6M10 3v6.500L4.700 18.600A1.600 1.600 0 0 0 6.100 21h11.800a1.600 1.600 0 0 0 1.400-2.400L14 9.500V3M7.300 14.500h9.400',
  gota: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zM9.500 14.500a2.700 2.700 0 0 0 2.500 2.700',
  cubo: 'M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9',
  proyecto: 'M9 5H5.500v15.500h13V5H15M9 3.500h6v3.500H9zM8.500 11.500l1.300 1.300 2.200-2.500M8.500 16.300l1.300 1.300 2.200-2.500M14 12h2M14 16.800h2',
  mesa: 'M3 9h18M5 9v11M19 9v11M9 9V4h6v5M5 14h14',
  libro: 'M12 6.500C10 5 7 4.500 3.500 4.700v13.800C7 18.300 10 18.800 12 20.300c2-1.500 5-2 8.500-1.800V4.700C17 4.500 14 5 12 6.500zM12 6.500v13.800',
  tabla: 'M4 4h5v5H4zM4 9.500h5v5H4zM4 15h5v5H4zM9.500 9.500h5v5h-5zM9.500 15h5v5h-5zM15 4h5v5h-5zM15 9.500h5v5h-5zM15 15h5v5h-5z',
  mapa: 'M9 4L3.500 6.500V20L9 17.500l6 2.500 5.500-2.500V4L15 6.500zM9 4v13.500M15 6.500V20',
  aulas: 'M3.500 5h17v11h-17zM8.500 20h7M12 16v4M7.500 9h6M7.500 12h9',
  cuaderno: 'M6 3h12.500v18H6zM3.500 7H8M3.500 12H8M3.500 17H8M11.500 8H15M11.500 12H15',
  escudo: 'M12 3l7.500 3v5.500c0 4.500-3 7.900-7.500 9.500-4.500-1.600-7.500-5-7.500-9.500V6zM8.800 12l2.300 2.300 4.200-4.500',
  ayuda: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.500 9.500a2.500 2.500 0 1 1 3.600 2.300c-.8.400-1.100.9-1.100 1.900M12 16.800v.2',
  lupa: 'M15.500 15.500L20.500 20.500M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13z',
  calendario: 'M4 6h16v14H4zM4 10.500h16M8.500 3.500V8M15.500 3.500V8',
  foro: 'M4 4.500h16v11h-9L6.500 20v-4.500H4zM8 8.500h8M8 11.500h5',
  personas: 'M9 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.800 20c.3-3.700 2.700-5.700 6.200-5.700s5.900 2 6.200 5.700M16 5a3.200 3.200 0 0 1 0 6.200M17.500 14.600c2.200.6 3.500 2.400 3.700 5.400',
  medalla: 'M12 15.500a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.500 14.500L7 21l5-2.700L17 21l-1.500-6.500M12 6.800l.9 1.900 2 .3-1.500 1.400.4 2-1.800-1-1.800 1 .4-2L9.100 9l2-.3z',
  engranaje: 'M12 15.200a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400zM12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M18.400 5.600l-2.200 2.200M7.800 16.200l-2.200 2.200',
  carpeta: 'M3.500 6h6l2 2.500h9V19h-17z',
  lista: 'M9.500 6H20M9.500 12H20M9.500 18H20M3.500 6l1.200 1.200L7 4.800M3.500 12l1.200 1.200L7 10.800M3.500 18l1.200 1.200L7 16.800',
  examen: 'M6 3h9l4 4v14H6zM14.500 3v4.500H19M9 13l2 2 4-4.500',
  barras: 'M4 20.500h16M6.500 17v-5M12 17V6M17.500 17V9.500',
  megafono: 'M4 10v4h3.500L17 18.500v-13L7.500 10zM8 14l1.200 5.500h2.500L10.500 15M20 10v4',
  mas: 'M12 5v14M5 12h14',
} as const;
export type NombreIcono = keyof typeof D;
export const Ico = ({ n, t = 22 }: { n: NombreIcono; t?: number }) => <svg className="ico" width={t} height={t} viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.900" strokeLinecap="round" strokeLinejoin="round"><path d={D[n]} /></svg>;

const COLORES = ['#0a5fa3', '#1b7f5c', '#a3156b', '#6741b8', '#b3401c', '#0b6e7a', '#8a4b08', '#3b4fa8'];
export const huella = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
export const colorDe = (s: string) => COLORES[huella(s) % COLORES.length];
/** Círculo con iniciales: no se piden ni guardan fotos. */
export const Avatar = ({ id, n, t = 42 }: { id: string; n: string; t?: number }) => <span className="avatar" aria-hidden style={{ width: t, height: t, fontSize: t * .4, background: colorDe(id) }}>{n.trim().split(/\s+/).slice(0, 2).map(x => x[0]?.toUpperCase()).join('') || '?'}</span>;
