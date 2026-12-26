import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MESES } from '../../content/planificacion';
import { num } from '../../lab/tipos';
import { api } from '../../lib/api';
import { baja, deEntrega, mesDe, promedio, type Valor } from '../../lib/libreta';
import type { Actividad, Apunte, Entrega, Invitado, Nota, Renglon } from '../../lib/tipos';
import { aCSV, Campo, Cargando, Confirmar, descargar, fechaCorta, Modal, useAccion, useDatos, Vacio } from '../../ui';
import { deAlumno } from './Actividades';
import { estudiantes, nombre, useAutoguardado, type PropsAula } from './comun';
import { Seguimiento } from './Seguimiento';

const VISTAS = [['notas', 'Notas por mes'], ['anio', 'Todo el año'], ['apuntes', 'Mis apuntes'], ['resumen', 'Resumen']] as const;
export function Libreta(p: PropsAula) {
  const [v, setV] = useState<typeof VISTAS[number][0]>('notas');
  return <><div className="fila no-imprimir" role="group" aria-label="Partes de la libreta">{VISTAS.map(([k, l]) => <button key={k} className={'boton' + (v === k ? '' : ' suave')} aria-pressed={v === k} onClick={() => setV(k)}>{l}</button>)}</div>{v === 'apuntes' ? <Apuntes {...p} /> : v === 'resumen' ? <Seguimiento {...p} /> : <Notas key={v} p={p} anual={v === 'anio'} />}</>;
}
interface Persona { id: string; n: string; inv: boolean }
interface Columna { clave: string; t: string; r?: Renglon; a?: Actividad }
interface Todo { a: Actividad[]; e: Entrega[]; i: Invitado[]; r: Renglon[]; k: Nota[] }
const poner = (v: Valor) => v.score ? String(v.score) : v.done === true ? 'si' : v.done === false ? 'no' : '', decir = (v: Valor) => v.score ? String(v.score) : v.done === true ? 'Hizo' : v.done === false ? 'No hizo' : '—';
const hoyMes = () => Math.min(12, Math.max(3, new Date().getMonth() + 1));

