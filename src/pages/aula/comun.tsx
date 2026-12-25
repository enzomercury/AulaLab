import { useState } from 'react';
import { api } from '../../lib/api';
import type { Archivo, Curso, Miembro, Perfil, Unidad } from '../../lib/tipos';
import { useAccion } from '../../ui';
export interface PropsAula { curso: Curso; soyDocente: boolean; yo: Perfil; unidades: Unidad[]; miembros: Miembro[]; perfiles: Record<string, Perfil>; recargar: () => Promise<void>; sub?: string }
export const nombre = (p: PropsAula, id: string | null) => id ? p.perfiles[id]?.display_name ?? 'Persona que ya no está en el aula' : 'Cuenta eliminada';
export const estudiantes = (p: PropsAula) => p.miembros.filter(m => m.role === 'student').sort((a, b) => nombre(p, a.user_id).localeCompare(nombre(p, b.user_id), 'es'));
export const Unidades = ({ id, v, set, u }: { id: string; v: string; set: (s: string) => void; u: Unidad[] }) => <select id={id} value={v} onChange={e => set(e.target.value)}><option value="">Sin unidad</option>{u.map(x => <option key={x.id} value={x.id}>{x.title}</option>)}</select>;
export const ACEPTA = '.pdf,.png,.jpg,.jpeg,.webp,.gif,.mp3,.ogg,.m4a,.mp4,.txt,.csv,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.odt,.odp,.ods';
export async function subir(prefijo: string, f: File): Promise<Archivo> {
  if (f.size > 10485760) throw new Error(`«${f.name}» supera los 10 MB. Para videos, conviene compartir un enlace.`);
  const ext = /\.[a-z0-9]{1,5}$/i.exec(f.name)?.[0].toLowerCase() ?? '', path = `${prefijo}/${crypto.randomUUID()}${ext}`; await (await api()).subir(path, f); return { path, name: f.name };
}
export function Adjunto({ a }: { a: Archivo }) { const x = useAccion(); return <><button type="button" className="texto" disabled={x.ocupado} onClick={() => { const w = window.open('', '_blank'); if (w) w.opener = null; x.correr(async () => { try { const u = await (await api()).enlace(a.path); if (w) w.location.href = u; else location.href = u; } catch (e) { w?.close(); throw e; } }); }}>{x.ocupado ? 'Abriendo…' : a.name}</button>{x.error && <span className="chip mal">{x.error}</span>}</>; }
/** Imagen o audio privado: se pide un enlace temporal recién al mostrarlo. */
export function Previa({ ruta, tipo }: { ruta: string; tipo: string }) { const [u, setU] = useState(''), x = useAccion(); return u ? tipo === 'audio' ? <audio controls src={u} style={{ width: '100%' }} /> : tipo === 'video' ? <video controls src={u} style={{ maxWidth: '100%' }} /> : <img src={u} alt="" style={{ maxWidth: '100%', borderRadius: 6 }} /> : <><button type="button" className="boton suave" onClick={() => x.correr(async () => setU(await (await api()).enlace(ruta)))}>{tipo === 'audio' ? 'Escuchar' : 'Ver'}</button>{x.avisos}</>; }
