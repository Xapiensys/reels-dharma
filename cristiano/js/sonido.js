// Sonido del santuario. Todo se sintetiza en el navegador, salvo los clips que se indiquen en AUDIOS (datos.js).
window.SONIDO = (() => {
  let ctx, salida, si = true;
  try { si = localStorage.getItem('cr7-sonido') !== 'no'; } catch {}
  const ruido = (c, s) => { const b = c.createBuffer(1, c.sampleRate * s, c.sampleRate), d = b.getChannelData(0); let v = 7; for (let i = 0; i < d.length; i++) { v = (v * 16807) % 2147483647; d[i] = v / 1073741823.5 - 1; } return b; };
  function cadena(c) {
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 6; const g = c.createGain(); g.gain.value = .62;
    // Eco de estadio
    const eco = c.createConvolver(), b = c.createBuffer(2, c.sampleRate * 2.2, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2; }
    eco.buffer = b; const ge = c.createGain(); ge.gain.value = .32; const ent = c.createGain();
    ent.connect(comp); ent.connect(eco); eco.connect(ge); ge.connect(comp); comp.connect(g); g.connect(c.destination); return ent;
  }
  const soplo = (c, sal, t, dur, tipo, f0, f1, vol, q = .8, ataque = .02) => {
    const s = c.createBufferSource(); s.buffer = ruido(c, 1.5); s.loop = true; const f = c.createBiquadFilter(); f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.linearRampToValueAtTime(f1, t + dur);
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + ataque); g.gain.setValueAtTime(vol, t + dur * .45); g.gain.linearRampToValueAtTime(0, t + dur); s.connect(f); f.connect(g); g.connect(sal); s.start(t); s.stop(t + dur + .05);
  };
  // Una voz: diente de sierra que pasa por los formantes de la «i» y luego de la «u»
  function voz(c, sal, t, tono, largo, vol, coro) {
    const suma = c.createGain(), sal2 = c.createGain(); suma.gain.value = 1 / coro.length;
    const i1 = t + .13, u0 = i1 + .3, u1 = u0 + .22, fin = i1 + largo;
    for (const k of coro) {
      const o = c.createOscillator(), a = tono * k; o.type = 'sawtooth'; o.frequency.setValueAtTime(a * .86, i1); o.frequency.linearRampToValueAtTime(a * 1.12, i1 + .2); o.frequency.linearRampToValueAtTime(a, u1); o.frequency.setValueAtTime(a, fin - .35); o.frequency.linearRampToValueAtTime(a * .72, fin);
      const v = c.createOscillator(), gv = c.createGain(); v.frequency.value = 5 + k; gv.gain.value = a * .014; v.connect(gv); gv.connect(o.frequency); o.connect(suma); for (const n of [o, v]) { n.start(i1); n.stop(fin + .05); }
    }
    for (const [fi, fu, gi, gu, q] of [[310, 340, .8, .95, 4], [2250, 860, 1.7, 1.9, 7], [3050, 2350, 1.1, .5, 8]]) {
      const f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(fi, i1); f.frequency.setValueAtTime(fi, u0); f.frequency.linearRampToValueAtTime(fu, u1);
      g.gain.setValueAtTime(gi, u0); g.gain.linearRampToValueAtTime(gu, u1); suma.connect(f); f.connect(g); g.connect(sal2);
    }
    sal2.gain.setValueAtTime(0, i1); sal2.gain.linearRampToValueAtTime(vol, i1 + .06); sal2.gain.setValueAtTime(vol, fin - .4); sal2.gain.linearRampToValueAtTime(0, fin); sal2.connect(sal);
    soplo(c, sal, t, .2, 'highpass', 5200, 4200, vol * .16);
  }
  function grito(c, sal, t, coro = true) {
    voz(c, sal, t, 205, 1.75, 2.6, [1, 1.006]);
    if (!coro) return;
    [[.05, 178, 1.7], [.09, 232, 1.6], [.02, 262, 1.85], [.13, 154, 1.7], [.17, 318, 1.5]].forEach(([d, h, l]) => voz(c, sal, t + d, h, l, 1.1, [1, .983, 1.021, 1.043]));
    soplo(c, sal, t + .25, 3.2, 'bandpass', 700, 1050, .34, .6, .5);
  }
  // Vals lento original en re mayor, compás de tres tiempos: caja de música, acordes suaves y bajo
  const VALS = {
    acordes: [[38, 57, 62, 66], [35, 54, 59, 66], [31, 55, 59, 66], [33, 52, 59, 64], [42, 57, 61, 64], [35, 57, 62, 66], [40, 55, 59, 62], [33, 55, 61, 64]],
    notas: [[78, 0, 74, 0, 81, 0], [80 - 1, 78, 0, 0, 74, 0], [83, 0, 0, 81, 79, 0], [76, 0, 0, 0, 0, 0], [81, 0, 85, 0, 81, 0], [78, 0, 0, 74, 71, 0], [79, 0, 76, 0, 74, 0], [73, 0, 0, 76, 0, 0],
      [74, 0, 78, 0, 86, 0], [85, 0, 83, 0, 78, 0], [79, 0, 83, 0, 86, 0], [81, 0, 0, 0, 79, 78], [76, 0, 81, 0, 85, 0], [86, 0, 0, 83, 81, 0], [79, 78, 76, 0, 0, 73], [74, 0, 0, 0, 0, 0]]
  };
  const hz = m => 440 * 2 ** ((m - 69) / 12), T = 60 / 84;
  const nota = (c, sal, m, t, dur, vol, tipo = 'sine', at = .008) => { const o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.value = hz(m); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + at); g.gain.exponentialRampToValueAtTime(.0004, t + dur); o.connect(g); g.connect(sal); o.start(t); o.stop(t + dur + .02); };
  function compas(c, sal, i, t) {
    const a = VALS.acordes[i % 8], n = VALS.notas[i % 16]; nota(c, sal, a[0] + 12, t, T * 2.8, .22, 'triangle', .02);
    for (const b of [1, 2]) a.slice(1).forEach((m, k) => nota(c, sal, m, t + T * b + k * .018, T * 1.5, .055, 'triangle', .03));
    a.slice(1).forEach(m => nota(c, sal, m - 0, t, T * 3.4, .035, 'sine', .7));
    n.forEach((m, k) => { if (m) { nota(c, sal, m, t + T * k / 2, 1.9, .13); nota(c, sal, m + 12, t + T * k / 2, .9, .035); } });
  }
  let mus, reloj = 0, prox = 0, cual = 0;
  const clips = {}, cargar = k => { const u = window.AUDIOS?.[k]; if (!u || clips[k]) return clips[k]; return clips[k] = fetch(u).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)).then(b => clips[k].buf = b).catch(() => null); };
  const tocar = (k, t, vol) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = clips[k].buf; g.gain.value = vol; s.connect(g); g.connect(k === 'siu' ? salida : ctx.destination); s.start(t); return s; };
  let msj = null, volvia = false;
  // Canción elegida por quien visita: se lee de su aparato y se guarda solo en su navegador, nunca se sube
  let cancion = null; const db = () => new Promise((ok, mal) => { const r = indexedDB.open('cr7-cancion', 1); r.onupgradeneeded = () => r.result.createObjectStore('c'); r.onsuccess = () => ok(r.result); r.onerror = mal; });
  const monta = f => { if (cancion) { cancion.pause(); cancion.quita?.(); if (cancion.src) URL.revokeObjectURL(cancion.src); } cancion = new Audio(URL.createObjectURL(f)); cancion.loop = true; cancion.volume = .5; cancion.nombre = f.name || 'tu canción'; document.dispatchEvent(new Event('cancion')); };
  (async () => { try { const d = await db(), r = d.transaction('c').objectStore('c').get('f'); r.onsuccess = () => { if (r.result) monta(r.result); }; } catch {} })();
  const fondo = window.AUDIOS?.fondo; if (fondo) { cancion = new Audio(fondo); cancion.preload = 'auto'; cancion.loop = true; cancion.volume = .5; cancion.nombre = window.AUDIOS.titulo || 'tu canción'; }
  const abrir = () => { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); salida ||= cadena(ctx); return ctx.currentTime + .03; };
  const con = fn => (...a) => { if (!si) return; try { fn(abrir(), ...a); } catch {} };
  return {
    get si() { return si; },
    poner(v) { si = v; if (!v) { this.musica(false); if (msj) { volvia = false; this.mensaje(false); document.dispatchEvent(new Event('callado')); } } try { localStorage.setItem('cr7-sonido', v ? 'si' : 'no'); } catch {} if (ctx) v ? ctx.resume() : ctx.suspend(); document.dispatchEvent(new Event('sonido')); },
    // Reproductor oficial de YouTube, visible en la página; si no arranca, sigue el vals
    youtube(caja, id, titulo) {
      if (cancion) return false; let yt, listo = false, quiere = false, trajo = false, trae;
      const c = cancion = { nombre: titulo, yt: true, get sonando() { return listo && yt.getPlayerState() === 1; },
        play() { quiere = true; trae(); if (listo) yt.playVideo(); return Promise.resolve(); }, pause() { quiere = false; if (listo) yt.pauseVideo(); }, quita() { yt?.destroy?.(); caja.hidden = true; } };
      window.onYouTubeIframeAPIReady = () => { if (cancion !== c) return; yt = new YT.Player(caja.querySelector('div'), { videoId: id, playerVars: { playsinline: 1, loop: 1, playlist: id, rel: 0 }, events: {
        onReady: () => { listo = true; yt.getIframe().title = titulo; yt.setVolume(55); if (quiere) yt.playVideo(); },
        onStateChange: e => { if (cancion !== c || e.data !== 1) return; if (msj || !si && !quiere && document.hidden) return yt.pauseVideo(); c.sigue = true; window.DISCOS?.parar(); document.dispatchEvent(new Event('suena')); SONIDO.vals(false); if (!si) SONIDO.poner(true); } } }); };
      trae = () => { if (trajo) return; trajo = true; const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.append(s); }; // se pide solo al acercarse o al darle play
      new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); trae(); } }, { rootMargin: '900px' }).observe(caja); document.addEventListener('hacia3d', trae); document.dispatchEvent(new Event('cancion')); return true;
    },
    vals(v) { clearInterval(reloj); reloj = 0; if (v) return this.sintetico(); if (mus) { mus.gain.cancelScheduledValues(ctx.currentTime); mus.gain.setTargetAtTime(0, ctx.currentTime, .25); mus = null; } },
    get cancion() { return cancion?.nombre || ''; },
    async elegir(f) { const iba = this.suena; if (iba) this.musica(false); monta(f); if (iba) this.musica(true); try { (await db()).transaction('c', 'readwrite').objectStore('c').put(f, 'f'); } catch {} },
    preparar() { if (cancion && !cancion.yt) { cancion.muted = true; cancion.play().then(() => { if (!cancion.sigue) cancion.pause(); cancion.muted = false; }).catch(() => { cancion.muted = false; }); } try { abrir(); cargar('siu'); cargar('motivacion'); } catch {} },
    siu: con((t, d = 0) => { cargar('siu'); if (!clips.siu?.buf) return grito(ctx, salida, t + d); tocar('siu', t + d, .75); soplo(ctx, salida, t + d + .25, 3.2, 'bandpass', 700, 1050, .3, .6, .5); }),
    get libre() { return !!ctx && ctx.state === 'running'; },
    // Mensaje de la carta: baja la música, suena una vez y avisa al terminar
    async mensaje(v, fin) {
      if (msj) { const s = msj; msj = null; s.onended = null; try { s.stop(); } catch {} if (volvia) this.musica(true); } if (!v) return 0;
      if (!si) this.poner(true); abrir(); await cargar('motivacion'); if (!clips.motivacion?.buf) return 0;
      volvia = this.suena || volvia && !v; if (this.suena) this.musica(false); msj = tocar('motivacion', ctx.currentTime + .15, .9);
      msj.onended = () => { msj = null; if (volvia) { volvia = false; this.musica(true); } fin?.(); }; return clips.motivacion.buf.duration;
    },
    ella: con(t => { voz(ctx, salida, t, 330, 1.35, 2.2, [1, 1.005]); soplo(ctx, salida, t + .3, 1.8, 'bandpass', 800, 1000, .14, .6, .4); }),
    tribuna: con((t, s = 4) => soplo(ctx, salida, t, s, 'bandpass', 420, 760, .2, .5, 1.2)),
    foco: con((t, d = 0) => { soplo(ctx, salida, t + d, .09, 'highpass', 1800, 900, .35); soplo(ctx, salida, t + d, .22, 'lowpass', 160, 60, 1.2); }),
    // Entrada: sube el aire, cae el rayo con un golpe grave y pasa la bandada
    trueno: con((t, d = 0) => {
      const a = t + d, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(110, a); o.frequency.exponentialRampToValueAtTime(30, a + .9); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(1.15, a + .012); g.gain.exponentialRampToValueAtTime(.001, a + 1.9); o.connect(g); g.connect(salida); o.start(a); o.stop(a + 2);
      if (d) soplo(ctx, salida, t, d + .03, 'bandpass', 260, 2600, .35, .9, d * .9); soplo(ctx, salida, a, .5, 'highpass', 2600, 700, .7); soplo(ctx, salida, a, 2.2, 'lowpass', 420, 70, 1.1, .7, .03);
      for (let i = 0; i < 15; i++) soplo(ctx, salida, a + .12 + i * .078 + Math.random() * .03, .075, 'bandpass', 700 + Math.random() * 500, 260, .5 * (1 - i / 17), 1.1, .015);
    }),
    get suena() { return !!reloj || !!cancion && cancion.sigue === true; },
    musica(v) {
      if (cancion) { cancion.sigue = !!v && si; if (cancion.sigue) { cancion.muted = false; cancion.play().catch(() => { cancion.sigue = false; }); } else cancion.pause(); if (v) { clearInterval(reloj); reloj = 0; if (cancion.yt && cancion.sigue) { const c = cancion; setTimeout(() => { if (cancion === c && c.sigue && !c.sonando && si && !reloj) this.sintetico(); }, 6000); } return; } }
      clearInterval(reloj); reloj = 0; if (!v) { if (mus) { mus.gain.cancelScheduledValues(ctx.currentTime); mus.gain.setTargetAtTime(0, ctx.currentTime, .25); mus = null; } return; }
      this.sintetico();
    },
    sintetico() {
      if (!si) return; try { prox = abrir() + .2; } catch { return; }
      mus = ctx.createGain(); mus.gain.value = 2; mus.connect(salida); cual = 0; const pon = () => { while (prox < ctx.currentTime + 1.6) { compas(ctx, mus, cual++, prox); prox += T * 3; } }; pon(); reloj = setInterval(pon, 400);
    },
    pruebaVals: async () => { const c = new OfflineAudioContext(1, 22050 * 36, 22050), g = c.createGain(); g.gain.value = 2; g.connect(cadena(c)); for (let i = 0; i < 16; i++) compas(c, g, i, .1 + i * T * 3); return (await c.startRendering()).getChannelData(0); },
    oculta(h) { if (cancion?.sigue) h ? cancion.pause() : cancion.play().catch(() => {}); if (ctx && si) h ? ctx.suspend() : ctx.resume(); },
    prueba: async () => { const c = new OfflineAudioContext(1, 44100 * 4, 44100); grito(c, cadena(c), .1); return (await c.startRendering()).getChannelData(0); }
  };
})();
document.addEventListener('visibilitychange', () => SONIDO.oculta(document.hidden));
