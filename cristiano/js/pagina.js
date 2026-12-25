// Animaciones 2D y contenido generado desde datos.js y fotos.js
{
  const $ = i => document.getElementById(i), { equipos, copas, medallas } = CR;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const alVer = (el, f, th = .35) => { const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); f(); } }, { threshold: th }); io.observe(el); };

  /* --- Camisetas --- */
  const cuerpo = 'M118 34 C150 58 210 58 242 34 L300 58 L352 150 L296 186 L276 158 L276 420 Q180 436 84 420 L84 158 L64 186 L8 150 L60 58 Z';
  const camiseta = (nombre, num, k) => `<svg class="cam ${k}" viewBox="0 0 360 440" aria-hidden="true">
    <path class="tela" d="${cuerpo}"/><path class="lado" d="M84 158 L84 420 Q98 423 112 425 L104 150 Z M276 158 L276 420 Q262 423 248 425 L256 150 Z"/>
    <path class="puno" d="M8 150 L64 186 L72 174 L16 137 Z M352 150 L296 186 L288 174 L344 137 Z"/><path class="cuello" d="M118 34 C150 58 210 58 242 34 L234 27 C206 44 154 44 126 27 Z"/>
    <text class="nom" x="180" y="142" text-anchor="middle">${[...nombre].map((c, i) => `<tspan style="--i:${i}">${c}</tspan>`).join('')}</text><text class="dor" x="180" y="352" text-anchor="middle">${num}</text></svg>`;
  $('par').innerHTML = camiseta('RONALDO', 7, 'c1') + camiseta('XIMENA', 12, 'c2');
  const n = $('numero'), dor = document.querySelector('.c2 .dor');
  const fijar = (v, guardar = true) => {
    v = Math.min(99, Math.max(1, Math.round(+v) || 12)); n.value = v; dor.textContent = v; const d2 = $('dorsal2'); if (d2) d2.textContent = v;
    $('avisoNum').textContent = v === 7 ? 'El mismo 7 que Cristiano.' : '';
    if (!quieto.matches) dor.animate([{ transform: 'translateY(-26px) scaleY(1.15)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,1.4,.4,1)' });
    if (guardar) try { localStorage.setItem('ximena-numero', v); } catch {}
  };
  $('menos').onclick = () => fijar(+n.value > 1 ? +n.value - 1 : 99); $('mas').onclick = () => fijar(+n.value < 99 ? +n.value + 1 : 1);
  n.onchange = () => fijar(n.value);
  try { const g = localStorage.getItem('ximena-numero'); if (g) fijar(g, false); } catch {}
  alVer($('par'), () => $('par').classList.add('va'));

  /* --- Fotos --- */
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  for (const f of document.querySelectorAll('[data-foto]')) {
    const d = FOTOS.find(x => x.era === f.dataset.foto);
    if (d) f.innerHTML = `<img src="fotos/${d.f}" alt="${esc(d.alt)}" width="${d.w}" height="${d.h}" loading="lazy" style="object-position:${d.pos || '50% 30%'}"><figcaption>${esc(d.pie)}</figcaption>`; else f.remove();
  }
  $('riel').innerHTML = FOTOS.filter(d => !d.era).map(d => `<figure><img src="fotos/${d.f}" alt="${esc(d.alt)}" width="${d.w}" height="${d.h}" loading="lazy"><figcaption>${esc(d.pie)}</figcaption></figure>`).join('');
  $('creditos').innerHTML = FOTOS.length ? `<details><summary>Créditos de las fotos</summary><ul>${FOTOS.map(d => `<li><a href="${esc(d.url)}">${esc(d.pie)}</a>: ${esc(d.autor)}, ${esc(d.lic)}</li>`).join('')}</ul><p>Fotos de Wikimedia Commons, reducidas de tamaño y recortadas en pantalla.</p></details>` : '';
  for (const e of document.querySelectorAll('.ella')) e.textContent = [ELLA.nombre, ELLA.apellidos].filter(Boolean).join(' ');
  $('clips').innerHTML = CLIPS.map(c => `<figure><video controls playsinline muted loop preload="metadata" src="fotos/${c.f}" aria-label="${esc(c.pie)}"></video><figcaption>${esc(c.pie)}</figcaption></figure>`).join('');
  const mover = s => $('riel').scrollBy({ left: s * $('riel').clientWidth * .7, behavior: quieto.matches ? 'auto' : 'smooth' });
  $('ant').onclick = () => mover(-1); $('sig').onclick = () => mover(1);
  $('riel').onkeydown = e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s) { e.preventDefault(); mover(s); } };

  /* --- Goles: 992 puntos --- */
  const total = equipos.reduce((a, e) => a + e.g, 0), meta = 1000; $('total').textContent = total;
  const lienzo = $('puntos'), x = lienzo.getContext('2d'); let filtro = null, t0 = 0, pts = [], lado = 10, ancho = 0, alto = 0, raf = 0;
  const orden = equipos.flatMap((e, i) => Array(e.g).fill(i));
  $('equipos').innerHTML = equipos.map((e, i) => `<button type="button" aria-pressed="false" data-i="${i}" style="--c:${e.c}"><b>${e.g}</b><span>${e.n}<small>${e.a}<br>${e.p} partidos</small></span></button>`).join('');
  function medir() {
    ancho = lienzo.clientWidth; if (!ancho) return;
    const cols = ancho < 560 ? 25 : ancho < 900 ? 40 : 50; lado = ancho / cols; const filas = meta / cols; alto = filas * lado;
    const d = Math.min(2, devicePixelRatio); lienzo.style.height = alto + 'px'; lienzo.width = ancho * d; lienzo.height = alto * d; x.setTransform(d, 0, 0, d, 0, 0);
    pts = Array.from({ length: meta }, (_, i) => ({ x: (i % cols + .5) * lado, y: ((i / cols | 0) + .5) * lado, r: (i * 7919 % 100) / 100, e: orden[i] })); pintar(1e9);
  }
  function pintar(ms) {
    x.clearRect(0, 0, ancho, alto); const R = lado * .36; let sigue = false;
    pts.forEach((p, i) => {
      const u = Math.min(1, Math.max(0, (ms - i * 1.1 - p.r * 260) / 620)); if (u < 1) sigue = true; if (!u) return;
      const b = u < .62 ? (u / .62) ** 2 : 1 - .16 * Math.sin((u - .62) / .38 * Math.PI), y = p.y - (1 - b) * (120 + p.r * 160);
      x.globalAlpha = p.e === undefined || filtro === null || filtro === p.e ? 1 : .13;
      x.beginPath();
      if (p.e === undefined) { x.lineWidth = 1.6; x.strokeStyle = '#ff8fb8'; x.arc(p.x, y, R - .8, 0, 7); x.stroke(); }
      else { x.fillStyle = equipos[p.e].c; x.arc(p.x, y, R, 0, 7); x.fill(); }
    }); x.globalAlpha = 1; return sigue;
  }
  const caer = () => { if (quieto.matches) return pintar(1e9); cancelAnimationFrame(raf); t0 = performance.now(); const f = t => { if (pintar(t - t0)) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
  const ro = new ResizeObserver(() => { if (lienzo.clientWidth !== ancho) medir(); }); ro.observe(lienzo); medir();
  $('equipos').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; filtro = filtro === i ? null : i; for (const o of $('equipos').children) o.setAttribute('aria-pressed', +o.dataset.i === filtro); cancelAnimationFrame(raf); pintar(1e9); $('total').textContent = filtro === null ? total : equipos[filtro].g; };
  alVer(lienzo, () => { caer(); if (quieto.matches) return; const t = performance.now(), f = k => { const u = Math.min(1, (k - t) / 1800); if (filtro === null) $('total').textContent = Math.round(total * (1 - (1 - u) ** 3)); if (u < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }, .2);

  /* --- Historia en celular: las etapas se pasan con el dedo o con estos botones --- */
  {
    const h = $('historia'), barra = $('anios'), E = [...h.querySelectorAll('.era')]; for (const e of E) if (!e.querySelector('figure')) { e.classList.add('sola'); e.dataset.a = e.querySelector('h2').textContent.split(', ')[1]; } barra.innerHTML = E.map((e, i) => { const [n, a] = e.querySelector('h2').textContent.split(', '); return `<button type="button" data-i="${i}" aria-pressed="${!i}">${n === 'Portugal' ? n : a}</button>`; }).join('');
    barra.onclick = e => { const b = e.target.closest('button'); if (b) h.scrollTo({ left: E[b.dataset.i].offsetLeft - E[0].offsetLeft, behavior: quieto.matches ? 'instant' : 'smooth' }); };
    let va = 0, id = 0; h.addEventListener('scroll', () => { id ||= requestAnimationFrame(() => { id = 0; const x = h.scrollLeft, fin = x + h.clientWidth > h.scrollWidth - 8, i = fin ? E.length - 1 : E.reduce((m, e, k) => Math.abs(e.offsetLeft - E[0].offsetLeft - x) < Math.abs(E[m].offsetLeft - E[0].offsetLeft - x) ? k : m, 0); if (i === va) return; va = i; [...barra.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); const b = barra.children[i]; barra.scrollTo({ left: b.offsetLeft - barra.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); }); }, { passive: true });
  }

  /* --- Copas --- */
  const cuantos = a => a.split(',').length;
  $('lista').innerHTML = copas.map(c => `<div><h3>${c.e} <b>${c.l.reduce((s, l) => s + cuantos(l[1]), 0)}</b></h3><ul>${c.l.map(l => `<li><span class="copitas" aria-hidden="true">${'<svg viewBox="0 0 20 22"><path d="M5 1h10v2h4c0 5-2 7-5 7-1 2-2 3-3 3v4h4v4H5v-4h4v-4c-1 0-2-1-3-3-3 0-5-2-5-7h4Z"/></svg>'.repeat(cuantos(l[1]))}</span><strong>${l[0]}</strong><small>${l[1]}</small></li>`).join('')}</ul></div>`).join('');
  const piezas = {
    champions: [5, 'Champions League', 'Una con el United (2008) y cuatro con el Madrid (2014, 2016, 2017 y 2018). Es el máximo goleador del torneo, con 140 goles.'],
    euro: [1, 'Eurocopa', 'Francia 2016. El primer título grande en la historia de Portugal.'],
    naciones: [2, 'Liga de Naciones', 'Ganó la primera edición, en 2019, y repitió en 2025.'],
    balon: [5, 'Balones de Oro', '2008, 2013, 2014, 2016 y 2017. Ningún jugador europeo tiene más.'],
    bota: [4, 'Botas de Oro', '2008, 2011, 2014 y 2015. Una en Inglaterra y tres en España.']
  };
  const verPieza = id => { const [a, b, c] = piezas[id]; $('piezaN').textContent = a; $('piezaT').textContent = b; $('piezaD').textContent = c; for (const o of $('piezasBotones').children) o.setAttribute('aria-pressed', o.dataset.pieza === id); document.dispatchEvent(new CustomEvent('pieza', { detail: id })); };
  $('piezasBotones').onclick = e => { const b = e.target.closest('button'); if (b) verPieza(b.dataset.pieza); }; verPieza('champions');

  /* --- Medallas --- */
  $('meds').innerHTML = medallas.map((m, i) => `<button type="button" class="med ${m.m}" aria-pressed="false" style="--i:${i}"><span class="cuelga"><span class="cinta"></span><span class="disco"><span class="cara"><b>${m.y}</b>${m.m}</span><span class="cara rev">${m.d}</span></span></span><strong>${m.t} ${m.y}</strong><small>${m.x}</small></button>`).join('');
  $('meds').onclick = e => { const b = e.target.closest('.med'); if (b) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); };

  /* --- Firma --- */
  alVer($('firma'), () => $('firma').classList.add('va'), .5);
}
