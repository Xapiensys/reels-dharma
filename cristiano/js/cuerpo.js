// Cristiano en 3D: cuerpo articulado (base MakeHuman, CC0) con uniforme, poses por dirección de cada hueso y gestos de cara.
import { THREE, crearRenderer, entorno, quieto } from './comun3d.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), G = Math.PI / 180;
// Direcciones [afuera, arriba, adelante]. br: brazo y antebrazo; pi: muslo y pantorrilla; cu: cierre de la mano; gi: giro de la palma
const sim = x => ({ L: x, R: x });
export const POSES = {
  quieto: { br: sim([[.3, -1, -.06], [.2, -1, .22]]), pi: sim([[.13, -1, .02], [.07, -1, -.05]]), cu: .45, yaw: -14 },
  siuuu: { br: sim([[.72, -.72, -.3], [.52, -.86, .02]]), pi: sim([[.42, -1, .06], [.36, -1, -.08]]), cu: .12, torso: [-7, 0, 0], cab: [-9, 0, 0], cara: 'grito', yaw: 158 },
  musculo: { br: sim([[.8, -.72, -.2], [-.66, -.72, .3]]), pi: sim([[.24, -1, .03], [.17, -1, -.05]]), cu: .3, torso: [-2, 0, 0], cab: [0, 0, 0], cara: 'serio', sin: 1, yaw: -8 },
  falta: { br: sim([[.42, -.95, -.08], [.3, -.95, .16]]), pi: sim([[.44, -1, .02], [.4, -1, -.05]]), cu: .5, torso: [2, 0, 0], cab: [4, 0, 0], cara: 'serio', yaw: 12 },
  calma: { br: sim([[.42, -.8, .36], [.12, -.2, 1]]), pi: sim([[.2, -1, .04], [.12, -1, -.06]]), cu: .08, gi: 60, mu: -14, cab: [3, 0, 0], cara: 'serio', yaw: -20 },
  siesta: { br: { L: [[.3, -.95, .16], [-.72, .42, .5]], R: [[.3, -.95, .1], [-.72, .28, .62]] }, pi: sim([[.15, -1, .02], [.08, -1, -.05]]), cu: .2, torso: [-3, 0, 0], cab: [10, 8, 12], cara: 'duerme', yaw: -10 },
  corre1: { br: { L: [[.3, -.75, -.7], [.1, -.35, .9]], R: [[.3, -.75, .55], [-.2, .55, .75]] }, pi: { L: [[.06, -.62, .78], [.03, -.95, -.35]], R: [[.06, -.95, -.35], [.03, -.45, -.9]] }, cu: .8, torso: [12, 8, 0], cab: [-6, -6, 0], cara: 'serio', yaw: 62 },
  corre2: { br: { L: [[.3, -.75, .55], [-.2, .55, .75]], R: [[.3, -.75, -.7], [.1, -.35, .9]] }, pi: { L: [[.06, -.95, -.35], [.03, -.45, -.9]], R: [[.06, -.62, .78], [.03, -.95, -.35]] }, cu: .8, torso: [12, -8, 0], cab: [-6, 6, 0], cara: 'serio', yaw: 62 },
  salta: { br: sim([[.62, .72, .1], [.28, .95, .12]]), pi: { L: [[.16, -.9, .4], [.1, -.8, -.55]], R: [[.2, -1, .1], [.12, -.85, -.5]] }, cu: .5, cl: 18, torso: [-5, 0, 0], cab: [-12, 0, 0], cara: 'grito', yaw: 0, aire: 3.4 },
  cabezazo: { br: { L: [[.85, .05, -.35], [.55, .55, .45]], R: [[.9, -.1, -.3], [.6, .35, .55]] }, pi: { L: [[.12, -.92, .3], [.05, -.55, -.85]], R: [[.16, -1, -.12], [.08, -.55, -.85]] }, cu: .5, torso: [-10, 14, 0], cab: [-14, 12, 0], cara: 'serio', yaw: 22, aire: 3 },
  chilena: { br: { L: [[.9, -.35, -.35], [.75, -.5, -.3]], R: [[.9, -.3, -.4], [.7, -.55, -.3]] }, pi: { L: [[.1, -.2, 1], [.05, .1, 1]], R: [[.12, -.85, .55], [.05, -.75, -.65]] }, cu: .2, torso: [14, 0, 0], cab: [16, 0, 0], cara: 'grito', yaw: 90, vuelco: -100, aire: 2.2 },
  disparo: { br: { L: [[.85, -.35, .3], [.6, -.1, .7]], R: [[.85, -.4, -.5], [.75, -.4, -.1]] }, pi: { L: [[.1, -1, .05], [.04, -1, -.18]], R: [[.1, -.45, .9], [.03, -.3, .95]] }, cu: .4, torso: [-10, 16, 0], cab: [10, -8, 0], cara: 'serio', yaw: 48 },
  santo: { br: sim([[1, .12, .08], [.95, .3, .16]]), pi: sim([[.14, -1, .02], [.08, -1, -.05]]), cu: .1, gi: -150, torso: [-3, 0, 0], cab: [-6, 0, 0], cara: 'sonrisa', yaw: 0 },
  busto: { br: sim([[.34, -1, -.08], [.2, -1, .15]]), pi: sim([[.13, -1, .02], [.07, -1, -.05]]), cu: .4, cara: 'sonrisa', yaw: -14 }
};

