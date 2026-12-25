/** Sala 3D: cámara en primera persona, colisiones, arrastre de objetos y calidad adaptable. Sin React. */
import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Vars } from '../lab/tipos';
import { cartel, CLASICAS, malla, mat, pon, type Estacion, type Tirable } from './estaciones';
import { NUEVAS } from './mas-estaciones';
import { SALAS, type IdSala } from './ids';

export interface Avisos { poner: (id: string, k: string, x: any) => void; cerca: (id: string | null) => void; ayuda: (t: string) => void; cuadro: (dt: number) => void }
const ANCHO = 7.4, FONDO = 5.4, ALTURA = 3.5, OJO = 1.62;
const LUGAR: [number, number, number][] = [[-4.7, -4, 0], [0, -4.4, 0], [4.4, -4.4, 0], [4.4, 4.4, Math.PI], [0, 4.4, Math.PI], [-4.4, 4.4, Math.PI]];

export function crearMundo(lienzo: HTMLCanvasElement, av: Avisos, cual: IdSala) {
  const r = new T.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' }); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 0.82; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  let razon = Math.min(devicePixelRatio || 1, 1.75); r.setPixelRatio(razon);
  const e = new T.Scene(); e.background = new T.Color('#cfe4ef'); const pm = new T.PMREMGenerator(r), amb = pm.fromScene(new RoomEnvironment(), 0.04); e.environment = amb.texture; e.environmentIntensity = 0.4; pm.dispose();
  const cam = new T.PerspectiveCamera(62, 1, 0.05, 60); cam.rotation.order = 'YXZ'; cam.position.set(0, OJO, 1.4); let yaw = 0, pit = -0.05;
  sala(e, cual); const est = SALAS[cual].ids.map(id => ({ ...CLASICAS, ...NUEVAS })[id]((k, x) => av.poner(id, k, x))); est.forEach((s, i) => { const [x, z, g] = LUGAR[i]; s.g.position.set(x, 0, z); s.g.rotation.y = g; e.add(s.g); }); e.updateMatrixWorld(true);
  const suave = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cerca: string | null = null, viaje: { p0: T.Vector3; p1: T.Vector3; y0: number; y1: number; q0: number; q1: number; t: number } | null = null;
  const ir = (p: T.Vector3, y1: number, q1: number) => { let y = y1 - yaw; y = Math.atan2(Math.sin(y), Math.cos(y)); viaje = { p0: cam.position.clone(), p1: p, y0: yaw, y1: yaw + y, q0: pit, q1, t: suave ? 1 : 0 }; };
  const acercar = (id: string) => { const s = est.find(q => q.id === id); if (!s) return; const k = cam.aspect < 0.6 ? 1.15 : 1, ojo = s.ojo.clone(); ojo.z *= k; const p = s.g.localToWorld(ojo), m = s.g.localToWorld(s.mira.clone()), d = m.clone().sub(p); cerca = id; av.cerca(id); ir(p, Math.atan2(-d.x, -d.z), Math.atan2(d.y, Math.hypot(d.x, d.z))); };
  const alejar = () => { if (!cerca) return; cerca = null; av.cerca(null); };
  const libre = (x: number, z: number) => Math.abs(x) < ANCHO - 0.4 && Math.abs(z) < FONDO - 0.4 && !est.some((s, i) => { const [a, b] = LUGAR[i]; return Math.abs(x - a) < 1.3 && Math.abs(z - b) < 0.75; });

  /* Entrada: arrastrar mira, tocar el piso camina, tocar una estación se acerca, arrastrar un objeto lo mueve. */
  const teclas = new Set<string>(), mando = { x: 0, z: 0 }, rayo = new T.Raycaster(), pt = new T.Vector2(), pl = new T.Plane(), pto = new T.Vector3();
  let toma: { x: number; y: number; x0: number; y0: number; id: number; obj?: { s: Estacion; t: Tirable; dif: T.Vector3 }; movio: boolean } | null = null;
  const apuntar = (ev: PointerEvent | MouseEvent) => { const b = lienzo.getBoundingClientRect(); pt.set((ev.clientX - b.left) / b.width * 2 - 1, 1 - (ev.clientY - b.top) / b.height * 2); rayo.setFromCamera(pt, cam); };
  const objeto = () => { for (const s of est) for (const t of s.tirables) if ((!cerca || cerca === s.id) && rayo.intersectObject(t.o, true).length) return { s, t }; return null; };
  const enPlano = (s: Estacion, t: Tirable) => { t.o.getWorldPosition(pto); pl.setFromNormalAndCoplanarPoint(t.plano === 'piso' ? new T.Vector3(0, 1, 0) : new T.Vector3(0, 0, 1).transformDirection(s.g.matrixWorld), pto); const q = new T.Vector3(); return rayo.ray.intersectPlane(pl, q) ? s.g.worldToLocal(q) : null; };
  /** El dedo es impreciso: si no acierta, vale el objeto que se toca más cercano, hasta 36 píxeles. */
  const vecino = (ev: PointerEvent) => { const s = est.find(q => q.id === cerca); if (!s || ev.pointerType !== 'touch') return null; const b = lienzo.getBoundingClientRect(); let m = 36, r: { s: Estacion; t: Tirable } | null = null; for (const t of s.tirables) { const p = t.o.getWorldPosition(new T.Vector3()).project(cam), d = Math.hypot(b.left + (p.x + 1) / 2 * b.width - ev.clientX, b.top + (1 - p.y) / 2 * b.height - ev.clientY); if (d < m) { m = d; r = { s, t }; } } return r; };
  const abajo = (ev: PointerEvent) => { if (toma) return; apuntar(ev); const o = objeto() ?? vecino(ev); toma = { x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, id: ev.pointerId, movio: false }; if (o) { const p = enPlano(o.s, o.t), c = o.s.g.worldToLocal(o.t.o.getWorldPosition(new T.Vector3())); toma.obj = { ...o, dif: p ? c.sub(p) : new T.Vector3() }; if (o.t.o.type === 'Group') toma.obj.dif.set(0, 0, 0); } try { lienzo.setPointerCapture(ev.pointerId); } catch { /* puntero ya liberado */ } };
  const mover = (ev: PointerEvent) => {
    if (!toma) { apuntar(ev); const o = objeto(); lienzo.style.cursor = o ? (o.t.mover ? 'grab' : 'pointer') : 'default'; av.ayuda(o?.t.ayuda ?? ''); return; } if (ev.pointerId !== toma.id) return;
    const dx = ev.clientX - toma.x, dy = ev.clientY - toma.y; if (Math.hypot(ev.clientX - toma.x0, ev.clientY - toma.y0) > (ev.pointerType === 'touch' ? 14 : 5)) toma.movio = true; toma.x = ev.clientX; toma.y = ev.clientY;
    if (toma.obj?.t.mover) { apuntar(ev); const p = enPlano(toma.obj.s, toma.obj.t); if (p) toma.obj.t.mover(p.add(toma.obj.dif), rayo.ray); lienzo.style.cursor = 'grabbing'; }
    else if (toma.movio && !toma.obj) { viaje = null; const k = 0.0042; yaw += dx * k; pit = Math.max(-1.2, Math.min(1.2, pit + dy * k)); }
  };
  const arriba = (ev: PointerEvent) => { if (!toma || ev.pointerId !== toma.id) return; const m = toma; toma = null; lienzo.style.cursor = 'default'; if (m.movio) return; av.ayuda(''); apuntar(ev); if (m.obj) { if (cerca === m.obj.s.id) m.obj.t.tocar?.(); else acercar(m.obj.s.id); return; }
    const s = est.find(q => rayo.intersectObject(q.g, true).length); if (s) { if (cerca !== s.id) acercar(s.id); return; } if (cerca && ev.pointerType === 'touch') return; pl.set(new T.Vector3(0, 1, 0), 0); const q = new T.Vector3(); if (rayo.ray.intersectPlane(pl, q) && libre(q.x, q.z)) { alejar(); ir(new T.Vector3(q.x, OJO, q.z), yaw, -0.05); } };
  const cancela = () => { toma = null; }, rueda = (ev: WheelEvent) => { ev.preventDefault(); andar(0, -ev.deltaY * 0.0012); };
  const TEC: Record<string, [number, number]> = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], KeyD: [1, 0] };
  const enCampo = (ev: KeyboardEvent) => (ev.target as HTMLElement).closest?.('input,select,textarea,button,a,dialog') && ev.target !== lienzo;
  const baja = (ev: KeyboardEvent) => { if (enCampo(ev) || ev.ctrlKey || ev.metaKey || ev.altKey) return; if (TEC[ev.code] || ev.code === 'ArrowLeft' || ev.code === 'ArrowRight') { teclas.add(ev.code); ev.preventDefault(); } if (ev.code === 'Escape') alejar(); }, sube = (ev: KeyboardEvent) => teclas.delete(ev.code), suelta = () => teclas.clear();
  function andar(dx: number, dz: number) { if (!dx && !dz) return; viaje = null; alejar(); const s = Math.sin(yaw), c = Math.cos(yaw), x = cam.position.x + dx * c - dz * s, z = cam.position.z - dx * s - dz * c; if (libre(x, cam.position.z)) cam.position.x = x; if (libre(cam.position.x, z)) cam.position.z = z; cam.position.y += (OJO - cam.position.y) * 0.2; }
  lienzo.addEventListener('pointerdown', abajo); lienzo.addEventListener('pointermove', mover); lienzo.addEventListener('pointerup', arriba); lienzo.addEventListener('pointercancel', cancela); lienzo.addEventListener('wheel', rueda, { passive: false }); addEventListener('keydown', baja); addEventListener('keyup', sube); addEventListener('blur', suelta);

  const medida = () => { const b = lienzo.parentElement!.getBoundingClientRect(); if (!b.width || !b.height) return; r.setSize(b.width, b.height, false); cam.aspect = b.width / b.height; cam.fov = cam.aspect < 1 ? 74 : 62; cam.updateProjectionMatrix(); }; const ro = new ResizeObserver(medida); ro.observe(lienzo.parentElement!); medida();
  let ant = performance.now(), lento = 0, vivo = true;
  r.setAnimationLoop(ahora => {
    if (!vivo || document.hidden) { ant = ahora; return; } const real = Math.max(0, ahora - ant) / 1000, dt = Math.min(0.06, real); ant = ahora;
    let dx = mando.x, dz = mando.z; for (const k of teclas) { const q = TEC[k]; if (q) { dx += q[0]; dz += q[1]; } } if (teclas.has('ArrowLeft')) yaw += dt * 1.6; if (teclas.has('ArrowRight')) yaw -= dt * 1.6; andar(dx * dt * 2.3, dz * dt * 2.3);
    if (viaje) { viaje.t = Math.min(1, viaje.t + dt * 1.4); const k = viaje.t * viaje.t * (3 - 2 * viaje.t); cam.position.lerpVectors(viaje.p0, viaje.p1, k); yaw = viaje.y0 + (viaje.y1 - viaje.y0) * k; pit = viaje.q0 + (viaje.q1 - viaje.q0) * k; if (viaje.t >= 1) viaje = null; }
    cam.rotation.set(pit, yaw, 0); av.cuadro(Math.min(1, real)); /* tiempo real: en equipos lentos el experimento no va en cámara lenta */ for (const s of est) { s.animar?.(dt); s.previo?.(r, e); } r.render(e, cam);
    // Equipos modestos: si sostiene menos de ~25 cuadros por segundo, baja resolución y después sombras.
    lento = real > 0.04 ? lento + 1 : Math.max(0, lento - 0.5); if (lento > 25) { lento = 0; if (razon > 0.8) { razon = Math.max(0.75, razon * 0.75); r.setPixelRatio(razon); medida(); } else if (r.shadowMap.enabled) { r.shadowMap.enabled = false; e.traverse(o => { const m = (o as T.Mesh).material as T.Material | undefined; if (m && 'needsUpdate' in m) m.needsUpdate = true; }); } }
  });
  return {
    estaciones: est.map(s => ({ id: s.id, corto: s.corto, ayuda: s.tirables.map(t => t.ayuda).filter(Boolean), botones: s.tirables.filter(t => t.boton && t.tocar).map(t => ({ l: t.boton!, hacer: t.tocar! })) })), acercar, alejar, mando,
    ver: (id: string, v: Vars, c: Record<string, any>, t: number) => est.find(s => s.id === id)!.ver(v, c, t),
    /** Para las pruebas: dónde está en pantalla el objeto que se manipula. */
    donde: (id: string, i = 0) => { const s = est.find(q => q.id === id)!, p = s.tirables[i].o.getWorldPosition(new T.Vector3()).project(cam), b = lienzo.getBoundingClientRect(); return { x: b.left + (p.x + 1) / 2 * b.width, y: b.top + (1 - p.y) / 2 * b.height, quieta: !viaje, cam: [cam.position.x, cam.position.z] }; },
    cerrar: () => { vivo = false; r.setAnimationLoop(null); ro.disconnect(); removeEventListener('keydown', baja); removeEventListener('keyup', sube); removeEventListener('blur', suelta); lienzo.removeEventListener('pointerdown', abajo); lienzo.removeEventListener('pointermove', mover); lienzo.removeEventListener('pointerup', arriba); lienzo.removeEventListener('pointercancel', cancela); lienzo.removeEventListener('wheel', rueda); e.traverse(o => { const m = o as T.Mesh; m.geometry?.dispose(); for (const q of [m.material].flat()) if (q) { (q as any).map?.dispose(); q.dispose(); } }); amb.dispose(); r.dispose(); },
  };
}
export type Mundo = ReturnType<typeof crearMundo>;

