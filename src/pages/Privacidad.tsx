import { Link } from 'react-router-dom';
import { api, ES_DEMO } from '../lib/api';
import { Md, useDatos, useTitulo } from '../ui';
import texto from '../../docs/POLITICA-DE-PRIVACIDAD.md?raw';
import condiciones from '../../docs/CONDICIONES-DE-USO.md?raw';
export function Condiciones() { useTitulo('Condiciones de uso'); return <><h1>Condiciones de uso</h1><Md>{condiciones.replace(/^# .*\n/, '')}</Md><p><Link to="/privacidad">Política de privacidad</Link></p></>; }
export default function Privacidad() {
  useTitulo('Privacidad'); const d = useDatos(async () => ES_DEMO ? null : (await (await api()).leer<any>('platform_settings', { eq: { key: 'responsible' } }))[0]?.value, []), r = d.datos;
  return <><h1>Política de privacidad</h1><p className="aviso">{ES_DEMO ? 'Estás en modo demostración: nada de lo que cargues sale de este navegador.' : r?.name ? <><b>Responsable del tratamiento:</b> {r.name}, <a href={'mailto:' + r.email}>{r.email}</a></> : 'Todavía no se publicó quién es la persona responsable del tratamiento. Hasta entonces, el registro de estudiantes debe permanecer cerrado.'}</p><Md>{texto.replace(/^# .*\n/, '')}</Md></>;
}
