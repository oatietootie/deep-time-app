// The short games (Sudoku and chess are in puzzles.js). Each one has run(el, api, L), where L is your level from 1 to 10; the api handles timers, the score line and the end screen.
// better: 'high' or 'low' says which scores count as an improvement. clock: starts with a 3, 2, 1.

const rand = n => Math.floor(Math.random() * n);
const pickOne = a => a[rand(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const range = n => Array.from({ length: n }, (_, i) => i);
const $$ = (el, q) => [...el.querySelectorAll(q)];
const tap = (el, fn) => el.addEventListener('pointerdown', e => { e.preventDefault(); fn(e); });
// Keyboard and assistive-tech activation reports detail 0, so it never double-fires with a real tap.
const press = (el, fn) => { tap(el, fn); el.addEventListener('click', e => { if (e.detail === 0) fn(e); }); };
const keypad = last => `<div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('')}<button class="word" data-k="del">Delete</button><button data-k="0">0</button><button class="word" data-k="ok">${last}</button></div>`;

const GAMES = [
  { id: 'react', name: 'Asteroid reflex', skill: 'Speed', c: '#f05a3c', art: 'trex', unit: 'ms', better: 'low',
    how: 'Wait for the sky to flash, then tap as fast as you can. Your score is the average of five tries.',
    run(el, api) {
      const times = [], L = api.L; let state = 'idle', t0 = 0;
      el.innerHTML = '<button class="fill" id="zone"></button>'; const z = el.firstChild;
      const show = (h, p, bg, col = '#fbf3df') => { z.innerHTML = `<h2>${h}</h2><p>${p}</p><div class="tries">${range(5).map(i => `<i class="${i < times.length ? 'on' : ''}"></i>`).join('')}</div>`; z.style.background = bg; z.style.color = col; };
      const arm = () => { state = 'wait'; api.hud(`${times.length + 1} of 5`); show('Wait…', 'Don’t tap yet', '#17130f');
        const real = () => api.later(() => { if (state !== 'wait') return; show('Tap!', '', '#ffe04a', '#17130f'); requestAnimationFrame(() => { t0 = performance.now(); state = 'go'; }); }, 1300 + Math.random() * 2600, 'arm');
        // Higher levels flash blue first, now and then, to catch you out.
        const trick = () => { if (Math.random() > Math.min(.6, (L - 1) * .12)) return real(); api.later(() => { show('Not yet', '', '#58b4ff', '#17130f'); api.later(() => { show('Wait…', 'Don’t tap yet', '#17130f'); trick(); }, 450, 'arm'); }, 900 + Math.random() * 1500, 'arm'); }; trick(); };
      press(z, () => {
        if (state === 'wait') { api.cancel('arm'); state = 'idle'; api.bad(); show('Too soon', 'Tap to try that one again', '#17130f'); return; }
        if (state === 'go') { const ms = Math.round(performance.now() - t0); times.push(ms); state = 'idle'; api.good();
          const word = ms < 230 ? 'Lightning quick' : ms < 300 ? 'Quick' : ms < 400 ? 'Good' : 'Got it';
          if (times.length === 5) { state = 'done'; show(`${ms} ms`, `${word}. That’s all five`, '#17130f'); return api.later(() => api.end(Math.round(times.reduce((a, b) => a + b) / 5), `Fastest try: ${Math.min(...times)} ms`), 1000); }
          return show(`${ms} ms`, `${word}. Tap for the next one`, '#17130f'); }
        if (state === 'idle') arm();
      });
      arm();
    } },

  { id: 'bugs', name: 'Bug catch', skill: 'Speed', c: '#8fae5f', art: 'meganeura', unit: 'caught', better: 'high', clock: 1,
    how: 'Tap the insects before they scuttle off. Leave the red ones alone, they cost you two. You have 30 seconds.',
    run(el, api) {
      let score = 0; const kinds = ['haidomyrmex', 'meganeura', 'titanomyrma', 'pseudopulex'];
      const spawn = left => {
        const bad = Math.random() < .2 + api.L * .02, b = document.createElement('button'), w = el.clientWidth, h = el.clientHeight;
        b.className = 'bug' + (bad ? ' bad' : ''); b.setAttribute('aria-label', bad ? 'Red insect, avoid' : 'Insect');
        b.innerHTML = art(bad ? 'jaekelopterus' : pickOne(kinds)); b.style.left = 56 + Math.random() * (w - 112) + 'px'; b.style.top = 56 + Math.random() * (h - 130) + 'px';
        press(b, () => { b.remove(); score = Math.max(0, score + (bad ? -2 : 1)); bad ? api.bad('−2') : api.good('+1'); api.hud(score); });
        const life = (750 + left * 26) * .93 ** (api.L - 1), x = parseFloat(b.style.left), y = parseFloat(b.style.top), clamp = (v, hi) => Math.max(52, Math.min(hi, v)), dx = clamp(x + rand(150) - 75, w - 52) - x, dy = clamp(y + rand(150) - 75, h - 70) - y;
        el.append(b); if (dx > 0) b.firstChild.style.scale = '-1 1';
        api.crawl(b, dx, dy, life); api.later(() => b.remove(), life);
      };
      api.hud(0);
      const left = api.countdown(30, () => api.end(score));
      const loop = () => { spawn(left()); api.later(loop, 330 + left() * 13); }; loop();
    } },

  { id: 'sums', name: 'Quick sums', skill: 'Speed', c: '#34b2c9', art: 'velociraptor', unit: 'right', better: 'high', clock: 1,
    how: 'Solve as many as you can in 60 seconds. They get harder as you go.',
    run(el, api) {
      let score = 0, ans = 0;
      el.innerHTML = '<div class="slate"><div class="ask"></div></div><div class="opts"></div>';
      const next = () => {
        const lv = Math.min(3 + api.L, Math.floor(score / 5) + (api.L - 1) * .7), op = pickOne(lv < 1 ? ['+', '−'] : ['+', '−', '×']); let a, b;
        if (op === '×') { a = 2 + rand(Math.round(4 + lv * 2)); b = 2 + rand(8); ans = a * b; } else { a = 4 + rand(Math.round(12 + lv * 16)); b = 2 + rand(Math.round(9 + lv * 12)); if (op === '−' && b > a) [a, b] = [b, a]; ans = op === '+' ? a + b : a - b; }
        const o = new Set([ans]); while (o.size < 4) { const v = ans + pickOne([-10, -3, -2, -1, 1, 2, 3, 10]); if (v >= 0) o.add(v); }
        el.querySelector('.ask').textContent = `${a} ${op} ${b}`;
        el.querySelector('.opts').innerHTML = shuffle([...o]).map(v => `<button class="big" style="font-size:28px">${v}</button>`).join('');
        $$(el, '.opts button').forEach(b => press(b, () => { if (+b.textContent === ans) { score++; api.good('+1'); api.hud(score); next(); FX.pop(el.querySelector('.ask')); } else { b.classList.add('no'); api.bad('−2 s'); api.dock(2); } }));
      };
      api.hud(0); next(); api.countdown(60, () => api.end(score, 'Wrong answers cost two seconds each.'));
    } },

  { id: 'pairs', name: 'Fossil pairs', skill: 'Memory', c: '#fd9a52', art: 'triceratops', unit: 'turns', better: 'low',
    how: 'Flip two tiles at a time and find all the matching pairs in as few turns as you can.',
    run(el, api) {
      const N = pairsIn(api.L), look = 800 * .93 ** (api.L - 1), ids = shuffle(shuffle(CREATURES).slice(0, N).flatMap(c => [c.id, c.id])); let open = [], turns = 0, found = 0, busy = false;
      el.innerHTML = `<div class="board tall" style="grid-template-columns:repeat(${N === 10 ? 5 : 4},1fr)${N === 12 ? ';--shape:5/4' : ''}">${ids.map((_, i) => `<button class="cell" aria-label="Tile ${i + 1}"></button>`).join('')}</div><p class="sub"></p>`;
      const cells = $$(el, '.cell'), sub = el.querySelector('.sub'); api.hud('0 turns');
      cells.forEach((c, i) => press(c, () => {
        if (busy || c.dataset.up) return;
        c.dataset.up = 1; api.flip(c, () => { c.classList.add('up'); c.innerHTML = art(ids[i]); }); c.setAttribute('aria-label', byId[ids[i]].name); open.push(i); api.tick();
        if (open.length < 2) return;
        const [a, b] = open; open = []; api.hud(`${++turns} ${turns === 1 ? 'turn' : 'turns'}`);
        if (ids[a] === ids[b]) { api.later(() => { api.good(); FX.burst({ p: FX.mid(cells[a]) }); FX.burst({ p: FX.mid(cells[b]) }); [a, b].forEach(k => { cells[k].classList.add('match'); FX.hop(cells[k]); }); }, 200); sub.textContent = byId[ids[a]].name; FX.pop(sub); if (++found === N) api.later(() => api.end(turns, `Even a perfect memory needs about ${Math.round(N * 1.61)}.`), 1000); }
        else { busy = true; api.later(() => [a, b].forEach(k => FX.shake(cells[k])), 240); api.later(() => { [a, b].forEach(k => { api.flip(cells[k], () => { cells[k].innerHTML = ''; cells[k].classList.remove('up'); }); delete cells[k].dataset.up; cells[k].setAttribute('aria-label', `Tile ${k + 1}`); }); api.later(() => { busy = false; }, 120); }, Math.max(420, look)); }
      }));
    } },

  { id: 'trail', name: 'Follow the herd', skill: 'Memory', c: '#ffe04a', art: 'parasaurolophus', unit: 'steps', better: 'high',
    how: 'Watch the animals light up, then tap them in the same order. The trail gets one step longer each time.',
    run(el, api) {
      const seq = []; let at = 0, live = false; const who = ['stegosaurus', 'mammoth', 'trex', 'archelon'], cols = ['#7fc64e', '#34b2c9', '#f05a3c', '#fd9a52'];
      el.innerHTML = `<p class="sub"></p><div class="pads">${who.map((w, i) => `<button class="pad" style="--c2:${cols[i]}" aria-label="${byId[w].name}">${art(w)}</button>`).join('')}</div>`;
      const pads = $$(el, '.pad'), sub = el.querySelector('.sub'), flash = (i, ms) => { pads[i].classList.add('lit'); api.tone(i); api.later(() => pads[i].classList.remove('lit'), ms); };
      const round = () => { live = false; at = 0; seq.push(rand(4)); api.hud(seq.length - 1); sub.textContent = 'Watch'; const gap = Math.max(330 - api.L * 12, (680 - seq.length * 28) * .94 ** (api.L - 1));
        seq.forEach((s, i) => api.later(() => flash(s, gap * .62), 600 + i * gap)); api.later(() => { live = true; sub.textContent = 'Your turn'; }, 600 + seq.length * gap); };
      pads.forEach((p, i) => press(p, () => { if (!live) return; flash(i, 180); if (i !== seq[at]) { live = false; api.bad(); pads[seq[at]].classList.add('lit'); return api.later(() => api.end(seq.length - 1, `The next step was ${byId[who[seq[at]]].name}.`), 900); }
        FX.burst({ n: 6, colors: [cols[i], '#17130f'] });
        if (++at === seq.length) { live = false; api.good(`${seq.length} ${seq.length === 1 ? 'step' : 'steps'}`); sub.textContent = 'Got it'; api.later(round, 650); } }));
      round();
    } },

  { id: 'digits', name: 'Number dig', skill: 'Memory', c: '#67a599', art: 'glyptodon', unit: 'digits', better: 'high',
    how: 'A number appears for a moment. Type it back from memory. Each round adds a digit, and you get one second chance.',
    run(el, api) {
      let n = 3, lives = 2, num = '', typed = '', best = 0;
      const round = () => { num = range(n).map(i => i ? rand(10) : 1 + rand(9)).join(''); typed = ''; api.hud(`${n} digits`);
        el.innerHTML = `<p class="sub">Remember this</p><div class="ask">${num}</div>`; api.later(ask, (900 + n * 420) * .88 ** (api.L - 1)); };
      const ask = () => { el.innerHTML = `<p class="sub">What was it?</p><div class="ask">&nbsp;</div>${keypad('Done')}`; const out = el.querySelector('.ask');
        $$(el, '[data-k]').forEach(b => press(b, () => { const k = b.dataset.k; api.tick();
          if (k === 'del') typed = typed.slice(0, -1); else if (k !== 'ok') { if (typed.length < n) typed += k; } else if (typed) return check(); out.textContent = typed || '\u00a0'; FX.pop(out); })); };
      const check = () => { const ok = typed === num; if (ok) { best = n; n++; api.good('Spot on'); } else { lives--; api.bad(); }
        el.innerHTML = `<p class="sub">${ok ? 'Spot on' : 'Not quite. It was'}</p><div class="ask">${num}</div>`; api.later(() => lives ? round() : api.end(best, 'Most adults manage about seven.'), 1300); };
      round();
    } },

  { id: 'eggs', name: 'Find the eggs', skill: 'Memory', c: '#f7f3a0', art: 'gastornis', unit: 'eggs', better: 'high',
    how: 'Some nests light up. Remember where, then tap them all. Three mistakes in total and it’s over.',
    run(el, api) {
      let n = 3, lives = 3, best = 0;
      const round = () => {
        const size = n < 5 ? 3 : n < 9 ? 4 : n < 14 ? 5 : 6, set = new Set(shuffle(range(size * size)).slice(0, n)); let hit = 0, live = false;
        el.innerHTML = `<p class="sub">Look closely</p><div class="board nests" style="grid-template-columns:repeat(${size},1fr)">${range(size * size).map(i => `<button class="cell" aria-label="Nest ${i + 1}"></button>`).join('')}</div>`;
        const cells = $$(el, '.cell'); api.hud(`${lives} ${lives === 1 ? 'life' : 'lives'}`);
        api.later(() => set.forEach(i => cells[i].classList.add('lit')), 450);
        api.later(() => { cells.forEach(c => c.classList.remove('lit')); live = true; el.querySelector('.sub').textContent = `Tap all ${n}`; }, 450 + (1050 + n * 110) * .88 ** (api.L - 1));
        cells.forEach((c, i) => press(c, () => { if (!live || c.dataset.d) return; c.dataset.d = 1;
          if (set.has(i)) { c.classList.add('good'); api.tick(6); if (++hit === n) { live = false; best = n; n++; api.good(`All ${n - 1}`); cells.filter(q => q.classList.contains('good')).forEach(FX.hop); api.later(round, 750); } }
          else { c.classList.add('bad'); api.bad(); api.hud(`${--lives} ${lives === 1 ? 'life' : 'lives'}`); if (!lives) { live = false; set.forEach(k => cells[k].classList.add('lit')); api.later(() => api.end(best), 1400); } } }));
      };
      round();
    } },

  { id: 'order', name: 'Vanishing numbers', skill: 'Memory', c: '#7fc64e', art: 'ankylosaurus', unit: 'numbers', better: 'high',
    how: 'Tap the numbers in order from 1. Once you tap the first one, the rest are hidden. Two misses and you’re out.',
    run(el, api) {
      let n = 4, lives = 2, best = 0;
      const round = () => {
        const pos = shuffle(range(24)).slice(0, n); let at = 0, live = true;
        el.innerHTML = `<p class="sub">Memorise, then tap 1</p><div class="board" style="grid-template-columns:repeat(4,1fr);max-width:min(100%,44vh)">${range(24).map(i => { const k = pos.indexOf(i); return `<button class="cell${k < 0 ? ' void' : ''}" data-n="${k}">${k < 0 ? '' : k + 1}</button>`; }).join('')}</div>`;
        api.hud(`1 to ${n}`); const cells = pos.map(i => $$(el, '.cell')[i]), m = n;
        if (api.L > 1) api.later(() => { if (live && !at && m === n) { cells.forEach(q => q.textContent = ''); el.querySelector('.sub').textContent = 'Now tap them from 1'; } }, (1500 + n * 700) * .88 ** (api.L - 2));
        cells.forEach((c, k) => press(c, () => { if (!live || k < at) return;
          if (k === at) { api.tick(6); if (!at) cells.forEach(q => q.textContent = ''); c.style.visibility = 'hidden'; if (++at === n) { live = false; best = n; n++; api.good(`All ${n - 1}`); api.later(round, 700); } }
          else { live = false; lives--; api.bad(); cells.forEach((q, j) => q.textContent = j + 1); c.classList.add('bad'); api.later(() => lives ? round() : api.end(best, 'Trained chimpanzees are famously good at this.'), 1500); } }));
      };
      round();
    } },

  { id: 'back', name: 'Two back', skill: 'Memory', c: '#a04fb0', art: 'megatherium', unit: '%', better: 'high',
    how: 'Animals appear one by one. Tap Match when the animal is the same as the one two before it. It’s hard at first.',
    run(el, api) {
      const pool = shuffle(['trex', 'mammoth', 'trilobite', 'stegosaurus', 'megalodon', 'meganeura', 'elasmosaurus', 'smilodon']).slice(0, Math.min(8, 4 + api.L)), pace = .94 ** (api.L - 1), N = 24, seq = [];
      for (let i = 0; i < N; i++) { if (i > 1 && Math.random() < .33) seq.push(seq[i - 2]); else { let v; do v = pickOne(pool); while (i > 1 && v === seq[i - 2]); seq.push(v); } }
      let i = -1, said = false, right = 0;
      el.innerHTML = '<div class="slate" style="min-height:240px;display:grid;place-items:center"></div><p class="sub"></p><button class="big">Match</button>';
      const box = el.firstChild, sub = el.querySelector('.sub'), btn = el.querySelector('.big');
      const isMatch = () => i > 1 && seq[i] === seq[i - 2];
      const step = () => { if (i > 1 && said === isMatch()) right++; if (++i === N) return api.end(Math.round(right / (N - 2) * 100), 'Over 80% is excellent. This one is meant to be tough.');
        said = false; btn.classList.remove('yes', 'no'); sub.textContent = i < 2 ? 'Just remember this one' : ''; api.hud(`${i + 1} of ${N}`); box.innerHTML = art(seq[i]); FX.pop(box.firstChild); api.later(() => { box.innerHTML = ''; }, 1500 * pace); api.later(step, 2100 * pace); };
      press(btn, () => { if (said || i < 2) return; said = true; const ok = isMatch(); btn.classList.add(ok ? 'yes' : 'no'); ok ? api.good('Match') : api.bad('Not this one'); });
      step();
    } },

  { id: 'count', name: 'Count to 25', skill: 'Focus', c: '#b3e1b6', art: 'arthropleura', unit: 's', better: 'low', clock: 1,
    how: 'Tap the numbers from 1 to 25 in order, as fast as you can. Try keeping your eyes on the middle.',
    run(el, api) {
      let next = 1; const t0 = performance.now();
      const inks = ['#fbf3df', '#ffe04a', '#7fc64e', '#58b4ff', '#fd9a52'], odd = () => api.L < 2 ? '' : ` style="color:${inks[rand(Math.min(5, api.L))]}${api.L > 4 ? `;rotate:${(rand(3) - 1) * api.L * 5}deg` : ''}"`;
      el.innerHTML = `<div class="board" style="grid-template-columns:repeat(5,1fr)">${shuffle(range(25)).map(i => `<button class="cell"${odd()}>${i + 1}</button>`).join('')}</div><p class="sub">Find 1</p>`;
      api.every(100, () => api.hud(((performance.now() - t0) / 1000).toFixed(1) + ' s'));
      $$(el, '.cell').forEach(c => press(c, () => { if (+c.textContent !== next) { if (+c.textContent > next) { c.classList.add('bad'); api.bad(); api.later(() => c.classList.remove('bad'), 200); } return; }
        c.classList.add('gone'); api.tick(5); if (next++ === 25) return api.end(+((performance.now() - t0) / 1000).toFixed(1), 'Under 30 seconds is quick.'); el.querySelector('.sub').textContent = `Find ${next}`; FX.pop(el.querySelector('.sub')); }));
    } },

  { id: 'clash', name: 'Colour clash', skill: 'Focus', c: '#f7b9a4', art: 'spinosaurus', unit: 'right', better: 'high', clock: 1,
    how: 'Tap the colour of the ink, not the word you read. Your brain will fight you. You have 45 seconds.',
    run(el, api) {
      const C = [['Red', '#ff6a55'], ['Blue', '#58b4ff'], ['Green', '#74d05a'], ['Yellow', '#ffe04a'], ['White', '#ffffff'], ['Purple', '#c58bff']].slice(0, api.L > 4 ? 6 : 4), cost = api.L > 6 ? 3 : 2; let score = 0, ink;
      el.innerHTML = `<div class="slate"><div class="ask"></div></div><div class="opts">${C.map((c, i) => `<button class="big" data-i="${i}">${c[0]}</button>`).join('')}</div>`;
      const ask = el.querySelector('.ask'), next = () => { const last = ink; do ink = rand(C.length); while (ink === last); if (api.L > 1) { const o = el.querySelector('.opts'); shuffle([...o.children]).forEach(b => o.append(b)); } let w; do w = rand(C.length); while (w === ink && Math.random() < .8); ask.textContent = C[w][0]; ask.style.color = C[ink][1]; };
      $$(el, '[data-i]').forEach(b => press(b, () => { if (+b.dataset.i === ink) { score++; api.good('+1'); api.hud(score); } else { api.bad(`−${cost} s`); api.dock(cost); } next(); FX.pop(ask); }));
      api.hud(0); next(); api.countdown(45, () => api.end(score, 'Psychologists call this the Stroop effect.'));
    } },

  { id: 'odd', name: 'Odd egg out', skill: 'Focus', c: '#cf9340', art: 'glyptodon', unit: 'found', better: 'high', clock: 1,
    how: 'One egg is a slightly different shade. Find it. The difference shrinks every round. You have 45 seconds.',
    run(el, api) {
      let score = 0;
      const round = () => { const size = Math.min(6, 2 + Math.floor(score / 3)), odd = rand(size * size), h = rand(360), l = 52, d = Math.max(2.5, (20 - score * .9) * .92 ** (api.L - 1)) * (Math.random() < .5 ? 1 : -1);
        el.innerHTML = `<div class="board slate" style="padding:16px;grid-template-columns:repeat(${size},1fr)">${range(size * size).map(i => `<button class="cell" aria-label="Egg ${i + 1}" style="border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:hsl(${h} 55% ${i === odd ? l + d : l}%)"></button>`).join('')}</div>`;
        $$(el, '.cell').forEach((c, i) => press(c, () => { if (i === odd) { score++; api.good('+1'); api.hud(score); round(); FX.pop(el.firstChild); } else { c.style.opacity = .3; api.bad('−3 s'); api.dock(3); } })); };
      api.hud(0); round(); api.countdown(45, () => api.end(score, 'Wrong taps cost three seconds.'));
    } },

  { id: 'five', name: 'Feel five seconds', skill: 'Focus', c: '#f0c0d8', art: 'tanystropheus', unit: 'ms off', better: 'low',
    how: 'Press start, count five seconds in your head, then press stop. Three tries, and your average miss is your score.',
    run(el, api) {
      const miss = []; let t0 = 0; el.innerHTML = '<button class="fill"></button>'; const z = el.firstChild;
      const ready = (h = 'Start', p = 'Tap, then feel five seconds') => { z.innerHTML = `<h2>${h}</h2><p>${p}</p>`; api.hud(`${Math.min(3, miss.length + 1)} of 3`); }; ready();
      press(z, () => { if (miss.length === 3) return; if (!t0) { t0 = performance.now(); z.innerHTML = '<h2>…</h2><p>Tap when it’s been five seconds</p>'; const run = t0, beat = () => { if (t0 !== run) return; FX.pop(z.querySelector('h2')); beep(300 + rand(200), .05); api.later(beat, 300 + Math.random() * (1500 - api.L * 90)); }; if (api.L > 1) api.later(beat, 500); return api.tick(); }
        const s = performance.now() - t0; if (s < 300) return; t0 = 0; miss.push(Math.abs(s - 5000)); Math.abs(s - 5000) < 350 ? api.good('So close') : api.tick(8);
        ready(`${(s / 1000).toFixed(2)} s`, miss.length < 3 ? 'Tap to go again' : 'Adding it up'); if (miss.length === 3) api.later(() => api.end(Math.round(miss.reduce((a, b) => a + b) / 3), 'Slow counting beats fast guessing.'), 1300); });
    } },

  { id: 'breathe', name: 'Slow breathing', skill: 'Focus', c: '#9fd8d6', art: 'elasmosaurus', unit: 'breaths', better: 'high',
    how: 'One minute of calm. Breathe in for four, hold for two, out for six. Nothing to win here.',
    run(el, api) {
      el.innerHTML = '<div class="orb">Ready</div><p class="sub">Follow the circle</p>'; const o = el.firstChild; let n = 0;
      const phase = (txt, s, scale, then) => { o.textContent = txt; o.style.transition = `transform ${s}s ease-in-out`; o.style.transform = `scale(${scale})`; api.tick(); api.later(then, s * 1000); };
      o.style.transform = 'scale(.6)';
      const loop = () => { if (n === 5) return api.end(5, 'Notice how that feels before you scroll on.'); api.hud(`${n + 1} of 5`); phase('In', 4, 1.25, () => phase('Hold', 2, 1.25, () => phase('Out', 6, .6, () => { n++; loop(); }))); };
      api.later(loop, 900);
    } },

  { id: 'first', name: 'Who lived first?', skill: 'Knowledge', c: '#34b2c9', art: 'dimetrodon', unit: 'in a row', better: 'high',
    how: 'Pick the animal that appeared earlier. One wrong answer ends the run.',
    run(el, api) {
      let n = 0;
      const round = () => { const [a, b] = datedPair(api.L < 2 ? 999 : 330 * .8 ** (api.L - 1)); el.innerHTML = `<h2 style="font-size:34px">Which appeared first?</h2><div class="picks">${[a, b].map(c => pickCard(c)).join('')}</div>`; let done = false;
        $$(el, '.pick').forEach((p, i) => press(p, () => { if (done) return; done = true; const me = [a, b][i], ok = me === (a.from > b.from ? a : b); revealPicks(el, [a, b]); ok ? (n++, api.good('+1')) : api.bad(); FX.hop($$(el, '.pick.yes .art')[0]); api.hud(n); api.later(() => ok ? round() : api.end(n, `${(a.from > b.from ? a : b).name} came first.`), ok ? 1100 : 2000); })); };
      api.hud(0); round();
    } },

  { id: 'shadow', name: 'Name the shadow', skill: 'Knowledge', c: '#ffe04a', art: 'stegosaurus', unit: 'of 10', better: 'high',
    how: 'Ten shadows, with a few names each. How many do you know?',
    run(el, api) {
      const qs = shuffle(CREATURES).slice(0, 10); let i = 0, score = 0;
      const round = () => { const q = qs[i], opts = shuffle([q, ...shuffle(CREATURES.filter(c => c !== q)).sort((a, b) => (b.g === q.g) - (a.g === q.g)).slice(0, api.L > 1 ? 5 : 3)]); let done = false; api.hud(`${i + 1} of 10`);
        el.innerHTML = `<div class="slate"${api.L > 4 ? ` style="overflow:hidden"><div style="rotate:${pickOne([-1, 1]) * Math.min(90, api.L * 12)}deg"` : '><div'}>${art(q.id, 'sil')}</div></div><div class="opts">${opts.map(o => `<button class="big">${o.name}</button>`).join('')}</div>`;
        $$(el, '.opts button').forEach((b, k) => press(b, () => { if (done) return; done = true; const ok = opts[k] === q; if (ok) { score++; api.good('+1'); } else { api.bad(); b.classList.add('no'); } $$(el, '.opts button')[opts.indexOf(q)].classList.add('yes'); el.querySelector('.art').classList.remove('sil'); FX.hop(el.querySelector('.art'));
          api.later(() => ++i < 10 ? round() : api.end(score, 'Scroll the feed to meet the ones you missed.'), 1200); })); };
      round();
    } },

  { id: 'who', name: 'Who’s this?', skill: 'Knowledge', c: '#f7b9a4', art: 'velociraptor', unit: 'of 10', better: 'high',
    how: 'Ten paintings by real paleo-artists. Pick the animal each one shows.',
    run(el, api) {
      // Photos of fossils or models, and scenes with several kinds of animal, would be unfair, so they stay out.
      const usable = Object.entries(PALEO).filter(([id]) => byId[id]).flatMap(([id, l]) => l.filter(p => !p.mix && !p.photo).map(p => ({ c: byId[id], p })));
      const seen = new Set(), qs = shuffle(usable).filter(q => !seen.has(q.c.id) && seen.add(q.c.id)).slice(0, 10), zoom = 1 + (api.L - 1) * .33; let i = 0, score = 0;
      const round = () => { const { c, p } = qs[i], opts = shuffle([c, ...shuffle(CREATURES.filter(x => x !== c)).sort((a, b) => (b.g === c.g) - (a.g === c.g)).slice(0, 3)]); let done = false; api.hud(`${i + 1} of 10`);
        el.innerHTML = `<div class="shot"><img alt="A painting of a prehistoric animal" src="paleo/${p.f}"></div><div class="opts">${opts.map(o => `<button class="big">${o.name}</button>`).join('')}</div><p class="sub"></p>`;
        const img = el.querySelector('img'), frame = el.querySelector('.shot');
        img.onload = () => { if (zoom > 1) { const [x, y] = lookAt(p.f, zoom) || busySpot(img, zoom); img.style.transformOrigin = `${x}% ${y}%`; img.style.transform = `scale(${zoom})`; } requestAnimationFrame(() => img.classList.add('in')); };
        img.onerror = () => { frame.innerHTML = art(c.id, 'sil'); };
        $$(el, '.opts button').forEach((b, k) => press(b, () => { if (done) return; done = true; const ok = opts[k] === c; if (ok) { score++; api.good('+1'); } else { api.bad(); b.classList.add('no'); } $$(el, '.opts button')[opts.indexOf(c)].classList.add('yes'); img.style.transform = ''; el.querySelector('.sub').textContent = `${p.photo ? 'Photo' : 'Art'} by ${p.by}`; frame.querySelector('.art')?.classList.remove('sil');
          api.later(() => ++i < qs.length ? round() : api.end(score, 'Every artist is credited on the animal’s own page.'), ok ? 1500 : 2300); })); };
      round();
    } },

  { id: 'words', name: 'Word dig', skill: 'Knowledge', c: '#e2b98a', art: 'mammoth', unit: 's', better: 'low', clock: 1,
    how: 'Unscramble five prehistoric words as quickly as you can. Skipping costs ten seconds.',
    run(el, api) {
      const least = api.L < 2 ? 0 : api.L < 5 ? 6 : 7, words = shuffle([['PREDATOR', 'Hunts for its food'], ['TRILOBITE', 'Its eyes were made of crystal'], ['SEDIMENT', 'Mud that buries bones'], ['PTEROSAUR', 'Flew on skin wings'], ['DINOSAUR', 'Terrible lizard'], ['ASTEROID', 'It hit Mexico'], ['FOSSIL', 'A trace of ancient life'], ['AMBER', 'Insects get stuck in it'], ['MAMMOTH', 'Shaggy and tusked'], ['RAPTOR', 'Feathered hunter'], ['CLAWS', 'Therizinosaurus had long ones'], ['CRATER', 'What the asteroid left'], ['JURASSIC', 'Time of Stegosaurus'], ['TRIASSIC', 'When dinosaurs began'], ['SKELETON', 'Bones, all together'], ['EXTINCT', 'Gone for good'], ['ARMOUR', 'Ankylosaurus wore it'], ['FEATHER', 'Not just for birds'], ['VOLCANO', 'Trouble in the Permian'], ['GLACIER', 'Ice Age river of ice'], ['HERBIVORE', 'Eats plants'], ['SWAMP', 'Home of giant bugs'], ['TUSKS', 'A mammoth’s pride'], ['SHARK', 'Older than trees']].filter(w => w[0].length >= least)).slice(0, 5);
      let i = 0, extra = 0; const t0 = performance.now(), secs = () => (performance.now() - t0) / 1000 + extra; api.every(100, () => api.hud(secs().toFixed(1) + ' s'));
      const nextWord = () => { if (++i === 5) api.end(+secs().toFixed(1), 'Five words dug up.'); else round(); };
      const round = () => { const [w, clue] = words[i]; let mix; do mix = shuffle([...w]); while (mix.join('') === w); let used = [];
        el.innerHTML = `<p class="sub">Word ${i + 1} of 5</p><h2 class="center" style="font-size:30px">${api.L > 6 ? `${w.length} letters` : clue}</h2><div class="letters slots"></div><div class="letters pool">${mix.map(l => `<button>${l}</button>`).join('')}</div><div class="tf"><button class="big alt" data-a="clear">Clear</button><button class="big alt" data-a="skip">Skip</button></div>`;
        const slots = el.querySelector('.slots'), pool = $$(el, '.pool button');
        const draw = () => { slots.innerHTML = used.map(k => `<button>${mix[k]}</button>`).join(''); pool.forEach((b, k) => b.disabled = used.includes(k)); $$(slots, 'button').forEach((b, k) => press(b, () => { used.splice(k, 1); draw(); })); };
        pool.forEach((b, k) => press(b, () => { if (used.includes(k) || used.length === w.length) return; used.push(k); api.tick(); draw(); FX.pop(slots.lastChild);
          if (used.length === w.length) { if (used.map(k => mix[k]).join('') === w) { api.good(); $$(slots, 'button').forEach((b, j) => { b.style.background = '#1f7a36'; b.style.color = '#fff'; api.later(() => FX.hop(b), j * 45); }); api.later(nextWord, 850); } else { api.bad(); api.later(() => { used = []; draw(); }, 450); } } }));
        press(el.querySelector('[data-a=clear]'), () => { used = []; draw(); }); press(el.querySelector('[data-a=skip]'), () => { extra += 10; FX.say('+10 s', 'no'); nextWord(); }); };
      round();
    } }
];
const SKILLS = { Puzzles: 'Take your time and think it through', Speed: 'Reactions and quick thinking', Memory: 'Hold more in your head', Focus: 'Attention and self-control', Knowledge: 'Put your facts to work' };

// Shared by the feed quiz and "Who lived first?"
function datedPair(most = 999) { let a, b, gap; do { a = pickOne(CREATURES); b = pickOne(CREATURES); gap = Math.abs(a.from - b.from); } while (gap < 12 || gap > most); return [a, b]; }
// Finds a part of the picture with something in it, so a close-up never shows blank background.
// In these paintings the scenery is busier than the animal, so this says where the animal is (percent across, percent down).
const FOCUS = { 'suchomimus-2': [35, 48], 'brachiosaurus-3': [52, 42], 'guiyu-1': [55, 57], 'pachyrhinosaurus-1': [50, 45], 'inostrancevia-1': [55, 45], 'tanystropheus-1': [62, 57], 'megaloceros-2': [57, 40], 'acrocanthosaurus-1': [35, 40], 'spinosaurus-3': [45, 58], 'endoceras-2': [45, 45], 'basilosaurus-3': [40, 55], 'deinosuchus-2': [55, 40] };
const lookAt = (f, zoom) => { const at = FOCUS[f.replace('.jpg', '')], w = 100 / zoom; return at && at.map(c => Math.max(0, Math.min(100 - w, c - w / 2 + (Math.random() - .5) * 8)) / (100 - w) * 100); };
function busySpot(img, zoom) {
  try {
    const W = 48, H = 36, k = document.createElement('canvas'), x = k.getContext('2d'); k.width = W; k.height = H; x.drawImage(img, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data, w = Math.round(W / zoom), h = Math.round(H / zoom), spots = [];
    const step = (a, b) => Math.abs(d[a] - d[b]) + Math.abs(d[a + 1] - d[b + 1]) + Math.abs(d[a + 2] - d[b + 2]);
    for (let t = 0; t + h <= H; t += 2) for (let l = 0; l + w <= W; l += 2) { let n = 0; for (let j = t; j < t + h - 1; j++) for (let i = l; i < l + w - 1; i++) { const a = (j * W + i) * 4; n += Math.min(120, step(a, a + 4) + step(a, a + W * 4)); } spots.push([n, l, t]); }
    spots.sort((a, b) => b[0] - a[0]); const [, l, t] = pickOne(spots.slice(0, Math.max(1, Math.round(spots.length * .12)))); return [l / (W - w || 1) * 100, t / (H - h || 1) * 100];
  } catch (e) { return [50, 45]; }
}
const pickCard = c => `<button class="pick">${art(c.id)}<span><b>${c.name}</b><small></small></span></button>`;
function revealPicks(el, pair) { const first = pair[0].from > pair[1].from ? 0 : 1; $$(el, '.pick').forEach((p, i) => { p.classList.add(i === first ? 'yes' : 'no'); p.querySelector('small').textContent = agoOne(pair[i].from); }); }

// Runs a game inside the #play overlay ---------------------------------------------------
let stopGame = null;
function openGame(id) {
  const g = id === 'revise' ? REVISE : GAMES.find(x => x.id === id), box = document.getElementById('play'); if (stopGame) stopGame();
  box.style.setProperty('--c', g.c); box.hidden = false;
  box.innerHTML = `<header><button class="x" aria-label="Close game" style="color:var(--bone)"><svg viewBox="0 0 20 20"><path d="M4 4l12 12M16 4 4 16"/></svg></button><b>${g.name}</b><span id="hud"></span><button class="snd"></button></header><div id="time"><i></i></div><div id="stage"></div>`;
  const stage = box.querySelector('#stage'), hud = box.querySelector('#hud'), bar = box.querySelector('#time');
  let timers = new Set(), named = {}, over = false, streak = 0;
  const snd = box.querySelector('.snd'), paintSnd = () => { snd.innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500Z"/>${state.sound ? '<path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>' : '<path d="m16 9.500 5 5M21 9.500l-5 5"/>'}</svg>`; snd.setAttribute('aria-label', state.sound ? 'Turn sound off' : 'Turn sound on'); };
  paintSnd(); snd.onclick = () => { state.sound = !state.sound; save(); paintSnd(); beep(523, .15); toast(`Sound ${state.sound ? 'on' : 'off'}`); };
  const clear = () => { over = true; timers.forEach(clearTimeout); timers.forEach(clearInterval); timers.clear(); };
  stopGame = clear;
  let ending = null; const close = () => { /* leaving during the final celebration still counts the round */ if (ending) ending(); clear(); stopGame = null; box.hidden = true; box.innerHTML = ''; renderGames(); };
  box.querySelector('.x').onclick = close;
  const fmt = v => `${v}<small>${g.unit}</small>`;
  let L = levelOf(g.id); const levels = !!AIM[g.id], best = () => bestOf(g.id, L);

  const intro = () => { const kept = g.kept && g.kept(), ready = g.quiet ? Math.min(10, dueFacts().length) : 0; stage.innerHTML = `${art(g.art, 'hero')}<h1>${g.name}</h1><p class="how">${g.how}${twist(g.id, L) ? ` ${twist(g.id, L)}` : ''}</p>${g.quiet ? `<p class="how"><b>${ready ? `${ready} ${ready === 1 ? 'question' : 'questions'} this time` : 'Nothing is ready yet'}</b></p>` : ''}${levels ? `<p class="how lv"><b>Level ${L}</b><span>${goalWords(g, L)} ${L < TOP ? 'to move up' : 'to beat the game'}.${best() != null ? ` Your best here is ${best()}${g.unit === '%' ? '%' : ` ${g.unit}`}.` : ''}</span></p>` : ''}<div class="links"><button class="big" id="start">${kept ? 'Carry on' : 'Start'}</button>${kept ? '<button class="big alt" id="anew">New puzzle</button>' : ''}</div>`; stage.querySelector('#start').onclick = start; if (kept) stage.querySelector('#anew').onclick = () => { g.drop(); start(); }; };
  const start = () => {
    clear(); over = false; ending = null; timers = new Set(); named = {}; streak = 0; L = levelOf(g.id); stage.innerHTML = ''; hud.textContent = ''; bar.style.visibility = 'hidden'; bar.classList.remove('low'); let ends = 0, total = 0;
    const live = fn => () => { if (!over) fn(); };
    const api = { L,
      hud: t => { hud.textContent = t; },
      later: (fn, ms, name) => { const t = setTimeout(() => { timers.delete(t); live(fn)(); }, ms); timers.add(t); if (name) named[name] = t; return t; },
      cancel: name => { clearTimeout(named[name]); timers.delete(named[name]); },
      every: (ms, fn) => { const t = setInterval(live(fn), ms); timers.add(t); },
      countdown: (s, done) => { total = s; ends = performance.now() + s * 1000; bar.style.visibility = 'visible'; const left = () => Math.max(0, (ends - performance.now()) / 1000); let last = 6;
        api.every(80, () => { const t = left(); bar.firstChild.style.transform = `scaleX(${t / total})`; if (t < 5 && Math.ceil(t) < last) { last = Math.ceil(t); bar.classList.add('low'); if (last) { beep(330, .05); FX.pop(hud); } } if (!t) done(); }); return left; },
      dock: s => { ends -= s * 1000; FX.shake(bar); },
      // Hits in a row climb in pitch, and every fifth one is called out.
      good: text => { haptic('success'); if (text === '+1') streak++; beep(523 * 2 ** (Math.min(12, streak) / 12), .09); FX.good(text); FX.pop(hud); if (text === '+1' && streak && streak % 5 === 0) FX.say(`${streak} in a row`, 'big-shout', { x: box.clientWidth / 2, y: 190 }); },
      bad: text => { streak = 0; haptic('error'); beep(160, .14); FX.bad(stage, text); },
      tick: chips => { haptic('light'); beep(440, .04); if (chips) FX.burst({ n: chips, far: 48 }); },
      flip: (el, change) => { el.animate({ transform: ['perspective(500px) rotateY(0)', 'perspective(500px) rotateY(90deg)', 'perspective(500px) rotateY(0)'] }, { duration: 240 }); api.later(change, 110); },
      crawl: (el, dx, dy, ms) => { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) el.animate({ translate: ['0 0', `${dx}px ${dy}px`] }, { duration: ms, fill: 'forwards' }); }, tone: i => { haptic('light'); beep([262, 330, 392, 523][i], .2); },
      endSoon: (ms, score, note) => { ending = () => { ending = null; api.end(score, note); }; api.later(() => ending && ending(), ms); }, end: (score, note = '') => { if (over) return; clear(); finish(score, note); }
    };
    const go = () => { stage.innerHTML = ''; g.run(stage, api, L); };
    if (!g.clock) return go();
    let n = 3; const step = () => { if (!n) return go(); stage.innerHTML = `<div class="ready">${n--}</div>`; FX.pop(stage.firstChild); beep(330, .06); api.later(step, 450); }; step();
  };
  const finish = (score, note) => {
    const old = best(), record = old == null || (g.better === 'low' ? score < old : score > old);
    const rounds = state.hist[g.id] = [...(state.hist[g.id] || []), score].slice(-5), three = dailyThree(), before = (state.days[today()] || []).includes(g.id);
    if (record && !g.quiet) setBest(g.id, L, score); state.plays[g.id] = (state.plays[g.id] || 0) + 1; markPlayed(g.id);
    if (levels) state.log = [...state.log, [dayNo(), g.id, L, score]].slice(-600); const moved = levelAfter(g, L, score), up = /^Level up/.test(moved); save();
    hud.textContent = ''; bar.style.visibility = 'hidden';
    if (g.quiet) { delete state.hist[g.id]; const more = dueFacts().length; stage.innerHTML = `<h2 style="font-size:34px">All done</h2><div class="score">${fmt(score)}</div><p class="how">${note}</p><div class="links">${more ? `<button class="big" id="again">Do ${Math.min(10, more)} more</button>` : ''}<button class="big${more ? ' alt' : ''}" id="other">Back to games</button></div>`; if (more) stage.querySelector('#again').onclick = start; stage.querySelector('#other').onclick = close; return; }
    const calm = g.id === 'breathe', done = state.days[today()], left = three.filter(x => !done.includes(x.id)), daily = three.includes(g), swept = daily && !before && !left.length;
    stage.innerHTML = `<h2 style="font-size:34px">${calm ? 'Nicely done' : old == null ? 'First score' : record ? 'New personal best' : 'Good round'}</h2>${calm ? '' : `<div class="score">${fmt(score)}</div>`}${moved ? `<p class="how lv${up ? ' up' : ''}"><b>Level ${levelOf(g.id)}</b><span>${moved}</span></p>` : ''}${note ? `<p class="how">${note}</p>` : ''}${old != null && !calm ? `<p class="how"><b>${record ? 'Old' : 'Your'} best: ${old} ${g.unit}</b></p>` : ''}${rounds.length > 1 && !calm ? `<div class="rounds"><span>Last ${rounds.length} rounds</span>${rounds.map((v, i) => `<b class="${i === rounds.length - 1 ? 'now' : ''}">${v}</b>`).join('')}</div>` : ''}${daily ? `<p class="how three">${three.map(x => `<i class="${done.includes(x.id) ? 'on' : ''}"></i>`).join('')}${left.length ? `${3 - left.length} of today’s three done` : 'Today’s three are done'}</p>` : ''}<div class="links"><button class="big" id="again">Play again</button><button class="big alt" id="other">${daily && left.length ? `Next: ${left[0].name}` : 'Try another game'}</button></div>`;
    const num = stage.querySelector('.score'); if (num) { const from = performance.now(), whole = Number.isInteger(score), roll = () => { if (!num.isConnected) return; const u = Math.min(1, (performance.now() - from) / 600), v = score * (1 - (1 - u) ** 3); num.innerHTML = fmt(u === 1 ? score : whole ? Math.round(v) : v.toFixed(1)); if (u < 1) setTimeout(roll, 30); }; roll(); }
    if (swept || up || (record && old != null)) { FX.confetti(); [523, 659, 784].forEach((f, i) => setTimeout(() => beep(f, .14), i * 110)); }
    stage.querySelector('#again').onclick = start; stage.querySelector('#other').onclick = () => openGame(daily && left.length ? left[0].id : pickOne(GAMES.filter(x => x.id !== g.id)).id);
  };
  intro();
}
