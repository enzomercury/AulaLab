import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
export const formato = (c: string) => c.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^(.{4})(.+)$/, '$1-$2');
export function PedirCodigo({ boton = 'Entrar a la clase' }: { boton?: string }) {
  const nav = useNavigate(), [c, setC] = useState('');
  return <form className="buscador" onSubmit={e => { e.preventDefault(); nav('/clase/' + formato(c)); }}><input aria-label="Código de visita" value={c} onChange={e => setC(e.target.value)} placeholder="ABCD-2345" required minLength={8} maxLength={12} autoCapitalize="characters" autoComplete="off" spellCheck={false} /><button className="boton fuerte">{boton}</button></form>;
}
