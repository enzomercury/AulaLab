import { useState } from 'react';
import { INSIGNIAS, insignia, Medalla } from '../../content/insignias';
import { Avatar } from '../../iconos';
import { api } from '../../lib/api';
import { Campo, Cargando, Confirmar, fechaCorta, Modal, useAccion, useDatos, Vacio } from '../../ui';
import { leerInsignias } from '../Publicaciones';
import { estudiantes, nombre, type PropsAula } from './comun';

export const Catalogo = ({ cuenta }: { cuenta?: Record<string, number> }) => <ul className="catalogo-ins">{INSIGNIAS.map(i => { const n = cuenta?.[i.id] ?? 0; return <li key={i.id} className={cuenta && !n ? 'sin' : ''}><Medalla id={i.id} t={56} /><div><b>{i.n}{n > 1 && ` × ${n}`}</b><small>{i.d}</small></div></li>; })}</ul>;

export function DarInsignia({ p, para, listo }: { p: PropsAula; para: string[]; listo: () => Promise<unknown> }) {
  const x = useAccion(), al = estudiantes(p), [q, setQ] = useState(para), [b, setB] = useState(''), [nota, setN] = useState(''), [v, setV] = useState(false);
  return <form className="pila" onSubmit={e => { e.preventDefault(); x.correr(async () => { if (!q.length) throw new Error('Elegí al menos una persona.'); if (!b) throw new Error('Elegí una insignia.'); const s = await api(); for (const id of q) { await s.crear('course_badges', { course_id: p.curso.id, student_id: id, author_id: p.yo.id, badge: b, note: nota.trim(), visible: v }); setQ(z => z.filter(y => y !== id)); } await listo(); }); }}>
    <fieldset className="opciones personas"><legend>¿Para quién?</legend>{al.map(m => <label key={m.user_id}><input type="checkbox" checked={q.includes(m.user_id)} onChange={e => setQ(e.target.checked ? [...q, m.user_id] : q.filter(z => z !== m.user_id))} /><span>{nombre(p, m.user_id)}</span></label>)}</fieldset>
    <fieldset className="elegir-ins"><legend>¿Qué querés reconocer?</legend>{INSIGNIAS.map(i => <label key={i.id} title={i.d}><input type="radio" name="insignia" value={i.id} checked={b === i.id} onChange={() => setB(i.id)} /><span><Medalla id={i.id} t={50} /><b>{i.n}</b></span></label>)}</fieldset>{b && <p className="nota">{insignia(b)!.d}</p>}
    <Campo l="Mensaje (opcional)" ayuda="Contale qué hizo bien: vale más que la insignia sola.">{i => <textarea id={i} rows={2} maxLength={280} value={nota} onChange={e => setN(e.target.value)} />}</Campo>
    <label className="check"><input type="checkbox" checked={v} onChange={e => setV(e.target.checked)} /><span>Mostrarla en el muro del aula. Si no lo marcás, la ven solo quien la recibe y sus docentes.</span></label>{x.avisos}<button className="boton" disabled={x.ocupado}>{x.ocupado ? 'Entregando…' : 'Entregar insignia'}</button></form>;
}
export function Insignias(p: PropsAula) {
  const [dar, setDar] = useState(false), d = useDatos(() => leerInsignias({ course_id: p.curso.id }), [p.curso.id]), al = estudiantes(p);
  if (d.cargando && !d.datos) return <Cargando />; if (!d.datos) return <Vacio>Las insignias todavía no están habilitadas en esta instalación.</Vacio>;
  const l = d.datos.filter(i => insignia(i.badge)), mias = l.filter(i => i.student_id === p.yo.id), cuenta: Record<string, number> = {}; mias.forEach(i => { cuenta[i.badge] = (cuenta[i.badge] ?? 0) + 1; });
  return <><div className="entre"><p className="nota" style={{ maxWidth: '64ch' }}>Reconocen formas de trabajar, no notas. No hay puntos ni posiciones: nadie compite.</p>{p.soyDocente && <button className="boton fuerte" disabled={!al.length} onClick={() => setDar(true)}>Dar una insignia</button>}</div>
    {p.soyDocente && !al.length && <Vacio>Cuando se sumen estudiantes con cuenta vas a poder darles insignias.</Vacio>}
    {l.length > 0 && <section className="tarj"><h2>{p.soyDocente ? 'Insignias entregadas' : 'Insignias del aula'}</h2><ul className="lista">{l.map(i => <li key={i.id}><div className="premio"><Medalla id={i.badge} t={54} /><div><p><b>{i.student_id === p.yo.id ? 'Vos' : nombre(p, i.student_id)}</b> · {insignia(i.badge)!.n}</p>{i.note && <p>{i.note}</p>}<small>{fechaCorta(i.created_at)} · {i.visible ? 'Visible para el aula' : 'Privada'}</small></div>{p.soyDocente && <Confirmar pregunta={`Se retira «${insignia(i.badge)!.n}» de ${nombre(p, i.student_id)}.`} si="Retirar insignia" hacer={async () => { await (await api()).borrar('course_badges', { id: i.id }); await d.recargar(); }}>Retirar</Confirmar>}</div></li>)}</ul></section>}
    <section className="tarj"><h2>{p.soyDocente ? 'Qué reconoce cada una' : 'Todas las insignias'}</h2><Catalogo cuenta={p.soyDocente ? undefined : cuenta} /></section>
    <Modal abierto={dar} cerrar={() => setDar(false)} titulo="Dar una insignia"><DarInsignia p={p} para={[]} listo={async () => { await d.recargar(); setDar(false); }} /></Modal></>;
}
export const Fila = ({ p, id, l }: { p: PropsAula; id: string; l: { badge: string; id: string }[] }) => <span className="persona"><Avatar id={id} n={nombre(p, id)} t={40} /><span>{nombre(p, id)}{l.length > 0 && <span className="minis">{l.slice(0, 8).map(i => <span key={i.id} title={insignia(i.badge)?.n}><Medalla id={i.badge} t={22} /><span className="oculto">{insignia(i.badge)?.n}</span></span>)}</span>}</span></span>;
