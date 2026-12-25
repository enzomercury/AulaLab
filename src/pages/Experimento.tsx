import { Link, useParams } from 'react-router-dom';
import { useDeshabilitados } from '../App';
import { porId } from '../lab/catalogo';
import { SimShell } from '../lab/SimShell';
import { useTitulo } from '../ui';
export default function Experimento() {
  const { id } = useParams(), e = porId(id), des = useDeshabilitados(); useTitulo(e?.titulo ?? 'Experimento');
  if (!e) return <div className="titulo"><h1>Ese experimento no existe</h1><p><Link to="/laboratorio">Ver el catálogo completo</Link></p></div>;
  if (des[e.id]) return <div className="titulo"><h1>{e.titulo}</h1><p className="aviso mal">{des[e.id]}</p></div>;
  return <SimShell key={e.id} e={e} />;
}
