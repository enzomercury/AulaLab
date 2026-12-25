import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api, ES_DEMO } from '../lib/api';
import { CLAVE_DEMO, CUENTAS_DEMO } from '../lib/semilla';
import { useSesion } from '../lib/sesion';
import type { Miembro, Entrega } from '../lib/tipos';
import { insignia } from '../content/insignias';
import { Avatar } from '../iconos';
import { Catalogo } from './aula/Insignias';
import { leerInsignias } from './Publicaciones';
import { PedirCodigo } from './PedirCodigo';
import { Campo, Cargando, Confirmar, descargar, useAccion, useDatos, useTitulo } from '../ui';
export const VERSION_PRIVACIDAD = '2026-12-2';
/** En computadoras compartidas los borradores no deben quedar para la persona siguiente. */
const limpiarBorradores = () => { for (const k of Object.keys(localStorage)) if (k.startsWith('aulalab-exp-')) localStorage.removeItem(k); };
const destino = (p: URLSearchParams) => { const v = p.get('volver') ?? '/aulas'; return /^\/(?![/\\])/.test(v) ? v : '/aulas'; };
export function Ingresar() {
  useTitulo('Ingresar'); const [p] = useSearchParams(), nav = useNavigate(), s = useSesion(), x = useAccion(), [m, setM] = useState(''), [c, setC] = useState(''), [olvido, setO] = useState(false);
  const entrar = (mail: string, clave: string) => x.correr(async () => { const b = await api(); await b.ingresar(mail, clave); s.activar(); await s.recargar(); nav(destino(p), { replace: true }); });
  return <div className="estrecho pila"><h1>{olvido ? 'Recuperar contraseña' : 'Ingresar'}</h1>
    {ES_DEMO && <section className="panel"><h2>Probar con una cuenta de demostración</h2><p>La base se crea en tu navegador (unos 16 MB la primera vez).</p><div className="pila">{CUENTAS_DEMO.map(k => <button key={k.email} className="boton" disabled={x.ocupado} onClick={() => entrar(k.email, CLAVE_DEMO)}>Entrar como {k.rol.toLowerCase()}</button>)}</div>{x.ocupado && <Cargando t="Preparando la demostración…" />}</section>}
    <form className="formulario" onSubmit={e => { e.preventDefault(); olvido ? x.correr(async () => (await api()).recuperar(m), 'Si existe una cuenta con ese correo, te enviamos un enlace.') : entrar(m, c); }}>
      <Campo l="Correo electrónico">{id => <input id={id} type="email" autoComplete="email" required value={m} onChange={e => setM(e.target.value)} />}</Campo>{!olvido && <Campo l="Contraseña">{id => <input id={id} type="password" autoComplete="current-password" required value={c} onChange={e => setC(e.target.value)} />}</Campo>}{x.avisos}
      <div className="fila"><button className="boton" disabled={x.ocupado}>{olvido ? 'Enviar enlace' : 'Ingresar'}</button><button type="button" className="texto" onClick={() => setO(!olvido)}>{olvido ? 'Volver' : 'Olvidé mi contraseña'}</button></div></form><p>¿No tenés cuenta? <Link to={'/registro?' + p}>Registrate</Link></p><section className="tarj"><h2>¿Tenés un código de visita?</h2><p>Entrá a la clase sin cuenta y sin dejar datos.</p><PedirCodigo boton="Entrar" /></section></div>;
}
export function Registro() {
  useTitulo('Crear cuenta'); const [p] = useSearchParams(), nav = useNavigate(), s = useSesion(), x = useAccion(), [d, setD] = useState({ rol: 'student', nombre: '', centro: '', mail: '', clave: '', ok: false, adulto: false }), [listo, setL] = useState(false), pon = (k: string) => (e: any) => setD({ ...d, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const conf = useDatos(async () => Object.fromEntries((await (await api()).leer<any>('platform_settings')).map(r => [r.key, r.value])), []);
  if (conf.cargando) return <Cargando />; if (conf.error) return <p className="aviso mal">{conf.error}</p>;
  const est = d.rol === 'student', abierto = conf.datos![est ? 'student_registration_open' : 'teacher_registration_open'] === true;
  if (listo) return <div className="estrecho pila"><h1>Revisá tu correo</h1><p>Te enviamos un enlace a {d.mail} para confirmar la cuenta.</p></div>;
  return <div className="estrecho pila"><h1>Crear cuenta</h1><form className="formulario" onSubmit={e => { e.preventDefault(); x.correr(async () => { const r = await (await api()).registrar(d.mail, d.clave, { display_name: d.nombre.trim(), requested_role: d.rol, guardian_consent: String(est && d.adulto), privacy_version: VERSION_PRIVACIDAD, center: d.centro.trim() }); if (r.confirmar) return setL(true); s.activar(); await s.recargar(); nav(destino(p)); }); }}>
    <fieldset className="opciones"><legend>Soy</legend>{[['student', 'Estudiante'], ['teacher', 'Docente']].map(([k, l]) => <label key={k}><input type="radio" name="rol" value={k} checked={d.rol === k} onChange={pon('rol')} /><span>{l}</span></label>)}</fieldset>
    {!abierto ? <p className="aviso alerta">{est ? 'El registro de estudiantes todavía no está habilitado. Se abre cuando se completan los requisitos de protección de datos. El laboratorio y la biblioteca funcionan sin cuenta, y con un código de visita podés ver los materiales de tu clase.' : 'El registro docente está cerrado por ahora.'}</p> : <>
      {!est && <p className="aviso">Tu cuenta quedará en espera hasta que la administración verifique que sos docente. Mientras tanto no podrás crear aulas.</p>}
      <Campo l="Nombre" ayuda="Es lo que ven las personas de tu aula. No pedimos cédula, fecha de nacimiento, teléfono ni foto.">{id => <input id={id} required minLength={2} maxLength={80} value={d.nombre} onChange={pon('nombre')} />}</Campo><Campo l="Centro educativo (opcional)">{id => <input id={id} maxLength={120} value={d.centro} onChange={pon('centro')} />}</Campo>
      <Campo l="Correo electrónico">{id => <input id={id} type="email" autoComplete="email" required value={d.mail} onChange={pon('mail')} />}</Campo><Campo l="Contraseña" ayuda="Diez caracteres o más. Una frase corta funciona bien.">{id => <input id={id} type="password" autoComplete="new-password" required minLength={10} value={d.clave} onChange={pon('clave')} />}</Campo>
      {est && <label className="check"><input type="checkbox" required checked={d.adulto} onChange={pon('adulto')} /><span>Si soy menor de edad, mi madre, padre o tutor leyó la política de privacidad y autorizó que cree esta cuenta. Mi docente puede pedir el comprobante.</span></label>}
      <label className="check"><input type="checkbox" required checked={d.ok} onChange={pon('ok')} /><span>Leí y acepto las <Link to="/condiciones" target="_blank">condiciones de uso</Link> y la <Link to="/privacidad" target="_blank">política de privacidad</Link>.</span></label>{x.avisos}<button className="boton" disabled={x.ocupado}>Crear cuenta</button></>}</form></div>;
}
export function Clave() {
  useTitulo('Nueva contraseña'); const x = useAccion(), [c, setC] = useState(''), { perfil } = useSesion();
  return <div className="estrecho pila"><h1>Nueva contraseña</h1>{!perfil && <p className="aviso">Abrí esta página desde el enlace que te llegó por correo.</p>}<form className="formulario" onSubmit={e => { e.preventDefault(); x.correr(async () => (await api()).cambiarClave(c), 'Contraseña actualizada.'); }}><Campo l="Contraseña nueva" ayuda="Diez caracteres o más.">{id => <input id={id} type="password" autoComplete="new-password" minLength={10} required value={c} onChange={e => setC(e.target.value)} />}</Campo>{x.avisos}<button className="boton" disabled={x.ocupado || !perfil}>Guardar</button></form></div>;
}
export function Perfil() {
  useTitulo('Mi cuenta'); const s = useSesion(), p = s.perfil!, x = useAccion(), nav = useNavigate(), [n, setN] = useState(p.display_name), [c, setC] = useState(p.center ?? '');
  const ins = useDatos(() => leerInsignias({ student_id: p.id }), [p.id]), cuenta: Record<string, number> = {}; for (const i of ins.datos ?? []) if (insignia(i.badge)) cuenta[i.badge] = (cuenta[i.badge] ?? 0) + 1;
  const borrar = async () => {
    const b = await api();
    if ((await b.leer('courses', { eq: { owner_id: p.id } })).length) throw new Error('Antes tenés que eliminar tus aulas: contienen trabajos de estudiantes.');
    // Los archivos se quitan primero: la base no puede borrar objetos del almacenamiento.
    const rutas = new Set((await b.leer<Entrega>('submissions', { eq: { student_id: p.id } })).flatMap(e => e.files.map(f => f.path)));
    for (const m of await b.leer<Miembro>('course_members', { eq: { user_id: p.id } })) for (const r of await b.listarArchivos(`${m.course_id}/entregas`)) if (r.split('/')[3] === p.id) rutas.add(r);
    await b.quitarArchivos([...rutas]); await b.rpc('delete_my_account'); limpiarBorradores(); await b.salir(); await s.recargar(); nav('/');
  };
  return <><div className="cartel"><Avatar id={p.id} n={p.display_name} t={84} /><div><h1>Mi cuenta</h1><p>{p.display_name}</p></div><button className="boton suave" onClick={async () => { await (await api()).salir(); limpiarBorradores(); await s.recargar(); nav('/'); }}>Cerrar sesión</button></div>
    <div className="dos"><form className="panel" onSubmit={e => { e.preventDefault(); x.correr(async () => { await (await api()).editar('profiles', { display_name: n.trim(), center: c.trim() }, { id: p.id }); await s.recargar(); }, 'Guardado.'); }}><h2>Datos personales</h2><p>{s.email}</p><p><span className="chip">{p.role === 'admin' ? 'Administración' : p.role === 'teacher' ? 'Docente' : 'Estudiante'}</span> {p.role === 'teacher' && <span className={'chip ' + (p.teacher_status === 'verified' ? 'ok' : 'ojo')}>{{ verified: 'Verificado', pending: 'En espera de verificación', rejected: 'Verificación rechazada', none: '' }[p.teacher_status]}</span>}</p>
      <Campo l="Nombre visible">{id => <input id={id} required minLength={2} maxLength={80} value={n} onChange={e => setN(e.target.value)} />}</Campo><Campo l="Centro educativo">{id => <input id={id} maxLength={120} value={c} onChange={e => setC(e.target.value)} />}</Campo>{x.avisos}<button className="boton" disabled={x.ocupado}>Guardar cambios</button></form>
      <section className="panel"><h2>Tus datos son tuyos</h2><p>Podés descargar todo lo que guardamos sobre vos o eliminar la cuenta cuando quieras (Ley N.º 18.331).</p><button className="boton suave" onClick={() => x.correr(async () => descargar('mis-datos-aulalab.json', JSON.stringify(await (await api()).rpc('export_my_data'), null, 2), 'application/json'))}>Descargar mis datos</button>
        <Confirmar pregunta="Se borran tu perfil, tu cuaderno, tus entregas y archivos. En los foros, tus mensajes quedan vacíos y sin nombre. No se puede deshacer." si="Eliminar mi cuenta" hacer={borrar}>Eliminar mi cuenta</Confirmar><Link to="/privacidad">Leer la política de privacidad</Link></section></div>{p.role === 'student' && ins.datos && <section className="tarj" id="insignias"><h2>Mis insignias</h2><Catalogo cuenta={cuenta} /></section>}</>;
}
