// Home: estadio-catedral de noche. Cristiano está de pie entre las letras: su nombre detrás, XIMENA delante y anillos de vitral al fondo.
import { THREE, quieto, crearRenderer, entorno, texturaBalon, bucle } from './comun3d.js';
import { crear } from './cuerpo.js';
import { Font } from '../vendor/FontLoader.js';
import { TextGeometry } from '../vendor/TextGeometry.js';

const caja = document.getElementById('inicio'), lienzo = document.getElementById('escena');
const NOCHE = '#1a0308', T = 2 * Math.PI, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const movil = matchMedia('(max-width: 760px)').matches;

function lona(w, h, pinta) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// Un anillo de vidrio: gajos extruidos con su propio color, unidos en una sola malla
function anillo(n, r0, r1, colores, fondo = .3, aire = .012) {
  const pos = [], nor = [], col = [], c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const a = i / n * T + aire, b = (i + 1) / n * T - aire, s = new THREE.Shape();
    s.absarc(0, 0, r1, a, b, false); s.absarc(0, 0, r0, b, a, true); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: fondo, curveSegments: Math.max(3, Math.round(48 / n)), bevelEnabled: true, bevelThickness: .04, bevelSize: .04, bevelSegments: 1 });
    c.set(colores[i % colores.length]); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
    for (let k = g.attributes.position.count; k--;) col.push(c.r, c.g, c.b); g.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}

