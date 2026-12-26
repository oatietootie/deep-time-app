// Everything that reacts to a tap: buttons that squash, bursts of fossil chips, shakes and floating words.
// iPhones don't let web apps vibrate, so every tap needs an answer you can see.
const FX = (() => {
  const layer = document.getElementById('fx'), app = document.getElementById('app'), still = matchMedia('(prefers-reduced-motion: reduce)');
  const BONE_PATH = 'M7.200 14.500a2.700 2.700 0 1 0-3 3.900 2.700 2.700 0 1 0 4.300 1.900l7.300-7.300a2.700 2.700 0 1 0 3.900-3 2.700 2.700 0 1 0-4.400-1.800Z';
  const SHAPES = ['polygon(20% 0,100% 30%,75% 100%,0 70%)', 'polygon(50% 0,100% 100%,0 80%)', 'polygon(0 20%,80% 0,100% 80%,30% 100%)'];
  const GOOD = ['#fbf3df', '#17130f', '#ffffff', '#1f7a36'], PARTY = ['#ffe04a', '#f05a3c', '#7fc64e', '#34b2c9', '#fbf3df', '#17130f'];
  let at = { x: 0, y: 0 };
  const mid = el => { const r = el.getBoundingClientRect(), a = app.getBoundingClientRect(); return { x: r.left + r.width / 2 - a.left, y: r.top + r.height / 2 - a.top }; };
  const put = (tag, cls, p, frames, time) => {
    const e = document.createElement(tag); e.className = cls; e.style.left = p.x + 'px'; e.style.top = p.y + 'px'; layer.append(e);
    const a = e.animate(frames, { fill: 'both', easing: 'cubic-bezier(.15,.7,.4,1)', ...time }); a.onfinish = a.oncancel = () => e.remove(); return e;
  };
  const chip = (i, color, p, frames, time, kind) => {
    const e = put('i', 'chip', p, frames, time), s = 12 + Math.random() * 12;
    if (kind === 'bubble') { e.style.cssText += `width:${s}px;height:${s}px;border-radius:50%;border:2px solid #fff`; return; }
    if (i % 3 === 0) { e.innerHTML = `<svg viewBox="0 0 24 24" width="36" height="36" fill="${color}"><path d="${BONE_PATH}"/></svg>`; return; }
    e.style.cssText += `width:${s}px;height:${s}px;background:${color};clip-path:${SHAPES[i % 3]}`;
  };
  const busy = () => still.matches || layer.childElementCount > 120;

  const fx = {
    mid,
    burst({ p = at, n = 10, colors = GOOD, far = 84, kind } = {}) {
      if (busy()) return; const turn = Math.random() * 6.3;
      for (let i = 0; i < n; i++) {
        const a = turn + i / n * 6.283, d = far * (.6 + Math.random() * .6), x = Math.cos(a) * d, y = Math.sin(a) * d, r = Math.random() * 400 - 200;
        chip(i, colors[i % colors.length], p, [{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: `translate(calc(-50% + ${x}px),calc(-50% + ${y}px)) rotate(${r}deg)`, opacity: 1, offset: .86 }, { transform: `translate(calc(-50% + ${x * 1.1}px),calc(-50% + ${y + (kind ? -34 : 26)}px)) rotate(${r * 1.3}deg) scale(.5)`, opacity: 0 }], { duration: 640 + Math.random() * 220 }, kind);
      }
    },
    ring(p = at, size = 1) { if (!busy()) put('i', 'ring', p, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: `translate(-50%,-50%) scale(${size})`, opacity: 0 }], { duration: 420 }); },
    say(text, cls = '', p = at) {
      const w = app.clientWidth, q = { x: Math.min(w - 64, Math.max(64, p.x)), y: Math.max(120, p.y - 26) }, up = still.matches ? 0 : 58;
      put('b', 'shout ' + cls, q, [{ transform: 'translate(-50%,-50%) scale(.5)', opacity: 0 }, { transform: `translate(-50%,calc(-50% - ${up * .5}px)) scale(1.12)`, opacity: 1, offset: .2 }, { transform: `translate(-50%,calc(-50% - ${up * .8}px))`, opacity: 1, offset: .7 }, { transform: `translate(-50%,calc(-50% - ${up}px))`, opacity: 0 }], { duration: cls === 'big-shout' ? 1100 : 800 }).textContent = text;
    },
    shake(el) { if (el && !still.matches) el.animate({ translate: ['0', '-9px', '8px', '-6px', '4px', '0'] }, { duration: 320 }); },
    flash() { put('i', 'flash', { x: 0, y: 0 }, [{ opacity: 1 }, { opacity: 0 }], { duration: 420 }); },
    pop(el) { if (el && !still.matches) el.animate({ scale: ['.72', '1.08', '1'] }, { duration: 230, easing: 'ease-out' }); },
    hop(el) { if (el && !still.matches) el.animate({ translate: ['0 0', '0 -16px', '0 0', '0 -5px', '0 0'] }, { duration: 520, easing: 'ease-out' }); },
    good(text) { fx.burst(); if (text) fx.say(text); },
    bad(el, text) { fx.shake(el); fx.flash(); if (text) fx.say(text, 'no'); },
    confetti() {
      if (still.matches) return; const w = app.clientWidth, h = app.clientHeight;
      for (let i = 0; i < 34; i++) { const x = Math.random() * w, dx = Math.random() * 120 - 60, r = Math.random() * 900 - 450; chip(i, PARTY[i % PARTY.length], { x, y: -20 }, [{ transform: 'translate(-50%,0) rotate(0)' }, { transform: `translate(${dx}px,${h + 60}px) rotate(${r}deg)` }], { duration: 1500 + Math.random() * 1100, delay: Math.random() * 350, easing: 'cubic-bezier(.3,.2,.7,1)' }); }
    },
    // A tapped animal jumps; one in water darts forward in a trail of bubbles.
    animal(g) {
      const wet = g.classList.contains('swim'); if (still.matches) return;
      g.animate(wet ? { translate: ['0 0', '-52px -10px', '16px 6px', '0 0'], rotate: ['0deg', '4deg', '-2deg', '0deg'] } : { translate: ['0 0', '0 -38px', '0 0', '0 -12px', '0 0'], rotate: ['0deg', '3deg', '0deg', '-1deg', '0deg'] }, { duration: wet ? 900 : 640, easing: 'ease-in-out' });
      fx.burst(wet ? { kind: 'bubble', n: 9 } : { n: 8, colors: ['#fbf3df', '#ffffff'], far: 60 });
    }
  };

  // Every button gives way under your finger and springs back.
  const held = new Map();
  document.addEventListener('pointerdown', e => {
    const a = app.getBoundingClientRect(); at = { x: e.clientX - a.left, y: e.clientY - a.top };
    if (e.target.closest('#play') && !e.target.closest('.calm')) fx.ring();
    const b = e.target.closest('button'); if (!b || b.disabled || still.matches || b.matches('.time, .fill, .calm *')) return;
    const s = b.offsetWidth > 150 ? .95 : .87; held.set(e.pointerId, [b, b.animate({ scale: ['1', String(s)] }, { duration: 70, fill: 'forwards' }), s]);
  }, true);
  const release = e => { const h = held.get(e.pointerId); if (!h) return; held.delete(e.pointerId); h[1].cancel(); h[0].animate({ scale: [String(h[2]), '1.05', '1'] }, { duration: 260, easing: 'ease-out' }); };
  document.addEventListener('pointerup', release, true); document.addEventListener('pointercancel', release, true);
  // Keyboard and assistive-tech presses have no position, so effects start from the button itself.
  document.addEventListener('click', e => { if (!e.detail && e.target.closest('button')) at = mid(e.target.closest('button')); }, true);
  return fx;
})();