let cuerpo; // una sola descarga para toda la página
export const cargar = () => cuerpo ||= (async () => {
  const buf = await fetch('modelo/cr7.bin').then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }), n = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o = 4 + n;
  const L = (T, [i, c]) => new T(buf.slice(o + i, o + i + c * T.BYTES_PER_ELEMENT)), tl = new THREE.TextureLoader(), T = (u, color = true) => tl.loadAsync(`modelo/${u}.webp`).then(t => { t.flipY = true; t.anisotropy = 4; if (color) t.colorSpace = THREE.SRGBColorSpace; return t; });
  const [camiseta, ropa, piel, pielN, medias, pelo, ojos, pest, dientes, bot] = await Promise.all([T('camiseta'), T('ropa_n', false), T('piel'), T('piel_n', false), T('medias'), T('pelo'), T('ojos'), T('pestanas'), T('dientes'), T('botines')]);
  const M = x => new THREE.MeshStandardMaterial({ envMapIntensity: .55, ...x }), carne = M({ map: piel, normalMap: pielN, normalScale: new THREE.Vector2(1.15, 1.15), roughness: .5 }), mechon = x => M({ roughness: .6, alphaTest: .32, side: THREE.DoubleSide, ...x });
  const tela = x => M({ color: '#fff', normalMap: ropa, roughness: .74, side: THREE.DoubleSide, ...x });
  const mat = { camiseta: tela({ map: camiseta }), short: tela({ map: camiseta }), mangas: M({ color: '#f1f3f6', roughness: .76 }), piel: carne, torso: carne, medias: M({ map: medias, roughness: .85 }), botines: M({ map: bot, roughness: .45 }), pelo: M({ map: pelo, roughness: .5, side: THREE.DoubleSide }), pestanas: mechon({ map: pest, color: '#1c1411', transparent: true, alphaTest: .1 }), ojos: M({ map: ojos, roughness: .1, transparent: true, alphaTest: .02 }), dientes: M({ map: dientes, roughness: .3 }), lengua: M({ color: '#a8443f', roughness: .5 }) };
  const partes = h.partes.map(p => {
    const g = new THREE.BufferGeometry(), q = L(Uint16Array, p.pos), pos = new Float32Array(q.length), esc = p.es / 65535; for (let i = 0; i < q.length; i++) pos[i] = q[i] * esc + p.lo[i % 3];
    const uv = L(Uint16Array, p.uv);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(L(Int8Array, p.nor), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(L(Uint8Array, p.si), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(L(Uint8Array, p.sw), 4, true)); g.setIndex(new THREE.BufferAttribute(L(Uint16Array, p.ind), 1));
    const caras = Object.keys(p.mor); if (caras.length) { g.morphTargetsRelative = true; g.morphAttributes.position = caras.map(c => { const [i, d] = p.mor[c], I = L(Uint16Array, i), D = L(Int16Array, d), a = new Float32Array(pos.length); I.forEach((v, k) => { for (let j = 0; j < 3; j++) a[v * 3 + j] = D[k * 3 + j] / 8000; }); return new THREE.BufferAttribute(a, 3); }); }
    return { n: p.n, g, caras, m: mat[p.n] };
  });
  return { huesos: h.huesos, partes };
})();

