/** Ayudante del experimento: busca por palabras clave en los datos de UN experimento. No usa IA generativa ni envía nada. */
import type { Propia } from '../content/ayudante/tipos';
import type { Casero } from '../content/caseros';
import { lectura, type Control, type Experimento, type Fila, type Vars } from '../lab/tipos';

export interface Situacion { v: Vars; t: number; filas: Fila[]; hechos: boolean[]; modo: 'aprender' | 'guiado' | 'libre'; max: number }
export interface Respuesta { r: string; /** Texto que se muestra recién si lo piden. */ mas?: string; sugerencias?: string[]; tipo: 'paso' | 'dato' | 'pista' | 'fuera' | 'saludo' }

const VACIAS = new Set('a al algo ante asi como con cual cuales cuando cuanto cuanta de del desde donde el ella ellos en entonces era es esa ese eso esta estan este esto estoy fue ha hace hacer hago hay la las le les lo los mas me mi mucho muy nada ni no nos o para pero poco por porque puede puedo que quien se ser si sin sobre son su sus tambien te tengo ti tiene tu un una uno unos unas va voy vos y ya yo quiero saber decime explicame significa pasa sirve experimento aca'.split(' '));
/** Palabras que quieren decir lo mismo en las preguntas de clase. */
const IGUALES = ['calor caliente calentar caliento calienta', 'frio fria enfriar enfria frios', 'masa pesa pesar peso kilos', 'rapido rapidez velocidad veloz', 'agrandar grande mayor aumentar aumenta sube subir subo', 'achicar chico menor bajar baja bajo disminuir', 'corriente amperes intensidad', 'tension voltaje volt voltios', 'grafica grafico curva', 'espejo espejos', 'burbuja burbujas gas', 'cerrar cierro cortar corto parar paro', 'abrir abro', 'luz lampara', 'pez peces', 'separar separo separa separan', 'esperar espero reposo', 'borroso borrosa desenfocado', 'grillo grillos comida', 'largo longitud'];
export const plano = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/₀|₁|₂|₃|₄|₅|₆|₇|₈|₉/g, x => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(x)));
const raiz = (p: string) => { let r = p; if (r.length > 4) r = r.replace(/(es|s)$/, ''); if (r.length > 4) r = r.replace(/(ando|iendo|idad|idades|ida|ido|ada|ado|aron|ieron|amos|emos|imos|cion|mente|ar|er|ir|an|en|a|e|o)$/, ''); return r; };
const GRUPO = new Map<string, string>(); IGUALES.forEach((g, i) => g.split(' ').forEach(p => GRUPO.set(raiz(p), '#' + i)));
/** Una palabra vale por su raíz y, si tiene sinónimos, por su grupo (con menos peso). */
export const palabras = (s: string) => [...new Set((plano(s).match(/[a-z0-9]+/g) ?? []).filter(p => p.length > 1 && !VACIAS.has(p)).map(raiz))];

interface Entrada { q?: string; r: string; pista?: string; fuerte: Set<string>; debil: Set<string>; peso: number }
const limpio = (s: string) => s.replace(/\s+/g, ' ').trim();
const conPunto = (s: string) => /[.!?…»]$/.test(s) ? s : s + '.';

export interface Ayudante { preguntar: (texto: string, s: Situacion) => Respuesta; sugerencias: string[] }

const num = (e: Experimento, c: Control, x: any) => c.t === 'num' ? lectura(x, c.paso) + (c.u ? ' ' + c.u : '') : c.t === 'op' ? c.ops.find(o => o[0] === x)?.[1] ?? '' : x ? 'sí' : 'no';