async function iniciar() {
  const [datos, cr] = await Promise.all([fetch(new URL('../vendor/letras.json', import.meta.url)).then(x => x.json()), crear(), document.fonts?.load("900 80px 'Sofia Sans Extra Condensed'").catch(() => 0)]);
  const fuente = new Font(datos), r = crearRenderer(lienzo), s = new THREE.Scene();
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .95;
  s.background = new THREE.Color(NOCHE); s.fog = new THREE.Fog(NOCHE, 22, 62); s.environment = entorno(r);
  const cam = new THREE.PerspectiveCamera(34, 1, .5, 120);

  /* --- Luces: una de frente, dos de contra para despegar la figura del fondo --- */
  s.add(new THREE.HemisphereLight('#ffe9df', '#4a0610', .7));
  const sol = new THREE.DirectionalLight('#fff1dc', 2.5); sol.position.set(-6, 13, 13); sol.castShadow = true;
  sol.shadow.mapSize.setScalar(movil ? 1024 : 2048); sol.shadow.radius = 5; sol.shadow.bias = -.0005; sol.shadow.normalBias = .02;
  Object.assign(sol.shadow.camera, { left: -10, right: 10, top: 11, bottom: -7, near: 1, far: 40 }); s.add(sol);
  const contra = new THREE.DirectionalLight('#ff4a3a', 3.4), fria = new THREE.DirectionalLight('#ffe0a0', 2.6); contra.position.set(-10, 6, -9); fria.position.set(11, 8, -8); s.add(contra, fria);
  const relleno = new THREE.DirectionalLight('#ffe6d6', .75); relleno.position.set(13, 3, 12); s.add(relleno);

  /* --- Vitral en capas: cada anillo está a otra distancia --- */
  // Material de neón: la cara queda oscura y el filo brilla
  const neon = (m, cara, borde, lado, vc) => { m.onBeforeCompile = q => {
    q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = normal;');
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <emissivemap_fragment>', `{ float z = abs(normalize(vO).z), f = smoothstep(.85, .98, z), l = 1. - smoothstep(.05, .2, z); totalEmissiveRadiance = ${vc ? 'vColor' : 'emissive'} * mix(mix(${borde.toFixed(2)}, ${lado.toFixed(2)}, l), ${cara.toFixed(2)}, f); }`); }; m.customProgramCacheKey = () => `n${cara}-${borde}-${lado}-${vc}`; return m; };
  const vidrio = luz => neon(new THREE.MeshStandardMaterial({ vertexColors: true, color: '#3a2c2e', roughness: .16, metalness: .35, envMapIntensity: .5 }), .07 * luz, 2.6 * luz, .9 * luz, 1);
  const templo = new THREE.Group(); s.add(templo);
  const capas = [
    [18, 6.3, 7.5, ['#ff2430', '#a30f1c', '#ff6a14', '#a30f1c', '#e0182a', '#7a0a14'], -5.5, .035, .85],
    [12, 3.9, 6.0, ['#d01428', '#ff5a14', '#a30f1c', '#ff8a1c'], -9, -.05, .8],
    [24, 7.9, 9.7, ['#e0182a', '#7a0a14', '#ff6a14', '#7a0a14', '#12b5bd', '#7a0a14'], -12.5, .028, .7],
    [9, 1.5, 3.7, ['#ff8a1c', '#ff2c1c', '#ff5a14'], -14, .07, 1],
    [30, 10.4, 12.6, ['#8a0c15', '#3d0810', '#c9182a', '#3d0810', '#d9801f'], -19, -.018, .55]
  ].map(([n, a, b, c, z, vel, luz], i) => { const m = new THREE.Mesh(anillo(n, a, b, c, .28 + i * .08), vidrio(luz)); m.position.z = z; m.userData.vel = vel; templo.add(m); return m; });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, map: lona(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, '#ff8a3a'); g.addColorStop(.22, '#8a1a14'); g.addColorStop(.6, '#3a060b'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }) })); halo.position.z = -20; templo.add(halo);

  /* --- Tribuna: miles de luces de celular --- */
  const N = movil ? 900 : 1900, pp = [], pc = [], cc = new THREE.Color();
  for (let i = 0; i < N; i++) { const a = (Math.random() - .5) * 2.7, f = Math.floor(Math.random() * 14), q = 23 + f * 1.1; pp.push(Math.sin(a) * q, 1.2 + f * .95 + Math.random() * .35, -Math.cos(a) * q + 4); cc.set(['#fff0d0', '#ffd21f', '#ff6a4a'][Math.random() * 3 | 0]).multiplyScalar(.35 + Math.random() * .65); pc.push(cc.r, cc.g, cc.b); }
  const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); gp.setAttribute('color', new THREE.Float32BufferAttribute(pc, 3));
  const punto = lona(32, 32, x => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(.3, '#888'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); });
  s.add(new THREE.Points(gp, new THREE.PointsMaterial({ size: .3, map: punto, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));

  /* --- Cinta LED que rodea la cancha --- */
  const cinta = lona(2048, 128, (x, w, h) => { x.fillStyle = '#2a040a'; x.fillRect(0, 0, w, h); x.font = "900 104px 'Sofia Sans Extra Condensed', Impact, sans-serif"; x.textBaseline = 'middle'; x.textAlign = 'center';
    const L = ['SIUUU', '992 GOLES', 'CR7', 'SIUUU', '5 BALONES DE ORO', 'EL BICHO', 'CR7'], an = L.map(q => x.measureText(q).width), aire = (w - an.reduce((a, b) => a + b)) / L.length;
    L.reduce((a, q, i) => { x.fillStyle = i % 2 ? '#ff9dc2' : '#fff4ea'; x.fillText(q, a + (an[i] + aire) / 2, h / 2 + 6); x.fillStyle = '#ff4a3a'; x.fillRect(a + an[i] + aire - 4, h / 2 - 14, 8, 28); return a + an[i] + aire; }, 0);
    x.fillStyle = 'rgba(20,0,4,.32)'; for (let i = 0; i < h; i += 4) x.fillRect(0, i, w, 1.4); });
  cinta.wrapS = THREE.RepeatWrapping; cinta.repeat.set(-2, 1);
  const led = new THREE.Mesh(new THREE.CylinderGeometry(19, 19, 1.15, 72, 1, true, Math.PI * .5, Math.PI), new THREE.MeshBasicMaterial({ map: cinta, side: THREE.BackSide, color: '#d8c8c4' })); led.position.set(0, .75, 4); s.add(led);
  const filo = new THREE.MeshBasicMaterial({ color: '#ff5a3c', side: THREE.DoubleSide });
  for (const y of [.12, 1.38]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(18.95, 18.95, .05, 72, 1, true, Math.PI * .5, Math.PI), filo); m.position.set(0, y, 4); s.add(m); }

  /* --- Haces de luz --- */
  const rayoT = lona(64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,214,150,.75)'); g.addColorStop(1, 'rgba(120,20,20,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); const k = x.createLinearGradient(0, 0, w, 0); k.addColorStop(0, '#000'); k.addColorStop(.5, 'rgba(0,0,0,0)'); k.addColorStop(1, '#000'); x.fillStyle = k; x.fillRect(0, 0, w, h); });
  const haces = [-1, 1].flatMap(l => [0, 1].map(i => { const g = new THREE.PlaneGeometry(3.4, 22); g.translate(0, -11, 0); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: rayoT, transparent: true, opacity: .34, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); m.position.set(l * (8 + i * 4), 15, -4 - i * 3.5); m.userData = { l, i }; s.add(m); return m; }));

  /* --- Piso pulido: refleja la escena de verdad --- */
  const RT = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType }), espejo = new THREE.PerspectiveCamera(), MT = new THREE.Matrix4(), foco = V3(0, 0, 0);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShaderMaterial({
    uniforms: { tR: { value: RT.texture }, M: { value: MT }, noche: { value: new THREE.Color(NOCHE) }, t: { value: 0 }, pulso: { value: 9 }, eje: { value: new THREE.Vector2() } },
    vertexShader: 'uniform mat4 M; varying vec4 u; varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position,1.); w = p.xyz; u = M * p; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `uniform sampler2D tR; uniform vec3 noche; uniform float t, pulso; uniform vec2 eje; varying vec4 u; varying vec3 w;
      float raya(float d, float g){ float a = fwidth(d) * 1.2; return 1. - smoothstep(g, g + a, abs(d)); }
      void main(){
        vec2 q = u.xy / u.w; vec2 p = w.xz - eje; float r = length(p); vec3 c = vec3(0.);
        float b = .0016 + .0011 * min(r, 10.);
        for (int i = -2; i <= 2; i++) c += texture2D(tR, q + vec2(float(i) * b * .6, float(i) * b)).rgb + texture2D(tR, q + vec2(float(i) * b, -float(i) * b * .5)).rgb;
        c *= .1; vec3 v = normalize(cameraPosition - w); float fr = .26 + .6 * pow(1. - max(v.y, 0.), 3.);
        vec3 base = mix(vec3(.105,.008,.018), vec3(.045,.003,.009), smoothstep(2., 16., r));
        float an = atan(p.y, p.x); vec3 l = vec3(0.);
        l += vec3(1.,.32,.2) * raya(r - 4.6, .035) * 1.1; l += vec3(1.,.78,.25) * raya(r - 1.75, .03);
        l += vec3(.7,.1,.1) * raya(r - 7.4, .02) * .8 + vec3(.7,.1,.1) * raya(r - 11., .02) * .6;
        l += vec3(.85,.2,.14) * raya(p.y, .022) * step(1.75, r) * .8;
        float g = abs(fract(an / 6.2832 * 48. ) - .5); l += vec3(1.,.45,.2) * step(.42, g) * raya(r - 4.95, .11) * .7;
        l += vec3(1.,.5,.25) * raya(r - pulso, .05) * max(0., 1. - pulso / 11.) * 1.4;
        vec3 o = base + c * fr + l * (.75 + .1 * sin(t * 2.));
        o = mix(o, noche, smoothstep(17., 40., length(w.xz)));
        gl_FragColor = vec4(o, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); piso.rotation.x = -Math.PI / 2; s.add(piso);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: .55, color: '#0a0002' })); sombra.rotation.x = -Math.PI / 2; sombra.position.y = .008; sombra.receiveShadow = true; s.add(sombra);
  function reflejar() {
    espejo.projectionMatrix.copy(cam.projectionMatrix); espejo.position.set(cam.position.x, -cam.position.y, cam.position.z); espejo.up.set(0, -1, 0); espejo.lookAt(foco.x, -foco.y, foco.z); espejo.updateMatrixWorld();
    MT.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(espejo.projectionMatrix).multiply(espejo.matrixWorldInverse);
    piso.visible = sombra.visible = false; const tm = r.toneMapping, au = r.shadowMap.autoUpdate; r.toneMapping = THREE.NoToneMapping; r.shadowMap.autoUpdate = false; r.setRenderTarget(RT); r.clear(); r.render(s, espejo); r.setRenderTarget(null); r.toneMapping = tm; r.shadowMap.autoUpdate = au; piso.visible = sombra.visible = true;
  }

  /* --- Letras: caras claras y cantos encendidos --- */
  const letra = (color, luz, cara, borde, lado) => neon(new THREE.MeshStandardMaterial({ color, roughness: .38, metalness: .1, envMapIntensity: .7, emissive: luz }), cara, borde, lado, 0);
  const rojo = letra('#8e0a17', '#ff2618', .05, 3.4, .42), amarillo = letra('#d9d4ea', '#ff86b6', .10, .95, .35);
  function palabra(txt, m) { // cada letra gira desde su base, por eso su origen está en el suelo
    const g = new THREE.Group(); let x = 0; g.letras = [];
    for (const ch of txt) {
      const geo = new TextGeometry(ch, { font: fuente, size: 1, height: .3, curveSegments: 8, bevelEnabled: true, bevelThickness: .018, bevelSize: .012, bevelSegments: 2 });
      geo.computeBoundingBox(); const b = geo.boundingBox, w = b.max.x - b.min.x; geo.translate(-b.min.x - w / 2, 0, -.15);
      const e = new THREE.Mesh(geo, m); e.castShadow = e.receiveShadow = true; e.position.x = x + w / 2; x += w + .045;
      e.userData = { giro: 0, vel: 0, meta: 0, salto: 0, vs: 0 }; g.add(e); g.letras.push(e);
    }
    g.ancho = x - .045; g.alto = .655; s.add(g); return g;
  }
  const cris = palabra('CRISTIANO', rojo), rona = palabra('RONALDO', rojo), xime = palabra('XIMENA', amarillo), letras = [...cris.letras, ...rona.letras, ...xime.letras];

  /* --- Cristiano y el balón --- */
  const fig = new THREE.Group(); cr.raiz.position.y = 8.19; fig.add(cr.raiz); s.add(fig);
  const R = .3, balon = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 28), new THREE.MeshStandardMaterial({ map: texturaBalon('#ffffff', '#3a060b', '#b98d86'), roughness: .32, envMapIntensity: .6 })); balon.castShadow = true; s.add(balon);
  const pose = { de: 'falta', a: 'falta', k: 1, ms: 1, v: 0 }, cola = [];
  const ir = (a, ms, v = 0) => cola.push([a, ms, v]);
  const suave = k => k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;

  let retrato = false, dist = 16, alturaCam = 2.4, desv = 0; const centro = V3(0, 2.4, 0), pie = V3(0, R, 0), fin = V3(0, R, 0); let ruta = [];
  const poner = (w, ancho, alto, x, y, z) => { const k = ancho / w.ancho; w.scale.set(k, alto / w.alto, k); w.position.set(x - ancho / 2, y, z); };
  function componer() {
    const W = caja.clientWidth, H = caja.clientHeight; if (!W || !H) return;
    r.setSize(W, H, false); const dp = r.getPixelRatio(), k = movil ? .4 : .5; RT.setSize(Math.round(W * dp * k), Math.round(H * dp * k)); cam.aspect = W / H; retrato = W / H < 1.05;
    let ancho, alto, esc;
    if (retrato) {
      esc = .335; ancho = 7.3; alto = 9.3; fig.position.set(0, 0, 0);
      poner(rona, 7.3, 1.62, 0, 5.72, -1.9); poner(cris, 7.3, 1.35, 0, 7.55, -1.9); poner(xime, 5.5, 1.35, 0, 0, 2.7);
      pie.set(.35, R, 1.4); fin.set(2.75, R, 4); ruta = [[-1.9, 1.1, 2.4], [-.6, 1.9, 3.5], [1.7, 1.2, 3.8]];
      templo.position.set(0, 5.6, 0); templo.scale.setScalar(.95);
    } else {
      const a = Math.min(13.2, 7.1 * cam.aspect); esc = .262; ancho = a + .5; alto = 5.75; fig.position.set(0, 0, 0);
      poner(cris, a, 1.72, 0, 3.5, -2.2); poner(rona, a, 1.95, 0, 1.38, -2.2); 
      pie.set(.25, R, 1.05);
      templo.position.set(0, 3.7, 0); templo.scale.setScalar(1);
    }
    fig.scale.setScalar(esc); balon.scale.setScalar(retrato ? 1.3 : 1); piso.material.uniforms.eje.value.set(0, 0);
    const v = Math.tan(cam.fov * Math.PI / 360), abajo = retrato ? .33 : .255, z0 = 2.2; // la franja de abajo queda para el texto
    dist = Math.max(ancho / (2 * v * cam.aspect) + (retrato ? 0 : z0 * .2), alto * 1.05 / (1 - abajo) / (2 * v));
    const alturaV = dist * 2 * v; // alto visible en el plano de la figura
    centro.set(0, alturaV * (.5 - abajo), 0); desv = centro.y; alturaCam = retrato ? 3.1 : 2.3; cam.updateProjectionMatrix();
    if (!retrato) { const borde = (dist - 2.4) * v * cam.aspect * .9, x0 = Math.min(borde, ancho / 2) - 4.3; poner(xime, 4.3, 1.12, x0 + 2.15, 0, 2.2); fin.set(x0 - .5, R, 2.7); ruta = [[.6, 1.3, 2.3], [x0 + 2.2, 1.9, 2.9], [x0 + 4.4, 1, 3.4], [x0 + 2, R, 3.8]]; }
  }

  /* --- La jugada --- */
  let t = -1; const GOLPE = .62, VUELO = 1.55, curva = new THREE.CatmullRomCurve3([V3(), V3()]), previo = V3(), eje = V3(), q = new THREE.Quaternion();
  let pulso = 99;
  function jugar() {
    curva.points = [pie.clone(), ...ruta.map(p => V3(...p)), fin.clone()]; curva.updateArcLengths();
    xime.letras.forEach(l => Object.assign(l.userData, { giro: -Math.PI / 2, vel: 0, meta: -Math.PI / 2 }));
    balon.position.copy(pie); previo.copy(pie); t = 0; cola.length = 0; Object.assign(pose, { de: 'falta', a: 'falta', k: 1 }); ir('corre2', 300); ir('disparo', 260); ir('disparo', 420); ir('falta', 700);
  }
  function final() { t = -1; xime.letras.forEach(l => Object.assign(l.userData, { giro: 0, vel: 0, meta: 0 })); balon.position.copy(fin); balon.rotation.set(.3, -.5, .2); }
  function festejar() { if (cola.length || t >= 0) return; ir('salta', 300); ir('siuuu', 480, 1); ir('siuuu', 1200); ir('falta', 700); }
  function rodar() {
    eje.subVectors(balon.position, previo); const largo = eje.length();
    if (largo > 1e-5) { eje.normalize(); eje.set(eje.z, 0, -eje.x); if (eje.lengthSq() > 1e-4) balon.quaternion.premultiply(q.setFromAxisAngle(eje.normalize(), largo / R)); }
    previo.copy(balon.position);
  }

  const raton = { x: 0, y: 0, sx: 0, sy: 0 }, rayo = new THREE.Raycaster(), p2 = new THREE.Vector2();
  const zona = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 20.6, 8), new THREE.MeshBasicMaterial({ visible: false })); zona.position.y = 10.3; fig.add(zona);
  const patear = l => { const u = l.userData; if (u.salto < .02 && u.meta === 0) u.vs = 3.1; };
  const apuntar = e => { const b = lienzo.getBoundingClientRect(); p2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(p2, cam); return rayo.intersectObjects([...letras, balon, zona])[0]?.object; };
  caja.addEventListener('pointermove', e => {
    if (quieto.matches || e.pointerType !== 'mouse') return;
    raton.x = e.clientX / innerWidth * 2 - 1; raton.y = e.clientY / innerHeight * 2 - 1;
    const o = apuntar(e); lienzo.style.cursor = o ? 'pointer' : ''; if (o && o !== balon && o !== zona) patear(o);
  });
  lienzo.addEventListener('click', e => { if (quieto.matches) return; const o = apuntar(e); if (o === balon) jugar(); else if (o === zona) festejar(); else if (o) patear(o); });
  document.getElementById('repetir').addEventListener('click', () => { if (!quieto.matches) jugar(); });

  let reloj = 0, cuadros = 0, lentos = 0, nivel = 0;
  // Si el equipo no llega a unos 36 cuadros por segundo, baja la resolución en dos escalones
  function medir(dt) { cuadros++; if (cuadros > 20 && dt > .028) lentos++; if (cuadros < 80) return; if (lentos > 30 && nivel < 2) { nivel++; r.setPixelRatio(nivel === 1 ? Math.min(1.25, r.getPixelRatio()) : 1); componer(); } cuadros = lentos = 0; }
  function paso(dt) {
    if (dt && document.documentElement.classList.contains('abre')) return; // la apertura tapa el home
    reloj += dt; if (dt) medir(dt);
    if (pose.k >= 1 && cola.length) { const [a, ms, v] = cola.shift(); Object.assign(pose, { de: pose.a, a, ms, v, k: 0 }); if (a === 'siuuu' && !v) pulso = 0; }
    if (pose.k < 1) pose.k = Math.min(1, pose.k + dt * 1000 / pose.ms); cr.mezcla(pose.de, pose.a, suave(pose.k), pose.v); fig.position.y = -Math.max(0, cr.est.y - 1) * .45 * fig.scale.y; // salto más bajo para que no se corte if (pose.k >= 1) pose.v = 0;
    if (!quieto.matches) { const o = Math.sin(reloj * 1.5) * .012; cr.por.spine01.rotateX(-o); cr.por.neck01?.rotateX(o * .8); cr.por.head.rotateY(raton.sx * .22); }
    if (t >= 0) {
      const antes = t; t += dt; if (antes < GOLPE - .1 && t >= GOLPE - .1) pulso = 0;
      if (t > GOLPE - .1) { const u = Math.min(1, (t - GOLPE + .1) / VUELO), k = 1 - (1 - u) ** 2; curva.getPointAt(k, balon.position); balon.position.y = Math.max(R, balon.position.y); rodar(); xime.letras.forEach((l, i) => { if (u > .16 + i * .05) l.userData.meta = 0; }); if (u >= 1) t = -1; }
    }
    pulso += dt * 9; const U = piso.material.uniforms; U.pulso.value = pulso; U.t.value = reloj;
    for (const l of letras) {
      const m = l.userData; m.vel += ((m.meta - m.giro) * 90 - m.vel * 9) * dt; m.giro += m.vel * dt; l.rotation.x = m.giro;
      if (m.vs || m.salto > 0) { m.vs -= 12 * dt; m.salto = Math.max(0, m.salto + m.vs * dt); if (!m.salto) m.vs = 0; l.position.y = m.salto * .5; }
    }
    for (const c of capas) c.rotation.z += dt * c.userData.vel; cinta.offset.x -= dt * .012;
    for (const h of haces) { const { l, i } = h.userData; h.rotation.set(0, 0, l * (-.42 - i * .1) + Math.sin(reloj * (.3 + i * .13) + i * 2 + l) * .1); }
    raton.sx += (raton.x - raton.sx) * Math.min(1, dt * 3); raton.sy += (raton.y - raton.sy) * Math.min(1, dt * 3);
    // La cámara avanza entre las letras al bajar por la página
    const baja = Math.min(1, Math.max(0, -caja.getBoundingClientRect().top / innerHeight)), ang = raton.sx * .17 + (quieto.matches ? 0 : Math.sin(reloj * .32) * .045), d = dist * (1 - baja * .34);
    foco.set(0, centro.y + baja * 1.2, 0); cam.position.set(Math.sin(ang) * d, alturaCam - raton.sy * .5 + baja * 1.4, Math.cos(ang) * d); cam.lookAt(foco); cam.updateMatrixWorld(); if (nivel < 2 || cuadros % 2 === 0) reflejar(); r.render(s, cam);
  }

  new ResizeObserver(() => { componer(); if (t < 0) final(); if (quieto.matches) paso(0); }).observe(caja);
  componer(); final(); paso(0);
  caja.classList.add('con3d'); window.dispatchEvent(new Event('home3d'));
  if (!quieto.matches) { jugar(); bucle(caja, paso); }
}
// Carga cuando la persona se acerca: el home nuevo va primero
let ya = false; const cargar = () => { if (ya) return; ya = true; mira.disconnect(); iniciar().catch(e => { console.warn('Sin 3D, se queda la versión en texto:', e); }); };
const mira = new IntersectionObserver(e => { if (e[0].isIntersecting) cargar(); }, { rootMargin: '1600px' }); mira.observe(caja); document.addEventListener('hacia3d', cargar);