export async function crear() {
  const { huesos, partes } = await cargar(), raiz = new THREE.Group(), por = {}, B = huesos.map(h => { const b = new THREE.Bone(); b.name = h.n; por[h.n] = b; return b; });
  huesos.forEach((h, i) => { const c = V(...h.c), p = h.p; if (p < 0) { b0(B[i], c); raiz.add(B[i]); } else { B[i].position.copy(c).sub(V(...huesos[p].c)); B[p].add(B[i]); } });
  function b0(b, c) { b.position.copy(c); b.userData.c = c.clone(); }
  raiz.updateMatrixWorld(true); const esq = new THREE.Skeleton(B), mallas = {};
  for (const p of partes) { const m = new THREE.SkinnedMesh(p.g, p.m); m.bind(esq, new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = !/ojos|pest|cejas/.test(p.n); m.userData.caras = p.caras; mallas[p.n] = m; raiz.add(m); }
  mallas.torso.visible = false; por.head?.scale.setScalar(1.12);
  const H = Object.fromEntries(huesos.map(h => [h.n, h])), dir = (a, b) => V(...H[b].c).sub(V(...H[a].c)).normalize(), cache = {}, suelo = Math.min(H['foot.L'].f[1], H['foot.L'].c[1]);
  const eul = ([x, y, z] = [0, 0, 0]) => Q().setFromEuler(new THREE.Euler(x * G, y * G, z * G, 'YXZ'));
  // Resuelve la pose una vez: rotación global por hueso y luego su versión local
  function resuelve(nom) {
    if (cache[nom]) return cache[nom]; const p = POSES[nom], W = {}, loc = {}, pon = (n, q) => { W[n] = q.clone(); };
    for (const h of huesos) {
      const n = h.n, pq = h.p < 0 ? Q() : W[huesos[h.p].n], l = n.at(-2) === '.' ? n.at(-1) : '', s = l === 'R' ? -1 : 1, base = n.replace(/\.[LR]$/, ''); let q = pq.clone();
      const mira = (de, a, d) => { const v = V(d[0] * s, d[1], d[2]).normalize().applyQuaternion(/arm|wrist/.test(base) ? tronco : Q()), r = dir(de, a).applyQuaternion(pq); q.copy(Q().setFromUnitVectors(r, v)).multiply(pq); };
      const tronco = W.spine01 || Q();
      if (/^spine/.test(n)) q.multiply(Q().slerp(eul(p.torso), .2));
      else if (/^(neck|head)/.test(n)) q.multiply(Q().slerp(eul(p.cab), .25));
      else if (base === 'clavicle' && p.cl) q.multiply(eul([0, 0, p.cl * s]));
      else if (base === 'upperarm01') mira('upperarm01.' + l, 'lowerarm01.' + l, p.br[l][0]);
      else if (base === 'lowerarm01') mira('lowerarm01.' + l, 'wrist.' + l, p.br[l][1]);
      else if (base === 'lowerarm02' || base === 'wrist') { if (p.gi) { const eje = dir('lowerarm01.' + l, 'wrist.' + l).applyQuaternion(pq); q.premultiply(Q().setFromAxisAngle(eje, p.gi * G * s / 2)); } if (base === 'wrist' && p.mu) { const d = dir('lowerarm01.' + l, 'wrist.' + l).applyQuaternion(q), eje = d.cross(V(0, 1, 0)).normalize(); q.premultiply(Q().setFromAxisAngle(eje, -p.mu * G)); } }
      else if (base === 'upperleg01') mira('upperleg01.' + l, 'lowerleg01.' + l, p.pi[l][0]);
      else if (base === 'lowerleg01') mira('lowerleg01.' + l, 'foot.' + l, p.pi[l][1]);
      else if (base === 'foot') { const cal = V(p.pi[l][1][0] * s, p.pi[l][1][1], p.pi[l][1][2]).normalize(), plano = p.aire || cal.z < -.4 || cal.z > .5; if (!plano) { const r = V(0, 0, 1).applyQuaternion(pq); q = Q().setFromAxisAngle(V(0, 1, 0), Math.atan2(r.x, r.z) + (Math.abs(p.pi[l][0][0]) > .3 ? 14 : 7) * G * s); } else q.multiply(eul([p.aire || cal.z > .5 ? 34 : 18, 0, 0])); }
      else if (/^finger/.test(base)) { const d = +base[6], f = +base[8], cu = p.cu ?? .3, m = dir('finger5-1.' + l, 'finger2-1.' + l), eje = d === 1 ? dir('wrist.' + l, 'finger3-1.' + l) : m; const ang = d === 1 ? cu * 34 : cu * [72, 88, 58][f - 1]; q = pq.clone().multiply(Q().setFromAxisAngle(eje, ang * G * (d === 1 ? 1 : -1) * s)); }
      pon(n, q); loc[n] = pq.clone().invert().multiply(q);
    }
    for (const n in loc) por[n].quaternion.copy(loc[n]); por.root.position.set(...H.root.c); raiz.updateMatrixWorld(true); const inv = raiz.matrixWorld.clone().invert(), v = V(0, 0, 0); let y = 1e9; for (const l of 'LR') { v.setFromMatrixPosition(por['foot.' + l].matrixWorld).applyMatrix4(inv); y = Math.min(y, v.y); }
    return cache[nom] = { loc, y: H['foot.L'].c[1] - y + (p.aire || 0), p };
  }
  const est = { loc: {}, y: 0, yaw: 0, vuelco: 0, cara: {} }, cad = V(...H.root.c);
  function aplica() {
    for (const n in est.loc) por[n].quaternion.copy(est.loc[n]); por.root.position.set(cad.x, cad.y + est.y, cad.z);
    if (est.vuelco) por.root.quaternion.premultiply(Q().setFromAxisAngle(V(1, 0, 0), est.vuelco * G));
    raiz.rotation.y = est.yaw * G; for (const k in mallas) { const m = mallas[k]; m.userData.caras.forEach((c, i) => { m.morphTargetInfluences[i] = est.cara[c] || 0; }); }
  }
  function mezcla(a, b, k, vueltas = 0) {
    const A = resuelve(a), C = resuelve(b); for (const n in C.loc) (est.loc[n] ||= Q()).slerpQuaternions(A.loc[n], C.loc[n], k);
    est.y = A.y + (C.y - A.y) * k; est.vuelco = (A.p.vuelco || 0) * (1 - k) + (C.p.vuelco || 0) * k; est.yaw = A.p.yaw + (C.p.yaw - A.p.yaw + vueltas * 360) * k; est.cara = {}; if (A.p.cara) est.cara[A.p.cara] = 1 - k; if (C.p.cara) est.cara[C.p.cara] = (est.cara[C.p.cara] || 0) + k;
    const sin = (k < .5 ? A : C).p.sin; mallas.camiseta.visible = mallas.mangas.visible = !sin; mallas.torso.visible = !!sin; aplica();
  }
  return { raiz, por, mallas, est, aplica, mezcla, suelo: suelo - .75 };
}

export function escena(canvas) {
  const r = crearRenderer(canvas, true), e = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 1, 400); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .86; e.environment = entorno(r);
  const sol = new THREE.DirectionalLight('#fff3df', 2.6), con = new THREE.DirectionalLight('#ffd2a8', 1.5), azul = new THREE.DirectionalLight('#9fc4ff', 1.1); sol.position.set(9, 20, 22); con.position.set(-16, 14, -14); azul.position.set(18, 6, -12);
  sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -13, right: 13, top: 16, bottom: -14, near: 5, far: 60 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .04; e.add(sol, con, azul);
  return { r, e, cam, sol, con, azul };
}

