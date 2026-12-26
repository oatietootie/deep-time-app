// The two slower games: Sudoku and chess puzzles. They add themselves to GAMES, so they get levels, scores and charts like the rest.

// A soft wash of light that travels across squares, one after another.
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)');
const glow = (els, color, gap = 26) => els.forEach((e, i) => e.animate(calmMotion.matches ? [{ backgroundColor: color }, {}] : [{ backgroundColor: color, scale: '.95' }, { backgroundColor: color, scale: '1.07', offset: .35 }, { scale: '1' }], { duration: 560, delay: i * gap, easing: 'ease-out' }));
const chord = (...notes) => notes.forEach((f, i) => setTimeout(() => beep(f, .16), i * 70));

// Sudoku -------------------------------------------------------------------------------------
const UNITS = [...range(9).map(r => range(9).map(c => r * 9 + c)), ...range(9).map(c => range(9).map(r => r * 9 + c)), ...range(9).map(b => range(9).map(k => (Math.floor(b / 3) * 3 + Math.floor(k / 3)) * 9 + b % 3 * 3 + k % 3))];
const UNIT_NAMES = ['row', 'column', 'box'];
const HOMES = range(81).map(i => UNITS.map((u, n) => u.includes(i) ? n : -1).filter(n => n >= 0));
const PEERS = range(81).map(i => [...new Set(HOMES[i].flatMap(n => UNITS[n]))].filter(j => j !== i));
const bits = m => { let n = 0; while (m) { m &= m - 1; n++; } return n; };
const CLUES = [46, 43, 41, 39, 37, 35, 33, 31, 29, 27], MINUTES = [10, 11, 12, 13, 14, 16, 18, 20, 22, 25];
const choices = g => g.map((v, i) => v ? 0 : PEERS[i].reduce((m, j) => g[j] ? m & ~(1 << g[j]) : m, 1022));

// The next number you could work out without guessing, and why.
function nextStep(g, cand = choices(g)) {
  for (let i = 0; i < 81; i++) if (!g[i] && bits(cand[i]) === 1) return { i, d: Math.log2(cand[i]), why: d => `Only ${d} fits here` };
  for (let n = 26; n >= 0; n--) for (let d = 1; d < 10; d++) { let at = -1, many = 0; for (const i of UNITS[n]) if (cand[i] >> d & 1) { at = i; many++; } if (many === 1) return { i: at, d, why: d => `${d} can’t go anywhere else in this ${UNIT_NAMES[Math.floor(n / 9)]}` }; }
  return null;
}
// Rules out numbers using pairs and lines. Only harder levels need this.
function ruleOut(g, cand) {
  let did = false; const strike = (i, m) => { if (cand[i] & m) { cand[i] &= ~m; did = true; } };
  for (const [n, u] of UNITS.entries()) {
    for (let d = 1; d < 10; d++) { const at = u.filter(i => cand[i] >> d & 1); if (at.length < 2 || at.length > 3) continue; for (const h of HOMES[at[0]]) if (h !== n && at.every(i => HOMES[i].includes(h))) UNITS[h].forEach(i => { if (!at.includes(i)) strike(i, 1 << d); }); }
    const open = u.filter(i => cand[i]);
    for (const a of open) if (bits(cand[a]) === 2) { const b = open.find(j => j > a && cand[j] === cand[a]); if (b != null) { const m = cand[a]; open.forEach(i => { if (i !== a && i !== b) strike(i, m); }); } }
    for (let d = 1; d < 9; d++) for (let e = d + 1; e < 10; e++) { const D = u.filter(i => cand[i] >> d & 1), E = u.filter(i => cand[i] >> e & 1); if (D.length === 2 && E.length === 2 && D[0] === E[0] && D[1] === E[1]) D.forEach(i => strike(i, 1022 & ~(1 << d | 1 << e))); }
    if (did) return true;
  }
  return did;
}
// Solves a puzzle by reasoning alone. A puzzle that passes has exactly one answer and never needs a guess.
function reason(p, tricks) {
  const g = [...p], cand = choices(g); let hard = 0, left = g.filter(v => !v).length;
  while (left) { const s = nextStep(g, cand); if (s) { g[s.i] = s.d; cand[s.i] = 0; PEERS[s.i].forEach(j => { cand[j] &= ~(1 << s.d); }); left--; } else if (tricks && ruleOut(g, cand)) hard++; else return null; }
  return { g, hard };
}
function fullGrid() {
  const g = Array(81).fill(0);
  const go = () => { const cand = choices(g); let at = -1, few = 10; for (let i = 0; i < 81; i++) if (!g[i]) { const n = bits(cand[i]); if (n < few) { few = n; at = i; } } if (at < 0) return true; for (const d of shuffle(range(9))) if (cand[at] >> d + 1 & 1) { g[at] = d + 1; if (go()) return true; g[at] = 0; } return false; };
  go(); return g;
}
function newSudoku(L) {
  const aim = CLUES[L - 1], tricks = L > 6, t0 = performance.now(); let best = null;
  do {
    const answer = fullGrid(), p = [...answer]; let left = 81, hard = 0;
    // Numbers come out in opposite pairs, which gives the grid its balanced look.
    for (const i of shuffle(range(41))) { if (left <= aim) break; const j = 80 - i, was = [p[i], p[j]]; p[i] = p[j] = 0; const r = reason(p, tricks); if (r) { left = p.filter(Boolean).length; hard = r.hard; } else [p[i], p[j]] = was; }
    const score = Math.max(0, left - aim - 1) + (tricks && !hard ? 3 : 0); if (!best || score < best.score) best = { p, answer, score };
  } while (best.score && performance.now() - t0 < 350);
  return best;
}
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

