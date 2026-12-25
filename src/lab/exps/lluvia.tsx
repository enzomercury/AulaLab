/** Pluviómetro: el milímetro de lluvia y la influencia de la forma del recipiente. */
import { AGUA, azar, Escenario, Pantalla, Reloj, T } from '../piezas';
import { distintos, filas, lectura, num, type Experimento } from '../tipos';
import { N, O } from './util';
const TRAZO = { stroke: 'var(--trazo)', strokeWidth: 2.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
/** Alto útil del recipiente, en mm. */
export const ALTO = 200;
/** caída en mm; boca y tubo en cm. Volumen en mL, altura en mm. */
export const junta = (caida: number, boca: number, tubo: number) => { const alt = caida * (boca / tubo) ** 2, altura = Math.min(alt, ALTO); return { altura, desborda: alt > ALTO + 1e-9, vol: Math.PI * tubo ** 2 / 4 * altura / 10 }; };
export const pluviometro: Experimento = {
  id: 'pluviometro', titulo: 'Pluviómetro: ¿cuánto llovió?', area: 'quimica', grados: ['7', '8'], caracter: 'complementario', tema: 'Propiedades de la materia: volumen',
  pregunta: 'Si usás un recipiente más ancho, ¿medís más lluvia?',
  conceptos: ['La lluvia se mide en **milímetros**: la altura que tendría el agua si no se escurriera ni se evaporara. **1 mm equivale a 1 litro por metro cuadrado**.', 'En un recipiente de **lados rectos**, la altura del agua no depende del ancho: uno más ancho junta más agua, pero la reparte en más superficie.', 'Si la boca es **más ancha** que el tubo, el agua sube más que la lluvia. Hay que dividir entre (boca ÷ tubo)². Los pluviómetros comerciales usan ese truco para leer mejor.'],
  instrumentos: ['regla', 'cronometro'], materiales: ['Botella o recipiente transparente', 'Regla', 'Embudo'],
  modelo: 'lluvia = volumen ÷ área de la boca ;  altura = lluvia · (boca ÷ tubo)²', limites: ['La lluvia cae pareja, vertical y sin viento.', 'No se simulan la evaporación ni las salpicaduras.', 'El recipiente mide 20 cm: si se llena, el agua que sigue cayendo se pierde.'], seguridad: 'Si armás uno en casa, no dejes agua quieta: vaciala todos los días para no criar mosquitos. No salgas a medir con tormenta eléctrica.', fuentes: ['openstax-fisica'],
  controles: [N('int', 'Intensidad de la lluvia', 2, 30, 1, 10, 'mm/h'), O('forma', 'Recipiente', [['recto', 'De lados rectos'], ['embudo', 'Con boca más ancha']], 'recto'), N('d', 'Ancho del tubo', 4, 16, 1, 8, 'cm'), N('b', 'Ancho de la boca', 8, 20, 1, 16, 'cm', v => v.forma === 'embudo'), N('A', 'Superficie del techo', 10, 100, 10, 50, 'm²')],
  tiempo: { max: () => 3, vel: () => 0.3, u: 'h' },
  calc: (v, t) => { const caida = v.int * t, boca = v.forma === 'recto' ? v.d : Math.max(v.b, v.d); return { caida, boca, techo: caida * v.A, ...junta(caida, boca, v.d) }; },
  lecturas: [{ k: 'altura', l: 'Altura del agua en el tubo', u: 'mm', res: 1, ruido: 0.5 }, { k: 'vol', l: 'Volumen juntado', u: 'mL', res: 1, ruido: 1 }, { k: 'caida', l: 'Lluvia caída', u: 'mm', res: 0.1 }, { k: 'techo', l: 'Agua sobre el techo', u: 'L', res: 1 }], grafico: { x: 'caida', y: 'altura' },
  Escena: ({ v, t, c, andando }) => { const e = 9, cx = 230, y0 = 330, H = 190, w = v.d * e / 2, W = c.boca * e / 2, h = c.altura / ALTO * H, y1 = y0 - H, gotas = Math.round(14 + v.int * 2);
    return <Escenario titulo={`Pluviómetro con ${lectura(c.altura, 1)} milímetros de agua en el tubo; cayeron ${lectura(c.caida, 0.1)} milímetros de lluvia`}>
      <path d="M96 58a24 24 0 0 1 4-47 34 34 0 0 1 62-6 28 28 0 0 1 46 8h96a24 24 0 0 1 14 45z" transform="translate(41 26) scale(.88)" fill="var(--metal-3)" opacity=".7" />
      {andando && Array.from({ length: gotas }, (_, i) => { const x = 110 + azar(i) * 240, tope = Math.abs(x - cx) < W ? y1 - 30 : y0 - 4, y = 72 + (azar(i + 99) * 260 + t * 900) % (tope - 72); return <path key={i} d={`M${x} ${y}v10`} stroke={AGUA} strokeWidth="2.500" strokeLinecap="round" />; })}
      <rect x={cx - w} y={y0 - h} width={w * 2} height={h} fill={AGUA} opacity=".75" />
      <path d={`M${cx - W} ${y1 - 34}V${y1 - 26}L${cx - w} ${y1}V${y0}H${cx + w}V${y1}L${cx + W} ${y1 - 26}V${y1 - 34}`} fill="none" {...TRAZO} />
      {Array.from({ length: 21 }, (_, i) => <path key={i} d={`M${cx + w} ${y0 - i * H / 20}h${i % 5 ? 7 : 13}`} stroke="var(--trazo)" strokeWidth="1.500" />)}{[0, 50, 100, 150, 200].map(m => <T key={m} x={cx + w + 18} y={y0 - m / ALTO * H + 5} s={12} a="start">{m ? `${m} mm` : '0'}</T>)}
      <Pantalla x={436} y={96} w={160} valor={lectura(c.altura, 1)} u="mm" l="altura en el tubo" /><Pantalla x={436} y={162} w={160} valor={lectura(c.caida, 0.1)} u="mm" l="lluvia caída" /><Pantalla x={436} y={228} w={160} valor={lectura(c.techo, 1)} u="L" l={`techo de ${num(v.A)} m²`} /><Reloj x={516} y={44} t={t} u="h" res={0.1} />
      {c.desborda && <T x={516} y={306} s={14} w={700} c="var(--fenol)">Se llenó: se pierde agua</T>}</Escenario>; },
  guia: [{ t: 'Con lados rectos, dejá llover y registrá 4 momentos distintos.', ok: distintos('t', 4) }, { t: 'Cambiá el ancho del tubo y repetí con la misma lluvia. ¿Cambió la altura? ¿Y el volumen?', ok: distintos('d', 2) }, { t: 'Usá la boca más ancha. ¿Cuántas veces más sube el agua que la lluvia caída?', ok: c => c.filas.some(f => f.forma === 'embudo') }, { t: 'Calculá cuántos litros recibe el techo de tu casa con 20 mm de lluvia.', ok: filas(6) }, { t: 'Armá uno de verdad con la guía «Para hacer en casa» y compará tus datos con el dato oficial.' }],
  reto: { q: 'Dos baldes de lados rectos quedan bajo la misma lluvia. Uno tiene el doble de ancho. La altura del agua es…', ops: ['mayor en el ancho', 'igual en los dos', 'mayor en el angosto'], ok: 1, porque: 'El ancho junta cuatro veces más agua, pero su fondo también es cuatro veces mayor. La altura es la misma: por eso la lluvia se informa en milímetros.' },
};
