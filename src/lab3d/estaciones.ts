/** Escenas 3D. No calculan física: dibujan lo que devuelve `calc` del mismo experimento 2D. */
import * as T from 'three';
import { colorFeno } from '../lab/exps/quimica';
import { lectura, type Vars } from '../lab/tipos';

export type Poner = (k: string, x: any) => void;
export interface Tirable { o: T.Object3D; mover?: (p: T.Vector3, rayo: T.Ray) => void; tocar?: () => void; plano?: 'frente' | 'piso'; ayuda: string; /** Texto del botón grande que hace lo mismo que tocar el objeto. */ boton?: string }
export interface Estacion {
  id: string; corto: string; g: T.Group; mira: T.Vector3; ojo: T.Vector3; tirables: Tirable[];
  /** Refleja variables, resultados y tiempo del modelo. */
  ver: (v: Vars, c: Record<string, any>, t: number) => void;
  /** Animación continua (partículas, corriente, goteo). */
  animar?: (dt: number) => void;
  /** Dibujo auxiliar antes de la escena principal. */
  previo?: (r: T.WebGLRenderer, e: T.Scene) => void;
}
export const RAD = Math.PI / 180, v3 = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
export const mat = (color: T.ColorRepresentation, rugoso = 0.6, metal = 0) => new T.MeshStandardMaterial({ color, roughness: rugoso, metalness: metal });
export const vidrio = () => new T.MeshStandardMaterial({ color: '#eaf6fc', roughness: 0.05, transparent: true, opacity: 0.3, side: T.DoubleSide, depthWrite: false });
export const liquido = (c: string, op = 0.7) => new T.MeshStandardMaterial({ color: c, roughness: 0.15, transparent: true, opacity: op, depthWrite: false });
export const METAL = () => mat('#aeb9c0', 0.3, 0.8), OSCURO = () => mat('#26343d', 0.6);
export const pon = <M extends T.Object3D>(g: T.Object3D, m: M, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); g.add(m); return m; };
export const malla = (geo: T.BufferGeometry, m: T.Material) => { const o = new T.Mesh(geo, m); o.castShadow = !(m as any).transparent; o.receiveShadow = true; return o; };
export const caja = (x: number, y: number, z: number, m: T.Material) => malla(new T.BoxGeometry(x, y, z), m);
export const cil = (r: number, h: number, m: T.Material, r2 = r, abierto = false) => malla(new T.CylinderGeometry(r2, r, h, 32, 1, abierto), m);
export const bola = (r: number, m: T.Material, n = 28) => malla(new T.SphereGeometry(r, n, n / 2), m);
const tubo = (p: T.Vector3[], r: number, m: T.Material) => { const c = new T.CurvePath<T.Vector3>(); for (let i = 1; i < p.length; i++) c.add(new T.LineCurve3(p[i - 1], p[i])); return malla(new T.TubeGeometry(c as any, p.length * 14, r, 8), m); };

