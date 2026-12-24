// Home: CRISTIANO RONALDO y XIMENA en letras 3D. El balón cruza la cancha y levanta el nombre de Ximena.
import { THREE, quieto, crearRenderer, entorno, texturaBalon, bucle } from './comun3d.js';
import { Font } from '../vendor/FontLoader.js';
import { TextGeometry } from '../vendor/TextGeometry.js';

const caja = document.getElementById('inicio'), lienzo = document.getElementById('escena');
const ROJO = '#b3121d', PISO = '#a50f19';

async function iniciar() {
  const fuente = new Font(await (await fetch(new URL('../vendor/letras.json', import.meta.url))).json());
  const r = crearRenderer(lienzo);
  const s = new THREE.Scene();
  s.background = new THREE.Color(ROJO);
  s.fog = new THREE.Fog(ROJO, 26, 62);
  s.environment = entorno(r);
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 120);

  s.add(new THREE.HemisphereLight('#fff1ea', '#7a0a12', .9));
  const sol = new THREE.DirectionalLight('#fff4e6', 2.9);
  sol.position.set(-9, 17, 13); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 5; sol.shadow.bias = -.0006; sol.shadow.normalBias = .03;
  Object.assign(sol.shadow.camera, { left: -16, right: 16, top: 14, bottom: -14, near: 1, far: 50 });
  s.add(sol);

  // Cancha roja con las líneas del círculo central
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: PISO, roughness: .95, envMapIntensity: .25 }));
  piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; s.add(piso);
  const cal = new THREE.MeshStandardMaterial({ color: '#f3d9d0', roughness: 1, envMapIntensity: .3 });
  const linea = (g, x, z) => { const m = new THREE.Mesh(g, cal); m.rotation.x = -Math.PI / 2; m.position.set(x, .012, z); m.receiveShadow = true; s.add(m); return m; };
  linea(new THREE.RingGeometry(8.9, 9.08, 128), 0, 2.4);
  linea(new THREE.PlaneGeometry(120, .18), 0, 2.4);

  // Rosetón: el vitral que cuelga detrás de los nombres
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.translate(512, 512); x.lineWidth = 9; x.strokeStyle = '#3a060b';
  const V = ['#d2452b', '#f4b92a', '#8a0c15', '#0f7a50', '#ffd21f', '#e98a1f', '#c9182a', '#1f8f63'];
  const pieza = (a, b, r0, r1, col) => { x.beginPath(); x.arc(0, 0, r1, a, b); x.arc(0, 0, r0, b, a, true); x.closePath(); x.fillStyle = col; x.fill(); x.stroke(); };
  const T = 2 * Math.PI;
  for (let i = 0; i < 28; i++) pieza(i / 28 * T, (i + 1) / 28 * T, 420, 498, V[(i * 3) % 8]);
  for (let i = 0; i < 14; i++) { x.save(); x.rotate(i / 14 * T); pieza(0, T / 14, 200, 420, i % 2 ? '#8a0c15' : '#a3142a'); x.rotate(T / 28); x.beginPath(); x.ellipse(310, 0, 98, 52, 0, 0, T); x.fillStyle = V[i % 2 ? 1 : 0]; x.fill(); x.stroke(); x.beginPath(); x.arc(310, 0, 26, 0, T); x.fillStyle = V[i % 2 ? 3 : 4]; x.fill(); x.stroke(); x.restore(); }
  for (let i = 0; i < 7; i++) pieza(i / 7 * T, (i + 1) / 7 * T, 96, 200, V[(i * 5 + 1) % 8]);
  x.beginPath(); x.arc(0, 0, 96, 0, T); x.fillStyle = '#ffd21f'; x.fill(); x.stroke();
  const tr = new THREE.CanvasTexture(c); tr.colorSpace = THREE.SRGBColorSpace; tr.anisotropy = 8;
  const roseton = new THREE.Mesh(new THREE.CircleGeometry(1, 96), new THREE.MeshBasicMaterial({ map: tr, fog: false, color: '#c9c0bc' })); s.add(roseton);

  const mat = (frente, lado) => [
    new THREE.MeshStandardMaterial({ color: frente, roughness: .5, envMapIntensity: .45 }),
    new THREE.MeshStandardMaterial({ color: lado, roughness: .6, envMapIntensity: .4 })];
  const blanco = mat('#fffaf4', '#e2b9ae'), amarillo = mat('#ffd21f', '#d58a00');

  const grupo = new THREE.Group(); s.add(grupo);
  // Cada letra gira desde su base, por eso su origen está en el suelo.
  function palabra(txt, m) {
    const g = new THREE.Group(); let x = 0; g.letras = [];
    for (const ch of txt) {
      const geo = new TextGeometry(ch, { font: fuente, size: 1, height: .24, curveSegments: 8, bevelEnabled: true, bevelThickness: .018, bevelSize: .012, bevelSegments: 2 });
      geo.computeBoundingBox(); const b = geo.boundingBox, w = b.max.x - b.min.x;
      geo.translate(-b.min.x - w / 2, 0, -.12);
      const e = new THREE.Mesh(geo, m); e.castShadow = e.receiveShadow = true;
      e.position.x = x + w / 2; x += w + .045;
      e.userData = { giro: 0, vel: 0, meta: 0, salto: 0, vs: 0 };
      g.add(e); g.letras.push(e);
    }
    g.ancho = x - .045; g.alto = .655; grupo.add(g); return g;
  }
  const cris = palabra('CRISTIANO', blanco), rona = palabra('RONALDO', blanco), xime = palabra('XIMENA', amarillo);
  const letras = [...cris.letras, ...rona.letras, ...xime.letras];

  const R = .62, balon = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 32),
    new THREE.MeshStandardMaterial({ map: texturaBalon('#ffffff', '#3a060b', '#b98d86'), roughness: .38, envMapIntensity: .6 }));
  balon.castShadow = true; s.add(balon);

  let retrato = false, fin = new THREE.Vector3(), ruta = [], centro = new THREE.Vector3(), dist = 20, alturaCam = 4;
  const poner = (w, ancho, x, y, z) => { const k = ancho / w.ancho; w.scale.setScalar(k); w.position.set(x, y, z); return k * w.alto; };

  function componer() {
    const W = caja.clientWidth, H = caja.clientHeight; if (!W || !H) return;
    r.setSize(W, H, false); cam.aspect = W / H; retrato = W / H < 1.05;
    const g = .16;
    let ancho, alto;
    if (retrato) {            // celular: tres filas del mismo ancho
      ancho = 7;
      const hj = poner(xime, ancho, -ancho / 2, 0, 1.1);
      const hr = poner(rona, ancho, -ancho / 2, hj + g, 0);
      const hc = poner(cris, ancho, -ancho / 2, hj + hr + 2 * g, 0);
      alto = hj + hr + hc + 2 * g;
      ruta = [[-9, R, 7], [-4.2, R, 3.4], [0, hj * .75, 2.7], [4.2, R, 6.5]];
      fin.set(1.5, R, 10.4);
    } else {                  // escritorio: los dos nombres lado a lado
      const a = 6.2, hr = poner(rona, a, 0, 0, 0), hc = poner(cris, a, 0, hr + g, 0);
      alto = hr + hc + g;
      const b = alto / xime.alto * xime.ancho, sep = .7; ancho = a + sep + b;
      rona.position.x = cris.position.x = -ancho / 2;
      poner(xime, b, -ancho / 2 + a + sep, 0, 0);
      ruta = [[-14, R, 8], [-5, R, 3], [.4, 3.4, 2.2], [ancho / 2 + 1.9, R, 2.3]];
      fin.set(ancho / 2 + .75, R, 1.5);
    }
    const v = Math.tan(cam.fov * Math.PI / 360);
    dist = Math.max((retrato ? ancho * 1.12 : (ancho + 1.4) * 1.1) / (2 * v * cam.aspect), alto * (retrato ? 1.62 : 2) / (2 * v)) + 1.5;
    centro.set(retrato ? 0 : .65, alto * (retrato ? .02 : .06), .4); alturaCam = alto * (retrato ? .75 : 1.05);
    const rr = retrato ? 4.6 : 5.6; roseton.scale.setScalar(rr); roseton.position.set(retrato ? 0 : .4, alto + rr * (retrato ? .28 : .12), -5);
    cam.updateProjectionMatrix();
  }

  // --- La jugada ---
  let t = -1; const DUR = 2.5, curva = new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3()]), previo = new THREE.Vector3(), eje = new THREE.Vector3();
  const q = new THREE.Quaternion();
  function jugar() {
    curva.points = ruta.map(p => new THREE.Vector3(...p)); curva.points.push(fin.clone()); curva.updateArcLengths();
    xime.letras.forEach(l => Object.assign(l.userData, { giro: -Math.PI / 2, vel: 0, meta: -Math.PI / 2 }));
    balon.position.copy(curva.points[0]); previo.copy(balon.position); t = 0;
  }
  function final() { t = -1; xime.letras.forEach(l => Object.assign(l.userData, { giro: 0, vel: 0, meta: 0 })); balon.position.copy(fin); balon.rotation.set(.3, -.5, .2); }

  function rodar() {
    eje.subVectors(balon.position, previo); const largo = eje.length();
    if (largo > 1e-5) { eje.normalize(); eje.set(eje.z, 0, -eje.x).normalize(); if (eje.lengthSq()) balon.quaternion.premultiply(q.setFromAxisAngle(eje, largo / R)); }
    previo.copy(balon.position);
  }

  const raton = { x: 0, y: 0, sx: 0, sy: 0 }, rayo = new THREE.Raycaster(), p2 = new THREE.Vector2();
  const patear = l => { const u = l.userData; if (u.salto < .02 && u.meta === 0) u.vs = 3.1; };
  const apuntar = e => { const b = lienzo.getBoundingClientRect(); p2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(p2, cam); return rayo.intersectObjects([...letras, balon])[0]?.object; };
  caja.addEventListener('pointermove', e => {
    if (quieto.matches || e.pointerType !== 'mouse') return;
    raton.x = e.clientX / innerWidth * 2 - 1; raton.y = e.clientY / innerHeight * 2 - 1;
    const o = apuntar(e); lienzo.style.cursor = o ? 'pointer' : ''; if (o && o !== balon) patear(o);
  });
  lienzo.addEventListener('click', e => { if (quieto.matches) return; const o = apuntar(e); if (o === balon) jugar(); else if (o) patear(o); });
  document.getElementById('repetir').addEventListener('click', () => { if (!quieto.matches) jugar(); });

  let reloj = 0;
  function paso(dt) {
    reloj += dt;
    if (t >= 0) {
      t += dt; const u = Math.min(1, t / DUR), k = 1 - (1 - u) ** 2.1;
      curva.getPointAt(k, balon.position); balon.position.y = Math.max(R, balon.position.y);
      rodar();
      xime.letras.forEach((l, i) => { if (u > .3 + i * .055) l.userData.meta = 0; });
      if (u >= 1) t = -1;
    }
    for (const l of letras) {
      const m = l.userData;
      m.vel += ((m.meta - m.giro) * 90 - m.vel * 9) * dt; m.giro += m.vel * dt; l.rotation.x = m.giro;
      if (m.vs || m.salto > 0) { m.vs -= 12 * dt; m.salto = Math.max(0, m.salto + m.vs * dt); if (!m.salto) m.vs = 0; l.position.y = m.salto; }
    }
    roseton.rotation.z += dt * .05;
    raton.sx += (raton.x - raton.sx) * Math.min(1, dt * 3); raton.sy += (raton.y - raton.sy) * Math.min(1, dt * 3);
    const baja = Math.min(1, scrollY / innerHeight);
    const ang = raton.sx * .2 + (quieto.matches ? 0 : Math.sin(reloj * .35) * .05) + baja * .35;
    cam.position.set(centro.x + Math.sin(ang) * dist, alturaCam - raton.sy * .8 + baja * 5, centro.z + Math.cos(ang) * dist);
    cam.lookAt(centro); r.render(s, cam);
  }

  new ResizeObserver(() => { componer(); if (t < 0) final(); if (quieto.matches) paso(0); }).observe(caja);
  componer(); final(); paso(0);
  caja.classList.add('con3d');
  if (!quieto.matches) { jugar(); bucle(caja, paso); }
}
iniciar().catch(e => { console.warn('Sin 3D, se queda la versión en texto:', e); });
