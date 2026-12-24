// El espejo: se pinta con labial sobre el vidrio del tocador. Los trazos se guardan en este equipo y la foto se arma con el dibujo encima.
{
  const $ = i => document.getElementById(i), caja = $('tocador'), cv = $('vidrio'), c = cv.getContext('2d'), LL = 'xime-espejo', ancho = matchMedia('(min-width: 761px)'), fino = matchMedia('(hover: hover) and (pointer: fine)');
  // Lugar del vidrio dentro de cada foto (izquierda, derecha, arriba, abajo)
  const LUGAR = { h: [.3449, .6551, .0946, .8239], v: [.2027, .7973, .1666, .7777] }, BAJO = .80, TONOS = { rojo: ['#e0123c', 'Rojo'], rosa: ['#ff5c93', 'Rosa'], vino: ['#c4205f', 'Vino'] };
  const FRASES = ['hoy sí', 'audífonos\npuestos', 'siete minutos\nmás', 'nadie\nte apura', 'gata\nde noche', 'primero tarea,\nluego siuuu', 'agua, música\ny a dormir', 'te queda\nbien el negro'];
  const NUEVO = () => [{ t: 'Xime', c: 'rojo' }]; let T = NUEVO(), tono = null, tr = null, nf = 0, cera = {}, w = 0, h = 0;
  try { const g = JSON.parse(localStorage.getItem(LL)); if (Array.isArray(g)) T = g; } catch {}
  const guarda = () => { try { while (T.length > 260) T.shift(); localStorage.setItem(LL, JSON.stringify(T)); } catch {} };

  // Textura de cera: vetas y huecos para que no parezca plumón
  function patron(x, k, esc) {
    const id = k + esc; if (cera[id]) return cera[id]; const n = 160, q = document.createElement('canvas'); q.width = q.height = n; const d = q.getContext('2d'), im = d.createImageData(n, n), p = parseInt(TONOS[k][0].slice(1), 16), R = p >> 16, G = p >> 8 & 255, B = p & 255;
    let s = 7; const az = () => (s = s * 16807 % 2147483647) / 2147483647, F = Array.from({ length: n }, () => az()); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = .62 * F[(i + j) % n] + .38 * az(), l = .80 + .34 * v, o = (j * n + i) * 4; im.data[o] = Math.min(255, R * l + 14 * v); im.data[o + 1] = G * l + 12 * v; im.data[o + 2] = B * l + 12 * v; im.data[o + 3] = v < .16 ? 130 : 238; }
    d.putImageData(im, 0, 0); return cera[id] = x.createPattern(q, 'repeat');
  }
  function trazo(x, e, W, H, esc = 1) {
    x.save(); x.lineCap = x.lineJoin = 'round'; const g = patron(x, e.c, esc);
    if (e.t) {
      const L = e.t.split('\n'), uno = e.t === 'Xime'; let f = W * (uno ? .36 : .25); x.textAlign = 'center'; x.textBaseline = 'middle'; const poner = () => x.font = `400 ${f}px "Caveat Brush", cursive`; poner(); const m = Math.max(...L.map(l => x.measureText(l).width)); if (m > W * .80) { f *= W * .80 / m; poner(); }
      x.translate(W * .5, H * (uno ? .24 : .27)); x.rotate(-.075); L.forEach((l, i) => { const y = (i - (L.length - 1) / 2) * f * .92; x.fillStyle = 'rgba(40,0,14,.35)'; x.fillText(l, W * .006, y + W * .008); x.fillStyle = g; x.fillText(l, 0, y); });
      if (uno) { const r = W * .052; x.translate(W * .17, H * .148); x.rotate(-.10); x.lineWidth = W * .022; x.strokeStyle = g; x.beginPath(); x.moveTo(0, r * 1.1); x.bezierCurveTo(-r * 2.2, -r * .3, -r * .9, -r * 1.7, 0, -r * .5); x.bezierCurveTo(r * .9, -r * 1.7, r * 2.2, -r * .3, 0, r * 1.1); x.stroke(); }
    } else {
      const P = e.p, G = W * .036, hilo = (dx, dy, k, est) => { x.strokeStyle = est; if (P.length < 4) { x.fillStyle = est; x.beginPath(); x.arc(P[0] * W + dx, P[1] * H + dy, G * .62 * k, 0, 7); x.fill(); return; } for (let i = 2; i < P.length; i += 2) { const a = [P[i - 2] * W + dx, P[i - 1] * H + dy], b = [P[i] * W + dx, P[i + 1] * H + dy], v = Math.hypot(b[0] - a[0], b[1] - a[1]) / W; x.lineWidth = G * k * (1.12 - Math.min(.42, v * 4)); x.beginPath(); if (i > 2) { const z = [P[i - 4] * W + dx, P[i - 3] * H + dy]; x.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2); x.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } else { x.moveTo(...a); x.lineTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } if (i === P.length - 2) x.lineTo(...b); x.stroke(); } };
      hilo(0, 0, 1, g); hilo(-G * .16, -G * .20, .16, 'rgba(255,215,225,.20)');
    }
    x.restore();
  }
  function pinta() { c.clearRect(0, 0, w, h); for (const e of T) trazo(c, e, w, h); if (tr) trazo(c, tr, w, h); }
  const medir = () => { const [a, b, y, z] = LUGAR[ancho.matches ? 'h' : 'v'], s = caja.getBoundingClientRect(), r = Math.min(devicePixelRatio, 2); Object.assign(cv.style, { left: a * 100 + '%', width: (b - a) * 100 + '%', top: y * 100 + '%', height: (z - y) * 100 + '%' }); w = s.width * (b - a); h = s.height * (z - y); cv.width = w * r; cv.height = h * r; c.setTransform(r, 0, 0, r, 0, 0); pinta(); };

  /* --- Labiales --- */
  const lab = $('labiales'); lab.innerHTML = Object.entries(TONOS).map(([k, [v, n]]) => `<button type="button" data-t="${k}" aria-pressed="false" aria-label="Labial ${n.toLowerCase()}" style="--t:${v}"><i aria-hidden="true"></i></button>`).join('');
  const elige = k => { tono = k; cv.classList.toggle('pinta', !!k); for (const b of lab.children) b.setAttribute('aria-pressed', b.dataset.t === k); if (k) cv.style.cursor = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='34' height='34' viewBox='0 0 34 34'><g transform='rotate(-40 4 4)' stroke='#2a0a15' stroke-width='1'><path d='M4 3l6 5v7H0V6z' fill='${TONOS[k][0]}'/><rect x='-1' y='15' width='12' height='6' fill='#f3c9b8'/><rect x='-2' y='21' width='14' height='13' fill='#1a121d'/></g></svg>`)}") 5 5, crosshair`; };
  lab.onclick = e => { const b = e.target.closest('button'); if (!b) return; elige(tono === b.dataset.t && !fino.matches ? null : b.dataset.t); aviso(tono ? 'Pinta con el dedo sobre el espejo.' : ''); };
  let ta; const aviso = (t, solo) => { $('avisoE').textContent = t; $('avisoE').classList.toggle('oculto', !!solo); clearTimeout(ta); if (t) ta = setTimeout(() => { $('avisoE').textContent = ''; }, 4500); };

  const donde = e => { const q = cv.getBoundingClientRect(); return [(e.clientX - q.left) / q.width, Math.min(BAJO, (e.clientY - q.top) / q.height)].map(v => Math.round(v * 1000) / 1000); };
  cv.addEventListener('pointerdown', e => { if (!tono || e.button) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {} if (T.length === 1 && T[0].t === 'Xime' && T[0].auto) T = []; tr = { c: tono, p: donde(e), id: e.pointerId }; pinta(); });
  cv.addEventListener('pointermove', e => { if (!tr || e.pointerId !== tr.id) return; for (const m of (e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e])) { const [x, y] = donde(m), n = tr.p.length; if (Math.hypot(x - tr.p[n - 2], y - tr.p[n - 1]) > .008 && n < 1600) tr.p.push(x, y); } pinta(); });
  const suelta = e => { if (!tr || e.pointerId !== tr.id) return; T.push({ c: tr.c, p: tr.p }); tr = null; pinta(); guarda(); }; cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta);
  $('fraseE').onclick = () => { T = T.filter(e => !e.t); T.unshift({ t: FRASES[nf++ % FRASES.length], c: tono || 'rojo' }); pinta(); guarda(); aviso('En el espejo dice: ' + T[0].t.replace('\n', ' '), true); };
  $('limpiaE').onclick = () => { T = []; pinta(); guarda(); caja.classList.remove('brillo'); void caja.offsetWidth; caja.classList.add('brillo'); };

  /* --- Foto para compartir --- */
  $('fotoE').onclick = async () => {
    const b = $('fotoE'); b.disabled = true; try {
      const carga = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; }), [f, l] = await Promise.all([carga('noche/tocador-v.webp'), carga('noche/x7.webp')]), W = 1080, H = Math.round(W * f.height / f.width), q = document.createElement('canvas'), x = q.getContext('2d'); q.width = W; q.height = H; x.drawImage(f, 0, 0, W, H);
      const [a, d, y, z] = LUGAR.v, w2 = (d - a) * W, h2 = (z - y) * H, k = document.createElement('canvas'), kx = k.getContext('2d'); k.width = w2; k.height = h2; for (const e of T) trazo(kx, e, w2, h2, 2); kx.globalCompositeOperation = 'destination-in'; forma(kx, w2, h2); kx.fill(); const g = kx.createLinearGradient(0, h2 * .78, 0, h2 * .87); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent'); kx.fillStyle = g; kx.fillRect(0, 0, w2, h2); x.drawImage(k, a * W, y * H);
      const s = 170; x.drawImage(l, W - s - 44, 44, s, s * l.height / l.width); const bl = await new Promise(ok => q.toBlob(ok, 'image/jpeg', .92)), ar = new File([bl], 'espejo-xime.jpg', { type: 'image/jpeg' });
      if (!fino.matches && navigator.canShare?.({ files: [ar] })) await navigator.share({ files: [ar] }).catch(() => {}); else { const n = document.createElement('a'); n.href = URL.createObjectURL(bl); n.download = ar.name; n.click(); setTimeout(() => URL.revokeObjectURL(n.href), 9000); aviso('Foto guardada en tus descargas.'); }
    } catch { aviso('No se pudo armar la foto. Prueba de nuevo.'); } b.disabled = false;
  };
  function forma(x, W, H) { x.beginPath(); for (let i = 0; i <= 120; i++) { const t = i / 120 * 2 * Math.PI, s = Math.sin(t), o = Math.cos(t), n = 2 / 3.2; x.lineTo(W / 2 + Math.sign(o) * Math.abs(o) ** n * W / 2, H / 2 + Math.sign(s) * Math.abs(s) ** n * H / 2); } x.closePath(); }
  cv.style.clipPath = `polygon(${Array.from({ length: 72 }, (_, i) => { const t = i / 72 * 2 * Math.PI, s = Math.sin(t), o = Math.cos(t), n = 2 / 3.2; return `${(50 + Math.sign(o) * Math.abs(o) ** n * 50).toFixed(1)}% ${(50 + Math.sign(s) * Math.abs(s) ** n * 50).toFixed(1)}%`; })})`;
  if (T.length === 1 && T[0].t === 'Xime') T[0].auto = 1; if (fino.matches) elige('rojo'); new ResizeObserver(medir).observe(caja); document.fonts?.load('400 60px "Caveat Brush"').then(medir, () => {});
}
