// Revision, progress, full-screen art, fossil maps and backup. The feed, games and collection call these.

// Smarter revision ------------------------------------------------------------------------
// Each fact you've seen comes back as a question. Get it right and the wait grows; get it wrong and it's back tomorrow.
const GAPS = [1, 3, 7, 16, 35, 90];
// Days are counted in your own time zone, so a new day starts at your midnight.
const dayNo = (d = new Date()) => Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5);
const factAt = k => { const [id, i] = k.split(':'), c = byId[id] || ageById[id]; return c && c.facts[i] ? { k, c, f: c.facts[i], age: !byId[id] } : null; };
// Good facts, but they'd fit lots of animals or times, so they'd make unfair questions.
const VAGUE = new Set('spinosaurus:8 yutyrannus:8 ankylosaurus:2,7 parasaurolophus:7 therizinosaurus:7 pachycephalosaurus:7 mosasaurus:6,8 elasmosaurus:3,6,7,8 coelophysis:3,5,6 guiyu:2,5,7,8 sacabambaspis:7 entelognathus:5 suchomimus:3,8 acrocanthosaurus:3,4,5 giganotosaurus:4,5,7 edmontosaurus:5 yutyrannus:5,6 utahraptor:7 allosaurus:2 australopithecus:5 argentavis:7,8 thylacosmilus:7,8 deinosuchus:6,8 hatzegopteryx:2 shonisaurus:6,7,8 eurypterus:7,8 jaekelopterus:4,5,6,7,8 dunkleosteus:7,8 opabinia:4,5,7,8 hallucigenia:7 tullimonstrum:7 meganeura:3,7,8 arthropleura:3,7 pseudopulex:5 dimetrodon:1,7 inostrancevia:5,7 tanystropheus:5,7 titanoboa:3,8 paraceratherium:3,4,7 megatherium:7 glyptodon:3,6 p-ordovician:4,10 p-silurian:9 p-devonian:11 p-triassic:8 p-jurassic:11 p-cretaceous:11'.split(' ').flatMap(s => { const [id, l] = s.split(':'); return l.split(',').map(i => `${id}:${i}`); }));
const fair = k => factAt(k) && !VAGUE.has(k);
const learn = k => { if (!state.review[k] && fair(k)) state.review[k] = [0, dayNo() + 1]; };
const dueFacts = () => { const now = dayNo(); return Object.entries(state.review).filter(([k, r]) => r[1] <= now && fair(k)).sort((a, b) => a[1][1] - b[1][1]).map(([k]) => k); };
// Facts seen before this feature existed join in over a week, not all at once.
function startReview() { if (state.reviewOn) return; state.reviewOn = 1; shuffle(Object.keys(state.seen).filter(fair)).forEach((k, i) => { if (!state.review[k]) state.review[k] = [0, dayNo() + i % 7]; }); save(); }
function graded(k, ok) { const r = state.review[k] || [0, 0], box = ok ? Math.min(GAPS.length - 1, r[0] + 1) : 0; state.review[k] = [box, dayNo() + GAPS[box]]; save(); return GAPS[box]; }

// Turns a fact into "which animal is this?" by blanking out anything that gives the name away.
const ALIAS = { trex: ['T\\. rex', 'Tyrannosaur\\w*'], sealily: ['sea lil(?:y|ies)', 'crinoids?'], australopithecus: ['Lucy'], megaloceros: ['Irish elk'], 'p-quaternary': ['Ice Ages?'], 'p-cambrian': ['Cambria\\b'], 'p-ordovician': ['Ordovices'], 'p-silurian': ['Silures'], 'p-devonian': ['Devon\\b'], meganeura: ['Meganeurop\\w*'], titanomyrma: ['giant ants?'], haidomyrmex: ['hell ants?'], pseudopulex: ['fleas?'] };
const nameTest = c => new RegExp(`\\b(?:the |a |an )?(?:${[...(ALIAS[c.id] || []), ...`${c.name} ${c.id}`.split(/[\s-]+/).filter(w => w.length > 4).map(w => w.replace(/(us|s)$/i, '') + '\\w*')].join('|')})(?:\\s+rex)?`, 'gi');
const blanked = (c, f) => f.replace(nameTest(c), '_____').replace(/_____(?:\s+_____)+/g, '_____').replace(/^_____/, '_____');
function question(k) {
  const { c, f, age } = factAt(k), all = age ? PERIODS : CREATURES, free = shuffle(all.filter(x => x !== c && !nameTest(x).test(f)));
  // One look-alike from the same group and one from another keeps it fair but not obvious.
  const others = age ? free.slice(0, 2) : [free.find(x => x.g === c.g), free.find(x => x.g !== c.g)];
  return { k, c, age, text: blanked(c, f), opts: shuffle([c, ...others]) };
}
const waitWords = n => n === 1 ? 'tomorrow' : n < 14 ? `in ${n} days` : n < 60 ? `in ${Math.round(n / 7)} weeks` : `in ${Math.round(n / 30)} months`;
const questionHTML = q => `<div class="recall"><h2>${q.age ? 'Which time period?' : 'Which one was it?'}</h2><p class="clue">${q.text}</p></div><div class="trio">${q.opts.map(o => `<button class="big">${art(o.stars ? o.stars[0] : o.id)}<span>${o.name}</span></button>`).join('')}</div>`;
const answerWords = (q, ok, wait) => `${ok ? 'Yes!' : `It was ${q.c.name}.`} You’ll see this again ${waitWords(wait)}.`;
const REVISE = { id: 'revise', name: 'Revision', c: '#b3e1b6', art: 'archaeopteryx', unit: 'right', better: 'high', quiet: 1,
  how: 'Facts you’ve already seen come back just as you’re likely to be forgetting them. Up to ten at a time.',
  run(el, api) {
    const list = dueFacts().slice(0, 10); let i = 0, score = 0;
    if (!list.length) return api.end(0, 'Nothing is ready yet. Come back tomorrow.');
    const round = () => { const q = question(list[i]); let done = false; api.hud(`${i + 1} of ${list.length}`); el.innerHTML = `${questionHTML(q)}<p class="sub"></p>`;
      const bs = $$(el, '.trio button'), right = q.opts.indexOf(q.c);
      bs.forEach((b, n) => press(b, () => { if (done) return; done = true; const ok = n === right, wait = graded(q.k, ok); bs[right].classList.add('yes'); if (ok) { score++; api.good(); } else { b.classList.add('no'); api.bad(); }
        FX.hop(bs[right].querySelector('.art')); el.querySelector('.sub').textContent = answerWords(q, ok, wait); api.later(() => ++i < list.length ? round() : api.end(score, score === list.length ? 'Every one right.' : 'The ones you missed come back tomorrow.'), ok ? 1500 : 2600); })); };
    round();
  } };