/** Pantalla con texto: solo se vuelve a dibujar cuando cambia lo que dice. */
export function cartel(w: number, h: number, fondo = '#13232e') {
  const k = document.createElement('canvas'); k.width = 768; k.height = Math.round(768 * h / w); const x = k.getContext('2d')!, tx = new T.CanvasTexture(k); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx, toneMapped: false })); let ult = '';
  const escribir = (titulo: string, filas: [string, string][] = [], tinta = '#fff', dato = '#b8f2d6') => {
    const s = titulo + JSON.stringify(filas); if (s === ult) return; ult = s; x.fillStyle = fondo; x.fillRect(0, 0, k.width, k.height); x.fillStyle = '#ffd23f'; x.fillRect(0, 0, k.width, 10);
    const alto = (k.height - 20) / (filas.length + 1.15); x.textBaseline = 'middle'; x.fillStyle = tinta; let t = Math.min(alto * 0.6, 64); x.font = `800 ${t}px "Archivo Variable", Archivo, sans-serif`; const an = x.measureText(titulo).width; if (an > 700) { t *= 700 / an; x.font = `800 ${t}px "Archivo Variable", Archivo, sans-serif`; } x.textAlign = 'left'; x.fillText(titulo, 34, 14 + alto * 0.6);
    filas.forEach(([a, b], i) => { const y = 14 + alto * (i + 1.65), c = Math.min(alto * 0.5, 54); x.textAlign = 'left'; x.fillStyle = '#c9d8e0'; x.font = `500 ${c * 0.8}px "Archivo Variable", Archivo, sans-serif`; x.fillText(a, 34, y); x.textAlign = 'right'; x.fillStyle = dato; x.font = `600 ${c}px "Chivo Mono", monospace`; x.fillText(b, k.width - 34, y); });
    tx.needsUpdate = true;
  };
  return { m, escribir };
}
export const ALTO = 0.92;
export function mesada(g: T.Group, an = 2.1) { pon(g, caja(an, 0.06, 0.95, mat('#e9eef0', 0.35)), 0, ALTO - 0.03); pon(g, caja(an - 0.1, ALTO - 0.16, 0.8, mat('#2f7fb8', 0.7)), 0, (ALTO - 0.06) / 2 + 0.05, -0.02); pon(g, caja(an - 0.16, 0.1, 0.72, OSCURO()), 0, 0.05, -0.02); for (const x of [-an / 4, an / 4]) pon(g, caja(0.22, 0.02, 0.03, METAL()), x, 0.7, 0.4); }
export function pantalla(g: T.Group, x = 0, y = 2.2, z = -0.42, w = 1.5, h = 0.62) { const c = cartel(w, h); pon(g, caja(w + 0.06, h + 0.06, 0.04, OSCURO()), x, y, z - 0.025); pon(g, c.m, x, y, z); return c; }
export function soporte(g: T.Group, x: number, h: number, brazo: number, y: number, z = 0) { pon(g, caja(0.3, 0.03, 0.2, METAL()), x, ALTO + 0.015, z); pon(g, cil(0.011, h, METAL()), x, ALTO + h / 2, z); const b = cil(0.009, Math.abs(brazo), METAL()); b.rotation.z = Math.PI / 2; pon(g, b, x + brazo / 2, y, z); }
export const comun = (id: string, corto: string, mira = v3(0, 1.5, 0), ojo = v3(0, 1.62, 2.1)) => ({ id, corto, g: new T.Group(), mira, ojo, tirables: [] as Tirable[] });

