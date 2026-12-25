// Ambiente: tres sonidos sintetizados, seis escenas, filtros y un fondo de pantalla para guardar.
{
  const $ = i => document.getElementById(i), quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const ESC = [['silla', 'Mi cuarto', 'noche/silla.webp', 'Silla gamer rosada con un peluche y audífonos con orejitas, lámpara prendida y corazón de neón'], ['lago', 'El lago', 'noche/lago-h.webp', 'El nombre Xime en strass junto al lago, con una chica de espaldas'], ['catedral', 'La catedral', 'noche/catedral-h.webp', 'Una catedral de noche con el rosetón encendido, luna llena, velas y rosas'], ['altar', 'Las velas', 'noche/altar.webp', 'Velas encendidas, rosas, un vinilo y los audífonos de gatito'], ['cama', 'La cama', 'noche/cuarto.webp', 'Laptop, peluche y audífonos sobre la cama, con luz violeta'], ['estadio', 'El estadio', 'noche/estadio.webp', 'Cristiano en 3D en un estadio de noche entre anillos de vitral']];
  const FIL = [['nada', 'Original', 'none'], ['flash', 'Flash', 'brightness(1.28) contrast(1.22) saturate(.62)'], ['rosa', 'Rosa', 'sepia(.45) hue-rotate(285deg) saturate(1.7) brightness(1.02)'], ['luna', 'Luna', 'saturate(.35) contrast(1.15) hue-rotate(20deg) brightness(.95)'], ['vino', 'Vino', 'sepia(.55) hue-rotate(312deg) saturate(1.9) brightness(.82) contrast(1.12)']];
  const CAN = [['lluvia', 'Lluvia', 55], ['grillos', 'Grillos', 30], ['vinilo', 'Vinilo', 25]];
  let esc = 0, fil = 0, ctx, son = {}, on = false, t0 = 0, acum = 0; const niv = Object.fromEntries(CAN.map(([k, , v]) => [k, v / 100]));

  /* --- Escena y filtro --- */
  const A = $('vistaA'), B = $('vistaB'); let arriba = A;
  function escena(i, primera) { esc = i; const [, , u, alt] = ESC[i], nuevo = arriba === A && !primera ? B : A, viejo = arriba; nuevo.src = u; nuevo.alt = alt; nuevo.hidden = false; if (!primera) { viejo.alt = ''; nuevo.classList.remove('baja'); viejo.classList.add('baja'); } arriba = nuevo; marca('escenas', i); }
  function filtro(i) { fil = i; $('ventana').style.setProperty('--filtro', FIL[i][2]); marca('filtros', i); }
  const marca = (id, i) => { for (const b of $(id).children) b.setAttribute('aria-pressed', +b.dataset.i === i); };
  $('escenas').innerHTML = ESC.map(([, n], i) => `<button type="button" data-i="${i}">${n}</button>`).join(''); $('filtros').innerHTML = FIL.map(([k, n, f], i) => `<button type="button" data-i="${i}"><i style="filter:${f}"></i>${n}</button>`).join('');
  $('escenas').onclick = e => { const b = e.target.closest('button'); if (b) escena(+b.dataset.i); }; $('filtros').onclick = e => { const b = e.target.closest('button'); if (b) filtro(+b.dataset.i); };
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); escena(0, true); } }, { rootMargin: '900px' }).observe($('ventana')); filtro(0); marca('escenas', 0);

  /* --- Mezclador --- */
  $('mezcla').innerHTML = CAN.map(([k, n, v]) => `<div class="canal" data-k="${k}"><label for="c-${k}">${n}</label><output id="o-${k}">${v}%</output><i class="medidor" aria-hidden="true"><s></s></i><input id="c-${k}" type="range" min="0" max="100" value="${v}" style="--v:${v}%"></div>`).join('');
  $('mezcla').oninput = e => { const k = e.target.closest('.canal').dataset.k, v = +e.target.value; e.target.style.setProperty('--v', v + '%'); $('o-' + k).textContent = v + '%'; niv[k] = v / 100; if (son[k]) son[k].g.gain.setTargetAtTime(niv[k] ** 1.6, ctx.currentTime, .05); if (!on && v) encender(true); };
  const bufer = (s, fn) => { const b = ctx.createBuffer(1, ctx.sampleRate * s, ctx.sampleRate); fn(b.getChannelData(0), ctx.sampleRate); const n = ctx.createBufferSource(); n.buffer = b; n.loop = true; n.start(); return n; };
  const filt = (t, f, q = .7) => { const n = ctx.createBiquadFilter(); n.type = t; n.frequency.value = f; n.Q.value = q; return n; };
  function armar() {
    ctx = new (window.AudioContext || window.webkitAudioContext)(); const sal = ctx.createGain(); sal.gain.value = 0; son.sal = sal; const lim = ctx.createDynamicsCompressor(); sal.connect(lim); lim.connect(ctx.destination);
    const canal = (k, ...f) => { const g = ctx.createGain(), an = ctx.createAnalyser(); an.fftSize = 512; g.gain.value = niv[k] ** 1.6; for (const n of f) n.connect(g); g.connect(an); an.connect(sal); son[k] = { g, an, d: new Float32Array(512) }; };
    // Lluvia: ruido rosado de fondo y gotas sueltas
    const agua = bufer(7, d => { let a = 0, b = 0, c = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; a = .997 * a + w * .03; b = .96 * b + w * .09; c = .6 * c + w * .2; d[i] = (a * 1.5 + b + c * .55) * .55; } });
    const p = filt('highpass', 280), q = filt('lowpass', 6800); agua.connect(p); p.connect(q);
    const gotas = bufer(9, (d, r) => { for (let n = 0; n < 420; n++) { const i0 = Math.random() * (d.length - 2000) | 0, f = 1100 + Math.random() * 3600, v = Math.random() ** 3 * .32; for (let i = 0; i < 1500; i++) d[i0 + i] += Math.sin(6.283 * f * i / r * (1 + i / 9000)) * v * Math.exp(-i / 190); } });
    canal('lluvia', q, gotas);
    // Grillos: dos coros con pausas distintas
    const cri = (f, s, pulsos, cada) => bufer(s, (d, r) => { for (let t = .1; t < s - .5; t += cada * (.85 + Math.random() * .4)) for (let k = 0; k < pulsos; k++) { const i0 = (t + k * .042) * r | 0, L = .026 * r | 0; for (let i = 0; i < L && i0 + i < d.length; i++) d[i0 + i] += Math.sin(6.283 * f * i / r) * Math.sin(Math.PI * i / L) ** 2 * .16; } });
    const lej = filt('lowpass', 5200); const c2 = cri(4650, 11, 4, 1.35); c2.connect(lej); canal('grillos', cri(4150, 8, 3, .72), lej);
    // Vinilo: aguja, motor y una progresión lenta de piano eléctrico
    const agj = bufer(8, d => { for (let i = 0; i < d.length; i++) d[i] = (Math.random() - .5) * .012; for (let n = 0; n < 230; n++) { const i0 = Math.random() * (d.length - 60) | 0, v = Math.random() ** 4 * .5; for (let i = 0; i < 40; i++) d[i0 + i] += (Math.random() - .5) * v * Math.exp(-i / 7); } });
    const T = 60 / 68, AC = [[50, 57, 60, 64, 65], [43, 53, 57, 59, 64], [48, 55, 59, 64, 67], [45, 55, 60, 61, 64]], tec = bufer(T * 16, (d, r) => { const nota = (m, t, L, v) => { const f = 440 * 2 ** ((m - 69) / 12), i0 = t * r | 0; for (let i = 0; i < L * r; i++) { const u = i / r, x = Math.sin(6.283 * f * u + 1.1 * Math.exp(-u * 3) * Math.sin(12.566 * f * u)) * Math.exp(-u * 1.15) * Math.min(1, i / 260) * v * (1 + .12 * Math.sin(29 * u)); d[(i0 + i) % d.length] += x; } }; AC.forEach((a, k) => { a.forEach((m, j) => { nota(m, T * 4 * k + j * .022, T * 4.6, j ? .062 : .10); if (j) nota(m, T * (4 * k + 2.5) + j * .015, T * 2, .036); }); nota([76, 74, 72, 69][k], T * (4 * k + 1.5), T * 3, .05); nota([72, 71, 67, 71][k], T * (4 * k + 3), T * 2, .04); }); });
    const cal = filt('lowpass', 2100); tec.connect(cal); canal('vinilo', agj, cal);
  }
  function encender(v) {
    if (v === on) return; on = v; if (v && !ctx) armar(); if (v) { ctx.resume(); if (!SONIDO.si) SONIDO.poner(true); t0 = performance.now(); } else acum = 0;
    son.sal?.gain.setTargetAtTime(v ? .9 : 0, ctx.currentTime, v ? .5 : .15); if (!v) setTimeout(() => { if (!on) ctx.suspend(); }, 900);
    $('alAire').setAttribute('aria-pressed', v); $('alAire').textContent = v ? 'Apagar' : 'Encender'; $('ventana').classList.toggle('viva', v); $('ventana').querySelector('.aire').hidden = !v; document.dispatchEvent(new Event('suena')); mirar();
  }
  $('alAire').onclick = () => encender(!on);

  /* --- Lluvia en el vidrio, luciérnagas y medidores --- */
  const cv = $('clima'), x = cv.getContext('2d'); let W = 0, H = 0, id = 0, ve = false; const got = Array.from({ length: 170 }, () => ({ x: Math.random(), y: Math.random(), v: .7 + Math.random() * .8, l: .03 + Math.random() * .06 })), luc = Array.from({ length: 34 }, () => ({ x: Math.random(), y: .35 + Math.random() * .6, f: Math.random() * 6.3, v: .3 + Math.random() }));
  new ResizeObserver(() => { const r = Math.min(2, devicePixelRatio); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; x.setTransform(r, 0, 0, r, 0, 0); }).observe(cv);
  function pinta(t) {
    x.clearRect(0, 0, W, H); const n = on ? niv.lluvia * got.length : 0; x.lineWidth = 1; x.strokeStyle = 'rgba(214,220,255,.30)'; x.beginPath(); for (let i = 0; i < n; i++) { const g = got[i]; g.y += g.v * .030; if (g.y > 1) { g.y = -.1; g.x = Math.random(); } x.moveTo(g.x * W, g.y * H); x.lineTo((g.x - g.l * .12) * W, (g.y + g.l) * H); } x.stroke();
    const m = on ? niv.grillos * luc.length : 0; for (let i = 0; i < m; i++) { const l = luc[i], b = Math.max(0, Math.sin(t / 900 * l.v + l.f)); if (!b) continue; const px = (l.x + Math.sin(t / 5200 * l.v + l.f) * .05) * W, py = (l.y + Math.cos(t / 4300 * l.v + l.f * 2) * .05) * H, g = x.createRadialGradient(px, py, 0, px, py, 9); g.addColorStop(0, `rgba(255,232,170,${.9 * b})`); g.addColorStop(.25, `rgba(255,200,120,${.4 * b})`); g.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = g; x.fillRect(px - 9, py - 9, 18, 18); }
    for (const [k] of CAN) { let e = 0; if (on && son[k]) { son[k].an.getFloatTimeDomainData(son[k].d); for (const v of son[k].d) e += v * v; e = Math.min(1, Math.sqrt(e / 512) * (k === 'vinilo' ? 5 : 6)); } const s = $('mezcla').querySelector(`[data-k=${k}] s`), a = +s.dataset.e || 0, z = Math.max(e, a * .92); s.dataset.e = z; s.style.transform = `scaleX(${(1 - z).toFixed(3)})`; }
    if (on) { const q = (performance.now() - t0) / 1000 | 0; if (q !== acum) { acum = q; $('reloj').textContent = [q / 3600, q / 60 % 60, q % 60].map(v => String(v | 0).padStart(2, '0')).join(':'); } }
  }
  const tic = t => { id = requestAnimationFrame(tic); pinta(t); }, mirar = () => { const va = ve && on && !document.hidden && !quieto.matches; if (va && !id) id = requestAnimationFrame(tic); if (!va && id) { cancelAnimationFrame(id); id = 0; if (!on) pinta(0); } };
  new IntersectionObserver(e => { ve = e[0].isIntersecting; mirar(); }).observe($('ventana')); document.addEventListener('visibilitychange', mirar);

  /* --- Fondo para el celular: 1080 × 1920 --- */
  const REC = { silla: .5, lago: .5, catedral: .46, altar: .5, cama: .4, estadio: .5 };
  $('fondoCel').onclick = async () => {
    const av = $('avisoF'); av.textContent = 'Revelando…';
    try {
      const im = new Image(); im.src = esc === 1 ? 'noche/lago-v.webp' : ESC[esc][2]; await im.decode(); const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const k = c.getContext('2d'), e = Math.max(1080 / im.naturalWidth, 1920 / im.naturalHeight), w = im.naturalWidth * e, h = im.naturalHeight * e;
      if ('filter' in k) k.filter = FIL[fil][2]; k.drawImage(im, -(w - 1080) * REC[ESC[esc][0]], -(h - 1920) / 2, w, h); k.filter = 'none';
      const v = k.createRadialGradient(540, 900, 500, 540, 960, 1250); v.addColorStop(0, 'rgba(8,5,10,0)'); v.addColorStop(1, 'rgba(8,5,10,.7)'); k.fillStyle = v; k.fillRect(0, 0, 1080, 1920);
      const g = document.createElement('canvas'); g.width = g.height = 256; const gx = g.getContext('2d'), d = gx.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 20; } gx.putImageData(d, 0, 0); k.fillStyle = k.createPattern(g, 'repeat'); k.fillRect(0, 0, 1080, 1920);
      const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .93)), ar = new File([b], `fondo-${ESC[esc][0]}.jpg`, { type: 'image/jpeg' }); if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [ar] })) { await navigator.share({ files: [ar] }).catch(() => {}); av.textContent = 'Listo.'; return; } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `fondo-${ESC[esc][0]}.jpg`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); av.textContent = 'Listo, está en tus descargas.';
    } catch { av.textContent = 'No se pudo guardar. Prueba con otra escena.'; }
  };
  window.AMBIENTE = { get suena() { return on; }, parar() { if (on) encender(false); } };
}
