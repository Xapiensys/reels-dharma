// Piezas compartidas por las dos escenas 3D: balón, entorno de luz y bucle que se pausa fuera de pantalla.
import * as THREE from '../vendor/three.module.min.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';

export { THREE };
export const quieto = matchMedia('(prefers-reduced-motion: reduce)');

export function crearRenderer(canvas, alpha = false) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.75 : 2));
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  return r;
}

export function entorno(renderer) {
  const p = new THREE.PMREMGenerator(renderer);
  const t = p.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  p.dispose();
  return t;
}

// Textura del balón clásico: 12 pentágonos y 20 hexágonos calculados sobre la esfera.
export function texturaBalon(claro, oscuro, costura, w = 768) {
  const f = (1 + Math.sqrt(5)) / 2, pent = [], hex = [];
  for (const a of [-1, 1]) for (const b of [-f, f]) pent.push([0, a, b], [a, b, 0], [b, 0, a]);
  const inv = 1 / f;
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    for (const c of [-1, 1]) hex.push([a, b, c]);
    hex.push([0, a * f, b * inv], [a * f, b * inv, 0], [a * inv, 0, b * f]);
  }
  const caras = [];
  for (const [lista, tipo] of [[pent, 1], [hex, 0]]) for (const v of lista) {
    const l = Math.hypot(...v); caras.push([v[0] / l, v[1] / l, v[2] / l, tipo]);
  }
  const h = w / 2, c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'), img = x.createImageData(w, h), d = img.data;
  const rgb = s => { const k = new THREE.Color(s); return [k.r, k.g, k.b].map(v => Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055))); };
  const C = rgb(claro), O = rgb(oscuro), S = rgb(costura);
  // Distancia de cada plano al centro en un icosaedro truncado (radio 1)
  const dp = 0.9393, dh = 0.9149;
  for (let j = 0; j < h; j++) {
    const th = Math.PI * (j + .5) / h, sy = Math.cos(th), sr = Math.sin(th);
    for (let i = 0; i < w; i++) {
      const ph = 2 * Math.PI * i / w, px = -Math.cos(ph) * sr, pz = Math.sin(ph) * sr;
      let a = 0, b = 0, t = 0;
      for (const q of caras) {
        const v = (px * q[0] + sy * q[1] + pz * q[2]) / (q[3] ? dp : dh);
        if (v > a) { b = a; a = v; t = q[3]; } else if (v > b) b = v;
      }
      const k = a - b < .013 ? S : t ? O : C, n = 4 * (j * w + i);
      d[n] = k[0]; d[n + 1] = k[1]; d[n + 2] = k[2]; d[n + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

// Dibuja solo cuando la escena está a la vista y la pestaña activa.
export function bucle(el, paso) {
  let visible = false, id = 0, antes = 0;
  const tic = t => { id = requestAnimationFrame(tic); const dt = Math.max(0, Math.min(.05, (t - antes) / 1000 || 0)); antes = t; paso(dt); };
  const mirar = () => { const va = visible && !document.hidden; if (va && !id) { antes = performance.now(); id = requestAnimationFrame(tic); } if (!va && id) { cancelAnimationFrame(id); id = 0; } };
  const io = new IntersectionObserver(e => { visible = e[0].isIntersecting; mirar(); });
  io.observe(el); document.addEventListener('visibilitychange', mirar);
}