function Notas({ p, anual }: { p: PropsAula; anual: boolean }) {
  const eq = { course_id: p.curso.id }, [mes, setMes] = useState(hoyMes), [alta, setAlta] = useState<'inv' | 'act' | null>(null), [t, setT] = useState(''), [edit, setEdit] = useState<Invitado | null>(null), x = useAccion(), cola = useRef<Promise<unknown>>(Promise.resolve()), [falla, setF] = useState(''), [sal, setSal] = useState(0);
  const d = useDatos<Todo>(async () => { const b = await api(), [a, e, i, r, k] = await Promise.all([b.leer<Actividad>('activities', { eq, orden: 'created_at' }), b.leer<Entrega>('submissions', { eq }), b.leer<Invitado>('gradebook_guests', { eq, orden: 'name' }), b.leer<Renglon>('gradebook_items', { eq, orden: 'created_at' }), b.leer<Nota>('gradebook_marks', { eq })]); return { a: a.filter(z => z.published), e, i, r, k }; }, [p.curso.id]);
  const [prov, setProv] = useState<Record<string, Valor>>({}); // lo recién elegido, mientras se guarda
  if (d.error) return <p className="aviso mal">{d.error}</p>; if (!d.datos) return <Cargando />;
  const D = d.datos, gente: Persona[] = [...estudiantes(p).map(m => ({ id: m.user_id, n: nombre(p, m.user_id), inv: false })), ...D.i.map(i => ({ id: i.id, n: i.name, inv: true }))];
  const renglonDe = (a: Actividad) => D.r.find(r => r.activity_id === a.id);
  const columnas = (m: number): Columna[] => [...D.a.filter(a => (renglonDe(a)?.month ?? mesDe(a)) === m).map(a => ({ clave: a.id, t: a.title, a, r: renglonDe(a) })), ...D.r.filter(r => r.kind === 'actividad' && r.month === m && !D.a.some(a => a.id === r.activity_id)).map(r => ({ clave: r.id, t: r.title, r }))];
  const guardado = (g: Persona, r: Renglon | undefined, clave: string): Valor => prov[`${clave}/${g.id}`] ?? (k => ({ done: k?.done ?? null, score: k?.score ?? null }))(r && D.k.find(k => k.item_id === r.id && (g.inv ? k.guest_id : k.student_id) === g.id));
  const auto = (g: Persona, c: Columna): Valor => c.a && !g.inv ? deEntrega(c.a, deAlumno(D.e, c.a.id, g.id)) : { done: null, score: null };
  const vale = (g: Persona, c: Columna) => { const v = guardado(g, c.r, c.clave); return poner(v) ? v : auto(g, c); };
  const cierre = (m: number) => D.r.find(r => r.kind === 'mes' && r.month === m), prom = (g: Persona, m: number) => promedio(columnas(m).map(c => vale(g, c).score)), delMes = (g: Persona, m: number) => guardado(g, cierre(m), 'mes' + m).score;
  const anioDe = (g: Persona) => promedio(MESES.map((_, i) => delMes(g, i + 3) ?? prom(g, i + 3)));
  /** Escribe una casilla. Se encolan para que dos toques seguidos no creen dos veces la misma columna. */
  const anotar = (gs: Persona[], c: { clave: string; r?: Renglon; a?: Actividad; mes?: number }, s: string) => {
    const v: Valor = s === 'si' ? { done: true, score: null } : s === 'no' ? { done: false, score: null } : s ? { done: true, score: Number(s) } : { done: null, score: null };
    setProv(q => ({ ...q, ...Object.fromEntries(gs.map(g => [`${c.clave}/${g.id}`, v])) })); setF(''); setSal(n => n + 1);
    cola.current = cola.current.then(async () => { try {
      const b = await api(); let r = c.r ?? (await b.leer<Renglon>('gradebook_items', { eq: c.a ? { ...eq, activity_id: c.a.id } : { ...eq, kind: 'mes', month: c.mes } }))[0];
      if (!r && !s) return; if (!r) r = await b.crear<Renglon>('gradebook_items', c.a ? { ...eq, month: mesDe(c.a), title: c.a.title, activity_id: c.a.id } : { ...eq, kind: 'mes', month: c.mes, title: `Calificación de ${MESES[c.mes! - 3].toLowerCase()}` });
      for (const g of gs) { const col = g.inv ? 'guest_id' : 'student_id'; s ? await b.guardar('gradebook_marks', { ...eq, item_id: r.id, [col]: g.id, ...v, updated_at: new Date().toISOString() }, `item_id,${col}`) : await b.borrar('gradebook_marks', { item_id: r.id, [col]: g.id }); }
    } catch (e: any) { setF(e.message ?? String(e)); } finally { setSal(n => n - 1); } });
    const mia = cola.current; mia.then(async () => { if (cola.current === mia) { await d.recargar(); if (cola.current === mia) setProv({}); } });
  };
  const Casilla = ({ g, c, a }: { g: Persona; c: { clave: string; t: string; r?: Renglon; a?: Actividad; mes?: number }; a?: string }) => { const z = guardado(g, c.r, c.clave), v = poner(z), n = v || !c.a || g.inv ? z.score : auto(g, { ...c, a: c.a }).score; return <select className={(v || !a ? '' : 'auto') + (baja(n) ? ' baja' : '')} aria-label={`${g.n}: ${c.t}`} value={v} onChange={e => anotar([g], c, e.target.value)}><option value="">{a || '—'}</option>{!c.mes && <><option value="si">Hizo</option><option value="no">No hizo</option></>}{Array.from({ length: 10 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select>; };
  const cs = columnas(mes), nm = MESES[mes - 3], archivo = (s: string) => `libreta-${p.curso.title}-${s}.csv`.replace(/[^\p{L}\d.]+/gu, '-');
  const csv = () => anual ? descargar(archivo('anual'), aCSV([['Estudiante', ...MESES, 'Promedio del año'], ...gente.map(g => [g.n, ...MESES.map((_, i) => delMes(g, i + 3) ?? prom(g, i + 3) ?? ''), anioDe(g) ?? ''])]), 'text/csv')
    : descargar(archivo(nm.toLowerCase()), aCSV([['Estudiante', ...cs.map(c => c.t), 'Promedio', 'Nota del mes'], ...gente.map(g => [g.n, ...cs.map(c => { const v = vale(g, c); return v.score ?? decir(v); }), prom(g, mes) ?? '', delMes(g, mes) ?? ''])]), 'text/csv');
  const Nombre = ({ g }: { g: Persona }) => <th scope="row">{g.n}{g.inv && <><br /><button type="button" className="texto no-imprimir" aria-label={`Sin cuenta: editar ${g.n}`} onClick={() => { setT(g.n); setEdit(D.i.find(i => i.id === g.id)!); }}>sin cuenta</button></>}</th>;
  const cerrar = () => { setAlta(null); setEdit(null); setT(''); };
  return <><div className="entre no-imprimir"><div className="fila">{!anual && <label className="fila">Mes <select value={mes} onChange={e => setMes(Number(e.target.value))}>{MESES.map((m, i) => <option key={m} value={i + 3}>{m}</option>)}</select></label>}<span role="status" className={'chip ' + (falla ? 'mal' : sal ? 'ojo' : 'ok')}>{falla ? 'No se pudo guardar' : sal ? 'Guardando…' : 'Guardado'}</span></div><div className="fila"><button className="boton" onClick={() => { setT(''); setAlta('inv'); }}>Agregar estudiante sin cuenta</button>{!anual && <button className="boton suave" onClick={() => { setT(''); setAlta('act'); }}>Agregar actividad a mano</button>}</div></div>
    {falla && <p className="aviso mal">{falla} Volvé a elegir la nota.</p>}
    <h2 className="titulo-imp">{p.curso.title}: libreta de {anual ? p.curso.school_year : nm.toLowerCase()}</h2>
    {!gente.length ? <Vacio>Todavía no hay estudiantes. Pueden unirse con el código del aula, o podés agregar a quienes entran sin cuenta con su nombre de pila.</Vacio>
      : anual ? <section className="panel libreta"><table><thead><tr><th>Estudiante</th>{MESES.map(m => <th key={m} style={{ minWidth: 74 }}>{m}</th>)}<th>Promedio del año</th></tr></thead><tbody>{gente.map(g => <tr key={g.id}><Nombre g={g} />{MESES.map((m, i) => { const c = delMes(g, i + 3), q = prom(g, i + 3); return <td key={m} className={'n' + (baja(c ?? q) ? ' baja' : '')}>{c !== null ? <b>{c}</b> : q !== null ? <small>≈ {num(q, 1)}</small> : '—'}</td>; })}<td className={'n' + (baja(anioDe(g)) ? ' baja' : '')}><b>{anioDe(g) === null ? '—' : num(anioDe(g), 1)}</b></td></tr>)}</tbody></table></section>
        : <section className="panel libreta"><table><thead><tr><th>Estudiante</th>{cs.map(c => <th key={c.clave}>{c.a ? <Link to={`/aulas/${p.curso.id}/actividades/${c.a.id}`}>{c.t}</Link> : <>{c.t}<div className="no-imprimir"><button type="button" className="texto" onClick={() => anotar(gente.filter(g => !poner(guardado(g, c.r, c.clave))), c, 'si')}>Todos hicieron</button> <Confirmar pregunta={`Se borra «${c.t}» con sus notas.`} si="Quitar actividad" hacer={async () => { await (await api()).borrar('gradebook_items', { id: c.r!.id }); await d.recargar(); }}>Quitar</Confirmar></div></>}</th>)}<th>Promedio</th><th>Nota del mes</th></tr></thead>
          <tbody>{gente.map(g => { const q = prom(g, mes); return <tr key={g.id}><Nombre g={g} />{cs.map(c => <td key={c.clave}>{Casilla({ g, c, a: c.a && !g.inv ? decir(auto(g, c)) + (poner(auto(g, c)) ? ' (auto)' : '') : undefined })}</td>)}<td className={'n' + (baja(q) ? ' baja' : '')}>{q === null ? '—' : num(q, 1)}</td><td>{Casilla({ g, c: { clave: 'mes' + mes, t: `nota de ${nm.toLowerCase()}`, r: cierre(mes), mes } })}</td></tr>; })}</tbody></table>{!cs.length && <p className="nota">En {nm.toLowerCase()} no hay actividades. Aparecen solas al publicarlas, o podés agregar una a mano.</p>}</section>}
    {gente.length > 0 && <p className="nota"><span className="muestra-baja" aria-hidden /> En amarillo, notas insuficientes: de 1 a 4.</p>}
    <p className="nota no-imprimir">{anual ? 'En negrita, la nota que pusiste al cerrar el mes. Con ≈, el promedio de las actividades de ese mes. ' : 'Lo que dice «auto» sale de las entregas en AulaLab, llevado a la escala de 1 a 10. Si elegís otra nota, vale la tuya. '}El promedio cuenta solo lo que tiene nota: la calificación la decidís vos. Los estudiantes no ven esta libreta.</p>
    {gente.length > 0 && <div className="fila no-imprimir"><button className="boton suave" onClick={csv}>Descargar planilla</button><button className="boton suave" onClick={() => print()}>Guardar en PDF o imprimir</button></div>}
    <Modal abierto={!!alta || !!edit} cerrar={cerrar} titulo={edit ? 'Estudiante sin cuenta' : alta === 'inv' ? 'Agregar estudiante sin cuenta' : `Agregar actividad en ${nm.toLowerCase()}`}><form className="formulario" onSubmit={e => { e.preventDefault(); x.correr(async () => { const b = await api(), z = t.trim(); if (!z) throw new Error('Escribí un nombre.'); if (edit) await b.editar('gradebook_guests', { name: z }, { id: edit.id }); else if (alta === 'inv') await b.crear('gradebook_guests', { ...eq, name: z }); else await b.crear('gradebook_items', { ...eq, month: mes, title: z }); await d.recargar(); cerrar(); }); }}>
      {alta === 'act' ? <Campo l="Actividad" ayuda="Por ejemplo: trabajo en el cuaderno, oral, prueba escrita.">{i => <input id={i} required maxLength={200} value={t} onChange={e => setT(e.target.value)} />}</Campo> : <Campo l="Nombre de pila" ayuda="Solo el nombre o un apodo. No pongas apellido, cédula ni otros datos.">{i => <input id={i} required maxLength={40} autoComplete="off" value={t} onChange={e => setT(e.target.value)} />}</Campo>}{x.avisos}<div className="fila"><button className="boton" disabled={x.ocupado}>Guardar</button>{edit && <Confirmar pregunta={`Se borra a ${edit.name} de la libreta, con todas sus notas.`} si="Quitar de la libreta" hacer={async () => { await (await api()).borrar('gradebook_guests', { id: edit.id }); await d.recargar(); cerrar(); }}>Quitar de la libreta</Confirmar>}</div></form></Modal></>;
}

/* ---------- Apuntes ---------- */
function Apuntes(p: PropsAula) {
  const [sel, setS] = useState<string | null>(null), x = useAccion(), d = useDatos(async () => (await api()).leer<Apunte>('teacher_notes', { eq: { course_id: p.curso.id }, orden: 'updated_at', desc: true }), [p.curso.id]);
  if (d.error) return <p className="aviso mal">{d.error}</p>; if (!d.datos) return <Cargando />; const a = d.datos.find(z => z.id === sel);
  if (a) return <Escribir key={a.id} a={a} volver={async () => { await d.recargar(); setS(null); }} borrar={async () => { await (await api()).borrar('teacher_notes', { id: a.id }); setS(null); await d.recargar(); }} />;
  return <><div className="entre"><p className="nota">Tu cuaderno: ideas, acuerdos, cómo salió la clase. Solo vos lo ves.</p><button className="boton" disabled={x.ocupado} onClick={() => x.correr(async () => { const n = await (await api()).crear<Apunte>('teacher_notes', { owner_id: p.yo.id, course_id: p.curso.id, title: new Date().toLocaleDateString('es-UY', { day: 'numeric', month: 'long' }) }); await d.recargar(); setS(n.id); })}>Nuevo apunte</button></div>{x.avisos}
    {d.datos.length ? <ul className="lista panel">{d.datos.map(n => <li key={n.id}><div className="entre"><button className="texto" onClick={() => setS(n.id)}><b>{n.title || 'Sin título'}</b></button><small>{fechaCorta(n.updated_at)}</small></div>{n.body && <span>{n.body.slice(0, 140)}{n.body.length > 140 && '…'}</span>}</li>)}</ul> : <Vacio>Todavía no hay apuntes.</Vacio>}</>;
}
function Escribir({ a, volver, borrar }: { a: Apunte; volver: () => Promise<void>; borrar: () => Promise<void> }) {
  const [v, setV] = useState({ title: a.title, body: a.body }), x = useAccion(), viva = useRef(true), auto = useAutoguardado(v, async z => { if (viva.current) await (await api()).editar('teacher_notes', { ...z, updated_at: new Date().toISOString() }, { id: a.id }); });
  return <section className="panel formulario"><div className="entre no-imprimir"><button type="button" className="texto" onClick={() => x.correr(async () => { if (!await auto.ya()) throw new Error('No se pudo guardar. Revisá la conexión y probá de nuevo.'); await volver(); })}>← Mis apuntes</button>{auto.aviso}</div>{auto.falla}{x.avisos}
    <Campo l="Título">{i => <input id={i} maxLength={200} value={v.title} onChange={e => setV({ ...v, title: e.target.value })} />}</Campo><Campo l="Apunte" ayuda="Evitá anotar datos de salud o familiares de estudiantes: van por los canales del centro.">{i => <textarea id={i} rows={14} maxLength={40000} value={v.body} onChange={e => setV({ ...v, body: e.target.value })} />}</Campo>
    <div className="no-imprimir"><Confirmar pregunta="Se borra este apunte. No se puede deshacer." si="Eliminar apunte" hacer={async () => { viva.current = false; await borrar(); }}>Eliminar</Confirmar></div></section>;
}
