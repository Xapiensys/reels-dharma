// Pie de página: cielo de noche con la luna, y Cristiano en 3D parado sobre el nombre gigante. Cuando salta y cae, las letras lo sienten.
{
  const $ = i => document.getElementById(i), caja = $('pieNoche'), quieto = matchMedia('(prefers-reduced-motion: reduce)'), cr = FIGURA.montar($('crPie'), 'quieto', true, 'noche');
  /* --- Estrellas --- */
  const cv = $('cielo'), c = cv.getContext('2d'); let w = 0, h = 0, id = 0, E = [], ve = false;
  const medir = () => { const r = Math.min(devicePixelRatio, 2); w = caja.clientWidth; h = caja.clientHeight; cv.width = w * r; cv.height = h * r; c.setTransform(r, 0, 0, r, 0, 0); const n = Math.min(260, Math.round(w * h / 4200)); E = Array.from({ length: n }, () => { const g = Math.random(); return { x: Math.random() * w, y: Math.random() ** 1.3 * h * .82, r: g > .965 ? 2.6 : .4 + g * .75, a: .3 + Math.random() * .6, v: .5 + Math.random() * 1.8, f: Math.random() * 6.3, co: ['#fff', '#ffd9e6', '#dccbff'][Math.random() * 3 | 0], cruz: g > .965 }; }); pinta(1200); };
  function pinta(t) {
    c.clearRect(0, 0, w, h); for (const e of E) { const k = e.a * (.55 + .45 * Math.sin(t / 1000 * e.v + e.f)); c.globalAlpha = k; c.fillStyle = e.co; if (e.cruz) { const q = e.r * (2.1 + 1.1 * Math.sin(t / 1000 * e.v + e.f)); c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, z = i % 2 ? q * .16 : q; c.lineTo(e.x + Math.cos(a) * z, e.y + Math.sin(a) * z); } c.fill(); } else { c.beginPath(); c.arc(e.x, e.y, e.r, 0, 7); c.fill(); } } c.globalAlpha = 1;
  }
  let ult = 0; const tic = t => { id = requestAnimationFrame(tic); if (t - ult < 45) return; ult = t; pinta(t); };
  const mirar = () => { const va = ve && !document.hidden && !quieto.matches; if (va && !id) id = requestAnimationFrame(tic); if (!va && id) { cancelAnimationFrame(id); id = 0; } caja.classList.toggle('quieta', !va); };
  new ResizeObserver(medir).observe(caja); new IntersectionObserver(e => { ve = e.at(-1).isIntersecting; mirar(); }).observe(caja); document.addEventListener('visibilitychange', mirar);

  /* --- Murciélagos delante de la luna --- */
  const luna = caja.querySelector('.luna'), centro = () => [(luna.offsetLeft + luna.offsetWidth / 2) / caja.clientWidth, (luna.offsetTop + luna.offsetHeight * .45) / caja.clientHeight];
  const b = BATS.crear($('aletea'), caja, { n: 6, tam: [11, 24], radio: [.36, .16], centro, fugaz: .45 });

  /* --- Cristiano --- */
  const espera = ms => new Promise(ok => setTimeout(ok, ms)), OTRAS = ['santo', 'calma', 'falta', 'siesta', 'quieto']; let ocupa = false, n = 0;
  async function siu(voz) {
    if (ocupa) return; ocupa = true; if (quieto.matches) { if (voz) SONIDO.siu(); await cr.ir('siuuu', 0); ocupa = false; return; }
    caja.classList.remove('cae'); await cr.ir('salta', 340); if (voz) SONIDO.siu(); await cr.ir('siuuu', 470, 1); void caja.offsetWidth; caja.classList.add('cae'); const l = caja.clientWidth, [x, y] = centro(); b.nace(x * l, y * caja.clientHeight + 40, 14, [6, 11], l < 600 ? .8 : 1.1); await espera(1900); await cr.ir('santo', 620, 0); n = 1; ocupa = false;
  }
  $('siuPie').onclick = () => { if (!SONIDO.si) SONIDO.poner(true); siu(true); }; $('posaPie').onclick = async () => { if (ocupa) return; ocupa = true; await cr.ir(OTRAS[n++ % OTRAS.length], quieto.matches ? 0 : 520); ocupa = false; };
  new IntersectionObserver((e, o) => { if (e.at(-1).isIntersecting) { o.disconnect(); setTimeout(() => siu(false), 700); } }, { threshold: .55 }).observe($('crPie'));
}