/* ---------- Péndulo a escala real ---------- */
function pendulo(poner: Poner): Estacion {
  const e = comun('pendulo', 'Péndulo', v3(0, 1.45, 0), v3(0, 1.6, 4)), { g } = e, Y = 2.75, viga = METAL();
  pon(g, caja(1.5, 0.09, 0.12, viga), 0, Y + 0.045); for (const x of [-0.7, 0.7]) { pon(g, caja(0.07, Y, 0.07, viga), x, Y / 2, -0.35); pon(g, caja(0.07, 0.07, 0.42, viga), x, Y + 0.04, -0.18); pon(g, caja(0.12, 0.05, 0.8, viga), x, 0.025, -0.35); }
  const brazo = pon(g, new T.Group(), 0, Y), hilo = pon(brazo, cil(0.005, 1, mat('#32424c'))), masa = pon(brazo, bola(1, mat('#c2185b', 0.3)));
  const arco = pon(g, new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#0a5fa3', transparent: true, opacity: 0.16, side: T.DoubleSide })), 0, Y, -0.02);
  const c = pantalla(g, 0, 0.62, -0.5, 1.3, 0.62); let quieto = true, abre = 0;
  e.tirables.push({ o: masa, ayuda: 'Arrastrá la masa para elegir la amplitud', mover: p => { if (quieto) poner('ang', Math.atan2(Math.abs(p.x), Y - p.y) / RAD); } });
  return { ...e, ver: (v, r, t) => { quieto = t === 0; brazo.rotation.z = r.th * RAD; hilo.scale.y = v.L; hilo.position.y = -v.L / 2; masa.position.y = -v.L; masa.scale.setScalar(0.035 + Math.cbrt(v.m) * 0.009); const k = v.L * 1000 + v.ang; if (k !== abre) { abre = k; arco.geometry.dispose(); arco.geometry = new T.CircleGeometry(v.L, 40, -Math.PI / 2 - v.ang * RAD, 2 * v.ang * RAD); } c.escribir('Péndulo', [['cronómetro', lectura(t, 0.01) + ' s'], ['oscilaciones', String(r.n)], ['largo', lectura(v.L, 0.1) + ' m']]); } };
}

/* ---------- Empuje ---------- */
const CUERPOS: Record<string, string> = { aluminio: '#b9c4cb', acero: '#6d757c', ladrillo: '#b5623c', pino: '#d9ae6b', hielo: '#cfeaf6' }, LIQUIDOS: Record<string, string> = { agua: '#5aa9dd', mar: '#3f8fc0', aceite: '#e0c04a', glicerina: '#d8dfe2' };
function empuje(poner: Poner): Estacion {
  const e = comun('empuje-arquimedes', 'Empuje'), { g } = e; mesada(g); soporte(g, -0.42, 0.95, 0.42, ALTO + 0.93, -0.05); const c = pantalla(g);
  const R = 0.21, NIV = ALTO + 0.3; pon(g, cil(R, 0.4, vidrio(), R, true), 0, ALTO + 0.21, -0.05); const agua = pon(g, cil(R - 0.008, 0.29, liquido('#5aa9dd', 0.55)), 0, ALTO + 0.155, -0.05); pon(g, cil(R, 0.012, vidrio()), 0, ALTO + 0.006, -0.05);
  pon(g, cil(0.035, 0.2, vidrio(), 0.035, true), 0, ALTO + 0.8, -0.05); const aguja = pon(g, cil(0.034, 0.012, mat('#c2185b')), 0, ALTO + 0.86, -0.05), hilo = pon(g, cil(0.004, 1, mat('#32424c')), 0, 1, -0.05), cubo = pon(g, caja(1, 1, 1, mat('#b9c4cb', 0.4, 0.2)), 0, 1, -0.05);
  const flE = new T.ArrowHelper(v3(0, 1, 0), v3(0, 0, 0), 0.1, '#1b7f5c', 0.05, 0.035), flP = new T.ArrowHelper(v3(0, -1, 0), v3(0, 0, 0), 0.1, '#c2185b', 0.05, 0.035); g.add(flE, flP); let lado = 0.1;
  e.tirables.push({ o: cubo, ayuda: 'Arrastrá el cuerpo hacia abajo para sumergirlo', mover: p => poner('s', (NIV + lado / 2 - p.y) / lado * 100) });
  return { ...e, ver: (v, r) => { lado = Math.cbrt(v.V) * 0.021; const y = NIV + lado / 2 - lado * r.sr / 100 + (r.sr ? 0 : 0.03); cubo.scale.setScalar(lado); cubo.position.y = y; (cubo.material as T.MeshStandardMaterial).color.set(CUERPOS[v.c]); (agua.material as T.MeshStandardMaterial).color.set(LIQUIDOS[v.l]); const ya = ALTO + 0.87 - Math.min(0.14, r.D * 0.006), sup = y + lado / 2; aguja.position.y = ya; hilo.scale.y = Math.max(0.01, ya - sup); hilo.position.y = (ya + sup) / 2;
    const f = (a: T.ArrowHelper, F: number, x: number) => { a.visible = F > 0.02; a.position.set(x, y, 0.06); a.setLength(0.06 + F * 0.012, 0.04, 0.03); }; f(flP, r.P, lado / 2 + 0.03); f(flE, r.E, -lado / 2 - 0.03);
    c.escribir('Dinamómetro', [['lectura', lectura(r.D, 0.01) + ' N'], ['empuje (verde)', lectura(r.E, 0.01) + ' N'], ['peso (rojo)', lectura(r.P, 0.01) + ' N']]); } };
}

/* ---------- Titulación ---------- */
function titulacion(poner: Poner): Estacion {
  const e = comun('titulacion', 'Titulación', v3(0, 1.5, 0), v3(0, 1.5, 1.85)), { g } = e; mesada(g); soporte(g, -0.36, 0.98, 0.36, ALTO + 0.8); const c = pantalla(g, 0, 2.2, -0.42, 1.2, 0.46);
  pon(g, caja(0.36, 0.02, 0.36, mat('#fff')), 0, ALTO + 0.01); const H = 0.55, B = ALTO + 0.4; pon(g, cil(0.024, H, vidrio(), 0.024, true), 0, B + H / 2); const col = pon(g, cil(0.019, 1, liquido('#bfe0f2', 0.85)), 0, B); for (let i = 0; i <= 10; i++) pon(g, caja(i % 5 ? 0.012 : 0.022, 0.0025, 0.002, OSCURO()), 0.008, B + H - 0.025 - i * 0.05, 0.025);
  pon(g, cil(0.006, 0.09, vidrio(), 0.013), 0, B - 0.05); const llave = pon(g, new T.Group(), 0, B - 0.02); const pal = pon(llave, caja(0.13, 0.026, 0.026, mat('#c2185b', 0.4))); pal.position.z = 0.03; const toque = pon(llave, caja(0.22, 0.12, 0.12, new T.MeshBasicMaterial({ visible: false })));
  const perfil = [[0.001, 0], [0.12, 0], [0.128, 0.012], [0.035, 0.2], [0.035, 0.27], [0.042, 0.275]].map(p => new T.Vector2(p[0], p[1])); pon(g, malla(new T.LatheGeometry(perfil, 40), vidrio()), 0, ALTO + 0.02); const liq = pon(g, malla(new T.BufferGeometry(), liquido('#f4f7f9', 0.85)), 0, ALTO + 0.026);
  const gota = pon(g, bola(0.007, liquido('#9fd0ee', 0.95), 12)); gota.visible = false; let abierta = false, V = 0, ac = 0, caida = 0, hv = -1;
  e.tirables.push({ o: toque, boton: 'Abrir o cerrar la llave', ayuda: 'Tocá la llave para abrir o cerrar la bureta', tocar: () => { abierta = !abierta && V < 50; } });
  return { ...e, ver: (v, r) => { V = v.Vb; const h = Math.max(0.001, 0.525 - V * 0.01); col.scale.y = h; col.position.y = B + h / 2; const n = 0.035 + (25 + V) * 0.0011; if (n !== hv) { hv = n; const w = (y: number) => 0.124 - 0.093 * Math.max(0, y - 0.006) / 0.188; liq.geometry.dispose(); liq.geometry = new T.CylinderGeometry(w(n), w(0) - 0.002, n, 36); liq.position.y = ALTO + 0.026 + n / 2; } (liq.material as T.MeshStandardMaterial).color.set(colorFeno(r.pH)); c.escribir('Titulación', [['pH', lectura(r.pH, 0.01)], ['NaOH agregado', lectura(V, 0.01) + ' mL'], [r.tono, '']]); },
    animar: dt => { if (V >= 50) abierta = false; pal.rotation.z += ((abierta ? Math.PI / 2 : 0) - pal.rotation.z) * Math.min(1, dt * 12); if (abierta) { ac += dt * 2; if (ac >= 0.1) { const n = Math.floor(ac * 10) / 10; ac -= n; poner('Vb', V + n); } } gota.visible = abierta; if (abierta) { caida = (caida + dt * 3) % 1; gota.position.y = B - 0.1 - caida * caida * 0.22; } } };
}

/* ---------- Circuito ---------- */
function circuito(poner: Poner): Estacion {
  const e = comun('serie-paralelo', 'Circuito', v3(0, 1.45, 0), v3(0, 1.85, 1.8)), { g } = e; mesada(g); const c = pantalla(g), Y = ALTO + 0.05; pon(g, caja(1.5, 0.03, 0.72, mat('#17414f', 0.8)), 0, ALTO + 0.015);
  const pila = pon(g, new T.Group(), 0, Y + 0.045, 0.24); const p1 = cil(0.05, 0.2, OSCURO()), p2 = cil(0.05, 0.1, mat('#d98a1f', 0.4)), p3 = cil(0.018, 0.02, METAL()); for (const [m, x] of [[p1, -0.05], [p2, 0.1], [p3, 0.16]] as const) { m.rotation.z = Math.PI / 2; pon(pila, m, x); }
  const foco = () => { const h = new T.Group(); pon(h, cil(0.05, 0.05, OSCURO()), 0, 0.02); pon(h, cil(0.028, 0.05, METAL()), 0, 0.065); const f = pon(h, bola(0.012, new T.MeshStandardMaterial({ color: '#553', emissive: '#ffb53a', emissiveIntensity: 0 })), 0, 0.15); const am = pon(h, bola(0.07, new T.MeshStandardMaterial({ color: '#fff6dc', emissive: '#ffc95e', emissiveIntensity: 0, transparent: true, opacity: 0.35, depthWrite: false })), 0, 0.15); const l = pon(h, new T.PointLight('#ffce7a', 0, 2.5, 2), 0, 0.2); g.add(h); return { h, brillo: (p: number, mala: boolean) => { const b = Math.min(1.6, p / 0.6); (f.material as any).emissiveIntensity = b * 6; (am.material as any).emissiveIntensity = b * 1.1; (am.material as any).color.set(mala ? '#4b4640' : '#fff6dc'); l.intensity = b * 1.2; } }; };
  const a = foco(), b = foco(), cobre = mat('#c9702f', 0.35, 0.5); let cables: T.Object3D[] = [], caminos: { p: T.CurvePath<T.Vector3>; k: 'I1' | 'I2' }[] = [], modo = '', I: Record<string, number> = { I1: 0, I2: 0 }, fase: Record<string, number> = { I1: 0, I2: 0 };
  const N = 16, cargas = Array.from({ length: N * 2 }, () => pon(g, bola(0.011, new T.MeshBasicMaterial({ color: '#7fd0ff' }), 10)));
  const armar = (m: string) => { modo = m; cables.forEach(o => { g.remove(o); (o as T.Mesh).geometry.dispose(); }); const P = (x: number, z: number) => v3(x, Y, z); const lazo = (z: number) => [P(0.16, 0.24), P(0.62, 0.24), P(0.62, z), P(-0.62, z), P(-0.62, 0.24), P(-0.15, 0.24)]; const cs = m === 'serie' ? [lazo(-0.2)] : [lazo(0.02), lazo(-0.26)]; cables = cs.map(l => pon(g, tubo(l, 0.007, cobre)));
    caminos = cs.map((l, i) => { const p = new T.CurvePath<T.Vector3>(); for (let j = 1; j < l.length; j++) p.add(new T.LineCurve3(l[j - 1], l[j])); return { p, k: i ? 'I2' : 'I1' }; }); a.h.position.set(m === 'serie' ? 0.28 : 0, Y, m === 'serie' ? -0.2 : 0.02); b.h.position.set(m === 'serie' ? -0.28 : 0, Y, m === 'serie' ? -0.2 : -0.26); };
  let q = 'ok'; e.tirables.push({ o: b.h, boton: 'Quemar o cambiar la lámpara', ayuda: 'Tocá la lámpara 2 para quemarla o cambiarla', tocar: () => poner('q', q === 'ok' ? 'no' : 'ok') }, { o: pila, boton: 'Cambiar la conexión', ayuda: 'Tocá la pila para cambiar la conexión', tocar: () => poner('t', modo === 'serie' ? 'paralelo' : 'serie') });
  return { ...e, ver: (v, r) => { if (v.t !== modo) armar(v.t); q = v.q; a.brillo(r.P1, false); b.brillo(r.P2, v.q === 'no'); I = { I1: r.I1, I2: r.I2 }; c.escribir(v.t === 'serie' ? 'Lámparas en serie' : 'Lámparas en paralelo', [['corriente total', lectura(r.I, 1) + ' mA'], ['lámpara 1', lectura(r.P1, 0.01) + ' W'], ['lámpara 2', lectura(r.P2, 0.01) + ' W']]); },
    animar: dt => { cargas.forEach(o => { o.visible = false; }); caminos.forEach((k, j) => { fase[k.k] = (fase[k.k] + dt * Math.min(0.5, I[k.k] * 0.0009)) % 1; for (let i = 0; i < N; i++) { const o = cargas[j * N + i]; o.visible = I[k.k] > 0; o.position.copy(k.p.getPointAt((fase[k.k] + i / N) % 1)); o.position.y += 0.012; } }); } };
}

/* ---------- Gas ---------- */
function gas(poner: Poner): Estacion {
  const e = comun('gases', 'Gas en un cilindro'), { g } = e; mesada(g); const c = pantalla(g), R = 0.15, X0 = -0.7, K = 1.1 / 60, Y = ALTO + 0.24, eje = (m: T.Mesh) => { m.rotation.z = Math.PI / 2; return m; };
  pon(g, eje(cil(R, 1.16, vidrio(), R, true)), X0 + 0.58, Y); pon(g, eje(cil(R + 0.01, 0.03, METAL())), X0 - 0.015, Y); for (const x of [X0 + 0.1, X0 + 1.02]) pon(g, caja(0.05, 0.1, 0.24, OSCURO()), x, ALTO + 0.05); for (let i = 10; i <= 60; i += 10) pon(g, caja(0.004, 0.03, 0.004, OSCURO()), X0 + i * K, Y - R - 0.01, 0.03);
  const emb = pon(g, new T.Group(), 0, Y); pon(emb, eje(cil(R - 0.006, 0.035, mat('#3b4a53', 0.5))), 0.018); pon(emb, eje(cil(0.018, 0.3, METAL())), 0.18); pon(emb, eje(cil(0.09, 0.03, mat('#c2185b', 0.5))), 0.34);
  const M = 120, im = new T.InstancedMesh(new T.SphereGeometry(0.011, 10, 8), new T.MeshStandardMaterial({ color: '#0a5fa3', roughness: 0.4 }), M); im.frustumCulled = false; g.add(im); const p = Array.from({ length: M }, () => v3(Math.random(), 0, 0)), w = p.map(() => v3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize()), mt = new T.Matrix4(); p.forEach(q => { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * (R - 0.03); q.set(X0 + 0.03 + Math.random() * 0.8, Math.cos(a) * r, Math.sin(a) * r); }); let L = 0.9, vel = 0.4;
  e.tirables.push({ o: emb, ayuda: 'Arrastrá el émbolo para cambiar el volumen', mover: q => poner('V', (q.x - 0.34 - X0) / K) });
  return { ...e, ver: (v, r) => { L = v.V * K; emb.position.x = X0 + L; vel = 0.45 * Math.sqrt((v.T + 273.15) / 293); im.count = Math.round(v.n * 30); (im.material as T.MeshStandardMaterial).color.set(new T.Color('#0a5fa3').lerp(new T.Color('#e4572e'), (v.T + 20) / 140)); c.escribir('Gas encerrado', [['presión', lectura(r.P, 0.5) + ' kPa'], ['volumen', v.V + ' mL'], ['temperatura', v.T + ' °C']]); },
    animar: dt => { const a = X0 + 0.012, b = X0 + L - 0.012, rr = R - 0.02; for (let i = 0; i < im.count; i++) { const q = p[i], u = w[i]; q.addScaledVector(u, vel * dt); if (q.x > b) { q.x = b; u.x = -Math.abs(u.x); } if (q.x < a) { q.x = a; u.x = Math.abs(u.x); } const d = Math.hypot(q.y, q.z); if (d > rr) { const ny = q.y / d, nz = q.z / d, k = u.y * ny + u.z * nz; if (k > 0) { u.y -= 2 * k * ny; u.z -= 2 * k * nz; } q.y = ny * rr; q.z = nz * rr; } im.setMatrixAt(i, mt.makeTranslation(q.x, Y + q.y, q.z)); } im.instanceMatrix.needsUpdate = true; } };
}

/* ---------- Fases de la Luna ---------- */
const CAPA_LUNA = 1;
/** Iluminado solo por el Sol del modelo: las luces de la sala no alteran la fase. */
const astro = (tx: T.Texture) => new T.ShaderMaterial({ uniforms: { map: { value: tx } }, vertexShader: 'varying vec3 n;varying vec2 u;void main(){n=normalize(mat3(modelMatrix)*normal);u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D map;uniform vec3 sol;varying vec3 n;varying vec2 u;void main(){float l=smoothstep(-.02,.05,dot(normalize(n),sol));gl_FragColor=vec4(texture2D(map,u).rgb*(.09+.91*l),1.);\n#include <colorspace_fragment>\n}' });
function lienzo(pinta: (x: CanvasRenderingContext2D) => void) { const k = document.createElement('canvas'); k.width = 512; k.height = 256; pinta(k.getContext('2d')!); const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; return t; }
function luna(poner: Poner): Estacion {
  const e = comun('fases-luna', 'Fases de la Luna', v3(0, 1.5, 0), v3(0, 1.95, 2)), { g } = e; mesada(g); const Y = ALTO + 0.28, R = 0.4, c = pantalla(g, -0.52, 2.05, -0.42, 0.98, 0.62);
  const m = (i: number) => { const s = Math.sin(i * 91.7) * 4375.5; return s - Math.floor(s); };
  const tl = lienzo(x => { x.fillStyle = '#e9e6da'; x.fillRect(0, 0, 512, 256); for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(90,90,86,${0.08 + m(i) * 0.16})`; x.beginPath(); x.ellipse(m(i + 100) * 512, 40 + m(i + 200) * 176, 5 + m(i + 300) * 24, 4 + m(i + 300) * 17, 0, 0, 7); x.fill(); } }), tt = lienzo(x => { x.fillStyle = '#2d74ad'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#5b9a57'; for (let i = 0; i < 26; i++) { x.beginPath(); x.ellipse(m(i + 5) * 512, 40 + m(i + 50) * 170, 18 + m(i + 9) * 36, 10 + m(i + 70) * 26, m(i) * 3, 0, 7); x.fill(); } x.fillStyle = '#eef4f7'; x.fillRect(0, 0, 512, 20); x.fillRect(0, 236, 512, 20); });
  const sol = v3(-1, 0, 0), M = (t: T.Texture) => { const q = astro(t); q.uniforms.sol = { value: sol }; return q; };
  const S = pon(g, bola(0.1, new T.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false })), -0.86, Y); S.castShadow = false; pon(g, cil(0.012, Y - ALTO, METAL()), -0.86, (Y + ALTO) / 2); pon(g, cil(0.012, Y - ALTO, METAL()), 0, (Y + ALTO) / 2); pon(g, bola(0.1, M(tt)), 0, Y);
  const aro = pon(g, new T.Mesh(new T.TorusGeometry(R, 0.003, 8, 90), new T.MeshBasicMaterial({ color: '#7d8e98' })), 0, Y); aro.rotation.x = Math.PI / 2; const L = pon(g, bola(0.05, M(tl), 40)); L.layers.enable(CAPA_LUNA); const toque = pon(L, bola(0.1, new T.MeshBasicMaterial({ visible: false }), 10));
  const rt = new T.WebGLRenderTarget(512, 512, { samples: 4 }), cam = new T.PerspectiveCamera(17, 1, 0.05, 2), vista = new T.Mesh(new T.PlaneGeometry(0.72, 0.72), new T.MeshBasicMaterial({ map: rt.texture, toneMapped: false })); cam.layers.set(CAPA_LUNA); pon(g, caja(0.78, 0.78, 0.04, OSCURO()), 0.58, 2.05, -0.445); pon(g, vista, 0.58, 2.05, -0.42); g.add(cam);
  const w = v3(0, 0, 0); let sucio = true;
  e.tirables.push({ o: toque, plano: 'piso', ayuda: 'Arrastrá la Luna por su órbita', mover: p => { let a = Math.atan2(p.z, -p.x) / RAD; if (a < 0) a += 360; poner('d', a / 360 * 29.53); } });
  return { ...e, ver: (v, r) => { const a = r.a * RAD; L.position.set(-R * Math.cos(a), Y, R * Math.sin(a)); L.rotation.y = a; cam.position.set(0, Y, 0); cam.up.set(0, v.h === 'n' ? 1 : -1, 0); g.updateMatrixWorld(true); cam.lookAt(L.getWorldPosition(w)); sol.set(-1, 0, 0).transformDirection(g.matrixWorld); sucio = true; c.escribir(r.fase[0].toUpperCase() + r.fase.slice(1), [['iluminada', lectura(r.i, 1) + ' %'], ['día', lectura(v.d, 0.5)], ['desde', v.h === 's' ? 'Uruguay' : 'España']]); },
    previo: (rd, esc) => { if (!sucio) return; sucio = false; const f = esc.background, n = esc.fog; esc.background = new T.Color('#05090f'); esc.fog = null; rd.setRenderTarget(rt); rd.render(esc, cam); rd.setRenderTarget(null); esc.background = f; esc.fog = n; } };
}
/** `poner` acepta además 'andar' (inicia o pausa el tiempo) y 'agitar' (avanza tantas unidades de tiempo). */
export const CLASICAS: Record<string, (p: Poner) => Estacion> = { pendulo, 'empuje-arquimedes': empuje, titulacion, 'serie-paralelo': circuito, gases: gas, 'fases-luna': luna };