/** Compara lecturas con un control en un valor bajo y uno alto, dejando lo demás como está. */
export function comparar(e: Experimento, c: Control, s: Situacion, opcion?: string): string {
  if (c.t === 'op' && opcion === undefined) return '';
  const [a, b] = c.t === 'num' ? [c.min, c.max] : c.t === 'op' ? [s.v[c.k], opcion] : [false, true], fin = (x: any) => e.tiempo?.max({ ...s.v, [c.k]: x }) ?? 0, tt = s.t || Math.min(fin(a), fin(b)) / 2, cuando = e.tiempo && !s.t ? ' y el tiempo por la mitad' : '';
  if (a === b) return `Ya tenés elegido «${num(e, c, a)}». Mirá las lecturas y compará con otra opción.`;
  const f = (x: any) => { const v = { ...s.v, [c.k]: x }; return e.calc(v, e.tiempo ? Math.min(tt, e.tiempo.max(v)) : 0); }, A = f(a), B = f(b), l: string[] = [];
  for (const q of e.lecturas) { const x = lectura(A[q.k], q.res), y = lectura(B[q.k], q.res); if (x !== y && x !== '—' && y !== '—') l.push(`- ${q.l}: de ${x} a ${y}${q.u && typeof B[q.k] === 'number' ? ' ' + q.u : ''}`); }
  const cab = c.t === 'num' ? `Con todo lo demás como lo tenés ahora${cuando}, si «${c.l}» pasa de ${num(e, c, a)} a ${num(e, c, b)}:` : c.t === 'op' ? `Con todo lo demás como lo tenés ahora${cuando}, si cambiás «${num(e, c, a)}» por «${num(e, c, b)}»:` : `Con todo lo demás como lo tenés ahora${cuando}, al activar «${c.l}»:`;
  return l.length ? `${cab}\n\n${l.slice(0, 4).join('\n')}` : `Con todo lo demás como lo tenés ahora${cuando}, cambiar «${c.l}» no modifica ninguna lectura.`;
}

const pasoActual = (e: Experimento, s: Situacion) => e.guia.findIndex((_, i) => !s.hechos[i]);
function queHago(e: Experimento, s: Situacion): Respuesta {
  const i = pasoActual(e, s), n = e.guia.length, L: Respuesta['sugerencias'] = ['¿Para qué sirve este paso?', '¿Cómo registro los datos?'];
  if (i < 0) return { tipo: 'paso', r: s.modo === 'guiado' ? 'Ya hiciste todos los pasos. Ahora completá «¿Qué observaste?» y «¿Qué concluís?». Fijate si los datos apoyan tu hipótesis.' : 'Ya hiciste todos los pasos. Podés cambiar otra variable y ver qué pasa, o probar el desafío en «Aprender».', sugerencias: ['¿Cómo escribo la conclusión?'] };
  const cab = s.hechos.some(Boolean) ? `Vas bien: ${s.hechos.filter(Boolean).length} de ${n} pasos hechos.` : 'Empecemos.';
  return { tipo: 'paso', r: `${cab}\n\n**Paso ${i + 1}:** ${e.guia[i].t}${e.guia[i].ok ? '' : '\n\nCuando lo termines, marcalo en el procedimiento.'}${s.modo === 'guiado' ? '' : '\n\nLa lista completa está en «Experimento guiado».'}`, sugerencias: L };
}

