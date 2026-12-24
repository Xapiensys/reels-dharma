// Vitrales y dibujos en SVG. Son ilustraciones propias: ninguna foto está retocada.
{
  const $ = i => document.getElementById(i), quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const P = '#1c0407', PIEL = '#e2a274', ROJO = '#c9182a', ORO = '#ffc928', BLANCO = '#fff3e2', PELO = '#2a1512';
  const VIDRIO = ['#7d0f1c', '#a3142a', '#d2452b', '#e98a1f', '#f4b92a', '#0c6b45', '#1f8f63', '#12557d', '#2b7fae'];
  // Trazo grueso con borde de plomo: sirve para brazos y piernas
  const tr = (d, w, c, x = '') => `<path d="${d}" fill="none" stroke="${P}" stroke-width="${w + 7}" stroke-linecap="round" stroke-linejoin="round" ${x}/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const f = (d, c, x = '') => `<path d="${d}" fill="${c}" stroke="${P}" stroke-width="4" stroke-linejoin="round" ${x}/>`;
  // Fondo de vidrio: rayos y anillos alrededor de la aureola
  function rayos(cx, cy, n, radios, sem) {
    let s = ''; const pt = (r, a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
    for (let k = 0; k < radios.length - 1; k++) for (let i = 0; i < n; i++) {
      const d = k % 2 ? .5 : 0, a = (i + d) / n * 2 * Math.PI, b = (i + 1 + d) / n * 2 * Math.PI, h = (i * 7 + k * 5 + sem * 3 + (i * k) % 4) % VIDRIO.length;
      s += `<path class="${(i + k * 3) % 4 ? '' : 'luz'}" style="--i:${(i * 5 + k) % 9}" d="M${pt(radios[k], a)} L${pt(radios[k + 1], a)} L${pt(radios[k + 1], b)} L${pt(radios[k], b)}Z" fill="${VIDRIO[h]}" stroke="${P}" stroke-width="4"/>`;
    } return s;
  }
  const cara = (x, y, r, g = 0) => `<g transform="translate(${x} ${y}) rotate(${g}) scale(${r / 40})"><circle r="66" fill="${ORO}" stroke="${P}" stroke-width="5"/><circle r="54" fill="#ffe28a" stroke="${P}" stroke-width="3"/>
    <path d="M-37 -8 C-42 30 -20 50 0 52 C20 50 42 30 37 -8 C32 -40 -32 -40 -37 -8Z" fill="${PIEL}" stroke="${P}" stroke-width="4"/><path d="M-39 2 C-46 -44 -16 -56 6 -52 C34 -54 46 -28 39 2 L32 -12 C16 -14 -4 -16 -18 -24 C-24 -18 -30 -12 -32 -8Z" fill="${PELO}" stroke="${P}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M-22 4 Q-14 -2 -7 4 M7 4 Q14 -2 22 4" fill="none" stroke="${P}" stroke-width="4.5" stroke-linecap="round"/><circle cx="-14" cy="12" r="4" fill="${P}"/><circle cx="14" cy="12" r="4" fill="${P}"/><path d="M0 12 L-3 25 L4 25" fill="none" stroke="#a8683f" stroke-width="3.5" stroke-linecap="round"/><path d="M-13 34 Q0 44 13 34Z" fill="#fff" stroke="${P}" stroke-width="3" stroke-linejoin="round"/></g>`;
  const bola = (r = 17) => `<circle r="${r}" fill="#fff" stroke="${P}" stroke-width="4"/><path d="M0 ${-r * .42} L${r * .4} ${-r * .13} L${r * .25} ${r * .34} L${-r * .25} ${r * .34} L${-r * .4} ${-r * .13}Z" fill="${P}"/><path d="M0 ${-r * .42}V${-r} M${r * .4} ${-r * .13}L${r * .95} ${-r * .3} M${r * .25} ${r * .34}L${r * .58} ${r * .8} M${-r * .25} ${r * .34}L${-r * .58} ${r * .8} M${-r * .4} ${-r * .13}L${-r * .95} ${-r * .3}" stroke="${P}" stroke-width="3"/>`;
  const siete = (x, y, t, c = ORO) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${t}" fill="${c}" stroke="${P}" stroke-width="3" paint-order="stroke" class="sie">7</text>`;

  /* --- Altar: San Cristiano --- */
  const arcoG = 'M12 748 V300 C12 160 150 70 300 12 C450 70 588 160 588 300 V748Z';
  $('altar').innerHTML = `<svg viewBox="0 0 600 760" role="img" aria-label="Vitral de Cristiano Ronaldo como santo: aureola dorada, túnica blanca, manto rojo, los brazos abiertos, un 7 radiante en el pecho y un balón a sus pies">
    <clipPath id="aG"><path d="${arcoG}"/></clipPath><g clip-path="url(#aG)">${rayos(300, 235, 20, [60, 170, 300, 440, 720], 1)}
    ${f('M150 316 C120 420 128 560 96 690 L504 690 C472 560 480 420 450 316 C400 296 340 300 300 306 C260 300 200 296 150 316Z', '#8f1020')}
    ${f('M232 306 C214 420 206 560 184 704 L416 704 C394 560 386 420 368 306 C340 330 260 330 232 306Z', BLANCO)}
    <path d="M250 470 C246 560 236 640 228 702 M300 500 V702 M350 470 C354 560 364 640 372 702" fill="none" stroke="#c9a88c" stroke-width="5" stroke-linecap="round"/>
    ${f('M244 300 C196 296 140 300 92 292 L82 330 C100 400 150 452 214 470 C232 420 240 360 262 322Z', ROJO)}${f('M356 300 C404 296 460 300 508 292 L518 330 C500 400 450 452 386 470 C368 420 360 360 338 322Z', ROJO)}
    <path d="M112 330 C136 380 176 418 212 434 M488 330 C464 380 424 418 388 434" fill="none" stroke="#7d0f1c" stroke-width="6" stroke-linecap="round"/>
    ${f('M92 290 L58 280 C48 276 44 284 50 290 L34 288 C24 290 26 300 36 302 L30 308 C28 318 40 320 50 318 L84 332Z', PIEL)}${f('M508 290 L542 280 C552 276 556 284 550 290 L566 288 C576 290 574 300 564 302 L570 308 C572 318 560 320 550 318 L516 332Z', PIEL)}
    ${f('M278 268 H322 V312 C312 326 288 326 278 312Z', PIEL)}${cara(300, 226, 46)}
    <g class="pecho">${[...Array(16)].map((_, i) => `<path d="M300 ${i % 2 ? 316 : 326} L309 364 H291Z" fill="${ORO}" stroke="${P}" stroke-width="2.5" transform="rotate(${i * 22.5} 300 398)"/>`).join('')}</g><circle cx="300" cy="398" r="42" fill="${ROJO}" stroke="${P}" stroke-width="4"/>${siete(300, 424, 76)}
    ${f('M232 700 h52 v22 c-14 12 -52 12 -62 2Z', ORO)}${f('M368 700 h-52 v22 c14 12 52 12 62 2Z', ORO)}<g transform="translate(300 708)">${bola(27)}</g></g>
    <path d="${arcoG}" fill="none" stroke="${P}" stroke-width="16"/><path d="${arcoG}" fill="none" stroke="${ORO}" stroke-width="5"/></svg>`;

  /* --- Cuatro milagros --- */
  const arco = 'M8 452 V176 C8 96 76 44 150 8 C224 44 292 96 292 176 V452Z', pasto = `<path d="M0 398 H300 V460 H0Z" fill="#0c6b45" stroke="${P}" stroke-width="4"/><path d="M60 398 L36 460 M130 398 L122 460 M200 398 L212 460 M260 398 L288 460" stroke="${P}" stroke-width="3"/>`;
  const porteria = (x, y, w, h) => `<g fill="none"><path d="${[...Array(6)].map((_, i) => `M${x + w * i / 5} ${y}V${y + h}`).join('')}${[...Array(5)].map((_, i) => `M${x} ${y + h * i / 5}H${x + w}`).join('')}" stroke="#ffffff99" stroke-width="1.5"/><path d="M${x} ${y + h}V${y}H${x + w}V${y + h}" stroke="${P}" stroke-width="9"/><path d="M${x} ${y + h}V${y}H${x + w}V${y + h}" stroke="#fff" stroke-width="4"/></g>`;
  const pelota = (d, dur, r = 14) => `<g>${bola(r)}<animateMotion begin="indefinite" dur="${dur}s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".2 .6 .5 1" path="${d}"/></g>`;
  const M = [
    { t: 'La ascensión', c: '18 de diciembre de 2019, Génova', x: 'Subió hasta 2,56 metros y se quedó arriba esperando el centro. El defensa sigue buscando la escalera.', cx: 168, cy: 128, fin: [262, 236],
      d: `${pasto}${porteria(218, 214, 74, 184)}<path d="M34 398 V108 M24 108 H46 M26 180 H42 M26 252 H42 M26 326 H42" stroke="${BLANCO}" stroke-width="5" stroke-linecap="round"/><text x="54" y="118" class="sie" font-size="28" fill="${BLANCO}" stroke="${P}" stroke-width="5" paint-order="stroke">2,56 m</text>
      ${tr('M152 300 L150 340 L112 368', 19, PIEL)}${tr('M176 300 L190 342 L160 380', 19, PIEL)}${tr('M112 368 L98 364 M160 380 L146 380', 14, ORO)}${tr('M144 212 L104 226 L86 196', 16, PIEL)}${tr('M190 212 L226 206 L238 172', 16, PIEL)}
      ${f('M136 196 C150 188 184 188 198 196 L190 274 H146Z', ROJO)}${f('M146 270 H190 L198 316 H172 L168 296 L162 316 H138Z', BLANCO)}${siete(168, 252, 48)}${cara(168, 158, 23)}`, m: 'M-10 60 Q80 40 142 112 Q190 150 256 246', dur: 1.5 },
    { t: 'La chilena de Turín', c: '3 de abril de 2018, Juventus 0-3 Real Madrid', x: 'De espaldas al arco y en el aire. El estadio del rival se puso de pie para aplaudirlo.', cx: 118, cy: 306,
      d: `${pasto}${porteria(8, 210, 66, 188)}${tr('M200 300 L244 316 L252 362', 19, PIEL)}${tr('M252 362 L264 368', 14, ORO)}${tr('M196 286 L214 222 L196 160', 19, PIEL)}${tr('M196 160 L184 148', 15, ORO)}${tr('M136 296 L108 262 L82 268', 15, PIEL)}${tr('M140 336 L124 384', 15, PIEL)}
      ${f('M128 282 C124 300 126 332 136 346 L204 318 L200 276Z', ROJO)}${f('M196 274 L232 262 L236 288 L214 300 L240 306 L232 334 L200 322Z', BLANCO)}<g transform="rotate(-100 164 312)">${siete(164, 328, 46)}</g>${cara(108, 318, 22, -66)}`, m: 'M310 90 Q250 80 182 130 Q90 160 34 262', dur: 1.5 },
    { t: 'La barrera abierta', c: '15 de junio de 2018, Portugal 3-3 España', x: 'Minuto 88, tiro libre, respira hondo. La barrera saltó y el arquero ni se movió. Era su tercer gol de la noche.', cx: 106, cy: 176,
      d: `${pasto}${porteria(190, 176, 96, 110)}${[176, 204, 232].map(x => tr(`M${x} 330 V384`, 13, '#12557d') + `<rect x="${x - 13}" y="280" width="26" height="54" rx="8" fill="#e9e3d6" stroke="${P}" stroke-width="4"/><circle cx="${x}" cy="266" r="12" fill="${PIEL}" stroke="${P}" stroke-width="4"/>`).join('')}
      ${tr('M94 312 L70 402', 20, PIEL)}${tr('M118 312 L142 402', 20, PIEL)}${tr('M70 404 H56 M142 404 H156', 15, ORO)}${tr('M78 230 L58 276 L66 312', 16, PIEL)}${tr('M134 230 L154 276 L146 312', 16, PIEL)}${f('M70 212 C86 202 126 202 142 212 L134 296 H78Z', ROJO)}${f('M78 290 H134 L142 342 H114 L106 316 L98 342 H70Z', BLANCO)}${siete(106, 270, 52)}${cara(106, 170, 24)}`, m: 'M106 424 Q150 60 276 196', dur: 1.4 },
    { t: 'El rayo de Oporto', c: '15 de abril de 2009, Champions League', x: 'La agarró a unos 36 metros del arco. Con ese gol estrenó el Premio Puskás, que nadie había ganado antes.', cx: 108, cy: 164,
      d: `${pasto}${porteria(206, 150, 82, 104)}${tr('M100 304 L82 350 L88 402', 20, PIEL)}${tr('M88 404 H104', 15, ORO)}${tr('M122 302 L160 334 L206 330', 20, PIEL)}${tr('M206 330 L222 320', 16, ORO)}${tr('M86 224 L46 240 L30 212', 16, PIEL)}${tr('M136 222 L168 244 L190 222', 16, PIEL)}
      ${f('M76 206 C92 194 130 194 144 204 L132 290 H84Z', ROJO)}${f('M84 284 H132 L148 316 L124 330 L110 312 L104 338 L76 330Z', BLANCO)}${siete(110, 262, 50)}${cara(112, 162, 24, 6)}`, m: 'M226 318 L278 178', dur: .7 }
  ];
  $('milagros').innerHTML = M.map((m, i) => `<article><button type="button" aria-label="Repetir la jugada: ${m.t}"><svg viewBox="0 0 300 460" aria-hidden="true"><clipPath id="a${i}"><path d="${arco}"/></clipPath><g clip-path="url(#a${i})">${rayos(m.cx, m.cy, 14, [20, 92, 180, 290, 520], i + 2)}${m.d}${pelota(m.m, m.dur)}</g><path d="${arco}" fill="none" stroke="${P}" stroke-width="13"/><path d="${arco}" fill="none" stroke="${ORO}" stroke-width="4"/></svg></button><h3>${m.t}</h3><p><b>${m.c}.</b> ${m.x}</p></article>`).join('');
  const jugar = a => a.querySelector('animateMotion').beginElement();
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) jugar(e.target); }), { threshold: .6 });
  for (const a of $('milagros').children) { a.querySelector('button').onclick = () => jugar(a); if (quieto.matches) { const m = a.querySelector('animateMotion'); m.setAttribute('dur', '.01s'); jugar(a); } else io.observe(a); }

  /* --- Ximena, la fan número uno --- */
  const N = '#1c0407', PX = '#c98a5e', NEGRO = '#17141d', BRILLO = '#3d4256';
  const t2 = (d, w, c) => `<path d="${d}" fill="none" stroke="${N}" stroke-width="${w + 9}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, g2 = (d, c, x = '') => `<path d="${d}" fill="${c}" stroke="${N}" stroke-width="5" stroke-linejoin="round" ${x}/>`;
  const conf = [...Array(30)].map((_, i) => `<rect class="conf" style="--i:${i % 11}" x="${(i * 317 + 40) % 880}" y="${(i * i * 53 + i * 97) % 380}" width="13" height="8" rx="2" fill="${['#ffd21f', '#fff', '#35c280', '#ff6352'][i % 4]}"/>`).join('');
  const velita = (x, y, h) => `<g transform="translate(${x} ${y})"><path class="llamita" d="M0 ${-h - 34} C12 ${-h - 18} 10 ${-h - 4} 0 ${-h - 2} C-10 ${-h - 4} -12 ${-h - 18} 0 ${-h - 34}Z" fill="#ffb01f" stroke="${N}" stroke-width="3"/><rect x="-14" y="${-h}" width="28" height="${h}" fill="#fff3e2" stroke="${N}" stroke-width="4"/></g>`;
  const poster = (x, y, g, c, txt) => `<g transform="translate(${x} ${y}) rotate(${g})"><rect width="104" height="136" fill="${c}" stroke="${N}" stroke-width="5"/><text class="sie" x="52" y="${txt.length > 2 ? 84 : 104}" text-anchor="middle" font-size="${txt.length > 2 ? 46 : 112}" fill="${c === '#fff' ? '#b3121d' : '#fff'}">${txt}</text></g>`;
  $('dibujo').innerHTML = `<svg viewBox="0 0 900 600" role="img" aria-label="Dibujo de Ximena como fanática: pelo negro lacio hasta los hombros, camiseta roja con el 12, bufanda, pulsera, una bandera del 7 y la seña de la mano, delante de su altar con velas y afiches">
    <rect width="900" height="600" fill="#0d4f73"/><path d="M0 500 H900 V600 H0Z" fill="#093a56"/>
    ${poster(40, 60, -5, '#c9182a', '7')}${poster(168, 44, 4, '#fff', 'SIUU')}${poster(738, 212, 5, '#ffd21f', '7').replace('fill="#fff">7', 'fill="#b3121d">7')}
    <g transform="translate(628 34) scale(.62)"><clipPath id="mini"><path d="${arco}"/></clipPath><g clip-path="url(#mini)">${rayos(150, 190, 14, [20, 92, 180, 290, 520], 3)}${f('M52 460 C56 330 92 288 150 286 C208 288 244 330 248 460Z', ROJO)}${siete(150, 410, 96)}${cara(150, 200, 46)}</g><path d="${arco}" fill="none" stroke="${P}" stroke-width="14"/><path d="${arco}" fill="none" stroke="${ORO}" stroke-width="5"/></g>
    <path d="M590 452 H900 V482 H590Z M0 452 H230 V482 H0Z" fill="#6b2a16" stroke="${N}" stroke-width="5"/>${velita(850, 450, 72)}${velita(804, 450, 44)}${velita(40, 450, 66)}${velita(86, 450, 40)}<g transform="translate(726 412)">${bola(37).replace('#fff', '#ffc928')}</g><g transform="translate(160 414)">${bola(35)}</g>${conf}
    <g id="fan">
      ${g2('M318 220 C300 330 304 398 322 440 L350 404 L362 452 L392 410 H508 L536 452 L550 404 L578 440 C598 398 600 330 582 220 C570 96 330 96 318 220Z', NEGRO)}
      <g class="bandera">${t2('M262 560 L226 250', 12, '#f4e3c8')}${g2('M226 250 C184 226 146 274 96 246 L112 356 C160 382 196 336 240 360Z', '#c9182a')}<text class="sie" x="168" y="338" text-anchor="middle" font-size="82" fill="#ffd21f" transform="rotate(4 168 320)">7</text></g>
      ${g2('M410 380 H490 V440 H410Z', PX)}
      ${g2('M300 610 C296 500 322 440 398 426 C420 452 480 452 502 426 C578 440 604 500 600 610Z', '#c9182a')}<path d="M398 426 C420 456 480 456 502 426" fill="none" stroke="#0f7a50" stroke-width="13"/>
      <text class="sie" x="462" y="506" text-anchor="middle" font-size="42" fill="#ffd21f">XIMENA</text><text class="sie" id="dorsal2" x="450" y="582" text-anchor="middle" font-size="84" fill="#ffd21f">12</text>
      ${t2('M322 482 L276 566 L262 520', 36, PX)}${g2('M338 440 C306 456 288 494 272 530 L318 556 L344 516Z', '#c9182a')}<path d="M276 522 L324 549" stroke="#ffd21f" stroke-width="9"/>
      ${g2('M378 414 C412 446 488 446 522 414 L532 444 C490 478 410 478 368 444Z', '#ffd21f')}${g2('M372 440 L398 452 L386 560 L350 552Z', '#ffd21f')}<path d="M362 516 L392 522 M366 494 L395 500" stroke="#0f7a50" stroke-width="9"/>
      ${g2('M346 226 C338 322 382 396 450 398 C518 396 562 322 554 226 C548 140 352 140 346 226Z', PX)}
      <path d="M446 146 C400 156 368 210 356 292 C334 262 330 188 362 144 C400 104 500 102 538 144 C570 188 566 262 544 292 C534 210 500 156 446 146Z" fill="${NEGRO}" stroke="${N}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M446 146 C410 158 384 190 372 244 C392 236 414 208 424 182 C424 204 418 222 410 236 C436 220 450 196 454 172 C462 200 478 222 498 236 C492 218 488 204 486 188 C498 214 512 234 530 246 C520 192 492 156 446 146Z" fill="${NEGRO}"/><path d="M382 136 C402 120 430 114 452 116 M336 250 C330 300 334 350 340 380 M566 250 C570 300 566 350 562 380" fill="none" stroke="${BRILLO}" stroke-width="8" stroke-linecap="round"/>
      <path d="M390 248 Q408 238 428 246 M474 246 Q494 238 512 248" fill="none" stroke="${N}" stroke-width="7" stroke-linecap="round"/><g class="ojo"><ellipse cx="411" cy="272" rx="12" ry="13" fill="${N}"/><ellipse cx="491" cy="272" rx="12" ry="13" fill="${N}"/><circle cx="415" cy="267" r="4.5" fill="#fff"/><circle cx="495" cy="267" r="4.5" fill="#fff"/></g>
      <path d="M442 306 Q450 314 460 306" fill="none" stroke="#8a5230" stroke-width="5" stroke-linecap="round"/><ellipse cx="386" cy="312" rx="15" ry="8" fill="#d8735c"/><ellipse cx="514" cy="312" rx="15" ry="8" fill="#d8735c"/><path class="calma" d="M418 340 Q450 364 484 336" fill="none" stroke="${N}" stroke-width="6" stroke-linecap="round"/><path class="grito" d="M420 332 H482 C484 382 418 382 420 332Z" fill="#8f1020" stroke="${N}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M394 224 L420 214 M396 232 L422 222" stroke="#c9182a" stroke-width="0"/>
      <g class="saluda">${t2('M578 486 L640 566 L640 470', 36, PX)}${g2('M560 438 C592 452 612 484 634 522 L594 556 L556 516Z', '#c9182a')}<path d="M590 549 L631 515" stroke="#ffd21f" stroke-width="9"/>${t2('M620 420 L588 394', 15, PX)}${t2('M664 414 L690 376', 17, PX)}${g2('M612 414 C612 390 672 390 672 414 L668 456 C660 470 626 470 618 456Z', PX)}<path d="M630 400 V426 M644 398 V426 M658 400 V426" stroke="${N}" stroke-width="4" stroke-linecap="round"/><path d="M620 484 H662" stroke="${N}" stroke-width="15" stroke-linecap="round"/><path d="M620 484 H662" stroke="#e8edf2" stroke-width="8" stroke-linecap="round" stroke-dasharray="1 10"/></g>
    </g>
    <g class="globo"><path d="M560 60 H838 C858 60 866 72 866 88 V136 C866 154 856 164 838 164 H640 L584 204 L596 164 H560 C542 164 532 154 532 136 V88 C532 70 542 60 560 60Z" fill="#fff" stroke="${N}" stroke-width="6"/><text class="sie" x="699" y="140" text-anchor="middle" font-size="82" fill="#b3121d">SIUUUU</text></g></svg>`;
  $('siu').onclick = () => { const d = $('dibujo'); d.classList.remove('va'); void d.offsetWidth; d.classList.add('va'); clearTimeout(d.t); d.t = setTimeout(() => d.classList.remove('va'), 1700); $('siuN').textContent = `Gritos de hoy: ${d.n = (d.n || 0) + 1}`; };

  /* --- Velas --- */
  const faltan = 1000 - CR.equipos.reduce((a, e) => a + e.g, 0); let on = [];
  try { on = JSON.parse(localStorage.getItem('santuario-velas')) || []; } catch {}
  $('velas').innerHTML = [...Array(faltan)].map((_, i) => `<button type="button" aria-pressed="${!!on[i]}" aria-label="Vela por el gol ${1000 - faltan + i + 1}" style="--i:${i}"><svg viewBox="0 0 60 170" aria-hidden="true"><path class="llama" d="M30 8 C46 30 44 50 30 54 C16 50 14 30 30 8Z"/><path d="M30 52 V66" stroke="#2a0508" stroke-width="4"/><path d="M12 66 H48 V162 H12Z" fill="#fff"/><path d="M12 66 H48 V80 C44 98 38 74 34 90 C30 104 24 76 20 86 C17 92 14 86 12 88Z" fill="#f3d9d0"/></svg><b>${1000 - faltan + i + 1}</b></button>`).join('');
  const decir = () => { const n = [...$('velas').children].filter(b => b.getAttribute('aria-pressed') === 'true').length; $('rezo').textContent = n === faltan ? 'Todas encendidas. Ahora le toca a él.' : n ? `${n} de ${faltan} velas encendidas.` : 'Toca una vela para encenderla.'; };
  $('velas').onclick = e => { const b = e.target.closest('button'); if (!b) return; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); try { localStorage.setItem('santuario-velas', JSON.stringify([...$('velas').children].map(x => x.getAttribute('aria-pressed') === 'true'))); } catch {} decir(); }; decir();
}