GAMES.push({ id: 'sudoku', name: 'Sudoku', skill: 'Puzzles', c: '#c9b8f0', art: 'archelon', unit: 'min', better: 'low',
  how: 'Fill the grid so every row, column and box has each number from 1 to 9. A wrong number adds 30 seconds. You can stop and carry on later.',
  kept: () => state.keep.sudoku && state.keep.sudoku.L === levelOf('sudoku'), drop: () => { delete state.keep.sudoku; save(); },
  run(el, api) {
    if (!this.kept()) { const n = newSudoku(api.L); state.keep.sudoku = { L: api.L, p: n.p.join(''), a: n.answer.join(''), g: n.p, n: Array(81).fill(0), t: 0, miss: 0 }; save(); }
    const k = state.keep.sudoku, g = k.g, right = i => g[i] === +k.a[i], INK = ['#ffd84a', '#8fdc5a', '#e2604a']; let sel = -1, notes = false, done = false;
    el.innerHTML = `<div class="sud calm">${range(81).map(i => `<button class="${k.p[i] !== '0' ? 'given' : ''}"></button>`).join('')}</div><p class="sub" role="status">Tap a square, then a number</p><div class="nums">${range(9).map(d => `<button data-d="${d + 1}">${d + 1}<small></small></button>`).join('')}</div><div class="tools"><button data-t="notes" aria-pressed="false">Notes</button><button data-t="rub">Rub out</button><button data-t="hint">Hint</button></div>`;
    const cells = $$(el, '.sud button'), keys = $$(el, '[data-d]'), sub = el.querySelector('.sub'), say = t => { sub.textContent = t; };
    const time = () => api.hud(clock(k.t));
    const paint = () => {
      const v = sel >= 0 ? g[sel] : 0;
      cells.forEach((c, i) => {
        const wrong = g[i] && !right(i), html = g[i] ? g[i] : k.n[i] ? `<i>${range(9).map(d => `<b>${k.n[i] >> d + 1 & 1 ? d + 1 : ''}</b>`).join('')}</i>` : '';
        if (c.dataset.h !== String(html)) { c.innerHTML = html; c.dataset.h = html; }
        c.classList.toggle('sel', i === sel); c.classList.toggle('near', sel >= 0 && i !== sel && PEERS[sel].includes(i)); c.classList.toggle('same', !!v && i !== sel && g[i] === v); c.classList.toggle('wrong', !!wrong);
        c.setAttribute('aria-label', `Row ${Math.floor(i / 9) + 1}, column ${i % 9 + 1}, ${g[i] ? `${g[i]}${wrong ? ', wrong' : ''}` : k.n[i] ? `notes ${range(9).filter(d => k.n[i] >> d + 1 & 1).map(d => d + 1).join(', ')}` : 'empty'}`);
      });
      keys.forEach((b, d) => { const n = 9 - g.filter((x, i) => x === d + 1 && right(i)).length; b.disabled = !n; b.lastChild.textContent = n || ''; b.setAttribute('aria-label', `${d + 1}, ${n} left`); });
    };
    // Finished rows, columns and boxes light up outwards from the number you just placed.
    const place = (i, d) => {
      g[i] = d; k.n[i] = 0; PEERS[i].forEach(j => { k.n[j] &= ~(1 << d); }); haptic('light'); beep(330 + d * 24, .07);
      const far = j => Math.hypot(Math.floor(i / 9) - Math.floor(j / 9), i % 9 - j % 9), full = HOMES[i].filter(n => UNITS[n].every(right)), all = g.every((_, j) => right(j));
      paint(); FX.pop(cells[i]);
      if (all) { done = true; delete state.keep.sudoku; save(); say('Solved'); range(81).sort((a, b) => far(a) - far(b)).forEach(j => { const ms = far(j) * 75; api.later(() => glow([cells[j]], INK[Math.round(far(j)) % 2]), ms); }); chord(392, 523, 659, 784); haptic('success'); return api.endSoon(1700, Math.max(.1, +(k.t / 60).toFixed(1)), k.miss ? `${k.miss} wrong ${k.miss === 1 ? 'number' : 'numbers'} along the way.` : 'Not a single wrong number.'); }
      if (full.length) { glow([...new Set(full.flatMap(n => UNITS[n]))].sort((a, b) => far(a) - far(b)).map(j => cells[j]), INK[1]); chord(523, 659); } else glow([cells[i]], INK[1]);
      save();
    };
    const enter = d => {
      if (done) return; if (sel < 0) return say('Pick a square first'); if (right(sel)) return say('That one’s already filled in');
      if (notes) { g[sel] = 0; k.n[sel] ^= 1 << d; api.tick(); paint(); return save(); }
      if (g[sel] === d) return; if (d === +k.a[sel]) { say(''); return place(sel, d); }
      g[sel] = d; k.miss++; k.t += 30; time(); paint(); save(); haptic('error'); beep(170, .12); glow([cells[sel]], INK[2]); FX.shake(cells[sel]); FX.say('+30 s', 'no', FX.mid(cells[sel])); say('Not that one');
    };
    cells.forEach((c, i) => press(c, () => { if (done) return; sel = i; haptic('light'); if (g[i]) say(''); paint(); }));
    keys.forEach(b => press(b, () => { if (!b.disabled) enter(+b.dataset.d); }));
    $$(el, '[data-t]').forEach(b => press(b, () => {
      if (done) return; const t = b.dataset.t;
      if (t === 'notes') { notes = !notes; b.setAttribute('aria-pressed', notes); api.tick(); say(notes ? 'Notes on: jot down what could fit' : 'Notes off'); }
      if (t === 'rub') { if (sel < 0 || right(sel)) return say('Pick a square you want to clear'); g[sel] = 0; k.n[sel] = 0; api.tick(); paint(); save(); }
      if (t === 'hint') { const known = g.map((v, i) => right(i) ? v : 0), s = nextStep(known), i = s ? s.i : sel >= 0 && !right(sel) ? sel : known.indexOf(0), d = +k.a[i]; sel = i; k.t += 60; time(); FX.say('+1 min', 'no'); place(i, d); if (!done) say(s ? s.why(d) : `This one is ${d}`); }
    }));
    paint(); time(); if (k.t) say('Welcome back. Carry on where you left off');
    api.every(1000, () => { if (document.hidden || done) return; k.t++; time(); if (k.t % 5 === 0) save(); });
  } });

