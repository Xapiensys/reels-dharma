// Vitrina: cinco piezas modeladas en código que se giran con el dedo o el mouse.
import { THREE, quieto, crearRenderer, entorno, texturaBalon, bucle } from './comun3d.js';

const caja = document.getElementById('vitrina3d'), lienzo = document.getElementById('piezas');

function iniciar() {
  const r = crearRenderer(lienzo, true), s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .1, 60);
  s.environment = entorno(r);
  const luz = new THREE.DirectionalLight('#ffffff', 2.4); luz.position.set(-2.4, 9, 4); luz.castShadow = true;
  luz.shadow.mapSize.set(1024, 1024); luz.shadow.radius = 6; Object.assign(luz.shadow.camera, { left: -4, right: 4, top: 5, bottom: -3 }); s.add(luz);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: .28 }));
  sombra.rotation.x = -Math.PI / 2; sombra.receiveShadow = true; s.add(sombra);

  const plata = new THREE.MeshStandardMaterial({ color: '#dfe3e8', metalness: 1, roughness: .17, envMapIntensity: 1.25, side: THREE.DoubleSide });
  const oro = new THREE.MeshStandardMaterial({ color: '#ffc02e', metalness: 1, roughness: .22, envMapIntensity: 1.35, side: THREE.DoubleSide });
  const piedra = new THREE.MeshStandardMaterial({ color: '#8a7f7a', roughness: .9, flatShading: true });
  const negro = new THREE.MeshStandardMaterial({ color: '#1b0c0e', roughness: .35 });
  const M = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; return o; };
  const torno = (pts, m) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], 0)), false, 'catmullrom', .35); return M(new THREE.LatheGeometry(c.getPoints(90).map(p => new THREE.Vector2(Math.max(0, p.x), p.y)), 72), m); };
  const tubo = (pts, g, m) => M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 60, g, 12), m);

  const piezas = {
    champions() { const g = new THREE.Group();
      g.add(torno([[.62, 0], [.6, .1], [.42, .2], [.2, .42], [.17, .6], [.4, .85], [.74, 1.35], [.86, 1.9], [.8, 2.35], [.62, 2.72], [.6, 2.86], [.72, 3.02], [.7, 3.02], [.56, 2.85]], plata));
      for (const k of [-1, 1]) g.add(tubo([[.6 * k, 2.8, 0], [1.05 * k, 2.98, 0], [1.42 * k, 2.6, 0], [1.38 * k, 2.05, 0], [1.08 * k, 1.6, 0], [.74 * k, 1.38, 0]], .085, plata));
      return g; },
    euro() { const g = new THREE.Group();
      g.add(M(new THREE.CylinderGeometry(.56, .62, .3, 64), plata, 0, .15), torno([[.4, .3], [.3, .42], [.2, .62], [.24, .8], [.5, 1.25], [.66, 1.8], [.64, 2.3], [.44, 2.72], [.33, 2.9], [.36, 3.05], [.52, 3.22], [.5, 3.22], [.3, 3.02]], plata));
      return g; },
    naciones() { const g = new THREE.Group(), geo = new THREE.CylinderGeometry(1, 1, 2.9, 120, 90, true), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 1.45, a = Math.atan2(p.getZ(i), p.getX(i)), u = y / 2.9;
        const w = .36 + .52 * u ** 2.2 - .1 * Math.sin(u * Math.PI), rr = w * (1 + .2 * Math.cos(4 * a + u * 4.2)); p.setXYZ(i, Math.cos(a) * rr, y + .3 + .1 * Math.cos(2 * a) * u, Math.sin(a) * rr); }
      geo.computeVertexNormals(); g.add(M(new THREE.CylinderGeometry(.5, .56, .3, 64), plata, 0, .15), M(geo, plata)); return g; },
    balon() { const g = new THREE.Group(), base = new THREE.DodecahedronGeometry(.95, 1), p = base.attributes.position;
      for (let i = 0; i < p.count; i++) { const n = 1 + .13 * Math.sin(p.getX(i) * 9 + p.getZ(i) * 7) ; p.setXYZ(i, p.getX(i) * n, Math.max(-.38, p.getY(i) * .62), p.getZ(i) * n); }
      base.computeVertexNormals();
      const m = oro.clone(); m.bumpMap = texturaBalon('#ffffff', '#ffffff', '#000000', 1024); m.bumpScale = 6; m.roughness = .2;
      g.add(M(base, piedra, 0, .38), M(new THREE.SphereGeometry(1.08, 96, 64), m, 0, 1.92)); return g; },
    bota() { const g = new THREE.Group(), f = new THREE.Shape();
      f.moveTo(-1.2, .28); f.bezierCurveTo(-1.42, .5, -1.32, 1, -1.18, 1.42); f.bezierCurveTo(-1.12, 1.62, -.98, 1.62, -.9, 1.5); f.bezierCurveTo(-.8, 1.34, -.62, 1.28, -.42, 1.38);
      f.bezierCurveTo(-.3, 1.52, -.12, 1.5, -.02, 1.36); f.bezierCurveTo(.3, .98, .72, .82, 1.12, .7); f.bezierCurveTo(1.5, .58, 1.52, .3, 1.32, .24); f.bezierCurveTo(.7, .16, .3, .34, -.1, .36); f.bezierCurveTo(-.5, .38, -.9, .2, -1.2, .28);
      const geo = new THREE.ExtrudeGeometry(f, { depth: .34, bevelEnabled: true, bevelThickness: .2, bevelSize: .16, bevelSegments: 10, curveSegments: 32 }); geo.translate(0, 0, -.17);
      const bota = new THREE.Group(); bota.add(M(geo, oro));
      for (const [x, z] of [[-1.02, .16], [-1.02, -.16], [.55, .18], [.55, -.18], [1.02, 0]]) bota.add(M(new THREE.CylinderGeometry(.1, .065, .26, 20), oro, x, .02, z));
      for (let i = 0; i < 4; i++) { const c = M(new THREE.CapsuleGeometry(.04, .42, 6, 12), negro, .06 + i * .17, 1.36 - i * .115, 0); c.rotation.set(Math.PI / 2, 0, 0); bota.add(c); }
      bota.position.y = .95; bota.rotation.z = .16; g.add(M(new THREE.BoxGeometry(2.3, .62, 1.05), negro, 0, .31), bota); return g; }
  };

  const giro = new THREE.Group(); s.add(giro);
  let actual = null, vel = .5, arrastre = null, escala = 1; const hechas = {};
  function mostrar(id) {
    if (!piezas[id]) return;
    if (actual) giro.remove(actual); actual = hechas[id] ??= piezas[id](); giro.add(actual);
    giro.rotation.y = id === 'bota' ? .45 : -.35; escala = quieto.matches ? 1 : .55; vel = quieto.matches ? 0 : 5; if (quieto.matches) paso(0);
  }
  function paso(dt) {
    escala += (1 - escala) * Math.min(1, dt * 6); if (escala > .999) escala = 1;
    if (!arrastre) { giro.rotation.y += vel * dt; vel += ((quieto.matches ? 0 : .5) - vel) * Math.min(1, dt * 2.4); }
    giro.scale.setScalar(escala); r.render(s, cam);
  }
  lienzo.addEventListener('pointerdown', e => { arrastre = e.clientX; lienzo.setPointerCapture(e.pointerId); });
  lienzo.addEventListener('pointermove', e => { if (arrastre === null) return; const d = (e.clientX - arrastre) * .012; giro.rotation.y += d; vel = d * 50; arrastre = e.clientX; if (quieto.matches) { vel = 0; paso(0); } });
  for (const ev of ['pointerup', 'pointercancel']) lienzo.addEventListener(ev, () => { arrastre = null; });
  lienzo.addEventListener('keydown', e => { const k = { ArrowLeft: -.3, ArrowRight: .3 }[e.key]; if (k) { giro.rotation.y += k; e.preventDefault(); paso(0); } });
  new ResizeObserver(() => { const W = caja.clientWidth, H = caja.clientHeight; if (!W) return; r.setSize(W, H, false); cam.aspect = W / H; const d = Math.max(8.6, 7.4 / cam.aspect); cam.position.set(0, 2.5, d); cam.lookAt(0, 1.52, 0); cam.updateProjectionMatrix(); paso(0); }).observe(caja);
  document.addEventListener('pieza', e => mostrar(e.detail));
  mostrar(document.querySelector('#piezasBotones [aria-pressed=true]').dataset.pieza);
  caja.classList.add('con3d'); bucle(caja, dt => { if (!quieto.matches) paso(dt); });
}
const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { io.disconnect(); try { iniciar(); } catch (err) { console.warn('Sin 3D en la vitrina:', err); } } }, { rootMargin: '400px' });
io.observe(caja);
