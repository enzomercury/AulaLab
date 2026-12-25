import { api, ES_DEMO } from '../lib/api';
import { Md, useDatos, useTitulo } from '../ui';
import texto from '../../docs/POLITICA-DE-PRIVACIDAD.md?raw';
export default function Privacidad() {
  useTitulo('Privacidad'); const d = useDatos(async () => ES_DEMO ? null : (await (await api()).leer<any>('platform_settings', { eq: { key: 'responsible' } }))[0]?.value, []), r = d.datos;
  return <><h1>Política de privacidad</h1><p className="aviso">{ES_DEMO ? 'Estás en modo demostración: nada de lo que cargues sale de este navegador.' : r?.name ? <><b>Responsable del tratamiento:</b> {r.name}, <a href={'mailto:' + r.email}>{r.email}</a></> : 'La institución todavía no designó a la persona responsable del tratamiento. Hasta entonces, el registro de estudiantes debe permanecer cerrado.'}</p><Md>{texto.replace(/^# .*\n/, '')}</Md></>;
}
