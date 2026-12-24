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
  const pan = $('pantalla'); let lista = 0, sonando = null, marco = null, estado = -1, vol = 80;
  $('discos').innerHTML = LISTAS.map((l, i) => `<button type="button" data-i="${i}" aria-pressed="false" class="${l.c}"><i class="cd" aria-hidden="true"></i><span>${l.t}</span></button>`).join('');
  const reposo = () => { const l = LISTAS[lista]; pan.innerHTML = `<button type="button" class="reposo ${l.c}" aria-label="Tocar la playlist ${l.t}"><i class="cd" aria-hidden="true"></i><b>${l.t}</b><span>Toca para empezar</span></button>`; pan.firstChild.onclick = () => tocar(lista, 0); };
  function ver(i) {
    lista = i; const l = LISTAS[i]; for (const b of $('discos').children) b.setAttribute('aria-pressed', +b.dataset.i === i); $('listaT').textContent = l.t; $('listaD').textContent = l.d; $('playlists').dataset.disco = l.c;
    $('temas').innerHTML = l.l.map(([t, a, , sp, e], k) => `<li class="${sonando && sonando[0] === i && sonando[1] === k ? 'va' : ''}"><button type="button" data-k="${k}"><i class="barras" aria-hidden="true"><s></s><s></s><s></s></i><span><b>${t}${e ? '<em title="Letra explícita">E</em>' : ''}</b><small>${a}</small></span></button><a href="${sp ? 'https://open.spotify.com/track/' + sp : 'https://open.spotify.com/search/' + esc(t + ' ' + a.split(',')[0])}" target="_blank" rel="noopener" aria-label="${t} en Spotify">Spotify</a></li>`).join('');
    if (!marco) reposo();
  }
  const manda = (func, args = []) => marco?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
  function pon(v) { if (estado === v) return; estado = v; $('playlists').classList.toggle('suena', v === 1); if (v === 1) { SONIDO.musica(false); if (!SONIDO.si) SONIDO.poner(true); } document.dispatchEvent(new Event('suena')); }
  function tocar(i, k) {
    const [t, a, id] = LISTAS[i].l[k]; sonando = [i, k]; SONIDO.musica(false); estado = -1;
    pan.innerHTML = ''; marco = document.createElement('iframe'); marco.title = `${t}, de ${a}`; marco.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; marco.referrerPolicy = 'strict-origin-when-cross-origin';
    const o = /^https?:/.test(location.origin) ? '&origin=' + esc(location.origin) : ''; marco.src = `https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1&rel=0&enablejsapi=1${o}`;
    const esta = marco; let oye = 0; marco.onload = () => { let n = 0; oye = setInterval(() => { if (marco !== esta || ++n > 40) return clearInterval(oye); esta.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1 }), '*'); }, 250); };
    pan.append(marco); ver(i);
    // Si el sitio que muestra la página bloquea el reproductor, queda el enlace directo
    setTimeout(() => { if (marco === esta && !esta.oido) { const l = document.createElement('a'); l.className = 'afuera'; l.href = `https://www.youtube.com/watch?v=${id}`; l.target = '_blank'; l.rel = 'noopener'; l.textContent = 'Abrir en YouTube'; pan.append(l); } }, 7000);
  }
  addEventListener('message', e => {
    if (!marco || e.source !== marco.contentWindow || !/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return; let m; try { m = JSON.parse(e.data); } catch { return; }
    if (!marco.oido) { marco.oido = true; pan.querySelector('.afuera')?.remove(); manda('setVolume', [vol]); } const s = m.event === 'onStateChange' ? m.info : m.info?.playerState; if (s == null) return; pon(s);
    if (s === 0 && sonando) { const [i, k] = sonando, n = (k + 1) % LISTAS[i].l.length; sonando = null; const v = lista; tocar(i, n); if (v !== i) ver(v); }
  });
  $('discos').onclick = e => { const b = e.target.closest('button'); if (b) ver(+b.dataset.i); };
  $('temas').onclick = e => { const b = e.target.closest('button'); if (b) tocar(lista, +b.dataset.k); };
  window.DISCOS = { tocar, get suena() { return estado === 1; }, get tema() { if (!sonando) return null; const [i, k] = sonando, [t, artista] = LISTAS[i].l[k]; return { i, k, t, artista, c: LISTAS[i].c }; }, parar() { if (!marco) return; marco.remove(); marco = null; sonando = null; pon(-1); ver(lista); }, volumen(v) { vol = v; manda('setVolume', [v]); } };
  ver(0);
}
