import { useState } from 'react';
import { api, ES_DEMO } from '../lib/api';
import { Campo, useDatos, useTitulo } from '../ui';
/** Modelo de autorización. Lo que se completa acá solo se usa para imprimir: no se guarda ni se envía. */
export default function Autorizacion() {
  useTitulo('Autorización para familias');
  const [d, setD] = useState({ docente: '', centro: '', grupo: '', plazo: '' }), p = (k: string) => (e: any) => setD({ ...d, [k]: e.target.value }), h = (t: string) => t.trim() ? <b>{t.trim()}</b> : <span className="linea">&nbsp;</span>;
  const r = useDatos(async () => ES_DEMO ? null : (await (await api()).leer<any>('platform_settings', { eq: { key: 'responsible' } }))[0]?.value, []).datos;
  return <><section className="no-imprimir pila"><h1>Autorización para familias</h1><p>Completá los datos de tu aula, imprimí una copia por estudiante y guardá las firmadas. Lo que escribas acá no se guarda ni se envía.</p>
    <p className="aviso alerta">Es un modelo. Antes de repartirlo, mostralo en la dirección de tu centro por si hay un formulario propio.</p>
    <div className="formulario"><div className="dos"><Campo l="Docente">{i => <input id={i} value={d.docente} onChange={p('docente')} />}</Campo><Campo l="Centro educativo">{i => <input id={i} value={d.centro} onChange={p('centro')} />}</Campo><Campo l="Grupo y asignatura">{i => <input id={i} value={d.grupo} onChange={p('grupo')} />}</Campo><Campo l="Fecha límite de entrega">{i => <input id={i} value={d.plazo} onChange={p('plazo')} />}</Campo></div><div><button type="button" className="boton" onClick={() => window.print()}>Imprimir o guardar en PDF</button></div></div></section>
    <article className="panel carta"><h1>Autorización para usar AulaLab</h1>
      <p>Docente: {h(d.docente)} · Centro: {h(d.centro)}<br />Grupo y asignatura: {h(d.grupo)}</p>
      <p>En la asignatura vamos a usar <b>AulaLab</b>, una plataforma educativa gratuita con simulaciones de Física y Química, materiales y entrega de trabajos. Es un proyecto independiente, no un servicio oficial de la ANEP ni de Ceibal. Para crear la cuenta de una persona menor de edad necesitamos su autorización.</p>
      <ul><li><b>Datos que se guardan:</b> nombre visible, correo electrónico, trabajos, mensajes en los foros del aula, puntajes y devoluciones. No se piden cédula, teléfono, domicilio, fotos ni datos de salud.</li>
        <li><b>Para qué:</b> solo para las actividades del aula. No hay publicidad ni venta de datos, y no hay mensajes privados.</li>
        <li><b>Quién los ve:</b> la persona docente. En los foros, también el resto del grupo.</li>
        <li><b>Dónde se guardan:</b> fuera de Uruguay, en servidores de Supabase en la Unión Europea (Irlanda). También intervienen Cloudflare, que publica el sitio, y Brevo, que envía los correos de la cuenta.</li>
        <li><b>Hasta cuándo:</b> mientras el aula exista. Se puede pedir antes la eliminación.</li>
        <li><b>Sus derechos:</b> puede consultar, corregir o eliminar los datos, y retirar esta autorización en cualquier momento (Ley N.º 18.331). Responsable de la plataforma: {r?.name ? <b>{r.name}, {r.email}</b> : <span className="linea">&nbsp;</span>}.</li>
        <li><b>Es voluntaria:</b> si no autoriza, la persona estudiante hará una tarea equivalente y eso no afectará su calificación.</li></ul>
      <p>La política de privacidad y las condiciones de uso completas están en el sitio de AulaLab{typeof location === 'undefined' ? '' : `: ${location.host}`}.</p>
      <p>Estudiante: <span className="linea" style={{ minWidth: 330 }}>&nbsp;</span></p>
      <p>☐ <b>Autorizo</b> &nbsp;&nbsp; ☐ <b>No autorizo</b> &nbsp; que cree una cuenta en AulaLab y la use en esta asignatura.</p>
      <div className="firma"><span>Firma de madre, padre o tutor</span><span>Aclaración y vínculo</span><span>Firma de la persona estudiante</span><span>Fecha</span></div>
      <p className="nota">Devolver firmada {d.plazo.trim() ? <>antes del <b>{d.plazo.trim()}</b></> : 'a la persona docente'}.</p></article></>;
}