function sala(e: T.Scene, cual: IdSala) {
  const tema = SALAS[cual];
  const caja = (x: number, y: number, z: number, m: T.Material) => malla(new T.BoxGeometry(x, y, z), m), A = ANCHO * 2, F = FONDO * 2;
  const k = document.createElement('canvas'); k.width = k.height = 256; const x = k.getContext('2d')!; x.fillStyle = '#d5dcdd'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#c6cfd1'; x.fillRect(0, 0, 128, 128); x.fillRect(128, 128, 128, 128); x.strokeStyle = '#b4bfc2'; x.lineWidth = 2; for (const q of [0, 128]) { x.strokeRect(q, 0, 128, 128); x.strokeRect(q, 128, 128, 128); }
  const tp = new T.CanvasTexture(k); tp.colorSpace = T.SRGBColorSpace; tp.wrapS = tp.wrapT = T.RepeatWrapping; tp.repeat.set(12, 9); tp.anisotropy = 8; const piso = malla(new T.PlaneGeometry(A, F), new T.MeshStandardMaterial({ map: tp, roughness: 0.55 })); piso.rotation.x = -Math.PI / 2; piso.castShadow = false; e.add(piso);
  const pared = mat(tema.pared, 0.95), zoc = mat(tema.c, 0.8), techo = malla(new T.PlaneGeometry(A, F), mat('#ffffff', 1)); techo.rotation.x = Math.PI / 2; techo.castShadow = false; pon(e, techo, 0, ALTURA);
  for (const s of [-1, 1]) { const a = pon(e, caja(A, ALTURA, 0.1, pared), 0, ALTURA / 2, s * (FONDO + 0.05)); a.castShadow = false; pon(e, caja(A, 0.14, 0.02, zoc), 0, 0.07, s * (FONDO - 0.01)).castShadow = false; }
  const der = pon(e, caja(0.1, ALTURA, F, pared), ANCHO + 0.05, ALTURA / 2); der.castShadow = false;
  // Pared izquierda con ventanales: por ahí entra el sol.
  for (const [y, h] of [[0.45, 0.9], [3.2, 0.6]]) pon(e, caja(0.1, h, F, pared), -ANCHO - 0.05, y); for (const z of [-5.1, -1.8, 1.8, 5.1]) pon(e, caja(0.1, 2.1, 0.6, pared), -ANCHO - 0.05, 1.9, z); for (const z of [-3.45, 0, 3.45]) { pon(e, caja(0.05, 2, 0.05, mat('#fff')), -ANCHO, 1.9, z); pon(e, caja(0.05, 0.05, 3, mat('#fff')), -ANCHO, 1.9, z); }
  const pasto = malla(new T.PlaneGeometry(40, 60), mat('#7fae5f', 1)); pasto.rotation.x = -Math.PI / 2; pasto.castShadow = false; pon(e, pasto, -ANCHO - 20.2, -0.3); for (let i = 0; i < 9; i++) { const z = -9 + i * 2.4, d = 4 + (i * 37 % 5); pon(e, malla(new T.CylinderGeometry(0.12, 0.16, 1.6, 8), mat('#7a5a3c')), -ANCHO - d, 0.5, z).castShadow = false; pon(e, malla(new T.IcosahedronGeometry(1 + (i % 3) * 0.25, 1), mat(i % 2 ? '#4f8b46' : '#5f9a4e', 1)), -ANCHO - d, 2, z).castShadow = false; }
  // Pizarrón, puerta, estantería y luminarias.
  const p = cartel(3, 1.3, '#0f4c3f'); p.escribir('Laboratorio de ' + tema.n, [['Tocá una mesa para acercarte', ''], ['Cumplí las misiones', '']], '#fff'); p.m.rotation.y = -Math.PI / 2; pon(e, p.m, ANCHO - 0.03, 1.75, 0.9); const mr = caja(0.04, 1.42, 3.12, mat('#b98a55')); pon(e, mr, ANCHO - 0.02, 1.75, 0.9); mr.position.x = ANCHO; pon(e, caja(0.06, 2.1, 1, mat(tema.c, 0.6)), ANCHO, 1.05, -1.7);
  if (cual === 'biologia') for (const [a, b, h] of [[-6.6, -1.9, 1.5], [-6.6, 1.9, 1.2], [6.5, 4.6, 1.6], [2.2, -5, 1.1]]) { pon(e, malla(new T.CylinderGeometry(0.24, 0.17, 0.4, 20), mat('#b5623c')), a, 0.2, b); for (let i = 0; i < 11; i++) { const f = malla(new T.ConeGeometry(0.07, h * (0.6 + (i % 3) * 0.2), 5), mat(i % 2 ? '#2f8a4a' : '#4fa35c', 0.8)); f.rotation.set(Math.sin(i * 2.1) * 0.45, 0, Math.cos(i * 2.1) * 0.45); pon(e, f, a + Math.cos(i * 2.1) * -0.12, 0.4 + h * 0.36, b + Math.sin(i * 2.1) * 0.12); } }
  if (cual === 'fisica') [['#c9b18f', 0.1], ['#e0a95a', 0.16], ['#2d74ad', 0.17], ['#c1440e', 0.13], ['#d9b38c', 0.36], ['#e6d3a3', 0.3], ['#9fd8de', 0.23], ['#3f66d0', 0.22]].forEach(([c, r], i) => { const a = -5.2 + i * 1.5; pon(e, malla(new T.SphereGeometry(r as number, 24, 16), mat(c as string, 0.7)), a, ALTURA - 0.75, Math.sin(i * 1.7) * 0.7); pon(e, malla(new T.CylinderGeometry(0.004, 0.004, 0.75, 6), mat('#5b6b75')), a, ALTURA - 0.37, Math.sin(i * 1.7) * 0.7); if (i === 5) { const q = malla(new T.RingGeometry(0.38, 0.6, 40), new T.MeshStandardMaterial({ color: '#cdb98a', side: T.DoubleSide })); q.rotation.x = 1.2; pon(e, q, a, ALTURA - 0.75, Math.sin(i * 1.7) * 0.7); } });
  const col = ['#5aa9dd', '#c2185b', '#ffd23f', '#1b7f5c', '#e07a2f', '#7a5bbd']; for (const zz of [-1.7, 3.35]) if (zz > 0) for (let n = 0; n < 3; n++) { pon(e, caja(0.32, 0.03, 1.2, mat('#d9b98a')), ANCHO - 0.18, 1.1 + n * 0.55, zz); for (let i = 0; i < 5; i++) { const m = new T.MeshStandardMaterial({ color: col[(i + n * 2) % 6], roughness: 0.2, transparent: true, opacity: 0.8 }); pon(e, malla(new T.CylinderGeometry(0.05, 0.075, 0.2, 18), m), ANCHO - 0.18, 1.22 + n * 0.55, zz - 0.46 + i * 0.23); pon(e, malla(new T.CylinderGeometry(0.022, 0.03, 0.09, 12), mat('#eef3f5', 0.3)), ANCHO - 0.18, 1.36 + n * 0.55, zz - 0.46 + i * 0.23); } }
  for (const xx of [-4.4, 0, 4.4]) for (const z of [-2.2, 2.2]) pon(e, new T.Mesh(new T.BoxGeometry(1.6, 0.05, 0.35), new T.MeshBasicMaterial({ color: '#fff' })), xx, ALTURA - 0.03, z);
  e.add(new T.HemisphereLight('#f4faff', '#8a9790', 1.05)); const s = new T.DirectionalLight('#fff1d6', 2.1); s.position.set(-13, 9, 3); s.target.position.set(0, 0, 0); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); Object.assign(s.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 2, far: 30 }); s.shadow.bias = -0.0004; s.shadow.normalBias = 0.02; e.add(s, s.target); const t = new T.DirectionalLight('#ffffff', 0.7); t.position.set(3, 5, 0.5); e.add(t); const u = new T.DirectionalLight('#ffffff', 0.55); u.position.set(-2, 4, -5); e.add(u);
}
