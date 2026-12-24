// Murciélagos con huesos: cada ala se calcula en 3D (brazo, muñeca y dedos), se pliega al subir y se proyecta en el lienzo. También las estrellas fugaces.
window.BATS = (() => {
  const azar = (a, b) => a + Math.random() * (b - a), quieto = matchMedia('(prefers-reduced-motion: reduce)');
  // Ala derecha en reposo: [afuera, hacia la cabeza]
  const H = [.10, .20], C = [.40, .02], M = [.70, .42], P = [.74, .55], D1 = [1.66, .12], D2 = [1.38, -.44], D3 = [.92, -.60], T = [.13, -.46];
  function dibuja(c, b) {
    // Base del cuerpo: adelante F, costado R, arriba U; mira hacia donde vuela
    let [fx, fy, fz] = [b.vx, b.vy * .7, b.vz]; const q = Math.hypot(fx, fy, fz) || 1; fx /= q; fy /= q; fz /= q; fy += .38; const q2 = Math.hypot(fx, fy, fz); fx /= q2; fy /= q2; fz /= q2;
    let rx = -fz, ry = 0, rz = fx; const l = Math.hypot(rx, rz) || 1; rx /= l; rz /= l; const cb = Math.cos(b.giro || 0), sb = Math.sin(b.giro || 0);
    let ux = -ry * fz + rz * fy, uy = rx * fz - rz * fx, uz = ry * fx - rx * fy; if (uy < 0) { ux = -ux; uy = -uy; uz = -uz; }
    const Rx = rx * cb + ux * sb, Ry = ry * cb + uy * sb, Rz = rz * cb + uz * sb, Ux = ux * cb - rx * sb, Uy = uy * cb - ry * sb, Uz = uz * cb - rz * sb;
    const s = b.s, pr = (a, y, z) => { const X = a * Rx + y * fx + z * Ux, Y = a * Ry + y * fy + z * Uy, Z = a * Rz + y * fz + z * Uz, k = s * (1 + Z * .12); return [b.x + (X) * k, b.y - (Y * .94 + Z * .30) * k, Z]; };
    const a1 = b.amp * .80 * Math.sin(b.f) + .12, a2 = a1 + b.amp * .62 * Math.sin(b.f - 1.05) - .10, sube = Math.max(0, Math.cos(b.f)) * b.amp, c1 = Math.cos(a1), s1 = Math.sin(a1), c2 = Math.cos(a2), s2 = Math.sin(a2);
    const ala = m => { const pt = ([x, y]) => { if (x <= M[0]) return pr(m * x * c1, y - sube * x * .10, x * s1); const d = (x - M[0]) * (1 - .22 * sube); return pr(m * (M[0] * c1 + d * c2), y - sube * .07 - sube * d * .26, M[0] * s1 + d * s2); };
      return { m, h: pt(H), c: pt(C), w: pt(M), p: pt(P), a: pt(D1), b: pt(D2), d: pt(D3), t: pt(T), luz: Math.abs(c1 * Uy + s1 * m * Ry) }; };
    const alas = [ala(1), ala(-1)].sort((p, o) => p.a[2] - o.a[2]), hueco = (p, o, w, k) => [(p[0] + o[0]) / 2 + (w[0] - (p[0] + o[0]) / 2) * k, (p[1] + o[1]) / 2 + (w[1] - (p[1] + o[1]) / 2) * k];
    c.globalAlpha = b.op; c.lineJoin = c.lineCap = 'round';
    const pinta = w => {
      const k = Math.min(1, w.luz) * .5 + .2; c.beginPath(); c.moveTo(w.h[0], w.h[1]); c.lineTo(w.c[0], w.c[1]); c.lineTo(w.w[0], w.w[1]); c.quadraticCurveTo(w.w[0] + (w.a[0] - w.w[0]) * .55, w.w[1] + (w.a[1] - w.w[1]) * .38, w.a[0], w.a[1]);
      let q = hueco(w.a, w.b, w.w, .34); c.quadraticCurveTo(q[0], q[1], w.b[0], w.b[1]); q = hueco(w.b, w.d, w.w, .36); c.quadraticCurveTo(q[0], q[1], w.d[0], w.d[1]); q = hueco(w.d, w.t, w.c, .42); c.quadraticCurveTo(q[0], q[1], w.t[0], w.t[1]); c.closePath();
      c.fillStyle = b.claro ? `rgb(${96 + 90 * k | 0},${34 + 44 * k | 0},${78 + 62 * k | 0})` : `rgb(${10 + 46 * k * b.tono | 0},${6 + 12 * k * b.tono | 0},${14 + 40 * k * b.tono | 0})`; c.fill();
      if (s < 9) return; c.lineWidth = s * .022; c.strokeStyle = `rgba(255,170,205,${.10 + .16 * k})`; c.beginPath(); for (const e of [w.b, w.d]) { const g = hueco(w.w, e, w.a, .08); c.moveTo(w.w[0], w.w[1]); c.quadraticCurveTo(g[0], g[1], e[0], e[1]); } c.stroke();
      c.lineWidth = s * .055; c.strokeStyle = b.claro ? '#5a2145' : '#140a16'; c.beginPath(); c.moveTo(w.h[0], w.h[1]); c.lineTo(w.c[0], w.c[1]); c.lineTo(w.w[0], w.w[1]); c.lineTo(w.p[0], w.p[1]); c.moveTo(w.w[0], w.w[1]); c.quadraticCurveTo(w.w[0] + (w.a[0] - w.w[0]) * .55, w.w[1] + (w.a[1] - w.w[1]) * .38, w.a[0], w.a[1]); c.stroke();
      c.lineWidth = s * .020; c.strokeStyle = `rgba(255,190,215,${.30 + .3 * k})`; c.stroke();
    };
    pinta(alas[0]);
    // Cuerpo, cabeza y orejas
    const o = pr(0, -.42, -.03), n = pr(0, .16, .03), g = pr(0, .35, .05), da = Math.atan2(n[1] - o[1], n[0] - o[0]), R1 = s * .17, R2 = s * .035; c.fillStyle = b.claro ? '#4b1a39' : '#0d0711'; c.beginPath(); c.arc(n[0], n[1], R1, da - 1.75, da + 1.75); c.quadraticCurveTo((n[0] + o[0]) / 2 - Math.sin(da) * R1 * .95, (n[1] + o[1]) / 2 + Math.cos(da) * R1 * .95, o[0] - Math.sin(da) * R2, o[1] + Math.cos(da) * R2); c.lineTo(o[0] + Math.sin(da) * R2, o[1] - Math.cos(da) * R2); c.quadraticCurveTo((n[0] + o[0]) / 2 + Math.sin(da) * R1 * .95, (n[1] + o[1]) / 2 - Math.cos(da) * R1 * .95, n[0] + Math.cos(da - 1.75) * R1, n[1] + Math.sin(da - 1.75) * R1); c.fill();
    pinta(alas[1]); c.fillStyle = b.claro ? '#4b1a39' : '#0d0711'; c.beginPath(); c.arc(g[0], g[1], s * .165, 0, 7); c.fill();
    for (const m of [1, -1]) { const A = pr(m * .04, .42, .06), B = pr(m * .20, .72, .16), E = pr(m * .17, .34, .06); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.lineTo(E[0], E[1]); c.closePath(); c.fill(); }
    if (b.lazo && s > 11) { const z = pr(0, .20, .20); c.fillStyle = '#ff8fb0'; for (const m of [1, -1]) { const A = pr(m * .24, .30, .24), B = pr(m * .24, .08, .24); c.beginPath(); c.moveTo(z[0], z[1]); c.lineTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.closePath(); c.fill(); } c.beginPath(); c.arc(z[0], z[1], s * .05, 0, 7); c.fillStyle = '#ffd0dc'; c.fill(); }
    c.globalAlpha = 1;
  }

  /* op: centro() → [x, y] en fracción · n: cuántos dan vueltas · tam: [mín, máx] · radio: [x, y] · activo() · fugaz: alto del cielo libre */
  function crear(cv, caja, op) {
    const c = cv.getContext('2d'); let w = 0, h = 0, r = 1, ve = false, id = 0, ant = 0, L = [], F = null, prox = azar(1.5, 4);
    const medir = () => { r = Math.min(devicePixelRatio, 2); w = caja.clientWidth || innerWidth; h = caja.clientHeight || innerHeight; cv.width = w * r; cv.height = h * r; if (!id) return; }, activo = () => !op.activo || op.activo();
    const ronda = i => ({ k: 'r', a: azar(0, 6.28), v: azar(.20, .40) * (i % 2 ? 1 : -1), rx: azar(.55, 1), ry: azar(.35, 1), oy: azar(-.5, .5), t: azar(op.tam[0], op.tam[1]), f: azar(0, 6), fv: azar(9, 13), n: -i * .35, tono: 1, lazo: i === 0, pl: azar(0, 9), amp: 1, op: 0 });
    const nace = (x, y, n, tam = [4, 9], fuerza = 1) => { for (let i = 0; i < n && L.length < 64; i++) { const a = azar(-3.05, -.09), v = azar(130, 300) * fuerza; L.push({ k: 'v', x: x + azar(-18, 18), y: y + azar(-10, 26), vx: Math.cos(a) * v, vy: Math.sin(a) * v * (op.suelto ? .8 : -.6), claro: !!op.suelto, vz: azar(-120, 160), s: azar(...tam), cr: azar(6, 18), f: azar(0, 6), fv: azar(13, 18), n: 0, tono: 1, amp: 1, fase: azar(0, 6), op: 0, lazo: i % (op.suelto ? 3 : 6) === 0 }); } mirar(); };
    const fugaz = () => { const iz = Math.random() < .5; F = { x: azar(.15, .85) * w, y: azar(.02, .55) * op.fugaz * h, vx: (iz ? 1 : -1) * azar(420, 640), vy: azar(110, 210), n: 0, d: azar(.7, 1.05), l: azar(90, 170) }; };
    function tic(t) {
      id = requestAnimationFrame(tic); const dt = Math.min(.05, (t - ant) / 1000 || 0); ant = t; c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, w, h); const va = activo();
      if (op.fugaz) { if (!F && (prox -= dt) < 0) { fugaz(); prox = azar(4, 9); } if (F) { F.n += dt; F.x += F.vx * dt; F.y += F.vy * dt; const k = Math.sin(Math.min(1, F.n / F.d) * Math.PI), q = Math.hypot(F.vx, F.vy), x2 = F.x - F.vx / q * F.l * k, y2 = F.y - F.vy / q * F.l * k, g = c.createLinearGradient(F.x, F.y, x2, y2); g.addColorStop(0, `rgba(255,240,248,${k})`); g.addColorStop(.25, `rgba(255,190,215,${k * .55})`); g.addColorStop(1, 'rgba(255,170,210,0)'); c.strokeStyle = g; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(F.x, F.y); c.lineTo(x2, y2); c.stroke(); c.fillStyle = `rgba(255,250,252,${k})`; c.beginPath(); c.arc(F.x, F.y, 1.7, 0, 7); c.fill(); if (F.n > F.d) F = null; } }
      const [nx, ny] = op.centro ? op.centro(w, h) : [.5, .5]; if (!va) L = L.filter(b => b.k === 'r');
      L = L.filter(b => {
        b.n += dt; if (b.k === 'r') { if (!va) return true; b.a += b.v * dt; const x = (nx + Math.cos(b.a) * b.rx * op.radio[0]) * w, y = (ny + (b.oy + Math.sin(b.a * 2 + b.pl) * .5) * b.ry * op.radio[1]) * h, z = Math.sin(b.a); if (b.x != null && dt) { b.vx = (x - b.x) / dt; b.vy = -(y - b.y) / dt; } else b.vx = b.vy = 0; b.vz = Math.cos(b.a) * b.v * b.rx * op.radio[0] * w; b.x = x; b.y = y; b.s = b.t * (1 + z * .38) * (w < 600 ? .72 : 1); b.op = Math.max(0, Math.min(1, b.n)) * .97; const pl = Math.sin(b.n * .7 + b.pl); b.amp += ((pl > .72 ? .16 : 1) - b.amp) * Math.min(1, dt * 5); b.giro = b.v * Math.sin(b.a) * .9; b.f += b.fv * (.35 + .65 * b.amp) * dt; if (b.n > 0) dibuja(c, { ...b, y: b.y - Math.sin(b.f - .5) * b.s * .10 * b.amp }); return true; }
        b.vx += Math.sin(b.n * 4 + b.fase) * 170 * dt; b.vy += ((op.suelto ? 210 : 30) + Math.cos(b.n * 5 + b.fase) * 120) * dt; b.x += b.vx * dt; b.y -= b.vy * dt; b.s = Math.min(27, b.s + b.cr * dt); b.f += b.fv * dt; b.op = Math.min(1, b.n * 7); b.giro = Math.sin(b.n * 4 + b.fase) * .35; dibuja(c, b); return b.x > -90 && b.x < w + 90 && b.y > -90 && b.y < h + 120 && b.n < 9;
      });
      if (op.suelto && !L.length) { cancelAnimationFrame(id); id = 0; c.clearRect(0, 0, w, h); }
    }
    const mirar = () => { const va = ve && !document.hidden && !quieto.matches && (!op.suelto || L.length); if (va && !id) { ant = performance.now(); id = requestAnimationFrame(tic); } if (!va && id) { cancelAnimationFrame(id); id = 0; c.clearRect(0, 0, cv.width, cv.height); } };
    L = Array.from({ length: op.n || 0 }, (_, i) => ronda(i)); medir(); if (op.suelto) { ve = true; addEventListener('resize', medir); } else { new ResizeObserver(medir).observe(caja); new IntersectionObserver(e => { ve = e.at(-1).isIntersecting; mirar(); }).observe(caja); }
    document.addEventListener('visibilitychange', mirar); quieto.addEventListener?.('change', mirar); return { nace: (...a) => { if (!quieto.matches && (op.suelto || id) && activo()) nace(...a); } };
  }
  return { crear, dibuja };
})();

