// Portada: foto 3D del lago con tres luces por separado (anochecer, flash y brillo de las piedras) que se mezclan en vivo.
{
  const caja = document.getElementById('noche'), cv = document.getElementById('lago'), boton = document.getElementById('flash');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)'), alta = () => innerWidth < innerHeight;
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform sampler2D A,F,B,D;uniform vec2 esc,des,cur,res;uniform float t,f,vivo,alta;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),q.x),q.y);}
  void main(){
    vec2 u=v*esc+des;u.y=1.-u.y;
    vec2 q=u;for(int i=0;i<3;i++){float d=texture2D(D,q).r;q=u+cur*(d-.42)*vec2(1.,-1.);}
    float d=texture2D(D,q).r;
    // viento en la hierba de adelante, ondas en el agua
    float cerca=smoothstep(.55,.85,d)*(1.-smoothstep(.93,.99,d)),agua=smoothstep(.035,.06,d)*(1.-smoothstep(.20,.27,d));
    q.x+=vivo*cerca*smoothstep(.72,1.,q.y)*(n(vec2(q.x*5.-t*.55,q.y*3.))-.5)*.010;
    q+=vivo*agua*vec2(sin(q.y*520.+t*1.6)*.0011,sin(q.y*300.-t*1.1+q.x*20.)*.0016);
    vec3 a=texture2D(A,q).rgb,g=texture2D(F,q).rgb,b=texture2D(B,q).rgb;a*=a;g*=g;b*=b;
    float s=clamp(cur.x*70.+.9*sin(t*.42)*vivo,-1.,1.);vec3 w=vec3(max(-s,0.),1.-abs(s),max(s,0.));
    float br=dot(b,w)+.35*b.g*vivo*(.5+.5*sin(t*3.+q.x*60.))+b.r*.25*vivo*(.5+.5*sin(t*2.3+q.x*43.+q.y*30.));
    vec3 c=a*.95*(1.-.3*f)+g*(.24+f*1.45)*vec3(1.,.93,.95)+vec3(.95,.93,1.)*br*(.55+f*2.4);
    // niebla baja que cruza el lago
    float ni=n(vec2(q.x*3.-t*.045,q.y*9.))*.6+n(vec2(q.x*7.+t*.03,q.y*18.))*.4,lejos=(1.-smoothstep(.05,.30,d))*smoothstep(alta>.5?.38:.30,alta>.5?.50:.46,q.y);
    c+=lejos*ni*vec3(.030,.026,.040)*(1.+f*2.);
    // estrellas
    float cielo=1.-smoothstep(.001,.012,d);vec2 e=floor(q*vec2(res.x/res.y,1.)*150.),z=fract(q*vec2(res.x/res.y,1.)*150.)-.5;float k=h(e);
    if(k>.978)c+=cielo*smoothstep(.34,.0,length(z-(vec2(h(e+3.),h(e+7.))-.5)*.5))*(.10+.24*h(e+9.))*(.65+.35*sin(t*(1.+k*3.)+k*90.)*vivo)*(1.-smoothstep(.02,.16,dot(a,vec3(.33))));
    c*=1.-smoothstep(.93,1.,q.y);
    // revelado: sombras vino, luces frías, viñeta y grano
    c=c*1.28/(1.+c*.42);c=c*c/(c+.035);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,.96);c+=vec3(.009,.002,.008)*(1.-smoothstep(0.,.35,l));c=mix(c,c*vec3(1.05,.96,1.05),.6);
    vec2 r=v-.5;c*=1.-dot(r,r)*.85;c=pow(max(c,0.),vec3(.4545));c+=(h(gl_FragCoord.xy+fract(t*7.)*97.)-.5)*.034;
    gl_FragColor=vec4(c,1.);}`;
  let gl, prog, U = {}, listo = false, lado = null, f = 0, tf = -9, sx = 0, sy = 0, mx = 0, my = 0, ini = performance.now();
  const DIM = { v: [1000, 1560], h: [1760, 1100] };
  const comp = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const imagen = u => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = u; });
  async function texturas() {
    const l = alta() ? 'v' : 'h'; if (l === lado) return; lado = l;
    const im = await Promise.all(['a', 'f', 'b', 'd'].map(k => imagen(`noche/${l}-${k}.webp`))); if (l !== lado) return;
    im.forEach((i, k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); });
    medir();
  }
  function medir() {
    const w = caja.clientWidth, hh = caja.clientHeight, r = Math.min(devicePixelRatio, w < 700 ? 2 : 1.5); cv.width = w * r; cv.height = hh * r; gl.viewport(0, 0, cv.width, cv.height);
    // en vertical la foto ocupa el 88 % de arriba para que entre el nombre completo; lo que falta abajo es negro
    const [iw, ih] = DIM[lado], e = Math.max(w / iw, hh / ih * (lado === 'v' ? .88 : 1)) * 1.035, ex = w / (iw * e), ey = hh / (ih * e);
    gl.uniform2f(U.esc, ex, ey); gl.uniform2f(U.des, (1 - ex) / 2, lado === 'v' ? .985 - ey : (1 - ey) * .8); gl.uniform2f(U.res, cv.width, cv.height); gl.uniform1f(U.alta, lado === 'v' ? 1 : 0); if (quieto.matches) pinta(0);
  }
  function pinta() {
    const t = (performance.now() - ini) / 1000, e = t - tf; f = quieto.matches ? .45 : e < 0 ? 0 : e < .07 ? 1.15 : Math.max(.0, 1.05 * Math.exp(-(e - .07) * 1.15));
    sx += (mx - sx) * .05; sy += (my - sy) * .05; const v = quieto.matches ? 0 : 1;
    gl.uniform2f(U.cur, v * (sx * .012 + Math.sin(t * .33) * .003), v * (sy * .006 + Math.sin(t * .27 + 1) * .002)); gl.uniform1f(U.t, t % 1000); gl.uniform1f(U.f, f); gl.uniform1f(U.vivo, v); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const disparar = (toque = true) => { if (!listo) return; tf = (performance.now() - ini) / 1000 + .02; if (toque) try { SONIDO.foco(); } catch {} if (quieto.matches) pinta(); };
  let id = 0, ve = false; const tic = () => { id = requestAnimationFrame(tic); pinta(); }, mirar = () => { const va = ve && !document.hidden && listo && !quieto.matches; if (va && !id) tic(); if (!va && id) { cancelAnimationFrame(id); id = 0; } };
  (async () => {
    gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return;
    prog = gl.createProgram(); gl.attachShader(prog, comp(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, comp(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    for (const k of ['A', 'F', 'B', 'D', 'esc', 'des', 'cur', 'res', 't', 'f', 'vivo', 'alta']) U[k] = gl.getUniformLocation(prog, k); 'AFBD'.split('').forEach((k, i) => gl.uniform1i(U[k], i));
    await texturas(); listo = true; caja.classList.add('viva'); pinta(); setTimeout(() => disparar(false), 700);
    new IntersectionObserver(e => { ve = e[0].isIntersecting; mirar(); }).observe(caja); document.addEventListener('visibilitychange', mirar); new ResizeObserver(() => { texturas().then(medir); }).observe(caja);
    caja.addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; });
    addEventListener('deviceorientation', e => { if (e.gamma == null) return; mx = Math.max(-1, Math.min(1, e.gamma / 28)); my = Math.max(-1, Math.min(1, (e.beta - 45) / 35)); });
    cv.addEventListener('click', () => disparar()); boton.onclick = () => disparar();
  })().catch(e => { console.warn('Sin escena viva, queda la foto:', e?.message || e); boton.hidden = true; });
}