/* --- Un solo lienzo en vivo que pasa de la apertura a la sección de poses --- */
const M = { alto: 24.5, x: -.35, w: 1.7, y: -.28, h: 1.34, pie: -8.19 - .06 * 24.5 * 2 }; // encuadre del lienzo respecto a su caja
export function encuadra(cam, ancho, alto) { const v = M.alto * M.h, cy = M.pie + v / 2, d = 74; cam.fov = 2 * Math.atan(v / 2 / d) / G; cam.aspect = ancho / alto; cam.position.set(0, cy, d); cam.lookAt(0, cy, 0); cam.updateProjectionMatrix(); }
const suave = k => k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
export async function vivo(cajas) {
  const cv = document.createElement('canvas'); cv.className = 'vivo'; cv.setAttribute('aria-hidden', 'true');
  const { r, e, cam, sol, con, azul } = escena(cv), c = await crear(); e.add(c.raiz);
  // Piso de la pose: recibe la sombra real y dos aros de luz pasan por detrás y por delante de los pies
  const piso = new THREE.Group(), plano = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .42, color: '#2a0006' })); plano.receiveShadow = true; piso.add(plano); piso.rotation.x = -Math.PI / 2; piso.position.y = -8.17; e.add(piso);
  const aros = [[7.4, 7.62, '#ffd21f', 64, 1], [8.5, 9.3, '#fff4ea', 1, .3], [10, 10.12, '#ffb01f', 64, 1]].map(([a, b, color, seg, cubre]) => { const g = new THREE.Group(), n = seg === 1 ? 36 : 1; for (let i = 0; i < n; i++) g.add(new THREE.Mesh(new THREE.RingGeometry(a, b, seg === 1 ? 2 : 96, 1, i / n * 2 * Math.PI, 2 * Math.PI / n * (n > 1 ? .28 : 1)), new THREE.MeshBasicMaterial({ color, transparent: cubre < 1, opacity: cubre < 1 ? .75 : 1, toneMapped: false }))); g.position.z = .03; piso.add(g); return g; });
  let sede = null, raf = 0, w = 0, h = 0; const vistas = new Map();
  // Luz de día para las poses; de noche, luna rosada de frente y contraluz lila
  const LUZ = { dia: [['#fff3df', 2.6], ['#ffd2a8', 1.5], ['#9fc4ff', 1.1], .86], noche: [['#ffd9e4', 1.75], ['#ff8fc0', 4.2], ['#b59bff', 3.6], .9] }, alumbra = m => { [sol, con, azul].forEach((l, i) => { l.color.set(LUZ[m][i][0]); l.intensity = LUZ[m][i][1]; }); r.toneMappingExposure = LUZ[m][3]; };
  const tam = () => { const b = cv.getBoundingClientRect(), a = Math.round(cv.offsetWidth), z = Math.round(cv.offsetHeight); if (!b || !a || (a === w && z === h)) return; w = a; h = z; r.setSize(w, h, false); encuadra(cam, w, h); };
  const io = new IntersectionObserver(x => { for (const q of x) { const s = vistas.get(q.target); if (s) s.ve = q.isIntersecting; } sigue(); }), pide = () => { raf ||= requestAnimationFrame(pinta); };
  // El lienzo se muda a la caja que está a la vista: apertura, poses o pie de página
  function sigue() {
    for (const q of cajas) if (q.el.isConnected && !vistas.has(q.el)) { vistas.set(q.el, q); q.ve = false; io.observe(q.el); }
    const vivas = cajas.filter(q => q.el.isConnected), s = vivas.find(q => q.el.closest('#intro')) || (sede?.ve && sede.el.isConnected ? sede : vivas.find(q => q.ve)) || (sede?.el.isConnected ? sede : vivas.at(-1)); if (!s) return;
    if (s !== sede) { if (sede) { sede.el.classList.remove('listo'); sede.t0 = null; sede.de = sede.a; sede.vueltas = 0; const f = sede.fin; sede.fin = null; f?.(); } sede = s; s.el.append(cv); w = 0; alumbra(s.luz); plano.visible = s.luz === 'dia'; s.pide = pide; } pide();
  }
  function pinta(t) {
    raf = 0; if (!sede.el.isConnected) sigue(); if (!(sede.ve || sede.el.closest('#intro')) || document.hidden) return; tam(); const s = sede; let k = 1;
    if (s.t0 != null) { k = s.ms ? Math.min(1, Math.max(0, (t - s.t0) / s.ms)) : 1; }
    c.mezcla(s.de, s.a, suave(k), s.vueltas); if (k === 1 && s.t0 != null) { s.t0 = null; s.de = s.a; s.vueltas = 0; const f = s.fin; s.fin = null; f?.(); }
    if (!quieto.matches) { const o = Math.sin(t / 900) * .011; c.por.spine01.rotateX(-o); c.por.neck01?.rotateX(o * .8); if (s.giro && !s.toma) s.giro += s.vel = (s.vel || 0) * .93; }
    aros.forEach((g, i) => { g.visible = s.gira && s.luz === 'dia'; g.rotation.z = quieto.matches ? 0 : t / 5000 * (i % 2 ? -1 : 1); }); c.raiz.rotation.y += s.giro || 0; r.render(e, cam); s.el.classList.add('listo'); if (!quieto.matches || s.t0 != null) pide();
  }
  addEventListener('resize', pide); document.addEventListener('visibilitychange', pide);
  // Arrastrar de lado gira la figura; hacia arriba o abajo la página sigue su curso
  let x0 = 0; cv.onpointerdown = q => { if (!sede.gira) return; sede.toma = true; sede.giro ||= 1e-6; x0 = q.clientX; cv.setPointerCapture(q.pointerId); }; cv.onpointermove = q => { if (!sede?.toma) return; sede.vel = (q.clientX - x0) * .011; sede.giro += sede.vel; x0 = q.clientX; pide(); }; cv.onpointerup = cv.onpointercancel = () => { if (sede) sede.toma = false; };
  sigue(); return { sigue };
}
export { THREE };