{ // Portada: rondan las torres y con cada flash sale una bandada del rosetón; las fugaces cruzan las dos escenas
  const caja = document.getElementById('noche'), cat = () => caja.dataset.escena === 'catedral', nido = (w, h) => w < h ? [.5, .27] : [.47, .17];
  const b = BATS.crear(document.getElementById('aleteo'), caja, { n: 7, tam: [8, 17], radio: [.46, .15], centro: nido, activo: () => cat() && !document.documentElement.classList.contains('cerrada'), fugaz: .2 });
  caja.addEventListener('destello', () => { const w = caja.clientWidth, h = caja.clientHeight, [x, y] = nido(w, h); b.nace(x * w, y * h + 30, 18, [4, 9], w < h ? .8 : 1.15); });

  // Peluches colgados: duermen en el borde de algunas secciones; si los tocas, se despiertan y se van volando
  const cv = document.createElement('canvas'); cv.id = 'vuelo'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv); const v = BATS.crear(cv, document.documentElement, { suelto: true, tam: [6, 12], radio: [.4, .3] });
  for (const p of document.querySelectorAll('.colgado')) p.onclick = () => {
    if (p.classList.contains('fuera')) return; p.classList.add('ojos'); setTimeout(() => { const q = p.getBoundingClientRect(); p.classList.add('fuera'); v.nace(q.x + q.width / 2, q.y + q.height * .6, 14, [9, 17], 1.2); }, quieto() ? 500 : 420); setTimeout(() => { p.classList.remove('ojos', 'fuera'); }, 9000);
  };
  function quieto() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
}