// Chess ---------------------------------------------------------------------------------------
// Squares count from 0 (a8) to 63 (h1). White pieces are capitals. s = { b: board, w: White to move, c: castling left, e: en passant square }.
const Chess = (() => {
  const isW = p => p < 'a', on = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
  const JUMP = { n: [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]], b: [[-1, -1], [-1, 1], [1, -1], [1, 1]], r: [[-1, 0], [1, 0], [0, -1], [0, 1]] }; JUMP.q = JUMP.k = [...JUMP.b, ...JUMP.r];
  const read = fen => { const [rows, w, c, e] = fen.split(' '), b = []; for (const x of rows.replace(/\//g, '')) if (x > '0' && x < '9') for (let i = 0; i < +x; i++) b.push(''); else b.push(x); return { b, w: w === 'w', c: c || '-', e: e && e !== '-' ? sq(e) : -1 }; };
  const sq = t => (8 - +t[1]) * 8 + t.charCodeAt(0) - 97, name = i => 'abcdefgh'[i % 8] + (8 - Math.floor(i / 8));
  // Is this square attacked by that side?
  const hit = (b, i, byW) => {
    const r = i >> 3, c = i & 7, is = (y, x, p) => on(y, x) && b[y * 8 + x] === (byW ? p.toUpperCase() : p), d = byW ? 1 : -1;
    if (is(r + d, c - 1, 'p') || is(r + d, c + 1, 'p') || JUMP.n.some(([y, x]) => is(r + y, c + x, 'n')) || JUMP.k.some(([y, x]) => is(r + y, c + x, 'k'))) return true;
    for (const t of ['b', 'r']) for (const [y, x] of JUMP[t]) for (let a = r + y, z = c + x; on(a, z); a += y, z += x) { const p = b[a * 8 + z]; if (!p) continue; if (isW(p) === byW && (p.toLowerCase() === t || p.toLowerCase() === 'q')) return true; break; }
    return false;
  };
  const king = (s, w = s.w) => s.b.indexOf(w ? 'K' : 'k'), check = s => hit(s.b, king(s), !s.w);
  const move = (s, [f, t, up]) => {
    const b = [...s.b], p = b[f], k = p.toLowerCase(); b[f] = ''; b[t] = k === 'p' && (t < 8 || t > 55) ? (s.w ? (up || 'q').toUpperCase() : up || 'q') : p;
    if (k === 'p' && t === s.e) b[t + (s.w ? 8 : -8)] = ''; if (k === 'k' && Math.abs(t - f) === 2) { const a = t > f ? f + 3 : f - 4; b[(f + t) / 2] = b[a]; b[a] = ''; }
    let c = s.c; if (k === 'k') c = c.replace(s.w ? /[KQ]/g : /[kq]/g, ''); for (const [i, x] of [[63, 'K'], [56, 'Q'], [7, 'k'], [0, 'q']]) if (f === i || t === i) c = c.replace(x, '');
    return { b, w: !s.w, c, e: k === 'p' && Math.abs(t - f) === 16 ? (f + t) / 2 : -1 };
  };
  const moves = s => {
    const out = []; s.b.forEach((p, f) => {
      if (!p || isW(p) !== s.w) return; const k = p.toLowerCase(), r = f >> 3, c = f & 7, add = t => out.push([f, t]);
      if (k === 'p') {
        const d = s.w ? -1 : 1, go = t => { if (t < 8 || t > 55) for (const u of 'qrbn') out.push([f, t, u]); else add(t); };
        if (!s.b[f + d * 8]) { go(f + d * 8); if (r === (s.w ? 6 : 1) && !s.b[f + d * 16]) add(f + d * 16); }
        for (const x of [-1, 1]) if (on(r + d, c + x)) { const t = (r + d) * 8 + c + x; if (s.b[t] ? isW(s.b[t]) !== s.w : t === s.e) go(t); }
      } else for (const [y, x] of JUMP[k]) for (let a = r + y, z = c + x; on(a, z); a += y, z += x) { const t = a * 8 + z, q = s.b[t]; if (!q || isW(q) !== s.w) add(t); if (q || k === 'n' || k === 'k') break; }
      if (k === 'k') { const [K, Q] = s.w ? 'KQ' : 'kq', free = l => l.every(i => !s.b[i]), safe = l => l.every(i => !hit(s.b, i, !s.w)); if (s.c.includes(K) && free([f + 1, f + 2]) && safe([f, f + 1, f + 2])) add(f + 2); if (s.c.includes(Q) && free([f - 1, f - 2, f - 3]) && safe([f, f - 1, f - 2])) add(f - 2); }
    });
    return out.filter(m => { const n = move(s, m); return !hit(n.b, king(n, s.w), !s.w); });
  };
  const uci = t => [sq(t), sq(t.slice(2)), t[4]].slice(0, t[4] ? 3 : 2);
  return { read, moves, move, check, king, uci, sq, name, isW, mate: s => check(s) && !moves(s).length };
})();

const MEN = {
  p: '<path d="M22.5 8a5.600 5.600 0 0 1 3.900 9.600c2.700 1.300 4.500 3.800 4.500 6.700 0 2-.8 3.800-2.100 5.200 3.900 1.700 6.300 5 6.700 9.500h-26c.4-4.500 2.800-7.800 6.700-9.500a7.600 7.600 0 0 1-2.100-5.200c0-2.900 1.800-5.400 4.500-6.700A5.600 5.600 0 0 1 22.500 8Z"/>',
  r: '<path d="M9.500 39v-5h3.500l1.300-14.500L10 16V7.500h5.200V11h4.700V7.500h5.200V11h4.700V7.500H35V16l-4.300 3.500L32 34h3.500v5Z"/><path class="ln" d="M14.500 19.500h16M13.500 34h18"/>',
  n: '<path d="M12 39c-.3-8.500 8.300-10.500 8.300-17.500-2.600 1.800-5.300 1.900-7 4.300-1.300 1.700-3.700 1.500-4.900.1-1.300-1.500-1.300-3.500-.2-5.200l4.300-7.200c.2-2 .8-3.500 1.900-4.700L14 4.800l5.300 2.600C28.800 6.800 36.500 14.500 36.500 27c0 5-.6 8.500-1.300 12Z"/><circle class="dot" cx="17.300" cy="13.800" r="1.700"/><path class="ln" d="M26 12.500c3.600 3 5.500 8 5.300 14.500"/>',
  b: '<path d="M22.500 4.800a3.100 3.100 0 0 1 2.300 5.200c4.400 3 7.900 8 7.900 12.900 0 3-1.500 5.500-3.900 7.100l1.400 4h5.800v5H9v-5h5.800l1.400-4c-2.400-1.600-3.900-4.100-3.900-7.100 0-4.900 3.500-9.900 7.900-12.900a3.100 3.100 0 0 1 2.300-5.200Z"/><path class="ln" d="M22.500 16v8.500M18.200 20h8.600M16.200 30h12.600"/>',
  q: '<path d="m7 13.500 6 11.500 1.300-15.500 5.400 14L22.500 7.500l2.800 16 5.400-14L32 25l6-11.500-4.200 19.500 1 6H10.200l1-6Z"/><circle cx="7" cy="12.500" r="2.600"/><circle cx="14.300" cy="8.500" r="2.600"/><circle cx="22.500" cy="6.500" r="2.600"/><circle cx="30.700" cy="8.500" r="2.600"/><circle cx="38" cy="12.500" r="2.600"/><path class="ln" d="M12.500 33h20"/>',
  k: '<path d="M20.700 3.500h3.600v2.700H27v3.500h-2.700v2.600c2.600.6 3.800 2.900 3.300 5.700 3.100-3.300 9.700-2.600 10.700 2.700.8 4.300-2.500 7.800-4.800 10.300l1 8H10.500l1-8c-2.300-2.500-5.600-6-4.800-10.300 1-5.300 7.600-6 10.700-2.700-.5-2.800.7-5.100 3.300-5.700V9.700H18V6.200h2.700Z"/><path class="ln" d="M22.500 18v12M12 32.500h21"/>'
};
const MAN_NAMES = { p: 'pawn', r: 'rook', n: 'knight', b: 'bishop', q: 'queen', k: 'king' };
const man = p => `<svg viewBox="0 0 45 45" class="${Chess.isW(p) ? 'wh' : 'bk'}">${MEN[p.toLowerCase()]}</svg>`;
// What to say about the idea behind a puzzle once it's solved.
const IDEAS = { smotheredMate: 'A smothered mate: the king was boxed in by its own pieces.', backRankMate: 'A back-rank mate: the king was trapped behind its own pawns.', doubleCheck: 'A double check: two pieces attacked the king at once.', fork: 'A fork: one piece attacked two at once.', skewer: 'A skewer: the big piece had to move, and lost what was behind it.', pin: 'A pin: a piece couldn’t move without losing something bigger.', discoveredAttack: 'A discovered attack: moving one piece let another strike.', trappedPiece: 'A trapped piece: it had nowhere safe to go.', deflection: 'A deflection: a defender was dragged away from its job.', attraction: 'An attraction: a piece was lured onto a bad square.', capturingDefender: 'You took the piece that was guarding the other.', intermezzo: 'An in-between move, before the one they expected.', promotion: 'A pawn made it all the way across.', hangingPiece: 'A piece had been left with no guard.', sacrifice: 'You gave something up to win more back.', kingsideAttack: 'An attack on the castled king.', exposedKing: 'The king had too little cover.' };

GAMES.push({ id: 'chess', name: 'Chess puzzles', skill: 'Puzzles', c: '#9cc4ec', art: 'edmontosaurus', unit: 'of 5', better: 'high',
  how: 'Five moments from real games. Find the winning move each time. Tap or drag a piece, and it only counts if you get there with no slips or hints.',
  run(el, api) {
    // Ones you haven't seen come first. When a level runs out, it starts again.
    const all = CHESS[api.L - 1].split('\n'), tag = n => `${api.L}:${n}`; let fresh = range(all.length).filter(n => !state.chess.includes(tag(n)));
    if (fresh.length < 5) { state.chess = state.chess.filter(t => !t.startsWith(`${api.L}:`)); fresh = range(all.length); }
    const set = shuffle(fresh).slice(0, 5), marks = []; let i = 0, score = 0;
    const GO = '#8fdc5a', NO = '#e2604a', HINT = '#ffd84a';
    const round = () => {
      const [fen, line, idea] = all[set[i]].split(';'), steps = line.split(' ').map(Chess.uci); let s = Chess.read(fen), at = 0, live = false, clean = true, sel = -1, can = [], help = 0; const flip = s.w, view = q => flip ? 63 - q : q, mine = !s.w, side = mine ? 'White' : 'Black', much = steps.length / 2;
      api.hud(`${i + 1} of 5`); state.chess.push(tag(set[i])); save();
      el.innerHTML = `<p class="sub" role="status">&nbsp;</p><div class="chess calm" role="group" aria-label="Chess board">${range(64).map(v => `<button class="${(v >> 3) + v & 1 ? 'dk' : 'lt'}" data-q="${view(v)}"></button>`).join('')}<div class="men"></div></div><div class="under"><div class="tries">${range(5).map(k => `<i class="${marks[k] ? 'on' : marks[k] === false ? 'off' : ''}"></i>`).join('')}</div><button class="hint">Hint</button></div>`;
      const board = el.querySelector('.chess'), men = el.querySelector('.men'), sub = el.querySelector('.sub'), say = t => { sub.textContent = t; }, sqs = []; $$(board, '[data-q]').forEach(b => { sqs[+b.dataset.q] = b; });
      const spot = (e, q, lift) => { const v = view(q); e.style.transform = `translate(${(v & 7) * 100}%,${(v >> 3) * 100}%)${lift ? ' scale(1.12)' : ''}`; }, at2 = {};
      s.b.forEach((p, q) => { if (!p) return; const e = document.createElement('span'); e.innerHTML = man(p); men.append(e); spot(e, q); at2[q] = e; });
      const label = () => { sqs.forEach((b, q) => { const p = s.b[q]; b.setAttribute('aria-label', `${Chess.name(q)}${p ? `, ${Chess.isW(p) ? 'White' : 'Black'} ${MAN_NAMES[p.toLowerCase()]}` : ''}${can.includes(q) ? ', can move here' : ''}`); }); const k = Chess.check(s) ? Chess.king(s) : -1; sqs.forEach((b, q) => b.classList.toggle('chk', q === k)); };
      const choose = q => { if (at2[sel]) spot(at2[sel], sel); sel = q; can = q < 0 ? [] : [...new Set(Chess.moves(s).filter(m => m[0] === q).map(m => m[1]))]; sqs.forEach((b, k) => { b.classList.toggle('sel', k === q); b.classList.toggle('can', can.includes(k)); b.classList.toggle('take', can.includes(k) && !!s.b[k]); }); label(); };
      // Slides the pieces into their new places and fades out anything captured.
      const slide = m => {
        const [f, t] = m, n = Chess.move(s, m), e = at2[f], gone = at2[t] || (s.b[f].toLowerCase() === 'p' && t === s.e ? at2[t + (s.w ? 8 : -8)] : null);
        if (gone) { gone.classList.add('gone'); api.later(() => gone.remove(), 260); for (const q in at2) if (at2[q] === gone) delete at2[q]; }
        delete at2[f]; at2[t] = e; e.classList.add('top'); spot(e, t); api.later(() => e.classList.remove('top'), 260);
        if (s.b[f].toLowerCase() === 'k' && Math.abs(t - f) === 2) { const a = t > f ? f + 3 : f - 4, z = (f + t) / 2; at2[z] = at2[a]; delete at2[a]; spot(at2[z], z); }
        if (n.b[t] !== s.b[f]) api.later(() => { e.innerHTML = man(n.b[t]); FX.pop(e.firstChild); }, 200);
        s = n; sqs.forEach((b, q) => b.classList.toggle('was', q === f || q === t)); choose(-1); beep(gone ? 260 : 392, .06); haptic('light');
      };
      const finish = () => {
        live = false; marks[i] = clean; if (clean) score++; const mate = Chess.mate(s), k = Chess.king(s), r = q => Math.max(Math.abs((q >> 3) - (k >> 3)), Math.abs((q & 7) - (k & 7)));
        el.querySelectorAll('.tries i')[i].className = clean ? 'on' : 'off'; FX.pop(el.querySelectorAll('.tries i')[i]); say(`${mate ? 'Checkmate.' : 'Solved.'} ${IDEAS[idea] || ''}`);
        if (mate) range(64).forEach(q => api.later(() => glow([sqs[q]], r(q) ? GO : NO), r(q) * 60)); chord(523, 659, 784); haptic('success');
        const ms = IDEAS[idea] ? 2600 : 1700; if (i === 4) api.endSoon(ms, score, score === 5 ? 'Every one, first time.' : 'Slow down and look at every check and capture first.'); else api.later(() => { i++; round(); }, ms);
      };
      const after = () => { if (at >= steps.length || Chess.mate(s)) return finish(); live = false; api.later(() => { slide(steps[at++]); api.later(() => { live = true; say(clean ? 'Good. What next?' : 'And next?'); }, 240); }, 430); };
      const attempt = t => {
        const m = Chess.moves(s).find(x => x[0] === sel && x[1] === t), want = steps[at], f = sel; if (!m) return;
        // Any move that gives checkmate is right, even if it isn't the one the puzzle expected.
        if ((want[0] === f && want[1] === t) || Chess.mate(Chess.move(s, m))) { slide(m); at++; help = 0; say('Good'); api.later(() => glow([sqs[t]], GO), 120); return after(); }
        live = false; clean = false; const e = at2[f]; e.classList.add('top'); spot(e, t); choose(-1); spot(e, t); api.later(() => { glow([sqs[t]], NO); FX.shake(e.firstChild); beep(170, .12); haptic('error'); say('Not that one. Have another look'); }, 170); api.later(() => { spot(e, f); }, 620); api.later(() => { e.classList.remove('top'); live = true; }, 860);
      };
      const touch = q => { if (!live) return false; if (can.includes(q)) { attempt(q); return false; } const p = s.b[q]; if (p && Chess.isW(p) === s.w) { if (q !== sel) { choose(q); haptic('light'); beep(440, .03); } return true; } choose(-1); return false; };
      // Tap a piece then a square, or pick the piece up and drag it.
      let drag = null; const under = e => { const r = board.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8); return x < 0 || y < 0 || x > 7 || y > 7 ? -1 : view(y * 8 + x); };
      board.addEventListener('pointerdown', e => { e.preventDefault(); if (drag) return; const q = under(e); if (q < 0 || !touch(q)) return; drag = { id: e.pointerId, q, x: e.clientX, y: e.clientY, on: false }; try { board.setPointerCapture(e.pointerId); } catch (x) { /* already lifted */ } });
      board.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id || !live) return; if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return; const g = at2[drag.q], r = board.getBoundingClientRect(), w = r.width / 8; drag.on = true; g.classList.add('held'); g.style.transform = `translate(${e.clientX - r.left - w / 2}px,${e.clientY - r.top - w * .8}px) scale(1.35)`; const q = under(e); sqs.forEach((b, k) => b.classList.toggle('over1', k === q && can.includes(k))); });
      const drop = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; sqs.forEach(b => b.classList.remove('over1')); if (!d.on) return; const g = at2[d.q], q = e.type === 'pointerup' ? under(e) : -1; if (g) { g.classList.remove('held'); void g.offsetWidth; } if (live && can.includes(q)) attempt(q); else if (g) spot(g, d.q); };
      board.addEventListener('pointerup', drop); board.addEventListener('pointercancel', drop);
      board.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b && e.detail === 0) touch(+b.dataset.q); });
      press(el.querySelector('.hint'), () => {
        if (!live) return; clean = false; const [f, t] = steps[at]; api.tick(); if (!help++) { choose(-1); glow([sqs[f]], HINT); sqs[f].classList.add('sel'); return say('This piece. Tap Hint again to see its move'); }
        sel = f; help = 0; glow([sqs[f], sqs[t]], HINT, 160); say('Like this'); live = false; api.later(() => { live = true; sel = f; attempt(t); }, 420);
      });
      label(); api.later(() => { slide(steps[at++]); api.later(() => { live = true; say(`${side} to move. ${mates(s, steps.slice(1)) ? `Checkmate in ${much}` : 'Find the best move'}`); }, 260); }, 550);
    };
    const mates = (s, l) => Chess.mate(l.reduce((a, m) => Chess.move(a, m), s));
    round();
  } });
