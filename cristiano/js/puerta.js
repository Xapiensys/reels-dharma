// Puerta de entrada: los ojos de Cristiano en strass por una ventana de murciélago, «CR7 × Xime», la carga y las dos formas de entrar.
{
  const R = document.documentElement, P = document.getElementById('puerta'), $ = s => P.querySelector(s);
  if (!R.classList.contains('cerrada')) P.remove(); else {
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, azar = (a, b) => a + Math.random() * (b - a), tope = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
    const cv = $('#gemas'), fx = $('#chispas'), c = fx.getContext('2d'), marca = $('.pLogo'), con = $('#entraS'), sin = $('#entraN'), cuenta = $('#cuenta'), linea = $('.pLinea i');
    let w = 0, h = 0, r = 1, mx = 0, my = 0, sx = 0, sy = 0, foco = 0, id = 0, ant = performance.now(), sale = 0, va = 0;
    history.scrollRestoration = 'manual'; scrollTo(0, 0);
    const tapar = v => { for (const e of document.body.children) if (e !== P && e.tagName !== 'SCRIPT') e.inert = v; }; document.addEventListener('DOMContentLoaded', () => { if (!sale) tapar(true); });

    /* --- Los ojos: cada piedra toma el tono de un punto de la foto. La foto no se mueve ni se deforma: solo cambia la luz. --- */
    const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); let U = null;
    const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
    const FS = `precision highp float;varying vec2 v;uniform sampler2D T;uniform vec2 res,luz;uniform float t,f,n;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    vec3 tono(float l){vec3 a=vec3(.045,.012,.030),b=vec3(.40,.055,.135),c=vec3(.93,.44,.52),d=vec3(1.,.93,.92);return l<.34?mix(a,b,l/.34):l<.70?mix(b,c,(l-.34)/.36):mix(c,d,(l-.70)/.30);}
    void main(){
      vec2 px=v*res;float s=res.x/n;vec2 g=px/s;g.y/=.866;float fy=floor(g.y);g.x+=mod(fy,2.)*.5;vec2 id=vec2(floor(g.x),fy),q=fract(g)-.5;q.y*=.866;
      vec2 ce=vec2(id.x+.5-mod(fy,2.)*.5,(fy+.5)*.866)*s/res;float l=texture2D(T,ce).r,L=texture2D(T,v).r;
      // sombra hacia las puntas del ala
      vec2 o=(v-vec2(.5,.47))*vec2(2.,2.);float vi=smoothstep(1.10,.42,length(o*vec2(1.,.72)));l*=vi;L*=vi;
      float k=h(id),k2=h(id+7.7),d=length(q),ra=.50*(.62+.38*smoothstep(0.,.55,l)),a=atan(q.y,q.x)+k*6.28;
      float ca=(floor(a/.7854)+.5)*.7854-k*6.28;vec3 nn=normalize(vec3(cos(ca),sin(ca),1.15));nn=mix(vec3(0.,0.,1.),nn,smoothstep(.40,.46,d/ra));
      vec3 li=normalize(vec3(luz.x*1.3+.25,luz.y*1.1-.75,.95));float dif=.50+.62*max(dot(nn,li),0.);
      vec3 col=tono(l)*dif*1.12;
      float gi=pow(max(0.,sin(t*(.5+k2*.9)+k*60.+luz.x*7.+luz.y*5.)),90.)*smoothstep(.10,.6,l);col+=vec3(1.,.90,.93)*gi*(1.-smoothstep(0.,ra,d))*1.1;
      float bo=smoothstep(ra,ra-1.6/s,d);vec3 base=tono(L)*.46;col=mix(base,col,bo);
      col+=(tono(min(1.,l*1.5))*.9+.25*l)*f*(.6+.4*k);
      gl_FragColor=vec4(pow(max(col,0.),vec3(.88)),1.);}`;
    const imagen = u => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = u; });
    const ojos = (async () => {
      const i = await imagen(cv.dataset.src); if (!gl) throw 0; const comp = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
      const g = gl.createProgram(); gl.attachShader(g, comp(gl.VERTEX_SHADER, VS)); gl.attachShader(g, comp(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(g); gl.useProgram(g); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const p = gl.getAttribLocation(g, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, i); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
      U = {}; for (const k of ['res', 'luz', 't', 'f', 'n']) U[k] = gl.getUniformLocation(g, k); medir(); pinta(0);
    })().catch(() => { cv.style.background = `url(${cv.dataset.src}) 50%/100% 100%`; cv.style.filter = 'sepia(1) hue-rotate(-48deg) saturate(2.4) brightness(.78)'; });
    function pinta(t) { if (!U) return; gl.uniform2f(U.res, cv.width, cv.height); gl.uniform2f(U.luz, sx, sy); gl.uniform1f(U.t, t); gl.uniform1f(U.f, foco); gl.uniform1f(U.n, w < 700 ? 118 : 138); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    function medir() { r = Math.min(devicePixelRatio, 2); w = innerWidth; h = innerHeight; fx.width = w * r; fx.height = h * r; if (U) { cv.width = cv.clientWidth * r; cv.height = cv.clientHeight * r; gl.viewport(0, 0, cv.width, cv.height); pinta(ant / 1000); } }

    /* --- Polvo rosado, rayo y bandada --- */
    const D = quieto ? [] : Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), v: azar(.006, .022), t: azar(.8, 2.6), f: azar(0, 6), z: azar(.4, 1) }));
    // El corte del rayo es el del 7 del logo: baja, retrocede y vuelve a bajar
    const EJE = [[.66, -.02], [.475, .43], [.585, .405], [.34, 1.02]];
    const RAMAS = [[[.56, .24], [.68, .33], [.66, .42], [.80, .55]], [[.50, .37], [.36, .31], [.33, .22], [.20, .16]], [[.47, .69], [.62, .78], [.60, .88]], [[.52, .56], [.34, .62], [.28, .74], [.14, .80]]];
    const trazo = (L, dx, gr, col, tem = 0) => { c.beginPath(); L.forEach(([x, y], i) => { const X = (x + dx) * w + (tem ? azar(-tem, tem) : 0), Y = y * h; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.lineWidth = gr; c.strokeStyle = col; c.stroke(); };
    let B = []; const bandada = n => { for (let i = 0; i < n; i++) { const cerca = i % 6 === 0; B.push({ a: azar(0, 6.28), k: cerca ? azar(.10, .42) : azar(.22, 1.05), n: -azar(.05, cerca ? .55 : .42), d: azar(.72, 1.2), s: cerca ? azar(46, 66) : azar(20, 38), f: azar(0, 6), fv: azar(14, 21), g: azar(-1, 1), lazo: i % 4 === 0, claro: i % 3 === 0 }); } };
    function cuadro(t) {
      id = requestAnimationFrame(cuadro); const dt = Math.min(sale ? .16 : .05, (t - ant) / 1000); ant = t; sx += (mx - sx) * Math.min(1, dt * 4); sy += (my - sy) * Math.min(1, dt * 4); P.style.setProperty('--px', sx.toFixed(4)); P.style.setProperty('--py', sy.toFixed(4)); foco *= Math.exp(-dt * (sale ? 5 : 2.4));
      c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, w, h);
      if (!sale || va < .3) for (const p of D) { p.y -= p.v * dt; if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); } const x = (p.x + Math.sin(t / 2600 * p.z + p.f) * .012 + sx * .012 * p.z) * w, y = p.y * h, o = (.35 + .65 * Math.sin(t / 900 + p.f) ** 2) * p.z * .8, g = c.createRadialGradient(x, y, 0, x, y, p.t * 3.4); g.addColorStop(0, `rgba(255,214,224,${o})`); g.addColorStop(.3, `rgba(242,154,168,${o * .45})`); g.addColorStop(1, 'rgba(242,154,168,0)'); c.fillStyle = g; c.fillRect(x - 12, y - 12, 24, 24); }
      if (!sale) return pinta(t / 1000);
      // Entrada: carga, rayo, la puerta se parte y salen volando
      va += dt; const g = va - .2;
      if (g < .1) pinta(t / 1000);
      const ab = g < .12 ? 0 : (tope((g - .12) / .95)) ** 2.3 * 1.25;
      if (g > 0 && !P.dataset.roto) { P.dataset.roto = 1; foco = 1.6; document.dispatchEvent(new Event('entra')); bandada(w < 700 ? 34 : 52); }
      if (g >= .12 && ab < 1.2) { const a = .004 + ab, izq = EJE.map(([x, y]) => `${((x - a) * 100).toFixed(2)}% ${y * 100}%`), der = EJE.map(([x, y]) => `${((x + a) * 100).toFixed(2)}% ${y * 100}%`); $('.pHoja').style.clipPath = `polygon(evenodd,0 -2%,100% -2%,100% 102%,0 102%,0 -2%,${izq.join()},${der.reverse().join()},${izq[0]},0 -2%)`; $('.pHoja').style.transform = `scale(${1 + ab * .42})`; } else if (ab >= 1.2) $('.pHoja').hidden = true;
      if (g > 0 && ab < 1.1) {
        c.globalCompositeOperation = 'lighter'; c.lineJoin = 'miter'; const o = tope(1.15 - ab), te = g < .22 ? 5 : 0; for (const d of ab ? [-ab - .004, ab + .004] : [0]) { trazo(EJE, d, 46, `rgba(242,90,130,${.13 * o})`, te); trazo(EJE, d, 20, `rgba(255,140,170,${.28 * o})`, te); trazo(EJE, d, 5, `rgba(255,236,242,${o})`, te); }
        if (g < .30) for (const q of RAMAS) { const v = 1 - g / .30; trazo(q, 0, 12, `rgba(255,130,165,${.30 * v})`, 4); trazo(q, 0, 2.2, `rgba(255,236,242,${v})`, 4); } c.globalCompositeOperation = 'source-over';
      }
      B = B.filter(b => { b.n += dt; if (b.n < 0) return true; const e = b.n / b.d; if (e >= 1) return false; const z = 1 - .945 * e ** .72, R2 = Math.hypot(w, h) * .082 * b.k, x = w * .5 + Math.cos(b.a) * R2 / z, y = h * .44 + Math.sin(b.a) * R2 / z + 30 * e, s = Math.min(b.s * .27 / z, Math.min(w, 900) * .36); b.f += b.fv * dt; BATS.dibuja(c, { x, y, s, vx: Math.cos(b.a) * b.k * 1.4, vy: -Math.sin(b.a) * b.k * .8 + .15, vz: .9, f: b.f, amp: 1, giro: b.g * .35, tono: 2.1, lazo: b.lazo, claro: b.claro, op: tope(b.n * 9) * tope((1 - e) * 5) }); return e < 1; });
      if (g > 0) { const bl = g < .05 ? g / .05 : Math.exp(-(g - .05) * 5.2); if (bl > .01) { c.fillStyle = `rgba(255,238,243,${.86 * bl})`; c.fillRect(0, 0, w, h); } }
      if (va > 3.2 || va > 1.6 && !B.length) fin();
    }
    function fin() { if (!P.isConnected) return; cancelAnimationFrame(id); removeEventListener('resize', medir); gl?.getExtension('WEBGL_lose_context')?.loseContext(); P.remove(); history.scrollRestoration = 'auto'; }

    /* --- Entrar --- */
    function entrar(sonido) {
      if (sale || !P.classList.contains('lista')) return; sale = 1; P.classList.add('sale'); tapar(false); setTimeout(fin, 4600);
      if (sonido) { DISCOS.volumen(100); espera(); DISCOS.intro(); SONIDO.poner(true); try { SONIDO.trueno(quieto ? 0 : .2); } catch {} } else SONIDO.poner(false); // Swim va primero: el toque tiene que llegarle directo al reproductor
      document.dispatchEvent(new Event('abierta'));
      R.classList.remove('cerrada'); R.classList.add('llega'); setTimeout(() => R.classList.remove('llega'), 3200); const m = document.getElementById('noche'); m.tabIndex = -1; m.focus({ preventScroll: true }); m.addEventListener('blur', () => m.removeAttribute('tabindex'), { once: true });
      if (quieto) { document.dispatchEvent(new Event('entra')); setTimeout(fin, 450); }
    }
    // Hay celulares que no dejan arrancar YouTube con sonido: ahí el próximo toque en la página lo enciende, y queda un botón a la vista
    function espera() {
      let aviso; const toque = e => { if (!e.target.closest?.('button,a,input,label,#pantalla')) DISCOS.sigue(); };
      const quita = () => { document.removeEventListener('click', toque); document.removeEventListener('trabado', trabado); document.removeEventListener('suena', pega); aviso?.remove(); };
      const pega = () => { if (!SONIDO.si) return quita(); if (!DISCOS.suena) return; quita(); document.dispatchEvent(new Event('compas')); };
      const trabado = () => {
        if (aviso || DISCOS.suena) return; document.addEventListener('click', toque); aviso = document.createElement('button'); aviso.type = 'button'; aviso.id = 'daleplay'; aviso.className = 'btn'; aviso.textContent = 'Dale play a Swim'; document.body.append(aviso); setTimeout(quita, 30000);
        aviso.onclick = () => { DISCOS.sigue(); setTimeout(() => { if (DISCOS.suena) return; quita(); document.getElementById('playlists').scrollIntoView({ behavior: 'smooth' }); }, 1500); }; // si ni así, a la laptop: ahí el play es de YouTube
      };
      document.addEventListener('suena', pega); document.addEventListener('trabado', trabado);
    }
    con.onclick = () => entrar(true); sin.onclick = () => entrar(false); addEventListener('keydown', function tecla(e) { if (sale) return removeEventListener('keydown', tecla); if (e.key === 'Escape') entrar(false); if (e.key === 'Enter' && document.activeElement === P) entrar(true); });
    P.addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }); addEventListener('deviceorientation', e => { if (sale || e.gamma == null) return; mx = tope(e.gamma / 28, -1, 1); my = tope((e.beta - 45) / 35, -1, 1); }); $('.pOjos').addEventListener('pointerdown', () => { foco = .9; });

    /* --- Carga real: imágenes de la puerta, letras, guiones y texturas de la portada --- */
    const avisa = (o, n) => new Promise(k => o.addEventListener(n, k, { once: true })), T = [ojos, ...[...P.querySelectorAll('img')].map(i => i.decode().catch(() => {})), document.fonts.ready, avisa(document, 'DOMContentLoaded'), avisa(document, 'portada'), avisa(document, 'portada'), Promise.race([avisa(document, 'discolisto'), new Promise(k => setTimeout(k, 4500))])]; document.addEventListener('DOMContentLoaded', () => DISCOS.cargar()); let hechos = 0, ve = 0; const t0 = performance.now(); let tp = t0; T.forEach(p => p.then(() => hechos++, () => hechos++));
    (function sube() {
      const s = (performance.now() - t0) / 1000, m = s > 7 ? 1 : Math.min(hechos / T.length, quieto ? 1 : s / 1.7); n = performance.now(); ve += (m - ve) * (1 - Math.exp(-(n - tp) / 110)); tp = n; if (m === 1 && ve > .99) ve = 1; cuenta.textContent = Math.round(ve * 100); linea.style.transform = `scaleX(${ve})`;
      if (ve < 1) return requestAnimationFrame(sube); P.classList.add('lista'); foco = .8; con.disabled = sin.disabled = false; if (document.activeElement === document.body) P.focus({ preventScroll: true });
    })();
    medir(); addEventListener('resize', medir); if (quieto) ojos.then(() => pinta(1)); else id = requestAnimationFrame(cuadro);
  }
}
