// Cristiano en 3D. Este archivo solo reparte órdenes: la figura vive en cuerpo.js y hay una imagen fija por pose mientras carga o si el equipo no tiene 3D.
window.FIGURA = (() => {
  const cajas = []; let motor = null;
  const arranca = () => motor ||= import('./cuerpo.js').then(m => m.vivo(cajas)).catch(e => console.warn('Sin 3D en vivo:', e?.message || e));
  function montar(el, inicial = 'quieto', gira = false, luz = 'dia') {
    const img = new Image(), foto = p => { img.src = `modelo/p-${p}.webp`; }; img.alt = ''; img.className = 'fija'; img.decoding = 'async'; el.append(img); foto(inicial);
    const s = { el, de: inicial, a: inicial, t0: null, ms: 0, vueltas: 0, fin: null, gira, luz }; cajas.push(s); el.classList.toggle('torna', gira); const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { io.disconnect(); arranca().then(m => m?.sigue()); } }, { rootMargin: '1400px' }); io.observe(el);
    return {
      ir(pose, ms = 420, vueltas = 0) {
        s.fin?.(); s.fin = null; if (s.t0 != null) s.de = s.a; s.a = pose; s.vueltas = vueltas; s.ms = ms; s.giro = 0; s.vel = 0; if (!el.classList.contains('listo')) { s.de = pose; s.vueltas = 0; }
        if (s.pide && el.classList.contains('listo')) { s.t0 = performance.now(); s.pide(); return new Promise(ok => { const f = setTimeout(ok, ms + 400); s.fin = () => { clearTimeout(f); foto(pose); ok(); }; }); }
        foto(pose); return new Promise(ok => setTimeout(ok, ms));
      }
    };
  }
  return { montar };
})();