type Intencion = [RegExp, (e: Experimento, s: Situacion) => Respuesta];
/** Las primeras ayudas (saludo, gracias, qué hago) se atienden siempre. */
const GENERALES = 3;
const INTENCIONES: Intencion[] = [
  [/^(hola|buenas|buen dia|que tal)\b.{0,12}$/, e => ({ tipo: 'saludo', r: `¡Hola! Te ayudo con «${e.titulo}». Podés preguntarme qué hacer ahora o por qué pasa lo que ves.` })],
  [/^(muchas )?gracias\b|^(ok|dale|listo|entendi)$/, () => ({ tipo: 'saludo', r: '¡De nada! Si te trabás en otro paso, preguntame «¿Qué hago ahora?».' })],
  [/^(que|como) (hago|tengo que hacer|sigo|sigue|hay que hacer|empiezo|arranco|se hace)( ahora| primero| despues| aca| en este experimento| este experimento)?$|\b(siguiente|proximo) paso\b|\bpor donde (empiezo|arranco)\b|^(ayuda|ayudame|no entiendo( nada)?|me trabe|estoy perdid[oa]|y ahora( que)?|sigo|siguiente|empezar)$/, queHago],
  [/\b(este|ese) paso\b/, (e, s) => { const i = pasoActual(e, s); return i < 0 ? queHago(e, s) : { tipo: 'paso', r: `El paso ${i + 1} es: ${e.guia[i].t}\n\nSirve para responder la pregunta del experimento: ${e.pregunta} Al hacerlo, tené presente esta idea: ${e.conceptos[Math.min(i, e.conceptos.length - 1)]}` }; }],
  [/\b(registr\w*|anoto|anotar|guardo los datos|tabla de datos)\b/, (e, s) => ({ tipo: 'paso', r: `Ajustá las variables y tocá «Registrar medición». Se guarda una fila con los valores de ese momento. ${s.filas.length ? `Ya tenés ${s.filas.length === 1 ? 'una medición' : s.filas.length + ' mediciones'}. ` : ''}Cambiá una sola variable por vez: así sabés cuál produjo el cambio.` })],
  [/\bhipotesis\b/, e => ({ tipo: 'paso', r: `Es tu respuesta provisoria a la pregunta: ${e.pregunta}\n\nEscribila antes de medir, así: «Creo que… porque…». No importa si después los datos la contradicen: de eso también se aprende.`, sugerencias: ['¿Qué hago ahora?'] })],
  [/\b(conclu\w*|informe)\b/, (_, s) => ({ tipo: 'paso', r: `Una buena conclusión responde la pregunta, menciona datos que registraste y dice si tu hipótesis se cumplió. Podés empezar con: «Al cambiar… observé que… Esto se explica porque…».${s.filas.length < 2 ? '\n\nTodavía tenés pocas mediciones. Registrá por lo menos dos antes de concluir.' : ''}` })],
  [/\b(grafic\w*|ejes?)\b(?!.*(significa|pendiente|recta|curva|reconozco|para que))/, (e, s) => { const n = (k: string) => k === 't' ? 'el tiempo' : `«${[...e.controles, ...e.lecturas].find(q => q.k === k)?.l ?? k}»`; return { tipo: 'paso', r: e.grafico ? `La gráfica aparece sola debajo de la tabla cuando registrás mediciones${s.filas.length ? '' : ' (todavía no tenés ninguna)'}. Conviene poner ${n(e.grafico.x)} en el eje horizontal y ${n(e.grafico.y)} en el vertical, con tres puntos o más.` : 'Este experimento no se estudia con una gráfica. Compará las filas de la tabla. En «Exploración libre» podés elegir los ejes si querés probar.' }; }],
  [/\b(empezar de nuevo|reiniciar|reinicio|volver a empezar|borrar todo)\b/, e => ({ tipo: 'dato', r: `«Valores iniciales» devuelve las variables a como estaban.${e.tiempo ? ' «Reiniciar», debajo del dibujo, vuelve el tiempo a cero.' : ''} Tus mediciones no se borran, salvo que toques «Borrar datos».` })],
  [/\b(desafio|respuesta correcta|cual es la correcta|opcion)\b/, e => ({ tipo: 'pista', r: `No te doy la opción, pero sí una pista: ${e.conceptos[0]}\n\nProbalo en la simulación antes de elegir.` })],
  [/\b(sos|eres) (una? )?(ia|robot|persona|humano|inteligencia)|\bquien sos\b|\bchatgpt\b/, () => ({ tipo: 'saludo', r: 'Soy un buscador de respuestas escritas para este experimento. No soy una persona ni una inteligencia artificial que inventa textos. Lo que escribís no sale de este dispositivo.' })],
  [/\b(peligro\w*|seguridad|cuidado|puedo hacerlo en casa|en mi casa|casero)\b/, e => ({ tipo: 'dato', r: e.seguridad ? `**En el laboratorio real:** ${e.seguridad}` : 'Acá no hay riesgo: es una simulación. Si lo hacés de verdad, que sea con tu docente o con un adulto.' })],
  [/\b(que variables|que puedo cambiar|que controles|que cambio)\b/, e => ({ tipo: 'dato', r: `Podés cambiar:\n\n${e.controles.map(c => `- ${c.l}`).join('\n')}\n\nCambiá una por vez.` })],
];

