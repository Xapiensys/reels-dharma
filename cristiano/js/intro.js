// Apertura, poses, vitral de la familia y botón de sonido
{
  const $ = i => document.getElementById(i), quieto = matchMedia('(prefers-reduced-motion: reduce)'), pausa = ms => new Promise(r => setTimeout(r, ms)), S = window.SONIDO;

  let propia = false; // la persona ya abrió su canción en Spotify

  /* --- Botón de sonido --- */
  const bs = document.createElement('button'); bs.id = 'sonido'; bs.type = 'button'; document.querySelector('nav').append(bs);
  let ult = window.AUDIOS?.fondo ? 'fondo' : 'disco'; document.addEventListener('suena', () => { if (S.suena) ult = 'fondo'; else if (window.DISCOS?.suena) ult = 'disco'; }); // al volver a prender el sonido sigue lo último que sonó; si no sonó nada, Swim
  const ON = () => S.si && (S.suena || !!window.DISCOS?.suena || !!window.AMBIENTE?.suena); const pinta = () => { bs.setAttribute('aria-pressed', ON()); bs.setAttribute('aria-label', ON() ? 'Quitar sonido' : 'Poner sonido'); bs.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9Z" fill="currentColor"/>${ON() ? '<path d="M16 8.5a5 5 0 0 1 0 7M18.6 5.6a9 9 0 0 1 0 12.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`; };
  bs.onclick = () => { if (ON()) { window.DISCOS?.parar(); window.AMBIENTE?.parar(); S.poner(false); } else { propia = false; if (ult === 'disco') { window.DISCOS.sigue(); S.poner(true); } else { S.poner(true); S.musica(true); } } pinta(); };
  // Si alguien abre la canción fuera, la música de fondo se calla para no chocar
  document.addEventListener('click', e => { if (e.target.closest('.cancion')) { propia = true; S.musica(false); } }); for (const e of ['sonido', 'suena']) document.addEventListener(e, () => setTimeout(pinta)); setTimeout(pinta);

  /* --- Canción propia --- */
  const rotula = () => { for (const s of document.querySelectorAll('.elige span')) s.textContent = S.cancion ? `De fondo: ${S.cancion.length > 34 ? S.cancion.slice(0, 32) + '…' : S.cancion}` : 'Elegir una canción de mi celular'; };
  document.addEventListener('cancion', rotula); rotula();
  document.addEventListener('change', async e => { const f = e.target.closest('.elige') && e.target.files[0]; if (!f) return; propia = false; const dentro = !$('intro'); await S.elegir(f); if (dentro && !S.suena) { if (!S.si) S.poner(true); S.musica(true); } });

  if (window.AUDIOS?.youtube && S.youtube($('yt'), AUDIOS.youtube, AUDIOS.titulo)) $('yt').hidden = false;

  /* --- Poses --- */
  const POSES = [
    ['siuuu', 'El siuuu', 'Salto, media vuelta y brazos abajo. La hizo por primera vez en agosto de 2013, contra el Chelsea en Miami. Según él, le salió sola.'],
    ['musculo', 'Sin camiseta', 'Lisboa, 24 de mayo de 2014. Mete el penal que cierra la Décima y enseña años de gimnasio en una sola foto.'],
    ['falta', 'Piernas abiertas', 'Pasos atrás, piernas abiertas, un suspiro. El arquero ya sabe lo que viene y eso no lo ayuda.'],
    ['calma', 'Calma', 'Camp Nou, abril de 2012. Hace el gol que encamina la Liga y le pide a todo el estadio que se calme.'],
    ['siesta', 'La siesta', 'Ojos cerrados y manos en el pecho. El partido terminó y él ya está descansando.']
  ];
  $('escenario').innerHTML = `<div class="cancha" role="img" aria-label="Cristiano en 3D haciendo la pose elegida"><svg viewBox="-60 -40 420 580" aria-hidden="true"><g class="aspas">${[...Array(18)].map((_, i) => `<path d="M150 230 L108 -420 H192Z" transform="rotate(${i * 20} 150 230)"/>`).join('')}</g><ellipse cx="150" cy="506" rx="150" ry="20" fill="#7d0f1c"/></svg><div class="cr" id="modelo"></div></div>`;
  const modelo = FIGURA.montar($('modelo'), 'siuuu', true);
  $('listaPoses').innerHTML = POSES.map(([i, t]) => `<button type="button" data-p="${i}" aria-pressed="false">${t}</button>`).join('');
  const posar = async (id, toque) => {
    const [, t, d] = POSES.find(p => p[0] === id); $('poseT').textContent = t; $('poseD').textContent = d; $('real').hidden = id !== 'siuuu'; for (const o of $('listaPoses').children) o.setAttribute('aria-pressed', o.dataset.p === id); if (!toque) return;
    const e = $('escenario'); e.classList.remove('golpe');
    if (id === 'siuuu' && !quieto.matches) { await modelo.ir('salta', 320); S.siu(); await modelo.ir('siuuu', 460, 1); e.classList.add('golpe'); } else { if (id === 'siuuu') S.siu(); modelo.ir(id, quieto.matches ? 0 : 460); }
  };
  $('listaPoses').onclick = e => { const b = e.target.closest('button'); if (b) posar(b.dataset.p, true); }; posar('siuuu');
  $('siu').addEventListener('click', () => S.gritar());

  /* --- Vitral de la familia --- */
  const P = '#1c0407', V = ['#7d0f1c', '#a3142a', '#d9536a', '#ef8f9c', '#f4b92a', '#e98a1f', '#12557d', '#0c6b45'], arco = 'M12 748 V300 C12 160 150 70 300 12 C450 70 588 160 588 300 V748Z';
  const p = (r, a) => `${(300 + r * Math.cos(a)).toFixed(0)} ${(210 + r * Math.sin(a)).toFixed(0)}`; let vid = ''; const R = [0, 105, 210, 340, 480, 760];
  for (let k = 0; k < 5; k++) for (let i = 0; i < 22; i++) { const d = k % 2 / 2, a = (i + d) / 22 * 6.2832, b = (i + 1 + d) / 22 * 6.2832; vid += `<path class="${(i + k) % 3 ? '' : 'luz'}" style="--i:${(i * 5 + k) % 9}" d="M${p(R[k], a)}L${p(R[k + 1], a)}L${p(R[k + 1], b)}L${p(R[k], b)}Z" fill="${V[(i * 3 + k * 5 + (i * k) % 3) % V.length]}" stroke="${P}" stroke-width="4"/>`; }
  const f = (d, c) => `<path d="${d}" fill="${c}" stroke="${P}" stroke-width="5" stroke-linejoin="round"/>`, est = (x, y, r, c, i) => `<path class="estrella" style="--i:${i}" d="${[...Array(10)].map((_, k) => { const a = k * Math.PI / 5 - Math.PI / 2, q = k % 2 ? r * .45 : r; return (k ? 'L' : 'M') + (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1); }).join('')}Z" fill="${c}" stroke="${P}" stroke-width="4" stroke-linejoin="round"/>`;
  const rostro = (x, y, g, ella) => `<g transform="translate(${x} ${y}) rotate(${g}) scale(1.28)"><circle r="68" fill="#ffc928" stroke="${P}" stroke-width="4"/>${ella ? f('M-44 -4 C-52 60 -56 96 -44 128 L-18 96 H18 L44 128 C56 96 52 60 44 -4 C40 -60 -40 -60 -44 -4Z', '#3a1a12') : ''}<path d="M-35 -8 C-39 28 -19 48 0 50 C19 48 39 28 35 -8 C30 -44 -30 -44 -35 -8Z" fill="${ella ? '#ecb48a' : '#e2a274'}" stroke="${P}" stroke-width="4"/>${ella ? '<path d="M0 -44 C-30 -44 -42 -16 -40 14 C-26 2 -8 -16 0 -40 C8 -16 26 2 40 14 C42 -16 30 -44 0 -44Z" fill="#3a1a12" stroke="#1c0407" stroke-width="4" stroke-linejoin="round"/>' : '<path d="M-39 2 C-46 -44 -16 -56 6 -52 C34 -54 46 -28 39 2 L32 -12 C16 -14 -4 -16 -18 -24 C-24 -18 -30 -12 -32 -8Z" fill="#2a1512" stroke="#1c0407" stroke-width="4" stroke-linejoin="round"/>'}
    <path d="M-22 12 Q-14 19 -7 12 M7 12 Q14 19 22 12" fill="none" stroke="${P}" stroke-width="4" stroke-linecap="round"/>${ella ? `<path d="M-23 13 l-5 3 M23 13 l5 3" stroke="${P}" stroke-width="3" stroke-linecap="round"/>` : `<path d="M-22 1 Q-14 -4 -7 1 M7 1 Q14 -4 22 1" fill="none" stroke="${P}" stroke-width="4" stroke-linecap="round"/>`}<path d="M-10 33 Q0 41 10 33" fill="none" stroke="${ella ? '#b3121d' : P}" stroke-width="4.5" stroke-linecap="round"/></g>`;
  if (!$('sagrada').querySelector('img')) $('sagrada').innerHTML = `<svg viewBox="0 0 600 760" role="img" aria-label="Vitral de Cristiano y Georgina con las cabezas juntas y las manos tomadas, un corazón encima, cinco estrellas doradas y una blanca"><clipPath id="sF"><path d="${arco}"/></clipPath><g clip-path="url(#sF)">${vid}
    ${f('M70 770 C64 560 96 474 190 456 C262 450 300 500 306 580 V770Z', '#c9182a')}${f('M536 770 C540 570 506 474 414 462 C340 458 300 510 298 590 V770Z', '#fff3e2')}
    ${f('M164 456 L196 500 L230 454 V420 H164Z', '#e2a274')}${f('M378 466 L410 520 L442 466 V430 H378Z', '#ecb48a')}<text class="sie" x="164" y="640" text-anchor="middle" font-size="118" fill="#ffc928" stroke="${P}" stroke-width="4" paint-order="stroke">7</text>
    <path d="M352 560 C376 620 372 700 360 760 M486 560 C474 620 480 700 490 760" fill="none" stroke="#c9a88c" stroke-width="5" stroke-linecap="round"/>
    ${rostro(206, 350, 9, 0)}${rostro(398, 362, -9, 1)}
    ${f('M96 700 C150 730 220 716 276 676 L262 640 C214 664 160 672 118 648Z', '#c9182a')}${f('M508 706 C456 734 384 718 326 678 L340 642 C388 668 440 676 484 654Z', '#fff3e2')}${f('M258 640 C280 622 306 624 322 640 C346 626 354 652 340 676 C322 700 282 702 264 680Z', '#ecb48a')}<path d="M288 636 C296 652 298 668 292 688 M308 640 C314 654 314 670 310 686" fill="none" stroke="${P}" stroke-width="4" stroke-linecap="round"/><path d="M284 662 l13 4" stroke="#ffc928" stroke-width="8"/><path d="M306 664 l12 0" stroke="#ffc928" stroke-width="8"/>
    <g class="corazon">${f('M300 214 C240 176 226 132 254 110 C276 94 296 108 300 128 C304 108 324 94 346 110 C374 132 360 176 300 214Z', '#e0213a')}<path d="M256 134 C256 124 264 118 272 120" fill="none" stroke="#ff9aa6" stroke-width="7" stroke-linecap="round"/></g>
    ${est(104, 268, 27, '#ffc928', 0)}${est(166, 176, 27, '#ffc928', 1)}${est(300, 66, 27, '#ffc928', 2)}${est(434, 176, 27, '#ffc928', 3)}${est(500, 268, 27, '#ffc928', 4)}${est(538, 392, 19, '#fff', 5)}</g>
    <path d="${arco}" fill="none" stroke="${P}" stroke-width="16"/><path d="${arco}" fill="none" stroke="#ffc928" stroke-width="5"/></svg>`;

  /* --- Mensaje antes de terminar la carta --- */
  if (AUDIOS.motivacion) {
    const m = $('mensaje'), b = m.querySelector('button'); let toca = false, ya = false; m.hidden = false; $('notaSonido').textContent = 'La voz del mensaje de la carta está hecha con inteligencia artificial: Cristiano no dijo eso.';
    const est = v => { toca = v; m.classList.toggle('va', v); b.setAttribute('aria-label', v ? 'Parar el mensaje' : 'Escuchar el mensaje'); };
    const dar = async v => { ya = true; est(v); const dur = await S.mensaje(v, () => est(false)); if (v && !dur) est(false); else m.style.setProperty('--dur', dur + 's'); };
    b.onclick = () => dar(!toca); document.addEventListener('callado', () => est(false));
    new IntersectionObserver(e => { if (e[0].isIntersecting && !ya && S.si && S.libre) dar(true); }, { threshold: 1, rootMargin: '0px 0px -18% 0px' }).observe(m);
  }

  /* --- Apertura --- */
  $('abreSantuario').onclick = () => {
    if ($('intro')) return; window.DISCOS?.parar();
    const d = document.createElement('div'), fuera = [...document.body.children].filter(e => !/SCRIPT|STYLE/.test(e.tagName)); d.id = 'intro'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Apertura');
    d.innerHTML = `<div class="focos" aria-hidden="true">${[0, 1, 2, 3].map(i => `<i style="--i:${i}"></i>`).join('')}</div><b class="siuuu" aria-hidden="true">${[...'SIUUUU'].map((c, i) => `<span style="--i:${i}">${c}</span>`).join('')}</b>
      <div class="actor" aria-hidden="true"><i class="sombra"></i><div class="cr" id="actor"></div></div><div class="suelo" aria-hidden="true"></div>
      <div class="taq"><p class="tit">Bienvenidos, bicholovers</p><p>Sube el volumen. Esto empieza con un grito.</p><div><button class="btn" type="button" id="conS">Entrar con sonido</button><button class="btn claro" type="button" id="sinS">Entrar en silencio</button></div><div class="nota"><label class="elige"><input type="file" accept="audio/*,.m4a,.mp3,.wav"><span>Elegir una canción de mi celular</span></label><a class="cancion" href="https://open.spotify.com/track/5XeFesFbtLpXzIVDNQP22n" target="_blank" rel="noopener">Abrir «I Wanna Be Yours» en Spotify</a></div></div><button type="button" id="saltar" hidden>Saltar</button>`;
    document.body.append(d); rotula(); document.documentElement.classList.add('abre'); for (const e of fuera) e.inert = true; const a = FIGURA.montar($('actor'), 'quieto'); document.dispatchEvent(new Event('hacia3d')); $('conS').focus({ preventScroll: true });
    let fin = false; const cerrar = () => { if (fin) return; fin = true; for (const e of fuera) e.inert = false; $('inicio').scrollIntoView({ behavior: 'instant' }); d.classList.add('sale'); document.documentElement.classList.remove('abre'); $('repetir').focus({ preventScroll: true }); if (S.si && !propia) S.musica(true); document.dispatchEvent(new Event('suena')); $('repetir').click(); setTimeout(() => d.remove(), quieto.matches ? 60 : 900); };
    const correr = async son => {
      S.poner(son); if (son) S.preparar(); d.classList.add('va'); $('saltar').hidden = false; $('saltar').focus({ preventScroll: true });
      if (quieto.matches) { S.siu(); a.ir('siuuu', 0); d.classList.add('cae'); await pausa(1600); return cerrar(); }
      S.tribuna(2.5); [0, .22, .44, .66].forEach(x => S.foco(x)); await pausa(1000); if (fin) return;
      d.classList.add('corre'); for (let i = 0; i < 6 && !fin; i++) await a.ir(i % 2 ? 'corre2' : 'corre1', 190); if (fin) return;
      d.classList.add('salta'); await a.ir('salta', 260); if (fin) return; S.siu(.12); await a.ir('siuuu', 560, 1); if (fin) return; d.classList.add('cae'); await pausa(2300); cerrar();
    };
    $('conS').onclick = () => correr(true); $('sinS').onclick = () => correr(false); $('saltar').onclick = cerrar; d.onkeydown = e => { if (e.key === 'Escape') cerrar(); };
  };
}
