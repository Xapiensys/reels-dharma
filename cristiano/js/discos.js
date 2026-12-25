// Playlists: cinco discos y un reproductor oficial de YouTube calzado en la pantalla de la laptop.
{
  const $ = i => document.getElementById(i), esc = s => encodeURIComponent(s);
  // [título, artista, video oficial, pista en Spotify, explícita]
  const LISTAS = [
    { t: 'Starboy', d: 'The Weeknd de noche, con luces rojas.', c: 'd1', l: [['Starboy', 'The Weeknd, Daft Punk', 'Rif-RTvmmss', '', 1], ['Blinding Lights', 'The Weeknd', 'fHI8X4OXluQ', ''], ['Save Your Tears', 'The Weeknd', 'u6lihZAcy4s', ''], ['Die For You', 'The Weeknd', 'QLCpqdqeoII', '']] },
    { t: 'Swim', d: 'Para flotar mirando el techo.', c: 'd2', l: [['Swim', 'Chase Atlantic', 'ykP640XEjSQ', '3M0lSi5WW79CXQamgSBIjx', 1], ['Softcore', 'The Neighbourhood', 'ggG9ySCChYw', '2K7xn816oNHJZ0aVqdQsha'], ['Sweater Weather', 'The Neighbourhood', 'Ao81ziiXHhs', '2QjOHCTQ1Jl3zawyYOpxh6'], ['Midnight City', 'M83', 'dX3k_QDnzHE', '6GyFP1nfCDB8lbD2bG0Hq9']] },
    { t: 'Luna', d: 'Tres de la mañana, luces apagadas.', c: 'd3', l: [['Space Song', 'Beach House', 'RBtlPT23PTM', '1ujxjsoNvh4XgS2fUNwkZ2'], ['After Dark', 'Mr.Kitty', 'Cl5Vkd4N03Q', '2LKOHdMsL0K9KwcPRlJK2v'], ['Resonance', 'HOME', '8GW6sLrK40k', '2NHkwSwm6C6eAX3z6xm7Uy'], ['Memory Reboot', 'VØJ, Narvent', 'wL8DVHuWI7Y', '1A7qPfbcyRVEdcZiwTFhZI']] },
    { t: 'Gótica', d: 'Velas, delineador negro y volumen alto.', c: 'd5', l: [['Bloody Mary', 'Lady Gaga', 'VFwmKL5OL-Q', ''], ['Bring Me To Life', 'Evanescence', '3YxaaGgTQYM', ''], ['Lovesong', 'The Cure', 'ks_qOI0lzho', ''], ['The Perfect Girl', 'Mareux', 'q7qdpyjHyNk', '']] },
    { t: 'Día de partido', d: 'Con la camiseta puesta desde temprano.', c: 'd4', l: [['Waka Waka', 'Shakira', 'pRpeEdMmmQ0', ''], ["Wavin' Flag", "K'naan", 'WTJSt4wP2ME', ''], ["Can't Hold Us", 'Macklemore, Ryan Lewis', '2zNSgSzhBfM', '3bidbhpOYeV4knp8AIu8Xn'], ['Believer', 'Imagine Dragons', '7wtfhZwyrcc', '']] }
  ];
  const pan = $('pantalla'), INTRO = [1, 0, 38]; // Swim entra en el 0:38
  // El reproductor es uno solo y se reutiliza: en iPhone un toque abre el sonido únicamente si el reproductor ya estaba cargado.
  let lista = INTRO[0], sonando = null, marco = null, estado = -1, vol = 80, espera = null, quiere = null, vigila = 0, baja = 0;
  $('discos').innerHTML = LISTAS.map((l, i) => `<button type="button" data-i="${i}" aria-pressed="false" class="${l.c}"><i class="cd" aria-hidden="true"></i><span>${l.t}</span></button>`).join('');
  const reposo = () => { const l = LISTAS[lista], b = document.createElement('button'); b.type = 'button'; b.className = `reposo ${l.c}`; b.setAttribute('aria-label', `Tocar la playlist ${l.t}`); b.innerHTML = `<i class="cd" aria-hidden="true"></i><b>${l.t}</b><span>Toca para empezar</span>`; b.onclick = () => lista === INTRO[0] ? tocar(...INTRO) : tocar(lista, 0); pan.querySelector('.reposo')?.remove(); pan.append(b); };
  function ver(i) {
    lista = i; const l = LISTAS[i]; for (const b of $('discos').children) b.setAttribute('aria-pressed', +b.dataset.i === i); $('listaT').textContent = l.t; $('listaD').textContent = l.d; $('playlists').dataset.disco = l.c;
    $('temas').innerHTML = l.l.map(([t, a, , sp, e], k) => `<li class="${sonando && sonando[0] === i && sonando[1] === k ? 'va' : ''}"><button type="button" data-k="${k}"><i class="barras" aria-hidden="true"><s></s><s></s><s></s></i><span><b>${t}${e ? '<em title="Letra explícita">E</em>' : ''}</b><small>${a}</small></span></button><a href="${sp ? 'https://open.spotify.com/track/' + sp : 'https://open.spotify.com/search/' + esc(t + ' ' + a.split(',')[0])}" target="_blank" rel="noopener" aria-label="${t} en Spotify">Spotify</a></li>`).join('');
    if (!sonando) reposo();
  }
  const manda = (func, args = []) => marco?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*'), avisa = n => document.dispatchEvent(new Event(n));
  function pon(v) { if (estado === v) return; estado = v; $('playlists').classList.toggle('suena', v === 1); if (v === 1) { clearTimeout(vigila); SONIDO.musica(false); if (!SONIDO.si) SONIDO.poner(true); } avisa('suena'); }
  function crear(id, s, solo) {
    marco?.remove(); marco = document.createElement('iframe'); marco.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; marco.referrerPolicy = 'strict-origin-when-cross-origin'; marco.title = 'Reproductor de YouTube';
    const o = /^https?:/.test(location.origin) ? '&origin=' + esc(location.origin) : ''; marco.src = `https://www.youtube.com/embed/${id}?autoplay=${+solo}&start=${s}&playsinline=1&rel=0&enablejsapi=1${o}`;
    const esta = marco; marco.onload = () => { let n = 0; const oye = setInterval(() => { if (marco !== esta || esta.oido || ++n > 60) return clearInterval(oye); esta.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1 }), '*'); }, 120); };
    pan.prepend(marco);
  }
  // Deja la canción cargada y en pausa, lista para sonar con el próximo toque
  function preparar(i, k, s = 0) { if (marco) return; espera = [i, k, s]; crear(LISTAS[i].l[k][2], s, false); ver(i); }
  const afuera = () => { if (!sonando || pan.querySelector('.afuera')) return; const l = document.createElement('a'); l.className = 'afuera'; l.href = `https://www.youtube.com/watch?v=${LISTAS[sonando[0]].l[sonando[1]][2]}`; l.target = '_blank'; l.rel = 'noopener'; l.textContent = 'Abrir en YouTube'; pan.append(l); };
  function tocar(i, k, s = 0) {
    const [t, a, id] = LISTAS[i].l[k], es = (x, y) => x && x[0] === i && x[1] === k && (y === undefined || x[2] === y), orden = es(sonando) && estado !== 1 && estado !== 0 || es(espera, s) ? ['playVideo'] : ['loadVideoById', [{ videoId: id, startSeconds: s }]];
    if (marco?.oido) { manda('unMute'); manda('setVolume', [vol]); manda(...orden); } else if (marco) quiere = orden; else crear(id, s, true);
    if (orden[0] !== 'playVideo' || espera) estado = -1; SONIDO.musica(false); marco.title = `${t}, de ${a}`; sonando = [i, k, s]; espera = null; pan.querySelector('.reposo')?.remove(); pan.querySelector('.afuera')?.remove(); ver(i);
    // Si no arranca: aviso para que un toque más lo encienda, y enlace directo si el sitio bloquea el reproductor
    clearTimeout(vigila); vigila = setTimeout(() => { if (estado === 1 || !sonando) return; avisa('trabado'); if (!marco?.oido) vigila = setTimeout(afuera, 2000); }, 5000);
  }
  addEventListener('message', e => {
    if (!marco || e.source !== marco.contentWindow || !/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return; let m; try { m = JSON.parse(e.data); } catch { return; }
    if (!marco.oido) { marco.oido = true; pan.querySelector('.afuera')?.remove(); for (const n of ['onStateChange', 'onError', 'onAutoplayBlocked']) manda('addEventListener', [n]); manda('setVolume', [vol]); if (quiere) { manda('unMute'); manda(...quiere); quiere = null; } avisa('discolisto'); }
    if (m.event === 'onAutoplayBlocked' && sonando) { clearTimeout(vigila); return avisa('trabado'); } if (m.event === 'onError' && sonando) return afuera();
    const s = m.event === 'onStateChange' ? m.info : m.info?.playerState; if (s == null || !sonando) return; pon(s);
    if (s === 0) { const [i, k] = sonando, n = (k + 1) % LISTAS[i].l.length, v = lista; tocar(i, n); if (v !== i) ver(v); }
  });
  const parar = () => { quiere = null; clearTimeout(vigila); if (!marco || !sonando) return; manda('pauseVideo'); pon(2); };
  // Cuando suena el siuuu, la canción baja y vuelve
  document.addEventListener('grito', () => { if (estado !== 1) return; clearInterval(baja); manda('setVolume', [vol * .18]); let n = 0; baja = setInterval(() => { if (++n < 9) return; const q = Math.min(1, (n - 8) / 5); manda('setVolume', [Math.round(vol * (.18 + .82 * q))]); if (q === 1) clearInterval(baja); }, 220); });
  $('discos').onclick = e => { const b = e.target.closest('button'); if (b) ver(+b.dataset.i); };
  $('temas').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = +b.dataset.k; if (estado === 1 && sonando?.[0] === lista && sonando[1] === k) parar(); else tocar(lista, k); };
  window.DISCOS = { tocar, preparar, parar, intro: () => tocar(...INTRO), cargar: () => preparar(...INTRO), sigue() { sonando ? tocar(...sonando) : tocar(...INTRO); }, get suena() { return estado === 1; }, get pausada() { return estado === 2; }, get tema() { if (!sonando) return null; const [i, k] = sonando, [t, artista] = LISTAS[i].l[k]; return { i, k, t, artista, c: LISTAS[i].c }; }, volumen(v) { vol = v; manda('setVolume', [v]); } };
  ver(lista);
}