export function crear(e: Experimento, propias: Propia[] = [], casa?: Casero): Ayudante {
  const E: Entrada[] = [], sumar = (q: string | undefined, claves: string, r: string, peso: number, pista?: string) => E.push({ q, r: limpio(r) === '' ? r : r.trim(), pista, fuerte: new Set(palabras((q ?? '') + ' ' + claves)), debil: new Set(palabras(r)), peso });
  for (const [q, k, p, r] of propias) sumar(q, k, r, 1.25, p || undefined);
  for (const c of e.conceptos) sumar(undefined, (c.match(/\*\*(.+?)\*\*/g) ?? []).join(' '), c, 1);
  for (const l of e.limites) sumar(undefined, 'limite modelo real verdad', conPunto(l), 0.7);
  sumar(undefined, 'formula modelo ecuacion calcula cuenta', `El modelo que usa la simulación es: ${conPunto(e.modelo)}`, 0.95);
  if (casa) sumar(undefined, 'casa casero hacer', `Podés hacer una versión en tu casa: «${casa.t}». El enlace está arriba, debajo de la pregunta.`, 1);
  const N = E.length, df = new Map<string, number>(); for (const x of E) for (const p of new Set([...x.fuerte, ...x.debil])) df.set(p, (df.get(p) ?? 0) + 1);
  const idf = (p: string) => Math.log(1 + N / (df.get(p) ?? N));
  const grupos = E.map(x => new Set([...x.fuerte].map(p => GRUPO.get(p)).filter(Boolean)));
  // Varias preguntas son del vocabulario del experimento aunque no tengan una respuesta exacta.
  const vocab = new Set([...palabras([e.titulo, e.pregunta, e.tema, ...e.controles.flatMap(c => [c.l, ...(c.t === 'op' ? c.ops.map(o => o[1]) : [])]), ...e.lecturas.map(l => l.l), ...e.guia.map(p => p.t), ...(e.materiales ?? [])].join(' '))]);
  const sugerencias = propias.map(p => p[0]);
  const nombre = (l: string, P: string[]) => { const w = palabras(l.replace(/\(.*?\)/g, '')), n = w.filter(p => P.includes(p)).length; return w.length ? n / w.length : 0; };

  // Palabras de todos los días que nombran una variable.
  const COMUNES: [RegExp, string][] = [[/\b(calor|calient\w*|calentar|caliento|frio|fria|enfri\w*)\b/, 'temperatura'], [/\b(rapido|velocidad)\b/, 'velocidad'], [/\b(lejos|cerca|alej\w*|acerc\w*)\b/, 'distancia'], [/\b(pesado|liviano|pesa|peso)\b/, 'masa']];

  const preguntar = (texto: string, s: Situacion): Respuesta => {
    const t = plano(texto).replace(/[¿?¡!.,;:«»"]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(che|eh|hola|profe|por favor) (?=\S+ \S)/, '');
    if (!t) return { tipo: 'fuera', r: 'Escribí una pregunta o elegí una de la lista.', sugerencias: sugerencias.slice(0, 3) };
    for (const p of propias) if (plano(p[0]).replace(/[¿?¡!.,;:«»"]/g, ' ').replace(/\s+/g, ' ').trim() === t) return p[2] ? { tipo: 'pista', r: p[2], mas: p[3] } : { tipo: 'dato', r: p[3] };
    const P = palabras(t);
    // «¿Qué pasa si subo X?»: primero se invita a probar; el resultado calculado queda a un toque.
    const cambia = /\b(que pasa(ria)?|que ocurre|que sucede|como (cambia|influye|afecta)|que efecto)\b/.test(t) || /\bsi (subo|bajo|aumento|cambio|pongo|agrego|muevo|duplico|activo)\b/.test(t);
    const define = /^(que|quien) (es|son|significa|quiere decir)\b/.test(t), Q = [...P, ...COMUNES.filter(c => c[0].test(t)).map(c => raiz(c[1]))];
    const puntos = E.map((x, i) => { let a = 0, total = 0, n = 0; for (const p of P) { const w = idf(p); total += w; if (x.fuerte.has(p)) { a += w; n++; } else if (GRUPO.has(p) && grupos[i].has(GRUPO.get(p))) { a += w * 0.6; n += 0.6; } else if (x.debil.has(p)) { a += w * 0.4; n += 0.4; } } const def = !define ? 1 : x.q ? (/^¿Qué (es|son|significa)/.test(x.q) ? 1.2 : 0.55) : x.peso === 1 ? 1.45 : 1; return total ? a / total * x.peso * def * Math.min(1, 0.72 + n * 0.14) : 0; });
    const mejor = puntos.indexOf(Math.max(...puntos)), g = puntos[mejor] ?? 0;
    const control = e.controles.map(c => [c, nombre(c.l, Q)] as const).filter(x => x[1] >= 0.5 && x[0].t !== 'op' && (!x[0].si || x[0].si(s.v))).sort((a, b) => b[1] - a[1])[0]?.[0];
    // Las ayudas generales (pasos, registro, informe) ceden solo ante una pregunta propia que coincida casi entera.
    const propia = g > 0.8 && !!E[mejor].q;
    for (const [i, [re, f]] of INTENCIONES.entries()) if ((i < GENERALES || !propia) && re.test(t)) return f(e, s);
    if (/^para que (sirve|se usa|me sirve)( (saber|hacer|todo))?( (esto|eso|este experimento|en la vida|en la vida real))?$/.test(t)) { const x = propias.find(p => /^¿Para qué (sirve|se usa) (saber esto|esto|de verdad)/.test(p[0])); return { tipo: 'dato', r: x ? x[3] : `Para responder esta pregunta: ${e.pregunta} La idea que hay detrás es esta: ${e.conceptos[0]}` }; }
    // «¿Y en la Luna?», «con vinagre»: nombra una opción de un control.
    let op: { c: Control; k: string; n: number } | undefined; for (const c of e.controles) if (c.t === 'op' && (!c.si || c.si(s.v))) for (const [k, l] of c.ops) { const n = P.includes(palabras(l)[0]) ? nombre(l, P) : 0; if (n > 0 && n > (op?.n ?? 0)) op = { c, k, n }; }
    if (op && !propia && !/^(como|quien)\b/.test(t) && (cambia || /^(y |con |en |si )/.test(t) || g < 0.5)) return { tipo: 'pista', r: `Elegí «${num(e, op.c, op.k)}» en «${op.c.l}», dejá lo demás como está y mirá qué lecturas cambian.`, mas: comparar(e, op.c, s, op.k) };
    if (cambia && control && !propia) return { tipo: 'pista', r: `Es una buena pregunta para la simulación. Cambiá solo «${control.l}», dejá lo demás fijo y mirá las lecturas. ¿Qué esperás que pase?`, mas: comparar(e, control, s) };
    const lec = e.lecturas.map(l => [l, nombre(l.l, P)] as const).filter(x => x[1] >= 0.5).sort((a, b) => b[1] - a[1])[0];
    const leer = (l: Experimento['lecturas'][number]): Respuesta => { const c = e.calc(s.v, s.t), u = l.u && typeof c[l.k] === 'number' ? ' ' + l.u : ''; return { tipo: 'dato', r: `«${l.l}» es una de las lecturas del experimento. Ahora marca **${lectura(c[l.k], l.res)}${u}**. Cambiá una variable y fijate si se modifica.`, sugerencias: sugerencias.slice(0, 2) }; };
    if (lec?.[1] === 1 && /^(cuant[oa]s?|que valor|cual es)\b/.test(t) && !propia) return leer(lec[0]);
    if (g >= 0.5) { const x = E[mejor], otras = sugerencias.filter(q => q !== x.q).slice(0, 2); return x.pista ? { tipo: 'pista', r: x.pista, mas: x.r, sugerencias: otras } : { tipo: 'dato', r: x.r, sugerencias: otras }; }
    if (lec) return leer(lec[0]);
    if (control) { const d = control.ayuda ? ' ' + conPunto(control.ayuda) : ''; return { tipo: 'dato', r: `«${control.l}» es una variable que podés cambiar. Ahora está en **${num(e, control, s.v[control.k])}**.${d}`, sugerencias: [`¿Qué pasa si cambio ${control.l.toLowerCase()}?`] }; }
    const sabe = P.some(p => vocab.has(p) || df.has(p));
    if (g >= 0.32 && E[mejor].q && sabe) return { tipo: 'fuera', r: `No estoy seguro de haber entendido. ¿Quisiste preguntar esto?`, sugerencias: [E[mejor].q!, ...sugerencias.filter(q => q !== E[mejor].q).slice(0, 2)] };
    return { tipo: 'fuera', r: sabe ? 'No tengo una respuesta para eso. Probá con otras palabras o con una de estas preguntas. También podés preguntarle a tu docente.' : `Solo sé sobre este experimento, «${e.titulo}». Podés preguntarme, por ejemplo:`, sugerencias: ['¿Qué hago ahora?', ...sugerencias.slice(0, 3)] };
  };
  return { preguntar, sugerencias };
}
