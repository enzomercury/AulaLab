import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Md, useTitulo } from '../ui';
import doc from '../../docs/MANUAL-DOCENTE.md?raw';
import est from '../../docs/MANUAL-ESTUDIANTIL.md?raw';
export default function Ayuda() {
  useTitulo('Ayuda'); const { hash } = useLocation(); useEffect(() => { document.getElementById(hash.slice(1))?.scrollIntoView(); }, [hash]);
  const S = ({ id, t, x }: { id: string; t: string; x: string }) => <section id={id} className="panel"><h2>{t}</h2><Md>{x.replace(/^# .*\n/, '')}</Md></section>;
  return <><h1>Ayuda y manuales</h1><nav className="fila"><a className="boton suave" href="#estudiante">Para estudiantes</a><a className="boton suave" href="#docente">Para docentes</a><a className="boton suave" href="#demo">Modo demostración</a></nav><S id="estudiante" t="Manual estudiantil" x={est} /><S id="docente" t="Manual docente" x={doc} />
    <S id="demo" t="Modo demostración" x={'Mientras el sitio no esté conectado a su base definitiva, AulaLab funciona con una base de datos completa dentro de tu navegador.\n\n- Usa las mismas reglas de permisos que la versión real.\n- Los datos son ficticios. No cargues nombres ni trabajos de personas reales.\n- Todo se borra si limpiás los datos del sitio en el navegador.\n- No sirve para compartir un aula entre dos dispositivos.\n- El laboratorio, la biblioteca y la tabla periódica funcionan igual en los dos modos.'} /></>;
}
