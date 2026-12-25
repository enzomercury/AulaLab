import { useEffect, useRef, useState } from 'react';
import { inicial, type Experimento } from './tipos';
/** Miniatura con la escena real del experimento. Se dibuja al acercarse a la pantalla. */
export function Muestra({ e }: { e: Experimento }) {
  const r = useRef<HTMLDivElement>(null), [ver, setVer] = useState(false);
  useEffect(() => { const o = new IntersectionObserver(x => { if (x.some(q => q.isIntersecting)) { setVer(true); o.disconnect(); } }, { rootMargin: '300px' }); o.observe(r.current!); return () => o.disconnect(); }, []);
  const v = inicial(e), t = e.tiempo ? e.tiempo.max(v) * 0.35 : 0;
  return <div className="muestra" ref={r} aria-hidden>{ver && <e.Escena v={v} t={t} c={e.calc(v, t)} set={() => {}} andando={false} />}</div>;
}