// Levels and progress --------------------------------------------------------------------------
// goal: the score that moves you up a level. floor: two rounds in a row worse than this move you down.
const AIM = { react: [320, 480], bugs: [25, 12], sums: [18, 8], pairs: [14, 24], trail: [8, 3], digits: [7, 4], eggs: [8, 4], order: [8, 4], back: [85, 55], count: [32, 70], clash: [30, 14], odd: [16, 7], five: [350, 1200], first: [8, 1], shadow: [9, 4], words: [50, 130], who: [9, 4], sudoku: [10, 25], chess: [4, 1] };
const TOP = 10;
const TWIST = { react: 'Blue flashes try to trick you. Only tap for yellow.', bugs: 'They’re quicker, and more of them are red.', sums: 'The numbers start bigger.', pairs: L => L > 3 ? 'More tiles, and they flip back sooner.' : 'Tiles flip back sooner.', trail: 'The herd moves faster.', digits: 'You get less time to look.', eggs: 'The nests light up for less time.', order: 'The numbers hide themselves after a few seconds.', back: 'It moves faster, with more animals.', count: L => L > 4 ? 'The numbers are tilted and coloured to distract you.' : 'The colours are there to distract you.', clash: L => L > 4 ? 'Six colours, and the buttons move around.' : 'The buttons move around.', odd: 'The shades start closer together.', five: 'Uneven beats try to throw you off.', first: 'The animals lived closer together in time.', shadow: L => L > 4 ? 'Six names, and the shadow is tipped over.' : 'Six names to choose from.', words: L => L > 6 ? 'Longer words, and no clues.' : 'Longer words.', who: 'You only see a close-up.', sudoku: L => L > 6 ? 'Fewer numbers, and you’ll need to rule things out in pairs.' : 'Fewer numbers to start from.', chess: 'The moves are harder to spot.' };
const twist = (id, L) => L < 2 || !TWIST[id] ? '' : typeof TWIST[id] === 'function' ? TWIST[id](L) : TWIST[id];
const levelOf = id => state.level[id] || 1;
const goalOf = (id, L) => id === 'pairs' ? pairsIn(L) + Math.round(pairsIn(L) * .75) : id === 'sudoku' ? MINUTES[L - 1] : AIM[id][0];
const pairsIn = L => L < 4 ? 8 : L < 7 ? 10 : 12;
// The best score is kept for each level, because the same score means more on a harder one.
const bestOf = (id, L = levelOf(id)) => L === 1 ? state.best[id] : state.bestAt[`${id}:${L}`];
const setBest = (id, L, v) => { if (L === 1) state.best[id] = v; else state.bestAt[`${id}:${L}`] = v; };
// 0 means just starting level 1, 1 means finished level 1, and so on.
const rating = (id, L, score) => { const goal = goalOf(id, L), floor = id === 'pairs' ? pairsIn(L) * 3 : id === 'sudoku' ? goal * 2.5 : AIM[id][1]; return L - 1 + Math.max(0, Math.min(1, (score - floor) / (goal - floor))); };
// Moves the level after a round and says what happened.
function levelAfter(g, L, score) {
  if (!AIM[g.id]) return '';
  const p = rating(g.id, L, score) - (L - 1), low = state.low;
  if (p >= 1) { low[g.id] = 0; if (L === TOP) return 'That’s the top level, beaten.'; state.level[g.id] = L + 1; return `Level up! You’re on level ${L + 1} now.`; }
  if (p > 0 || L === 1) { low[g.id] = 0; } else if ((low[g.id] = (low[g.id] || 0) + 1) > 1) { low[g.id] = 0; state.level[g.id] = L - 1; return `Back to level ${L - 1} to build up again.`; }
  return `${goalWords(g, L)} to ${L === TOP ? 'beat the top level' : `reach level ${L + 1}`}.`;
}
const goalWords = (g, L) => { const n = goalOf(g.id, L); if (g.id === 'sudoku') return `Finish in ${n} minutes or less`; if (g.id === 'chess') return `Solve ${n} or more`; return g.better === 'low' ? `Score ${n} ${g.unit} or less` : `Score ${n}${g.unit === '%' ? '%' : ''} or more`; };
// Rounds played before levels existed still count, as level 1.
function startLog() { if (state.log.length || state.logOn) return; state.logOn = 1; const olds = GAMES.filter(g => AIM[g.id]).map(g => (state.hist[g.id] || []).map(v => [0, g.id, 1, v])); for (let i = 0; i < 5; i++) olds.forEach(o => { if (o[i]) state.log.push(o[i]); }); }
// Levels climbed in one skill, round by round. A game you've only just tried adds nothing, so new games never drag the line down.
function climb(skill) {
  const last = {}, now = {}; let sum = 0; const out = [];
  state.log.forEach(([day, id, L, score]) => { const g = GAMES.find(x => x.id === id); if (!g || g.skill !== skill || !AIM[id]) return;
    const seen = last[id] = [...(last[id] || []), rating(id, L, score)].slice(-3), r = seen.reduce((a, b) => a + b) / seen.length; if (now[id] != null) sum += r - now[id]; now[id] = r; out.push({ day, name: g.name, L, y: sum }); });
  return out.slice(-40);
}
const levelsText = n => { const v = Math.round(Math.abs(n) * 10) / 10; return !v ? 'Level with where you started' : `${v} ${v === 1 ? 'level' : 'levels'} ${n > 0 ? 'up' : 'down'}`; };
const dayWords = d => !d ? 'An earlier round' : d === dayNo() ? 'Today' : new Date(d * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
function climbHTML(skill) {
  const pts = climb(skill); if (pts.length < 3) return '';
  const lo = Math.min(0, ...pts.map(p => p.y)), hi = Math.max(1, ...pts.map(p => p.y)), X = i => 6 + i / (pts.length - 1) * 308, Y = v => 60 - (v - lo) / (hi - lo) * 50, end = pts[pts.length - 1];
  return `<figure class="climb" data-skill="${skill}"><figcaption><b>${levelsText(end.y)}</b><span>${pts.length === 40 ? 'Last 40' : `Your ${pts.length}`} rounds</span></figcaption><svg viewBox="0 0 320 70" role="img" aria-label="${skill}: ${levelsText(end.y)} over ${pts.length} rounds"><path class="base" d="M6 ${Y(0)}H314"/><path class="line" d="M${pts.map((p, i) => `${X(i).toFixed(1)} ${Y(p.y).toFixed(1)}`).join('L')}"/><path class="cross" d="M0 6V64" hidden/><circle r="5" cx="${X(pts.length - 1)}" cy="${Y(end.y)}"/></svg></figure>`;
}
// Slide a finger along a line to read each round.
function climbTouch(root) {
  $$(root, '.climb').forEach(f => { const pts = climb(f.dataset.skill), svg = f.querySelector('svg'), dot = f.querySelector('circle'), cross = f.querySelector('.cross'), b = f.querySelector('b'), s = f.querySelector('span'), was = [b.textContent, s.textContent, dot.getAttribute('cx'), dot.getAttribute('cy')], line = f.querySelector('.line').getAttribute('d').slice(1).split('L').map(p => p.split(' '));
    const at = e => { const r = svg.getBoundingClientRect(), i = Math.max(0, Math.min(pts.length - 1, Math.round(((e.clientX - r.left) / r.width * 320 - 6) / 308 * (pts.length - 1)))), p = pts[i]; dot.setAttribute('cx', line[i][0]); dot.setAttribute('cy', line[i][1]); cross.setAttribute('d', `M${line[i][0]} 4V66`); cross.removeAttribute('hidden'); b.textContent = levelsText(p.y); s.textContent = `${dayWords(p.day)}, ${p.name}, level ${p.L}`; };
    const off = () => { [b.textContent, s.textContent] = was; dot.setAttribute('cx', was[2]); dot.setAttribute('cy', was[3]); cross.setAttribute('hidden', ''); };
    svg.addEventListener('pointerdown', at); svg.addEventListener('pointermove', at); ['pointerleave', 'pointercancel', 'pointerup'].forEach(t => svg.addEventListener(t, off)); });
}

// Full-screen paleo-art ---------------------------------------------------------------------
// Swipe between an animal's pictures. Pinch, or double-tap, to look closer.
const credit = p => `${p.note ? `${p.note}. ` : ''}${p.photo ? 'Photo' : 'Art'} by ${p.by}. <a href="${p.page}" target="_blank" rel="noopener">Source</a>, ${p.licurl ? `<a href="${p.licurl}" target="_blank" rel="noopener">${p.lic}</a>` : p.lic}`;
function openArt(id, k) {
  const box = document.getElementById('viewer'), list = PALEO[id], c = byId[id] || ageById[id];
  box.innerHTML = `<header><b>${c.name}</b><span></span>${sheetX}</header><div class="reel">${list.map(p => `<figure><img src="paleo/${p.f}" alt="${p.note || 'Artist’s picture'}: ${c.name}" draggable="false"><p>${credit(p)}</p></figure>`).join('')}</div>`; box.hidden = false;
  const reel = box.querySelector('.reel'), where = box.querySelector('span'), figs = $$(reel, 'figure'); let at = k, z = { s: 1, x: 0, y: 0 }, from = null, lastTap = 0;
  const img = () => figs[at].querySelector('img');
  const paint = (soft) => { const i = img(); if (!i) return; const w = i.offsetWidth, h = i.offsetHeight, fw = figs[at].clientWidth, fh = figs[at].clientHeight, mx = Math.max(0, (w * z.s - fw) / 2), my = Math.max(0, (h * z.s - fh) / 2); z.x = Math.max(-mx, Math.min(mx, z.x)); z.y = Math.max(-my, Math.min(my, z.y)); i.style.transition = soft ? 'transform .22s ease-out' : ''; i.style.transform = z.s === 1 ? '' : `translate(${z.x}px,${z.y}px) scale(${z.s})`; reel.classList.toggle('zoomed', z.s > 1); };
  const reset = soft => { z = { s: 1, x: 0, y: 0 }; paint(soft); };
  const label = () => { where.textContent = list.length > 1 ? `${at + 1} of ${list.length}` : ''; };
  // Keeps the spot under your fingers in place while the picture grows.
  const zoomTo = (s, px, py, base) => { if (!img()) return; const r = figs[at].getBoundingClientRect(), i = img(), cx = r.left + i.offsetLeft + i.offsetWidth / 2, cy = r.top + i.offsetTop + i.offsetHeight / 2, b = base || z, k2 = s / b.s; z = { s, x: px - cx - (px - cx - b.x) * k2, y: py - cy - (py - cy - b.y) * k2 }; };
  reel.scrollLeft = k * reel.clientWidth; label();
  reel.addEventListener('scroll', () => { const n = Math.round(reel.scrollLeft / reel.clientWidth); if (n === at || !figs[n]) return; reset(); at = n; label(); });
  const mid = t => [(t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2], gap = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  const begin = e => { const t = e.touches; from = t.length === 2 ? { d: gap(t), m: mid(t), z: { ...z } } : t.length === 1 && z.s > 1 ? { p: [t[0].clientX, t[0].clientY], z: { ...z } } : null; if (from && e.cancelable) e.preventDefault(); };
  // A finger on a link must still be able to open it.
  reel.addEventListener('touchstart', e => { if (!e.target.closest('a')) begin(e); }, { passive: false });
  reel.addEventListener('touchmove', e => { if (!from) return; if (e.cancelable) e.preventDefault(); const t = e.touches; if (from.d && t.length === 2) { const m = mid(t), s = Math.max(.8, Math.min(6, from.z.s * gap(t) / from.d)); zoomTo(s, from.m[0], from.m[1], from.z); z.x += m[0] - from.m[0]; z.y += m[1] - from.m[1]; paint(); } else if (from.p && t.length === 1) { z = { s: from.z.s, x: from.z.x + t[0].clientX - from.p[0], y: from.z.y + t[0].clientY - from.p[1] }; paint(); } }, { passive: false });
  const twice = (x, y) => { if (z.s > 1) reset(true); else { zoomTo(2.6, x, y); paint(true); } };
  // Touches we handle ourselves never become clicks, so double-taps are spotted here too.
  reel.addEventListener('touchend', e => { const quick = from && from.p && e.changedTouches.length === 1 && Math.hypot(e.changedTouches[0].clientX - from.p[0], e.changedTouches[0].clientY - from.p[1]) < 10; if (z.s < 1.08) reset(true); if (quick) { const now = Date.now(); if (now - lastTap < 320) { lastTap = 0; twice(0, 0); } else lastTap = now; } if (e.touches.length) begin(e); else from = null; });
  reel.addEventListener('click', e => { if (e.target.tagName !== 'IMG') return; const now = Date.now(); if (now - lastTap < 320) { lastTap = 0; twice(e.clientX, e.clientY); } else lastTap = now; });
  reel.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.outerHTML = '<div class="gone">Connect to the internet once to load this picture.</div>'; }, true);
  box.querySelector('.x').onclick = () => { box.hidden = true; box.innerHTML = ''; };
  box.step = d => { const n = Math.max(0, Math.min(list.length - 1, at + d)); reset(); reel.scrollTo({ left: n * reel.clientWidth, behavior: 'smooth' }); };
}

