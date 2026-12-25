// Menú que gotea, píldora de Starboy y moodboard que se arrastra.
{
  const $ = i => document.getElementById(i), nav = $('nav'), caj = $('cajon'), men = $('menu');
  /* --- Menú --- */
  const vig = document.createElement('i'); vig.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:40px;pointer-events:none'; document.body.prepend(vig);
  new IntersectionObserver(e => nav.classList.toggle('baja', !e[0].isIntersecting || !caj.hidden)).observe(vig);
  const abre = v => { caj.hidden = !v; men.setAttribute('aria-expanded', v); men.textContent = v ? 'Cerrar' : 'Menú'; nav.classList.toggle('baja', v || scrollY > 40); };
  men.onclick = () => abre(caj.hidden); caj.onclick = e => { if (e.target.closest('a')) abre(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && !caj.hidden) { abre(false); men.focus(); } }); document.addEventListener('pointerdown', e => { if (!caj.hidden && !nav.contains(e.target)) abre(false); });
  // En celular el menú se guarda al bajar y vuelve al subir
  let yA = scrollY; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - yA) < 9) return; nav.classList.toggle('sube', y > yA && y > 420 && caj.hidden); yA = y; }, { passive: true });
  // Barrita de celular con la canción: aparece cuando ni la portada ni la laptop están a la vista
  const mini = document.createElement('div'), PLAY = '<path d="M7 4v16l13-8Z"/>', PAUSA = '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>', tapa = new Set(); mini.id = 'suenaCel'; mini.className = 'no'; mini.innerHTML = '<button type="button" id="miniVa"><i class="cd" aria-hidden="true"></i><span><b></b><small></small></span></button><button type="button" id="miniPausa"><svg viewBox="0 0 24 24" aria-hidden="true"></svg></button>'; document.body.append(mini);
  const pintaMini = () => { const t = DISCOS.tema, s = DISCOS.suena; mini.classList.toggle('no', !t || tapa.size > 0 || SONIDO.suena); mini.classList.toggle('disco-va', s); if (!t) return; mini.querySelector('.cd').className = 'cd ' + t.c; mini.querySelector('b').textContent = t.t; mini.querySelector('small').textContent = t.artista; $('miniVa').setAttribute('aria-label', `${t.t}, de ${t.artista}. Ver en la laptop`); $('miniPausa').setAttribute('aria-label', s ? 'Pausar' : 'Seguir'); mini.querySelector('svg').innerHTML = s ? PAUSA : PLAY; };
  $('miniVa').onclick = () => $('playlists').scrollIntoView(); $('miniPausa').onclick = () => { DISCOS.suena ? DISCOS.parar() : DISCOS.sigue(); }; document.addEventListener('suena', () => setTimeout(pintaMini));
  const miraMini = new IntersectionObserver(L => { for (const e of L) e.isIntersecting ? tapa.add(e.target) : tapa.delete(e.target); pintaMini(); }, { threshold: .15 }); for (const i of ['noche', 'pantalla']) miraMini.observe($(i));
  // La píldora ofrece Swim; cuando algo suena, muestra esa canción
  $('ahora').onclick = () => { if (!DISCOS.suena) DISCOS.sigue(); $('playlists').scrollIntoView(); };
  document.addEventListener('suena', () => { const t = window.DISCOS?.tema, q = $('ahora'); if (!t) return; q.querySelector('small').textContent = DISCOS.suena ? 'Suena ahora' : DISCOS.pausada ? 'En pausa' : 'Cargando'; q.querySelector('b').textContent = t.t; q.querySelector('.dat span').textContent = t.artista; q.querySelector('.cd').className = 'cd ' + t.c; q.querySelector('.oculto').textContent = DISCOS.suena ? 'Ver en la laptop' : 'Tocar ' + t.t; });

  /* --- Moodboard e inspo: dos tableros que se arrastran y recuerdan su orden --- */
  for (const [idT, LL, idB] of [['tablero', 'xime-moodboard', 'mezclar'], ['tablero2', 'xime-inspo', 'mezclar2']]) {
  const tab = $(idT), cosas = [...tab.querySelectorAll('.cosa')]; let z = 30, sitio = {};
  try { sitio = JSON.parse(localStorage.getItem(LL)) || {}; } catch {}
  const pon = c => { const s = sitio[c.dataset.k]; if (!s) return; c.style.setProperty('--dx', s[0] * tab.clientWidth + 'px'); c.style.setProperty('--dy', s[1] * tab.clientWidth + 'px'); }, guarda = () => { try { localStorage.setItem(LL, JSON.stringify(sitio)); } catch {} };
  cosas.forEach((c, i) => { c.style.setProperty('--z', c.classList.contains('peg') ? 20 : 1 + i % 9); pon(c); });
  new ResizeObserver(() => cosas.forEach(pon)).observe(tab);
  let q = null;
  tab.addEventListener('pointerdown', e => { const c = e.target.closest('.cosa'); if (!c || e.button) return; const s = sitio[c.dataset.k] || [0, 0]; q = { c, x: e.clientX, y: e.clientY, s, m: false, id: e.pointerId }; c.style.setProperty('--z', ++z); });
  tab.addEventListener('pointermove', e => {
    if (!q || e.pointerId !== q.id) return; const w = tab.clientWidth, dx = e.clientX - q.x, dy = e.clientY - q.y; if (!q.m) { if (Math.hypot(dx, dy) < 5) return; q.m = true; q.c.classList.add('mueve'); try { q.c.setPointerCapture(q.id); } catch {} }
    const r = q.c.offsetWidth / 2, bx = q.c.offsetLeft + r, by = q.c.offsetTop + q.c.offsetHeight / 2, lim = (v, b, t) => Math.max(-b, Math.min(t - b, v)); sitio[q.c.dataset.k] = [lim(q.s[0] * w + dx, bx, w) / w, lim(q.s[1] * w + dy, by, tab.clientHeight) / w]; pon(q.c);
  });
  const suelta = e => { if (!q || e.pointerId !== q.id) return; const { c, m, s } = q; q = null; c.classList.remove('mueve'); if (m) { if (e.type === 'pointercancel') { sitio[c.dataset.k] = s; pon(c); } return guarda(); } if (e.type === 'pointerup' && c.classList.contains('pola')) { c.classList.remove('luz'); void c.offsetWidth; c.classList.add('luz'); try { SONIDO.foco(); } catch {} } };
  tab.addEventListener('pointerup', suelta); tab.addEventListener('pointercancel', suelta); tab.addEventListener('dragstart', e => e.preventDefault());
  let rev = Object.keys(sitio).length > 0; const bot = $(idB), rot = () => { bot.textContent = rev ? 'Ordenar' : 'Desordenar'; }; rot();
  bot.onclick = () => { if (rev) { sitio = {}; cosas.forEach(c => { c.style.removeProperty('--dx'); c.style.removeProperty('--dy'); }); } else { const w = tab.clientWidth, h = tab.clientHeight; for (const c of cosas) { const a = Math.random() * Math.max(0, w - c.offsetWidth), b = Math.random() * Math.max(0, h - c.offsetHeight); sitio[c.dataset.k] = [(a - c.offsetLeft) / w, (b - c.offsetTop) / w]; pon(c); } } rev = !rev; rot(); guarda(); };
  }
}
