/** Una ficha por cada contenido de cada programa. Redacción propia de AulaLab: las fuentes son de consulta y para profundizar, no citas textuales. */
export interface Ficha {
  /** Contenido, escrito igual que en CURRICULO. */ c: string;
  /** Lectura: párrafos en el formato de `Md`. */ lee: string[];
  def: [string, string][];
  /** Dibujo de dibujos.tsx, o «sim:id?variable=valor&t=tiempo» para usar la escena de un experimento. */ d: string; pie: string;
  ej: [string, string];
  act: { t: string; m?: string; p: string[] };
  /** Preguntas con su respuesta orientativa: la respuesta sale solo en la versión docente. */ pr: [string, string][];
  /** Nota para docentes: idea previa frecuente y cómo trabajarla. */ doc: string;
  exps?: string[]; casero?: string;
  /** Libros de la bibliografía oficial de ese programa (LIBROS). */ b: string[];
  /** Fuentes abiertas en internet: «libro:sección» de OpenStax o clave de FUENTES. */ o: string[];
  /** Simulaciones PhET. */ ph?: string[];
}