// Where its fossils were found ------------------------------------------------------------------
// The coastlines are simplified by hand. Numbers are longitude, latitude.
const LAND = ['-168,66 -162,70 -156,71 -141,70 -128,70 -115,68 -108,68 -95,68 -94,72 -86,69 -82,69 -81,67 -87,64 -94,61 -94,58.5 -88,56.5 -82,55 -82,52 -79,51 -79,55 -77,57 -78,62 -73,62 -70,60 -68,58.5 -64,60 -61,56 -56,52 -60,50 -66,50 -65,48.5 -64,46 -60,46 -66,43.5 -70,43.5 -70,41.5 -74,40.5 -76,37 -76,35 -81,31.5 -80,27 -80.5,25 -82,27.5 -84,30 -89,30 -94,29.5 -97,27.5 -97.5,22 -95,18.5 -91,18.5 -90,21 -87,21.5 -88,17 -88,15.8 -83.5,15 -83.5,11 -81,9 -77.5,8.5 -80,7.3 -83,8.3 -86,10.5 -88,13 -92,14.5 -95,16 -100,17 -105,20 -106,23 -109,26 -112.5,29.5 -114.7,31.5 -112,27 -110,23 -112,24.5 -115,28 -117,32.5 -121,34.5 -124,39.5 -124,46 -123,49 -128,51 -131,55 -135,58.5 -140,60 -147,61 -152,59.5 -156,57.5 -163,55 -158,58.5 -162,59 -165,61 -165,64 -161,64.5', '-62,66 -68,63 -72,63 -78,65 -73,67 -78,70 -89,71 -89,73.5 -80,73.5 -70,70.5', '-105,69 -116,69 -118,71.5 -115,73 -106,73 -101,70', '-62,82.5 -75,79 -80,76 -90,76.5 -92,80 -85,82', '-125,72 -120,74.5 -117,73 -122,71.3', '-45,60 -52,65 -54,69 -58,74 -68,76 -72,78 -62,81 -40,83 -22,82 -20,76 -22,71 -30,68 -40,65', '-84,22 -80,23 -75,20.2 -77,20 -80,22', '-74,19.8 -69,19 -71,18 -74,18.3', '-77.5,8.5 -74,11 -71.5,12 -67,10.5 -62,10.5 -57,6 -51,4.5 -50,0 -44,-2.5 -39,-3.5 -35,-6 -35,-9 -39,-13 -39,-18 -41,-22 -46,-24 -48.5,-27 -52,-33 -57,-35 -57,-38 -62,-39 -65,-42 -65,-45 -67.5,-46.5 -66,-48 -69,-51 -68.5,-53 -65.5,-55 -70,-55 -74,-52 -75.5,-47 -73.5,-42 -73.5,-37 -71.5,-31 -70.2,-19 -76,-14 -81,-6 -80,-3 -80,0.5 -77.5,3.5', '-6,35.8 3,37 10,37.3 11,34 15,32.3 20,31 22,32.7 29,31 34,31.2 32.5,29.5 35.5,24 37.5,19 39.5,15.3 43,12 44,10.5 51,11.8 48,5 44,1.5 40,-3 39,-7 40.5,-11 40.5,-15 35,-20 35.5,-24 32.5,-26 31,-30 26,-34 20,-34.8 18,-32 15,-26.5 12,-18 13.5,-12 12,-6 9,-1 9.5,4 5,4.5 2,6.3 -4,5.2 -8,4.5 -13,8.5 -16.5,12.5 -17.5,14.7 -16,19 -17,21.5 -13,27.7 -9.7,30 -9,33', '49.3,-12 50.3,-15.5 47,-25 44,-24.5 43.5,-21.5 44.5,-16.5', '-9.5,38.7 -9,43 -1.8,43.5 -1.2,46 -4.7,48.3 -1.5,48.7 1.5,50.5 4,52 8.5,53.8 8.2,57 10.5,57.6 10.5,54.5 14,54 18.5,54.7 21,55.5 21.5,57.5 24,57.3 23.5,59.2 29,60 22.5,60 21.3,62.5 25,65 22,65.7 17.5,62 19,60 16.5,56.5 14,55.4 12.7,56 11,59 7,58 5,60 5,62 12,66 16,69 22,70.3 28,71 33,69.5 41,67.5 40,66 34,66.8 38,64 44,66 44,68.5 54,68.5 60,69 68,69 67,72 72,73 73,71 80,73.5 87,75 98,76 104,77.7 113,74 127,73.3 131,71 140,72.5 150,71.5 160,69.7 170,70 180,69 180,65 177,62.5 170,60 163,60 163,56.5 157,51 156,57 162,61.5 155,59.3 143,59.3 136,55 141,52.5 140,48 135,43.5 130.5,42.3 127.5,39.5 129.4,37 129,35.2 126.5,34.5 126.5,37.5 125,39.6 121.5,39 122,40.5 118,39 120,37.7 122.5,37 119.3,35 122,31.5 121.5,28.5 117,23.5 110,21 108,21.5 106,19 109,12.5 105,8.7 105,10.5 100.5,13.5 99.3,9.5 103.3,4.5 104,1.4 101,3 98.3,8 98.5,14 97,17 94.3,16 92,21 88,21.7 82.3,16.5 80.2,15 80,12 77.5,8 74.5,13.5 72.7,20 70,21 67,24.7 61.5,25.2 57,27 51.5,28 48,30 50,26.5 51.5,24.5 56.2,26 56.5,24.5 59.7,22.5 55,17.5 45,12.8 43,13 42.5,16.5 39,21 35,28 35,32 36,36.5 30.5,36.7 27.5,37 26.5,39.5 30,41 35,42 41.5,41.6 38,44.5 36,45.3 33,44.6 31,46.5 28.5,43.7 28,41.5 23.5,40.5 24,38 22.5,36.5 19.5,41.5 13.7,45.5 12.5,44 16,41.8 18.4,40 16.5,38 15.6,40 12,42 8.8,44.4 3.2,43 3,41.8 -0.3,39.5 -2,36.8 -5.5,36 -6.5,37 -9,37', '-5.5,50 1,51 1.5,52.8 -2,55.8 -2,57.6 -5,58.6 -6,56.5 -3,54.5 -4.5,53 -5,51.7 -3,51.3', '-6,52.2 -10,51.7 -9.5,54 -7.5,55.3 -5.7,54.5', '-22,64 -18,63.5 -14,65 -16,66.5 -23,66.2', '12,79.5 16,77 25,80', '52,71 57,70.7 56,73.5 68,77 60,76', '130,31.5 131,34 136,35.7 140,39 140.5,41.3 142,39.5 141,36 136,33.7', '140,42 142,45.3 145.3,43.5 143,42', '142,54 143.5,49 142.5,46.2 142,50', '121,25.2 121.8,24.8 120.8,22 120,23', '120.5,18.4 122.2,18.4 121.7,15.5 124,13 120.5,14', '122,7 125.5,9.7 126.3,7 124,6', '109,1.5 113,3.2 117,7 119,5 117.5,1 116,-4 110.5,-3', '95.3,5.6 98,4 104,-1.5 106,-3 105.5,-5.8 102,-4', '105.3,-6.7 111,-6.5 114.5,-8 108,-7.8', '119.5,-5.4 119.8,0.5 125,1.5 121,0.5 122.5,-4.5 121,-3 120.5,-5.5', '131,-1 138,-1.6 146,-6.3 150.5,-10.5 146,-9 142,-9.2 138,-8 132.5,-4', '80,9.7 81.8,7.5 80.2,6', '114,-22 114,-26 115.5,-32 115,-34.3 118,-35 124,-33.5 129,-31.7 134,-32.7 136,-35 137.8,-33 138.5,-35.7 141,-38.3 146.3,-39 150,-37.5 153,-31 153.2,-26 149,-21 146,-18.8 142.5,-10.8 141,-16.5 139.5,-17.5 135.5,-15 136.7,-12.2 132.5,-11.3 129.5,-15 126,-14 122,-18', '144.7,-40.8 148.3,-41 147,-43.6', '172.7,-34.5 178.4,-37.7 175.3,-41.6 174,-39.3 174.8,-37', '173,-40.7 174,-42 170.7,-45.9 166.5,-46 171,-42', '-180,-78 -150,-77 -120,-74 -100,-73 -75,-73 -62,-65 -58,-63.5 -62,-70 -62,-75 -40,-78 -20,-73 0,-70 30,-69 55,-67 90,-66.5 135,-66 170,-71.5 165,-78 180,-78 180,-86 -180,-86'];
const LAKES = ['47,45 51,47 53,45 51,43 53.5,40 54,37 50,37.5 49,40.5 47.5,43'];
const DIGS = { trex: '-106.9,47.5 -103,45 -112.5,50.7 -108.4,49.4 -104.5,43.3', triceratops: '-107,47.5 -104.6,43 -103,45.5 -107,49.3 -104.8,39.8', velociraptor: '103.7,44.1 106.7,41.7', spinosaurus: '28.9,28.3 -4,31', ankylosaurus: '-107,47.5 -113,51.9 -104.5,43.3', parasaurolophus: '-111.5,50.8 -108,36.3 -111.7,37.5', therizinosaurus: '101,43.5', pachycephalosaurus: '-103,45 -106,47.3 -104.5,43.3', stegosaurus: '-105.2,38.5 -106,41.9 -110.7,39.3 -9.2,39.2', brachiosaurus: '-108.6,39.1 -109.3,40.4', archaeopteryx: '11,48.9', coelophysis: '-106.5,36.3 -109.8,35', sacabambaspis: '-65.7,-17.8 133,-24 57.5,22.9', sealily: '-86.9,40 9.5,48.6 -4.4,31.4 105,26 115.5,-25', entelognathus: '103.8,25.5', guiyu: '103.8,25.5', livyatan: '-75.6,-14.5', argentavis: '-63.6,-37.2 -66.5,-27', thylacosmilus: '-66.8,-27.2 -64,-37', australopithecus: '40.6,11.1 35.2,-3.2 24.6,-27.5 27.7,-26', mosasaurus: '5.7,50.8 -99.5,44 -74.8,39.8 -6.8,32.7 -57,-64', archelon: '-103,43.5', elasmosaurus: '-101,38.9', deinosuchus: '-103.3,29.3 -109.5,47.5 -78,34.9 -85,32.4', allosaurus: '-110.7,39.3 -107.8,44.2 -105.2,38.5 -9.2,39.2', suchomimus: '9.4,16.6', deinocheirus: '100.9,43.5', acrocanthosaurus: '-95.6,34.2 -97.8,32.2 -108,45 -76.8,39', giganotosaurus: '-68.8,-39.3', edmontosaurus: '-112.8,51.5 -106.9,47.5 -103,45.3 -104.6,43.3', yutyrannus: '120.7,41.8', utahraptor: '-109.6,38.8', pachyrhinosaurus: '-118.8,55.1 -112.9,49.9 -153.5,69.5', hatzegopteryx: '22.9,45.6', quetzalcoatlus: '-103.2,29.3', shonisaurus: '-117.6,38.9', basilosaurus: '-92.3,31.9 -88.2,31.7 30,29.3', megalodon: '-76.8,35.4 -81.9,27.5 -75.5,-14.6 14.4,35.9 139.3,36.1 145,-38', helicoprion: '-111.3,42.7 57.8,56.6 115.5,-25 139.3,36.4', dunkleosteus: '-81.8,41.4 -4.4,31 20.6,50.9', tiktaalik: '-86.3,77.2', eurypterus: '-75,43 -79,42.9 22.5,58.4 26.5,48.7', jaekelopterus: '6.6,50.2 -109.6,44.9', endoceras: '-75.3,43.3 -84.5,39.1 25,59.3', trilobite: '-113.3,39.3 -4.4,31.2 -3.5,52.2 14,49.9 102.9,24.7 -66,-19 137.5,-35.6 31,59.8', anomalocaris: '-116.5,51.4 102.9,24.7 137.5,-35.6', opabinia: '-116.5,51.4', hallucigenia: '-116.5,51.4 102.9,24.7', tullimonstrum: '-88.3,41.3', meganeura: '2.7,46.3', arthropleura: '-1.8,55.4 4.4,46.7 7,49.3 -64.4,45.7', palaeodictyoptera: '2.7,46.3 -88.3,41.3 7.2,51.4 86,54 105,37', haidomyrmex: '96.7,26.3', titanomyrma: '8.75,49.9 -108,41.8', pseudopulex: '119.2,41.3 120.8,41.6', dimetrodon: '-99,33.6 -98,34.7 10.6,50.8', diplocaulus: '-99.3,33.5 -98,34.7 -9,30.9', inostrancevia: '45.5,61.2 25.9,-29.2', lystrosaurus: '25,-31 87,23.6 165,-84 89,44', tanystropheus: '8.95,45.9 104.9,25.2 34.8,30.6', titanoboa: '-72.6,11.1', gastornis: '3.9,49.2 11.9,51.3 -108,44.2 111.4,33', paraceratherium: '69.2,29 61,47.5 102,45.2 103.2,35.5', megatherium: '-59.1,-34.6 -64.7,-21.5 -56,-34', glyptodon: '-59.5,-34.8 -64.7,-21.5 -56,-34', smilodon: '-118.4,34.1 -81.9,28 -59,-34.7 -43.9,-19.6', megaloceros: '-6.4,53.2 8.3,50 62.7,56.8', mammoth: '-179,71 142,71 71.7,68.6 31.4,49.6 -147.7,64.9 -103.5,43.4' };
const spot = p => { const [x, y] = p.split(',').map(Number); return [x + 180, 84 - y]; }, inside = ([x, y]) => [Math.max(7, Math.min(353, x)), Math.max(7, Math.min(161, y))];
let landPath = '';
function mapHTML(c) {
  if (!DIGS[c.id]) return '';
  const path = l => l.map(q => 'M' + q.split(' ').map(p => spot(p).join(' ')).join('L') + 'Z').join(''), dots = DIGS[c.id].split(' ').map(spot).map(inside);
  landPath = landPath || `<path class="land" d="${path(LAND)}"/><path class="lake" d="${path(LAKES)}"/>`;
  return `<section><h2>Where it was found</h2><div class="map"><svg viewBox="0 0 360 168" role="img" aria-label="World map. Fossils found in: ${c.place}.">${landPath}${dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`).join('')}</svg><p><b>${c.place}</b>${dots.length > 1 ? 'Some of the best-known places, on today’s map.' : 'Shown on today’s map.'}${c.from > 5 ? ' The land has moved since then.' : ''}</p></div></section>`;
}

// Backup --------------------------------------------------------------------------------------------
// Favourites and scores live only on this phone, so this turns them into a file you can keep.
async function saveBackup() {
  flush(); const text = JSON.stringify({ app: 'deep-time', made: new Date().toISOString(), state }), name = `deep-time-backup-${today()}`;
  // iPhones open the share sheet, where "Save to Files" keeps a copy. Anything else downloads it.
  for (const [ext, type] of [['json', 'application/json'], ['txt', 'text/plain']]) {
    const file = new File([text], `${name}.${ext}`, { type });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return toast('Backup ready'); } catch (e) { if (e.name === 'AbortError') return; } }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = `${name}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Backup saved');
}
// Bringing a backup in only ever adds: whichever copy is further along wins, and nothing here is removed.
function mergeBackup(text) {
  let d; try { d = JSON.parse(text); } catch (e) { return false; }
  const b = d && d.app === 'deep-time' && d.state; if (!b || !Array.isArray(b.saved)) return false;
  const nums = o => Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => /^[\w:-]+$/.test(k) && Number.isFinite(v)), big = f => nums(b[f]).forEach(([k, v]) => { state[f][k] = Math.max(state[f][k] || 0, v); });
  ['met', 'seen', 'plays'].forEach(big); nums(b.level).forEach(([k, v]) => { if (AIM[k] && !(k === 'sudoku' && state.keep.sudoku)) state.level[k] = Math.max(1, Math.min(TOP, Math.max(state.level[k] || 1, Math.round(v)))); });
  state.saved.push(...b.saved.filter(k => typeof k === 'string' && factAt(k) && !state.saved.includes(k)));
  for (const f of ['best', 'bestAt']) nums(b[f]).forEach(([k, v]) => { const g = GAMES.find(x => x.id === k.split(':')[0]); if (g && (state[f][k] == null || (g.better === 'low' ? v < state[f][k] : v > state[f][k]))) state[f][k] = v; });
  Object.entries(b.days || {}).forEach(([k, v]) => { if (/^\d{4}-\d\d-\d\d$/.test(k) && Array.isArray(v)) state.days[k] = [...new Set([...(state.days[k] || []), ...v.filter(x => GAMES.some(g => g.id === x) || x === 'revise')])]; });
  Object.entries(b.hist || {}).forEach(([k, v]) => { if (GAMES.some(g => g.id === k) && Array.isArray(v) && !(state.hist[k] || []).length) state.hist[k] = v.filter(Number.isFinite).slice(-5); });
  Object.entries(b.review || {}).forEach(([k, r]) => { if (factAt(k) && Array.isArray(r) && r.every(Number.isFinite) && GAPS[r[0]] && (!state.review[k] || r[0] > state.review[k][0])) state.review[k] = [r[0], r[1]]; });
  const log = Array.isArray(b.log) ? b.log.filter(e => Array.isArray(e) && e.length === 4 && AIM[e[1]] && [e[0], e[2], e[3]].every(Number.isFinite)) : []; if (log.length > state.log.length) state.log = log; if (Array.isArray(b.chess)) state.chess = [...new Set([...state.chess, ...b.chess.filter(t => typeof t === 'string' && /^([1-9]|10):\d{1,2}$/.test(t))])]; const s = b.keep && b.keep.sudoku, grid = a => Array.isArray(a) && a.length === 81 && a.every(Number.isInteger); if (!state.keep.sudoku && s && s.L === levelOf('sudoku') && /^\d{81}$/.test(s.p) && /^[1-9]{81}$/.test(s.a) && grid(s.g) && grid(s.n) && [s.t, s.miss].every(Number.isFinite)) state.keep.sudoku = s;
  save(); return true;
}
const backupHTML = () => '<h2>Backup</h2><p class="lead" style="margin:-6px 0 12px">Your favourites and scores are only on this phone. Save them to a file, and you can bring them back if you ever delete the app.</p><div class="tf"><button class="big alt" id="keepall">Save a backup</button><button class="big alt" id="bringback">Bring one back</button></div><input type="file" id="backfile" accept=".json,.txt,application/json,text/plain" hidden>';
function wireBackup(root, after) {
  const pick = root.querySelector('#backfile'); root.querySelector('#keepall').onclick = saveBackup; root.querySelector('#bringback').onclick = () => pick.click();
  pick.onchange = async () => { const f = pick.files[0]; if (!f) return; const ok = f.size < 5e6 && mergeBackup(await f.text()); pick.value = ''; toast(ok ? 'Your backup is back' : 'That isn’t a Deep Time backup'); if (ok) after(); };
}
