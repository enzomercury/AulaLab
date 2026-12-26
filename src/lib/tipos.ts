export type Rol = 'admin' | 'teacher' | 'student';
export interface Perfil { id: string; display_name: string; role: Rol; teacher_status: 'none' | 'pending' | 'verified' | 'rejected'; center: string | null; created_at: string }
export interface Curso { id: string; owner_id: string; title: string; center: string; grade: string; group_name: string; subject: string; school_year: number; description: string; archived: boolean }
export interface Miembro { course_id: string; user_id: string; role: 'teacher' | 'student'; joined_at: string }
export interface Unidad { id: string; course_id: string; title: string; description: string; position: number }
export interface Aviso { id: string; course_id: string; author_id: string | null; body: string; created_at: string }
export interface Material { id: string; course_id: string; unit_id: string | null; title: string; kind: string; body: string; url: string | null; file_path: string | null; file_name: string | null; experiment_id: string | null; published: boolean; created_at: string }
export interface Pregunta { id: string; tipo: 'abierta' | 'opcion' | 'vf' | 'relacionar' | 'instrumento'; texto: string; opciones?: string[]; izquierda?: string[]; derecha?: string[]; instrumento?: string }
export interface Criterio { criterio: string; puntos: number; descripcion?: string }
export interface Archivo { path: string; name: string }
export interface Actividad { id: string; course_id: string; unit_id: string | null; kind: string; title: string; instructions: string; questions: Pregunta[]; experiment_id: string | null; criteria: string; rubric: Criterio[]; attachments: Archivo[]; max_score: number; due_at: string | null; allow_late: boolean; allow_resubmit: boolean; group_work: boolean; is_exam: boolean; published: boolean; created_at: string }
export interface Entrega { id: string; activity_id: string; course_id: string; student_id: string; team: string[]; attempt: number; status: 'entregada' | 'corregida' | 'rehacer'; content: string; answers: Record<string, any>; files: Archivo[]; report: DatosCuaderno & { titulo?: string } | null; auto_score: number | null; score: number | null; rubric_scores: number[]; feedback: string; late: boolean; submitted_at: string; graded_at: string | null }
export interface Evento { id: string; course_id: string; title: string; notes: string; starts_at: string }
export interface Foro { id: string; course_id: string; unit_id: string | null; author_id: string | null; title: string; kind: string; body: string; locked: boolean; hidden: boolean; created_at: string }
export interface Post { id: string; forum_id: string; course_id: string; parent_id: string | null; author_id: string | null; body: string; hidden: boolean; created_at: string }
export interface InsigniaDada { id: string; course_id: string; student_id: string; author_id: string | null; badge: string; note: string; visible: boolean; created_at: string }
export interface Reporte { id: string; course_id: string; post_id: string; reporter_id: string | null; reason: string; status: string; created_at: string }
export interface FilaPlan { id: string; owner_id: string; course_id: string | null; kind: 'anual' | 'unidad' | 'tema' | 'clase'; title: string; data: any; created_at: string; updated_at: string }
export interface Apunte { id: string; owner_id: string; course_id: string; title: string; body: string; created_at: string; updated_at: string }
export interface Invitado { id: string; course_id: string; name: string; created_at: string }
export interface Renglon { id: string; course_id: string; month: number; kind: 'actividad' | 'mes'; title: string; activity_id: string | null; created_at: string }
export interface Nota { id: string; course_id: string; item_id: string; student_id: string | null; guest_id: string | null; done: boolean | null; score: number | null }
export interface Tabla { columnas: string[]; filas: (string | number)[][] }
export interface DatosCuaderno { hipotesis?: string; materiales?: string; observaciones?: string; tabla?: Tabla; grafico?: { x: number; y: number }; resultados?: string; conclusiones?: string; reflexion?: string; modalidad?: string }
export interface Registro { id: string; user_id: string; title: string; experiment_id: string | null; data: DatosCuaderno; updated_at: string; created_at: string }
export interface Articulo { id: string; title: string; subject: string; grades: string[]; topic: string; kind: string; body: string; url: string | null; source: string; published: boolean; created_at: string }

export interface Visita { title: string; grade: string; subject: string; group_name: string; school_year: number; description: string; units: { id: string; title: string; description: string }[]; materials: Pick<Material, 'id' | 'unit_id' | 'title' | 'kind' | 'body' | 'url' | 'file_path' | 'file_name' | 'experiment_id'>[]; activities: Pick<Actividad, 'id' | 'unit_id' | 'title' | 'kind' | 'instructions' | 'questions' | 'attachments' | 'experiment_id' | 'due_at'>[]; events: { title: string; notes: string; starts_at: string }[] }
export interface Consulta { eq?: Record<string, any>; in?: Record<string, any[]>; orden?: string; desc?: boolean; limite?: number }
export interface Sesion { id: string; email: string }
export interface Backend {
  modo: 'supabase' | 'demo';
  sesion(): Promise<Sesion | null>;
  alCambiar(cb: (evento: string) => void): () => void;
  registrar(email: string, clave: string, meta: Record<string, any>): Promise<{ confirmar: boolean }>;
  ingresar(email: string, clave: string): Promise<void>;
  salir(): Promise<void>;
  recuperar(email: string): Promise<void>;
  cambiarClave(clave: string): Promise<void>;
  leer<T>(tabla: string, q?: Consulta): Promise<T[]>;
  crear<T>(tabla: string, fila: Record<string, any>, devolver?: boolean): Promise<T>;
  editar(tabla: string, cambios: Record<string, any>, eq: Record<string, any>): Promise<void>;
  guardar(tabla: string, fila: Record<string, any>, clave: string): Promise<void>;
  borrar(tabla: string, eq: Record<string, any>): Promise<void>;
  rpc<T = any>(fn: string, args?: Record<string, any>): Promise<T>;
  subir(ruta: string, f: File): Promise<void>;
  enlace(ruta: string): Promise<string>;
  /** Acceso de visita: contenido publicado de una clase, sin cuenta. `null` si el código no abre ninguna. */
  visita(codigo: string): Promise<Visita | null>;
  enlaceVisita(codigo: string, ruta: string): Promise<string>;
  listarArchivos(prefijo: string): Promise<string[]>;
  quitarArchivos(rutas: string[]): Promise<void>;
}
