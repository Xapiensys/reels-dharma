// Muñeco articulado de Cristiano: cada pose es un juego de articulaciones y se pasa de una a otra interpolando.
window.FIGURA = (() => {
  const P = '#1c0407', PIEL = '#e2a274', SOMBRA = '#b8764b', ROJO = '#c9182a', ORO = '#ffc928', PELO = '#2a1512';
  const n = ([ax, ay], [bx, by], wa, wm, wb) => { // miembro con volumen: ancho al inicio, al medio y al final
    const l = Math.hypot(bx - ax, by - ay) || 1, x = -(by - ay) / l, y = (bx - ax) / l, mx = ax + (bx - ax) * .42, my = ay + (by - ay) * .42, q = (a, b, w) => `${(a + x * w).toFixed(1)} ${(b + y * w).toFixed(1)}`;
    return `M${q(ax, ay, wa)}Q${q(mx, my, wm * 1.25)} ${q(bx, by, wb)}A${wb} ${wb} 0 0 0 ${q(bx, by, -wb)}Q${q(mx, my, -wm * 1.25)} ${q(ax, ay, -wa)}A${wa} ${wa} 0 0 0 ${q(ax, ay, wa)}Z`;
  };
  const t = (d, c, x = '') => `<path d="${d}" fill="${c}" stroke="${P}" stroke-width="4.5" stroke-linejoin="round" ${x}/>`, ln = (d, w = 3.5, c = SOMBRA) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const en = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const par = (a, b) => [a, b];
  // cab, hombros, codos, manos, caderas, rodillas, pies (izquierda y derecha de quien mira)
  const POSES = {
    quieto: { cab: [150, 72], ho: par([106, 134], [194, 134]), co: par([84, 200], [216, 200]), ma: par([88, 262], [212, 262]), ca: par([130, 270], [170, 270]), ro: par([122, 378], [178, 378]), pi: par([116, 488], [184, 488]) },
    siuuu: { cab: [150, 70], ho: par([104, 134], [196, 134]), co: par([68, 194], [232, 194]), ma: par([40, 252], [260, 252]), ca: par([128, 270], [172, 270]), ro: par([92, 374], [208, 374]), pi: par([62, 486], [238, 486]), atras: 1 },
    falta: { cab: [150, 76], ho: par([106, 138], [194, 138]), co: par([78, 200], [222, 200]), ma: par([84, 264], [216, 264]), ca: par([128, 272], [172, 272]), ro: par([98, 378], [202, 378]), pi: par([72, 488], [228, 488]), cara: 'serio' },
    calma: { cab: [150, 72], ho: par([106, 134], [194, 134]), co: par([60, 182], [240, 182]), ma: par([76, 246], [224, 246]), ca: par([130, 270], [170, 270]), ro: par([118, 378], [184, 378]), pi: par([108, 488], [198, 488]), palma: 1, cara: 'serio' },
    siesta: { cab: [156, 78], ho: par([106, 136], [194, 136]), co: par([76, 210], [224, 210]), ma: par([138, 194], [160, 200]), ca: par([130, 270], [170, 270]), ro: par([122, 378], [178, 378]), pi: par([114, 488], [186, 488]), cara: 'duerme', giro: 12 },
    musculo: { cab: [150, 66], ho: par([98, 130], [202, 130]), co: par([48, 178], [252, 178]), ma: par([74, 240], [226, 240]), ca: par([128, 272], [172, 272]), ro: par([98, 376], [202, 376]), pi: par([72, 488], [228, 488]), cara: 'grita', torso: 1 },
    corre1: { cab: [168, 70], ho: par([120, 134], [196, 136]), co: par([92, 190], [238, 186]), ma: par([128, 226], [222, 132]), ca: par([136, 270], [168, 270]), ro: par([196, 340], [128, 372]), pi: par([190, 440], [44, 424]), cara: 'serio' },
    corre2: { cab: [168, 76], ho: par([116, 138], [196, 136]), co: par([142, 200], [236, 196]), ma: par([196, 172], [204, 236]), ca: par([136, 272], [168, 272]), ro: par([132, 376], [214, 346]), pi: par([54, 436], [204, 446]), cara: 'serio' },
    salta: { cab: [150, 72], ho: par([104, 130], [196, 128]), co: par([72, 84], [234, 88]), ma: par([62, 20], [248, 24]), ca: par([130, 266], [170, 266]), ro: par([112, 360], [190, 352]), pi: par([82, 440], [206, 440]), cara: 'grita' }
  };
  const CARAS = {
    normal: '<path d="M-13 33 Q0 43 13 33Z" fill="#fff" stroke="#1c0407" stroke-width="3" stroke-linejoin="round"/>', serio: ln('M-11 35 H11', 4, P), duerme: ln('M-7 36 Q0 40 8 35', 4, P),
    grita: `<path d="M-15 27 Q0 23 15 27 C15 47 -15 47 -15 27Z" fill="#7d0f1c" stroke="${P}" stroke-width="3.5"/><path d="M-11 28 Q0 25 11 28 V32 H-11Z" fill="#fff"/>`
  };
  function dibuja(p, piel) {
    const at = p.atras, sin = p.torso, tela = sin ? PIEL : ROJO, [h0, h1] = p.ho, [c0, c1] = p.ca; let s = '';
    // Piernas: muslo, short, media y botín
    for (const i of [0, 1]) {
      const c = p.ca[i], r = p.ro[i], f = p.pi[i], lado = f[0] < c[0] ? -1 : 1;
      s += t(n(r, f, 15, 17, 10), PIEL) + t(n(en(r, f, .22), f, 16, 17, 11), ROJO) + ln(`M${en(r, f, .3)[0] - 13} ${en(r, f, .3)[1]} h26`, 5, '#0f7a50');
      s += `<g transform="translate(${f[0]} ${f[1]}) scale(${lado} 1)">${t('M-13 -8 C-16 12 -14 16 0 16 H26 C34 6 18 0 13 -8Z', ORO)}</g>`;
      s += t(n(c, r, 24, 27, 16), PIEL) + ln(`M${en(c, r, .72)[0] + lado * 5} ${en(c, r, .72)[1]} Q${r[0] + lado * 2} ${r[1] - 12} ${r[0] - lado * 6} ${r[1] - 10}`);
    }
    for (const i of [0, 1]) s += t(n([p.ca[i][0], p.ca[i][1] - 6], en(p.ca[i], p.ro[i], .62), 25, 28, 27), '#fff6e8');
    s += t(`M${c0[0] - 22} ${c0[1] - 26} H${c1[0] + 22} L${c1[0] + 24} ${c1[1] + 12} L${(c0[0] + c1[0]) / 2} ${c0[1] + 42} L${c0[0] - 24} ${c0[1] + 12}Z`, '#fff6e8');
    const brazo = i => {
      const h = p.ho[i], c = p.co[i], m = p.ma[i], k = i ? 1 : -1; let a = t(n(c, m, 13, 14, 8), PIEL);
      a += p.palma ? t(`M${m[0] - 17} ${m[1] - 6} H${m[0] + 17} C${m[0] + 20} ${m[1] + 6} ${m[0] - 20} ${m[1] + 6} ${m[0] - 17} ${m[1] - 6}Z`, PIEL) : `<circle cx="${m[0]}" cy="${m[1]}" r="12.5" fill="${PIEL}" stroke="${P}" stroke-width="4.5"/>`;
      a += t(n(h, c, 19, 20, 13), PIEL); const e = en(h, c, .58);
      a += sin ? ln(`M${en(h, c, .4)[0] + k * 12} ${en(h, c, .4)[1] - 2} Q${en(h, c, .62)[0] + k * 15} ${en(h, c, .62)[1]} ${en(h, c, .85)[0] + k * 6} ${en(h, c, .85)[1]}`) : t(n(h, e, 21, 22, 20), ROJO) + ln(`M${e[0] - 15} ${e[1] + 6} L${e[0] + 15} ${e[1] - 2}`, 5, '#0f7a50');
      return a;
    };
    const cruza = p.cara === 'duerme'; if (!cruza) s += brazo(0) + brazo(1);
    // Cuello y tronco en V
    const cx = (h0[0] + h1[0]) / 2, y = h0[1];
    s += t(`M${cx - 17} ${y - 40} H${cx + 17} L${cx + 26} ${y - 6} H${cx - 26}Z`, PIEL);
    s += t(`M${h0[0] - 14} ${y - 8} C${h0[0] + 6} ${y - 26} ${cx - 24} ${y - 22} ${cx - 18} ${y - 22} Q${cx} ${y - 8} ${cx + 18} ${y - 22} C${cx + 24} ${y - 22} ${h1[0] - 6} ${y - 26} ${h1[0] + 14} ${y - 8} C${h1[0] + 12} ${y + 40} ${c1[0] + 26} ${y + 70} ${c1[0] + 20} ${c1[1] - 18} H${c0[0] - 20} C${c0[0] - 26} ${y + 70} ${h0[0] - 12} ${y + 40} ${h0[0] - 14} ${y - 8}Z`, tela);
    if (sin) {
      s += ln(`M${h0[0] + 6} ${y + 30} C${cx - 34} ${y + 50} ${cx - 8} ${y + 46} ${cx} ${y + 32} C${cx + 8} ${y + 46} ${cx + 34} ${y + 50} ${h1[0] - 6} ${y + 30} M${cx} ${y + 4} V${y + 108} M${cx - 24} ${y + 64} Q${cx - 12} ${y + 70} ${cx - 2} ${y + 65} M${cx + 24} ${y + 64} Q${cx + 12} ${y + 70} ${cx + 2} ${y + 65} M${cx - 23} ${y + 82} Q${cx - 12} ${y + 88} ${cx - 2} ${y + 83} M${cx + 23} ${y + 82} Q${cx + 12} ${y + 88} ${cx + 2} ${y + 83} M${cx - 34} ${y + 58} C${cx - 28} ${y + 84} ${cx - 28} ${y + 98} ${cx - 16} ${y + 114} M${cx + 34} ${y + 58} C${cx + 28} ${y + 84} ${cx + 28} ${y + 98} ${cx + 16} ${y + 114} M${cx - 22} ${y - 10} Q${cx - 40} ${y - 6} ${h0[0] + 6} ${y - 2} M${cx + 22} ${y - 10} Q${cx + 40} ${y - 6} ${h1[0] - 6} ${y - 2}`, 4);
      s += `<circle cx="${cx - 26}" cy="${y + 28}" r="3" fill="${SOMBRA}"/><circle cx="${cx + 26}" cy="${y + 28}" r="3" fill="${SOMBRA}"/>`;
    } else if (at) s += `<text class="sie" x="${cx}" y="${y + 18}" text-anchor="middle" font-size="23" fill="${ORO}">RONALDO</text><text class="sie" x="${cx}" y="${y + 100}" text-anchor="middle" font-size="96" fill="${ORO}" stroke="${P}" stroke-width="3" paint-order="stroke">7</text>`;
    else s += `<path d="M${cx - 18} ${y - 22} Q${cx} ${y - 8} ${cx + 18} ${y - 22}" fill="none" stroke="#0f7a50" stroke-width="7"/><text class="sie" x="${cx}" y="${y + 66}" text-anchor="middle" font-size="60" fill="${ORO}" stroke="${P}" stroke-width="3" paint-order="stroke">7</text>`;
    if (cruza) s += brazo(0) + brazo(1);
    const [a, b] = p.cab;
    s += `<g transform="translate(${a} ${b}) rotate(${p.giro || 0}) scale(.9)">` + (at
      ? `<path d="M-36 0 C-42 34 -20 50 0 50 C20 50 42 34 36 0Z" fill="${PIEL}" stroke="${P}" stroke-width="5"/><path d="M-39 6 C-48 -42 -20 -54 0 -54 C20 -54 48 -42 39 6 C36 26 22 32 0 32 C-22 32 -36 26 -39 6Z" fill="${PELO}" stroke="${P}" stroke-width="5"/>${ln('M-24 22 Q0 30 24 22', 3, '#5a3a30')}`
      : `<path d="M-37 -8 C-42 30 -20 50 0 52 C20 50 42 30 37 -8 C32 -40 -32 -40 -37 -8Z" fill="${PIEL}" stroke="${P}" stroke-width="5"/><path d="M-39 2 C-46 -44 -16 -56 6 -52 C34 -54 46 -28 39 2 L32 -12 C16 -14 -4 -16 -18 -24 C-24 -18 -30 -12 -32 -8Z" fill="${PELO}" stroke="${P}" stroke-width="5" stroke-linejoin="round"/>${p.cara === 'duerme' ? ln('M-23 10 Q-14 17 -7 10 M7 10 Q14 17 23 10', 4.5, P) : ln(p.cara ? 'M-23 1 L-7 5 M7 5 L23 1' : 'M-22 4 Q-14 -2 -7 4 M7 4 Q14 -2 22 4', 5, P) + '<circle cx="-14" cy="12" r="4.4" fill="#1c0407"/><circle cx="14" cy="12" r="4.4" fill="#1c0407"/>'}${ln('M0 12 L-3 24 L4 24')}${CARAS[p.cara || 'normal']}`) + '</g>';
    return s;
  }
  const mez = (a, b, k) => typeof a[0] === 'number' ? en(a, b, k) : a.map((v, i) => en(v, b[i], k));
  const suave = k => k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
  // Monta un muñeco en un <g>; ir(pose, ms, vueltas) devuelve una promesa
  function montar(g, inicial = 'quieto') {
    let act = POSES[inicial], raf = 0, libre = null; g.innerHTML = dibuja(act);
    const pon = (p, e = 1) => { g.innerHTML = `<g transform="translate(${150 * (1 - e)} 0) scale(${e.toFixed(3)} 1)">${dibuja(p)}</g>`; };
    return {
      ir(nombre, ms = 420, vueltas = 0) {
        cancelAnimationFrame(raf); if (libre) libre(); const de = act, a = POSES[nombre], cambia = !!de.atras !== !!a.atras; if (!ms) { act = a; pon(a); return Promise.resolve(); }
        const t0 = performance.now(), medias = vueltas * 2 + (cambia ? 1 : 0);
        return new Promise(ok => { libre = ok; const paso = t => {
          const u = Math.min(1, Math.max(0, (t - t0) / ms)), k = suave(u), m = { ...(k < .5 ? de : a) }; for (const c of ['cab', 'ho', 'co', 'ma', 'ca', 'ro', 'pi']) m[c] = mez(de[c], a[c], k);
          m.giro = (de.giro || 0) * (1 - k) + (a.giro || 0) * k; let e = 1;
          if (medias) { const g2 = k * medias * Math.PI; e = Math.max(.06, Math.abs(Math.cos(g2))); m.atras = Math.floor(k * medias + .5) % 2 ? !de.atras : !!de.atras; if (u === 1) { e = 1; m.atras = !!a.atras; } }
          act = u === 1 ? a : m; pon(act, e); if (u < 1) raf = requestAnimationFrame(paso); else { libre = null; ok(); }
        }; raf = requestAnimationFrame(paso); });
      }
    };
  }
  return { montar, dibuja: x => dibuja(POSES[x]) };
})();
