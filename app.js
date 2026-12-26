// Saved state, the feed, the collection and the detail sheet.
const $ = id => document.getElementById(id);

// State ---------------------------------------------------------------------------------
// In the iPhone app the state is handed in by Swift and saved to UserDefaults; in a browser it's localStorage.
const KEY = 'deeptime.v1';
const state = { saved: [], met: {}, seen: {}, best: {}, plays: {}, hist: {}, days: {}, sound: false, review: {}, level: {}, low: {}, bestAt: {}, log: [], keep: {}, chess: [] };
try { Object.assign(state, JSON.parse(window.NATIVE_STATE || localStorage.getItem(KEY) || '{}')); } catch (e) { /* start fresh */ }
const native = (name, body) => { const h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers[name]; if (h) { h.postMessage(body); return true; } return false; };
let saveTimer;
function save() { clearTimeout(saveTimer); saveTimer = setTimeout(flush, 250); }
function flush() { const s = JSON.stringify(state); if (!native('save', s)) try { localStorage.setItem(KEY, s); } catch (e) { /* private mode */ } }
addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
const haptic = kind => { if (!native('haptic', kind) && navigator.vibrate) try { navigator.vibrate(kind === 'error' ? 60 : 12); } catch (e) { /* not allowed */ } };
let audio;
function beep(freq, len) { if (!state.sound) return; try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime; o.type = 'triangle'; o.frequency.value = freq; g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len); } catch (e) { /* no audio */ } }
const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function markPlayed(id) { const d = state.days[today()] = state.days[today()] || []; if (!d.includes(id)) d.push(id); }
let toastTimer;
function toast(t) { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 1500); }

// Words for ages and sizes -----------------------------------------------------------------
const num = m => m >= 1 ? String(m) : Math.round(m * 1e6).toLocaleString('en');
const agoOne = m => m >= 1 ? `${m} million years ago` : `${num(m)} years ago`;
const ago = (a, b) => !b ? `${a} million years ago to today` : b >= 1 ? `${a} to ${b} million years ago` : a >= 1 ? `${a} million to ${num(b)} years ago` : `${num(a)} to ${num(b)} years ago`;
const metres = m => { const x = m >= 1 ? [m, 'm'] : m >= .01 ? [Math.round(m * 1000) / 10, 'cm'] : [Math.round(m * 1000), 'mm']; const inch = m * 39.37; return `${x[0]} ${x[1]} (${inch >= 24 ? Math.round(inch / 12) + ' ft' : (inch < 3 ? Math.round(inch * 10) / 10 : Math.round(inch)) + ' in'})`; };
const periodOf = c => PERIODS.find(p => c.from <= p.from && c.from > p.to) || PERIODS[0];
const spans = c => PERIODS.filter(p => c.from > p.to && c.to < p.from);
const AGE = 539;
// The small "when it lived" strip. Left is 539 million years ago, right is today.
function strip(c) {
  const ps = spans(c), names = ps.length > 2 ? `${ps[0].name} to ${ps[ps.length - 1].name}` : ps.map(p => p.name).join(' and ');
  return stripHTML(ps, `<b>${names}</b>, ${ago(c.from, c.to)}`, `<u style="left:min(${(AGE - c.from) / AGE * 100}%, 100% - 5px);width:${(c.from - c.to) / AGE * 100}%"></u>`);
}
const ageDates = p => ago(p.from, p.to);
function stripHTML(ps, line, mark = '', cls = '') {
  return `<div class="when"><p>${line}</p><button class="time" aria-label="Timeline. Tap to see the name of each period."><span class="strip${cls}">${PERIODS.map(p => `<i class="${ps.includes(p) ? 'in' : ''}" style="flex:${p.from - p.to} 0 0;background:${p.color}"></i>`).join('')}${mark}</span></button><div class="ends"><span>539 million years ago</span><span>Today</span></div></div>`;
}

// Tap the strip to see which period you touched. The arrows reach the ones too thin for a finger.
function closeEra() { const e = document.querySelector('.era'); if (!e) return; $$(e.parentNode, '.strip .sel').forEach(x => x.classList.remove('sel')); e.remove(); }
function openEra(when, n) {
  const still = when.querySelector('.era') ? ' still' : ''; closeEra(); const p = PERIODS[n], mid = (AGE - (p.from + p.to) / 2) / AGE * 100, last = PERIODS.length - 1;
  when.querySelectorAll('.strip i')[n].classList.add('sel');
  when.querySelector('.time').insertAdjacentHTML('beforebegin', `<div class="era${still}" style="--e:${p.color};--x:${mid}%;bottom:calc(100% - ${when.querySelector('.time').offsetTop + 9}px)"><button data-n="${n - 1}" aria-label="Earlier period"${n ? '' : ' disabled'}><svg viewBox="0 0 20 20"><path d="M13 3 6 10l7 7"/></svg></button><div role="status"><b>${p.name}</b><span>${ageDates(p)}</span><small>${p.note}</small></div><button data-n="${n + 1}" aria-label="Later period"${n < last ? '' : ' disabled'}><svg viewBox="0 0 20 20"><path d="m7 3 7 7-7 7"/></svg></button></div>`);
  haptic('light');
}
document.addEventListener('click', e => {
  const time = e.target.closest('.time'), era = e.target.closest('.era');
  if (era) { const b = e.target.closest('button'); if (b && !b.disabled) openEra(era.parentNode, +b.dataset.n); return; }
  if (!time) return closeEra();
  const r = time.getBoundingClientRect(), x = e.clientX - r.left, when = time.parentNode, open = when.querySelector('.strip .sel'), all = [...when.querySelectorAll('.strip i')];
  // Keyboard presses have no position, so start at the animal's own period. The last few pixels always mean today's period.
  const n = !e.detail ? all.findIndex(i => i.classList.contains('in')) : x > r.width - 7 ? all.length - 1 : Math.max(0, PERIODS.findIndex(p => AGE - x / r.width * AGE > p.to));
  if (open === all[n]) closeEra(); else openEra(when, n);
});

// Feeds -----------------------------------------------------------------------------------------
// Discover holds two feeds side by side: animals and time periods. Swipe sideways to change, up and down to scroll.
const BONE = '<path d="M7.200 14.500a2.700 2.700 0 1 0-3 3.900 2.700 2.700 0 1 0 4.300 1.900l7.300-7.300a2.700 2.700 0 1 0 3.900-3 2.700 2.700 0 1 0-4.400-1.800Z"/>';
let filter = 'all', decks = {}, benders = [], myths = [];
let agePool = [], ageFacts = {};
const FEEDS = { feed: { el: $('feed'), cards: [], at: 0, next: nextCard }, ages: { el: $('ages'), cards: [], at: 0, next: nextAge } };
let mode = 'feed';
const key = (c, i) => `${c.id}:${i}`;
const unseenFirst = c => shuffle(range(c.facts.length)).sort((a, b) => (state.seen[key(c, a)] || 0) - (state.seen[key(c, b)] || 0));

// Deals animals in random order, least-seen first, and picks a fact you haven't had yet.
function nextAnimal() {
  let deck = decks[filter];
  if (!deck || !deck.length) deck = decks[filter] = shuffle(CREATURES.filter(c => filter === 'all' || c.g === filter)).sort((a, b) => (state.met[a.id] || 0) - (state.met[b.id] || 0));
  const c = deck.shift();
  return { type: 'animal', c, i: state.met[c.id] ? unseenFirst(c)[0] : 0 };
}
const fromPool = (pool, src) => { if (!pool.length) pool.push(...shuffle(src)); return pool.pop(); };
function nextCard() {
  const n = FEEDS.feed.cards.length + 1;
  // Every sixth card asks which came first. The other extras land in between, so two never meet.
  if (n % 6 === 0) return { type: 'quiz', pair: datedPair() };
  if (n % 24 === 16) return { type: 'pause', n: n - 1, g: pickOne(GAMES.filter(g => g.skill !== 'Puzzles')) };
  // Once in every twelve, a fact you've seen before comes back as a question, if one is ready.
  if (n % 12 === 2) { const k = dueFacts().find(k => !FEEDS.feed.cards.some(d => d.q && d.q.k === k && d.a == null)); if (k) return { type: 'recall', q: question(k) }; }
  if (n % 12 === 9 && filter === 'all') return n % 24 === 9 ? { type: 'bender', b: fromPool(benders, BENDERS) } : { type: 'myth', m: fromPool(myths, MYTHS) };
  return nextAnimal();
}
// Every time-period card is a fact about a random period, never the same period twice in a row.
function nextAge() {
  const last = FEEDS.ages.cards[FEEDS.ages.cards.length - 1];
  if (!agePool.length) { agePool = shuffle(PERIODS); if (last && agePool[agePool.length - 1] === last.c) agePool.reverse(); }
  const p = agePool.pop();
  if (!ageFacts[p.id] || !ageFacts[p.id].length) { const order = unseenFirst(p); ageFacts[p.id] = p.facts.some((f, i) => state.seen[key(p, i)]) ? order : [0, ...order.filter(i => i)]; }
  return { type: 'age', c: p, i: ageFacts[p.id].shift(), pet: byId[pickOne(p.stars)] };
}

const rail = (k, on = state.saved.includes(k)) => `<div class="rail"><button class="save${on ? ' saved' : ''}" data-fact="${k}" aria-pressed="${on}"><svg viewBox="0 0 24 24">${BONE}</svg><span>${on ? 'Saved' : 'Save'}</span></button><button class="more"><svg viewBox="0 0 24 24"><circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/></svg>More</button></div>`;
function animalHTML(d, n) {
  const { c, i } = d;
  return `${sceneSVG(c.id, c.scene, n * 13 + c.id.length)}<div class="info"><div><h2>${c.name}</h2><p class="say">${c.say}</p></div><p class="fact">${c.facts[i]}</p>${strip(c)}</div>${rail(key(c, i))}`;
}
function ageHTML(d, n) {
  const { c, i, pet } = d;
  return `${sceneSVG(pet.id, pet.scene, n * 17 + pet.id.length)}<div class="info"><div><h2 class="age" style="--c:${c.color}">${c.name}</h2><p class="say">${ageDates(c)}</p></div><p class="fact">${c.facts[i]}</p>${stripHTML([c], `Pictured: <b>${pet.name}</b>`, '', ' solo')}</div>${rail(key(c, i))}`;
}
const flat = html => `<div class="in">${html}</div>`;
const faces = (p, max) => `<div class="faces">${p.stars.slice(0, max).map(id => `<button data-id="${id}">${art(id)}${byId[id].name}</button>`).join('')}</div>`;
const alsoList = (p, max) => `<ul class="also">${p.also.slice(0, max).map(([a, b]) => `<li><b>${a}</b>, ${b}</li>`).join('')}</ul>`;
function specialHTML(d) {
  if (d.type === 'bender') { const b = d.b, max = Math.max(...b.rows.map(r => r[1])); return flat(`<h2>${b.t}</h2><div class="rows">${b.rows.map(r => `<div><p><span>${r[0]}</span><span>${r[2] || (r[1] < 1 ? `${num(r[1])} years` : `${r[1]} million years`)}</span></p><i style="width:calc(${r[1] / max * 100}% + 22px)"></i></div>`).join('')}</div><p class="note">${b.n}</p>`); }
  if (d.type === 'recall') return flat(`${questionHTML(d.q)}<p class="note">You’ve seen this fact before.</p>`);
  if (d.type === 'quiz') return flat(`<h2>Which appeared first?</h2><div class="picks">${d.pair.map(pickCard).join('')}</div><p class="note">&nbsp;</p>`);
  if (d.type === 'myth') return flat(`<h2>${d.m[0]}</h2><div class="tf"><button class="big">True</button><button class="big">False</button></div><p class="note" style="min-height:4.2em">What do you think?</p>`);
  return flat(`${art(d.g.art, 'hero')}<h2>That’s ${d.n} cards</h2><p class="note">A good place to stop. Or give your brain a quick stretch with ${d.g.name}.</p><button class="big">Play ${d.g.name}</button>`);
}
const flatColor = d => ({ bender: () => d.b.c, quiz: () => '#34b2c9', recall: () => '#b3e1b6', myth: () => '#ffe04a', pause: () => d.g.c })[d.type]();

function fill(F, el) {
  if (el.dataset.full) return; el.dataset.full = 1;
  const n = +el.dataset.n, d = F.cards[n];
  if (d.type === 'animal' || d.type === 'age') {
    el.innerHTML = d.type === 'age' ? ageHTML(d, n) : animalHTML(d, n);
    el.querySelector('.save').onclick = () => toggleSave(key(d.c, d.i));
    el.querySelector('.more').onclick = () => openAny(d.c.id);
    return;
  }
  el.classList.add('flat'); el.style.setProperty('--c', flatColor(d)); el.innerHTML = specialHTML(d);
  // One tap answers a question card; scrolling away and back keeps the answer.
  const ask = (buttons, right, done) => { if (d.a != null) done(d.a); buttons.forEach((b, i) => b.onclick = () => { if (d.a != null) return; d.a = i; haptic(i === right ? 'success' : 'error'); beep(i === right ? 659 : 160, .12); done(i); if (i === right) FX.good(); else FX.bad(el.querySelector('.in')); FX.hop(el.querySelector('.pick.yes .art, .hero')); }); };
  const mark = (bs, right, i) => { bs[right].classList.add('yes'); if (i !== right) bs[i].classList.add('no'); };
  const say = t => { el.querySelector('.note').textContent = t; };
  if (d.type === 'quiz') { const first = d.pair[0].from > d.pair[1].from ? 0 : 1, gap = Math.abs(d.pair[0].from - d.pair[1].from); ask($$(el, '.pick'), first, i => { revealPicks(el, d.pair); say(`${i === first ? 'Yes!' : 'Not this time.'} ${d.pair[first].name} came about ${Math.round(gap)} million years earlier.`); }); }
  if (d.type === 'recall') { const bs = $$(el, '.trio button'), right = d.q.opts.indexOf(d.q.c); ask(bs, right, i => { if (d.wait == null) d.wait = graded(d.q.k, i === right); mark(bs, right, i); say(answerWords(d.q, i === right, d.wait)); }); }
  if (d.type === 'myth') { const bs = $$(el, '.big'), right = d.m[1] ? 0 : 1; ask(bs, right, i => { mark(bs, right, i); say(`${d.m[1] ? 'True.' : 'False.'} ${d.m[2]}`); }); }
  if (d.type === 'pause') el.querySelector('.big').onclick = () => openGame(d.g.id);
}
// The same fact can be on a card and on its More page, so every button for it changes together.
function toggleSave(k, only) {
  const at = state.saved.indexOf(k), on = at < 0; if (!on && only) return;
  on ? state.saved.unshift(k) : state.saved.splice(at, 1); save(); haptic('light'); beep(on ? 587 : 392, .08);
  $$(document, `[data-fact="${k}"]`).forEach(b => { b.classList.toggle('saved', on); b.setAttribute('aria-pressed', on); if (b.matches('.save')) b.lastChild.textContent = on ? 'Saved' : 'Save'; FX.pop(b.querySelector('svg')); });
  if (on && !only) FX.burst({ n: 8, colors: ['#f05a3c', '#fbf3df'], far: 52 });
}

function addCards(F, n) { for (let i = 0; i < n; i++) { F.cards.push(F.next()); const s = document.createElement('article'); s.className = 'card'; s.dataset.n = F.cards.length - 1; F.el.append(s); } }
// Only the cards near you hold artwork, so the feed can run for ever without slowing down.
function settle(F) {
  if ($('discover').hidden) return;
  const f = F.el, live = F === FEEDS[mode], n = Math.round(f.scrollTop / Math.max(1, f.clientHeight)); if (F.cards.length - n < 6) addCards(F, 8);
  [...f.children].forEach((el, i) => { if (Math.abs(i - n) <= 2) fill(F, el); else if (el.dataset.full) { el.innerHTML = ''; delete el.dataset.full; } el.classList.toggle('on', live && i === n); });
  if (n !== F.at) { closeEra(); F.at = n; }
  if (live) count(F.cards[n]);
}
let shown = 0;
function count(d) {
  if (d.counted) return; d.counted = 1; if (d.type !== 'animal' && d.type !== 'age') return;
  const k = key(d.c, d.i); state.seen[k] = (state.seen[k] || 0) + 1; learn(k); save(); if (d.type === 'age') return;
  if (!state.hint && ++shown === 3) { state.hint = 1; toast('Tap the animals, they react'); }
  const isNew = !state.met[d.c.id]; state.met[d.c.id] = (state.met[d.c.id] || 0) + 1;
  const met = CREATURES.filter(c => state.met[c.id]).length; if (isNew && (met === 1 || met % 10 === 0)) toast(met === 1 ? 'First animal in your collection' : `You’ve now met ${met} animals`);
}
function resetFeed(F) { F.cards = []; F.at = 0; F.el.innerHTML = ''; F.el.scrollTop = 0; if (F === FEEDS.ages) ageFacts = {}; addCards(F, 8); settle(F); }
// Puts both feeds back where they were after the screen turns or a tab was hidden.
function restore() { if ($('discover').hidden) return; const m = mode; $('discover').scrollLeft = m === 'ages' ? $('discover').clientWidth : 0; Object.values(FEEDS).forEach(F => { F.el.scrollTop = F.at * F.el.clientHeight; settle(F); }); }
function setMode(m) { if (m === mode) return; mode = m; closeEra(); renderTop(); Object.values(FEEDS).forEach(settle); }
const goMode = m => $('discover').scrollTo({ left: m === 'ages' ? $('discover').clientWidth : 0, behavior: 'smooth' });

const onScroll = (el, fn) => { let ticking = false; el.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; fn(); }); } }, { passive: true }); };
onScroll($('discover'), () => { const w = $('discover').clientWidth; if (w) setMode($('discover').scrollLeft > w / 2 ? 'ages' : 'feed'); });
addEventListener('resize', restore);
Object.values(FEEDS).forEach(F => {
  onScroll(F.el, () => settle(F));
  // Double tap to save, like you'd expect
  let lastTap = 0;
  F.el.addEventListener('click', e => {
    const el = e.target.closest('.card'), now = Date.now(); if (!el || e.target.closest('button, .era')) return;
    const d = F.cards[+el.dataset.n];
    if (now - lastTap < 320 && (d.type === 'animal' || d.type === 'age')) { toggleSave(key(d.c, d.i), true); const r = el.getBoundingClientRect(); el.insertAdjacentHTML('beforeend', `<svg class="pop" viewBox="0 0 24 24" style="left:${e.clientX - r.left}px;top:${e.clientY - r.top}px">${BONE}</svg>`); const p = el.lastChild; setTimeout(() => p.remove(), 800); lastTap = 0; } else { lastTap = now; const g = el.querySelector('.scene .swim, .scene .breathe'), r = el.getBoundingClientRect(); if (g && e.clientY - r.top < r.height * .55) { FX.animal(g); beep(Math.max(70, 520 / Math.sqrt(1 + (d.pet || d.c).size * 3)), .22); } }
  });
});
addEventListener('keydown', e => {
  if (!$('viewer').hidden) { if (e.key === 'Escape') $('viewer').querySelector('.x').click(); if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); $('viewer').step(e.key === 'ArrowRight' ? 1 : -1); } return; }
  if (e.key === 'Escape') { const x = !$('play').hidden ? $('play') : !$('sheet').hidden ? $('sheet') : null; if (x) x.querySelector('.x').click(); return; }
  if ($('discover').hidden || !$('sheet').hidden || !$('play').hidden) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); return goMode(e.key === 'ArrowRight' ? 'ages' : 'feed'); }
  const step = { ArrowDown: 1, ArrowUp: -1, PageDown: 1, PageUp: -1 }[e.key], F = FEEDS[mode]; if (step) { e.preventDefault(); F.el.scrollTo({ top: Math.max(0, F.at + step) * F.el.clientHeight, behavior: 'smooth' }); }
});

// The bar at the top: which feed you're in, and what to see in it.
function renderTop() {
  const ages = mode === 'ages';
  $$($('modes'), 'button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.m === mode); b.onclick = () => goMode(b.dataset.m); });
  $('feed').inert = ages; $('ages').inert = !ages;
  $('filters').hidden = ages; if (ages) return;
  const list = Object.entries({ all: 'All', dino: 'Dinosaurs', sea: 'Sea', bug: 'Bugs', beast: 'Beasts' });
  $('filters').innerHTML = list.map(([k, v]) => `<button data-f="${k}" aria-pressed="${k === filter}">${v}</button>`).join('');
  $$($('filters'), 'button').forEach(b => b.onclick = () => {
    if (filter === b.dataset.f) return;
    filter = b.dataset.f;
    $$($('filters'), 'button').forEach(x => x.setAttribute('aria-pressed', x === b)); resetFeed(FEEDS.feed);
  });
  const on = $('filters').querySelector('[aria-pressed=true]'); $('filters').scrollLeft = on.offsetLeft - $('filters').clientWidth / 2 + on.offsetWidth / 2;
}

// Detail sheet ------------------------------------------------------------------------------
const HUMAN = 'M50 0a11 11 0 1 1 0 22a11 11 0 1 1 0-22ZM36 26H64Q74 27 75 38L79 84Q79 90 74 90T68 85L64 52V108L66 190Q66 200 58 200T50 192V118L50 192Q50 200 42 200T34 190L36 108V52L32 85Q31 90 26 90T21 84L25 38Q26 27 36 26Z';
const HAND = 'M26 198V150Q8 128 4 104Q2 94 10 93T22 104L32 118V34Q32 24 40 24T48 34V92L50 12Q50 2 58 2T66 12L68 92L74 20Q75 11 83 12T90 22L88 98L98 48Q100 40 107 42T112 52L104 126Q100 146 90 156V198Z';
const factList = c => `<ul class="facts">${c.facts.map((f, i) => { const k = key(c, i), on = state.saved.includes(k); return `<li>${f}<button class="keep${on ? ' saved' : ''}" data-fact="${k}" aria-pressed="${on}" aria-label="Save this fact"><svg viewBox="0 0 24 24">${BONE}</svg></button></li>`; }).join('')}</ul>`;
// Realistic pictures by paleo-artists who allow reuse. Each one names its artist and links to its source and licence.
const gallery = c => { const list = PALEO[c.id] || []; return list.length ? `<section class="paleo"><h2>${c.stars ? 'What it looked like' : 'Paleo-art'}</h2>${list.map((p, k) => `<figure><button class="see" data-k="${k}" aria-label="See this picture full screen"><img src="paleo/${p.f}" width="${p.w}" height="${p.h}" loading="lazy" decoding="async" alt="${p.note || 'Artist’s picture'}: ${c.name}"></button><figcaption>${credit(p)}</figcaption></figure>`).join('')}<p class="fine">Tap a picture to see it full screen. They’re made smaller to fit your phone.</p></section>` : ''; };
$('sheet').addEventListener('error', e => { const f = e.target.closest && e.target.closest('figure'); if (f && !f.querySelector('.gone')) { f.querySelector('.see').remove(); f.insertAdjacentHTML('afterbegin', '<p class="gone">Connect to the internet once to load this picture.</p>'); } }, true);
$('sheet').addEventListener('click', e => { const b = e.target.closest('.keep'), a = e.target.closest('.head .art'); if (b) toggleSave(b.dataset.fact); else if (a) { FX.hop(a); FX.burst({ n: 8, colors: ['#17130f', '#fbf3df'], far: 60 }); } });
const openAny = id => ageById[id] ? openAge(id) : openSheet(id);
function closeSheet() { $('sheet').hidden = true; $('sheet').innerHTML = ''; if (!$('collection').hidden) renderCollection(); }
const sheetX = '<button class="x" aria-label="Close"><svg viewBox="0 0 20 20"><path d="M4 4l12 12M16 4 4 16"/></svg></button>';
function openAge(id, top = 0) {
  const p = ageById[id], box = $('sheet'); box.style.setProperty('--c', p.color); box.hidden = false;
  box.innerHTML = `<div class="head">${sheetX}<div style="padding-right:52px"><h1>${p.name}</h1><p>${ageDates(p)}</p></div>${art(p.stars[0])}</div>
  <div class="body">${stripHTML([p], p.note, '', ' solo')}<dl class="stats">${[['Lasted', `${Math.round((p.from - p.to) * 10) / 10} million years${p.to ? '' : ' so far'}`], ['Weather', p.weather], ['The map', p.map], ['Plants', p.plants], ['Ended with', p.end]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
  ${gallery(p)}<section><h2>Most famous animals</h2>${faces(p)}${alsoList(p)}</section><section><h2>Good to know</h2>${factList(p)}</section></div>`;
  box.scrollTop = top; box.querySelector('.x').onclick = closeSheet; $$(box, '.see').forEach(b => b.onclick = () => openArt(p.id, +b.dataset.k));
  $$(box, '.faces button').forEach(b => b.onclick = () => { const at = box.scrollTop; openSheet(b.dataset.id, () => openAge(id, at)); });
}
function openSheet(id, back) {
  const c = byId[id], p = periodOf(c), box = $('sheet'); box.style.setProperty('--c', p.color); box.hidden = false; box.scrollTop = 0;
  box.innerHTML = `<div class="head">${sheetX}<div style="padding-right:52px"><h1>${c.name}</h1><p>${c.say}</p></div>${art(c.id)}</div>
  <div class="body">${strip(c)}<dl class="stats">${[['Name means', c.means], ['Size', `${metres(c.size)} ${c.dim}`], ['Weight', c.mass], ['Ate', c.diet], ['Found in', c.place], ['Kind', KINDS[c.id] || 'Dinosaur']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
  <section><h2>Next to you</h2><div class="scale"></div></section><section><h2>Good to know</h2>${factList(c)}</section>${gallery(c)}${mapHTML(c)}</div>`;
  box.querySelector('.x').onclick = back || closeSheet; $$(box, '.see').forEach(b => b.onclick = () => openArt(c.id, +b.dataset.k));
  const hero = box.querySelector('.head .art'), bb = hero.getBBox(); hero.setAttribute('viewBox', `-6 ${bb.y - 4} 412 ${bb.height + 8}`);
  const w = c.vis || c.size, h = w * bb.height / bb.width, tiny = Math.max(w, h) < .7;
  const rh = tiny ? .18 : 1.7, rw = rh * (tiny ? .58 : .5), gap = Math.max(w, rw) * .08, W = w + rw + gap, H = Math.max(h, rh) * 1.02;
  // Keep the picture from getting taller than it is wide
  const VW = Math.max(W, H * 1.25), off = (VW - W) / 2;
  box.querySelector('.scale').innerHTML = `<svg viewBox="0 0 ${VW * 100} ${H * 100}"><g transform="translate(${off * 100} ${(H - rh) * 100}) scale(${rh / 2})"><path d="${tiny ? HAND : HUMAN}" fill="#17130f" transform="${tiny ? '' : 'translate(-10 0)'}"/></g><svg x="${(off + rw + gap) * 100}" y="${(H - h) * 100}" width="${w * 100}" height="${h * 100}" viewBox="${bb.x} ${bb.y} ${bb.width} ${bb.height}">${artInner(c.id)}</svg></svg><p>${tiny ? 'Compared with an adult hand.' : 'Compared with an adult person.'} Sizes are approximate.</p>`;
}

// At the very top of a page, one hard pull down closes it. A gentle one springs back.
(() => {
  const box = $('sheet'), tip = $('pulltip'); let from = null, pull = 0, trail = [], moved = 0, push = 0, pushed = 0, armed = false, shut = false;
  const paint = d => { pull = d; const y = d * .62; box.style.transform = d ? `translateY(${y}px)` : ''; box.style.borderRadius = d ? `${Math.min(26, y / 2)}px ${Math.min(26, y / 2)}px 0 0` : ''; tip.hidden = !d; tip.style.top = `max(calc(var(--top) + 6px), ${y - 48}px)`; const ready = d > 170; if (ready !== tip.classList.contains('on')) { tip.classList.toggle('on', ready); if (ready) haptic('light'); } tip.textContent = ready ? 'Let go to close' : 'Pull harder to close'; };
  const slide = (to, ms) => box.animate({ transform: [getComputedStyle(box).transform === 'none' ? 'translateY(0)' : getComputedStyle(box).transform, `translateY(${to})`] }, { duration: ms, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
  const close = () => { if (shut || box.hidden) return; shut = true; haptic('light'); beep(300, .06); tip.hidden = true; const a = slide('100%', 220); setTimeout(() => { const x = box.querySelector('.x'); if (x && !box.hidden) x.click(); paint(0); a.cancel(); shut = false; }, 210); };
  const back = () => { const a = slide('0', 260); paint(0); setTimeout(() => a.cancel(), 260); };
  box.addEventListener('scroll', () => { moved = performance.now(); }, { passive: true });
  // It only counts if the page was already resting at the top, so a fast scroll up to the top never closes it by accident.
  box.addEventListener('touchstart', e => { if (pull && !shut) back(); const t = e.touches[0]; from = e.touches.length === 1 && !shut && box.scrollTop <= 0 && performance.now() - moved > 200 ? { x: t.clientX, y: t.clientY } : null; trail = []; }, { passive: true });
  box.addEventListener('touchmove', e => {
    if (!from) return; const t = e.touches[0], dx = t.clientX - from.x, dy = t.clientY - from.y;
    if (e.touches.length > 1) { from = null; if (pull) back(); return; } if (!pull && Math.hypot(dx, dy) < 4) return; /* still a tap */ if (!pull && (dy <= 0 || Math.abs(dx) > dy)) { from = null; return; }
    if (e.cancelable) e.preventDefault(); trail = [...trail, [performance.now(), dy]].slice(-6); if (pull || dy > 8) paint(Math.max(0, dy));
  }, { passive: false });
  const end = e => { if (!from) return; from = null; if (!pull) return; const now = performance.now(), a = trail.find(p => now - p[0] < 120), z = trail[trail.length - 1], speed = a && z[0] > a[0] ? (z[1] - a[1]) / (z[0] - a[0]) : 0; if (e.type === 'touchend' && (pull > 170 || (pull > 90 && speed > 1.3))) close(); else back(); };
  box.addEventListener('touchend', end); box.addEventListener('touchcancel', end);
  // The same with a mouse wheel or trackpad on a computer. Only a scroll that began at the top counts, so a long flick up never closes it.
  box.addEventListener('wheel', e => { const now = performance.now(); if (now - pushed > 260) { push = 0; armed = box.scrollTop <= 0 && now - moved > 350; } pushed = now; if (!armed || box.scrollTop > 0 || e.deltaY >= 0) { push = 0; return; } push -= e.deltaY; if (push > 420) { push = 0; armed = false; close(); } }, { passive: true });
})();

// Games page ----------------------------------------------------------------------------------
function dailyThree() { const d = new Date(), r = rng(d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate()), a = [...GAMES]; for (let i = 0; i < 5; i++) r(); const out = []; for (const s of ['Speed', 'Memory', 'Focus']) { const g = a.filter(x => x.skill === s && x.id !== 'breathe'); out.push(g[Math.floor(r() * g.length)]); } return out; }
const streak = () => { let n = 0; const d = new Date(); if (!(state.days[today(d)] || []).length) d.setDate(d.getDate() - 1); while ((state.days[today(d)] || []).length) { n++; d.setDate(d.getDate() - 1); } return n; };
function renderGames() {
  const three = dailyThree(), done = state.days[today()] || [], left = three.filter(g => !done.includes(g.id)).length, s = streak(), due = dueFacts().length;
  $('games').innerHTML = `<h1>Games</h1><p class="lead">Short rounds. The only person to beat is you.</p>
  <div class="today"><h2>Today’s three</h2><p>${left ? `One for speed, one for memory, one for focus.` : 'All done. See you tomorrow.'}${s > 1 ? ` ${s} days in a row.` : ''}</p><div>${three.map(g => `<button data-g="${g.id}" class="${done.includes(g.id) ? 'done' : ''}">${g.name}<span>${done.includes(g.id) ? 'Done' : g.skill}</span></button>`).join('')}</div></div>
  <button class="ready4" data-g="revise">${art('archaeopteryx')}<span><b>Revision</b>${due ? `${due} ${due === 1 ? 'fact is' : 'facts are'} ready to remember` : Object.keys(state.review).length ? 'Nothing ready today. Back tomorrow' : 'Facts you’ve seen will come back here'}</span></button>
  ${Object.entries(SKILLS).map(([k, v]) => `<h2>${k}</h2><p class="lead" style="margin:-8px 0 12px">${v}</p>${climbHTML(k)}<div class="grid">${GAMES.filter(g => g.skill === k).map(g => `<button class="tile" data-g="${g.id}" style="--c:${g.c}">${art(g.art)}<b>${g.name}</b><small>${state.best[g.id] == null && levelOf(g.id) === 1 ? 'New' : g.id === 'breathe' ? 'Calm' : `Level ${levelOf(g.id)}${bestOf(g.id) == null ? '' : `, best ${bestOf(g.id)}`}`}</small></button>`).join('')}</div>`).join('')}
  <button class="big alt" id="sound" style="margin-top:28px" aria-pressed="${state.sound}">Sound is ${state.sound ? 'on' : 'off'}</button>`;
  $$($('games'), '[data-g]').forEach(b => b.onclick = () => openGame(b.dataset.g)); climbTouch($('games'));
  $('sound').onclick = () => { state.sound = !state.sound; save(); $('sound').textContent = `Sound is ${state.sound ? 'on' : 'off'}`; $('sound').setAttribute('aria-pressed', state.sound); beep(523, .15); };
}

// Collection -------------------------------------------------------------------------------------
let sortBy = 'type', find = '';
const SORTS = { type: ['Type'], name: ['Name', (a, b) => a.name.localeCompare(b.name)], big: ['Biggest', (a, b) => b.size - a.size], old: ['Oldest', (a, b) => b.from - a.from] };
// Accents, capitals and spaces don't matter when you search. Everything you type has to match somewhere.
const plain = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u00ad\u2019']/g, '');
const words = c => plain([c.name, c.id, c.means, c.place, c.diet, KINDS[c.id] || 'dinosaur', GROUPS[c.g], ...spans(c).map(p => p.name)].join(' '));
function renderZoo() {
  const seen = c => c.facts.filter((f, i) => state.seen[key(c, i)]).length, ask = plain(find).split(/\s+/).filter(Boolean), sized = c => sortBy === 'big' ? metres(c.size).replace(/ \(.*/, '') : sortBy === 'old' ? agoOne(c.from).replace(' years ago', ' yrs') : `${seen(c)} of ${c.facts.length} facts`;
  // While searching, animals you haven't met are named too, so you can find any of them.
  const tile = c => state.met[c.id] ? `<button class="met" data-id="${c.id}" style="--c:${periodOf(c).color}">${art(c.id)}${c.name}<small>${sized(c)}</small></button>` : ask.length ? `<button data-id="${c.id}">${art(c.id, 'sil')}${c.name}<small>Not met yet</small></button>` : `<button data-id="" aria-label="Not met yet">${art(c.id, 'sil')}<span style="color:var(--dim)">Not met yet</span></button>`;
  const grid = l => `<div class="grid zoo">${l.map(tile).join('')}</div>`;
  if (ask.length) { const hits = CREATURES.filter(c => ask.every(w => words(c).includes(w))).sort((a, b) => plain(b.name).startsWith(ask[0]) - plain(a.name).startsWith(ask[0]) || (SORTS[sortBy][1] || SORTS.name[1])(a, b)); $('zoo').innerHTML = hits.length ? `<p class="lead" role="status" style="margin:14px 0 12px">${hits.length} ${hits.length === 1 ? 'animal' : 'animals'}</p>${grid(hits)}` : '<p class="empty" role="status" style="margin-top:14px">No animals match that. Try a name, a place or a time period.</p>'; }
  else $('zoo').innerHTML = sortBy === 'type' ? Object.entries(GROUPS).map(([g, name]) => `<h2>${name}</h2>${grid(CREATURES.filter(c => c.g === g).sort((a, b) => b.from - a.from))}`).join('') : `<div style="height:16px"></div>${grid([...CREATURES].sort(SORTS[sortBy][1]))}`;
  $$($('zoo'), '[data-id]').forEach(b => b.onclick = () => b.dataset.id ? openAny(b.dataset.id) : toast('Keep scrolling to find this one'));
}
function renderCollection() {
  const met = CREATURES.filter(c => state.met[c.id]).length, saved = state.saved.map(k => { const [id, i] = k.split(':'); const c = byId[id] || ageById[id]; return c && c.facts[i] ? { c, f: c.facts[i] } : null; }).filter(Boolean);
  const seen = c => c.facts.filter((f, i) => state.seen[key(c, i)]).length, all = [...CREATURES, ...PERIODS], sum = f => all.reduce((n, c) => n + f(c), 0);
  $('collection').innerHTML = `<h1>Collection</h1><p class="lead">You’ve met ${met} of ${CREATURES.length} animals and seen ${sum(seen)} of ${sum(c => c.facts.length)} facts.</p><div class="meter"><i style="width:${met / CREATURES.length * 100}%"></i></div>
  <h2>Saved facts</h2>${saved.length ? `<div class="savedlist">${saved.map(s => `<button data-id="${s.c.id}">${art(s.c.stars ? s.c.stars[0] : s.c.id)}<span><b>${s.c.name}</b>${s.f}</span></button>`).join('')}</div>` : '<p class="empty">Double-tap a card in the feed, or tap a bone, to keep a fact here.</p>'}
  <h2>All animals</h2><input id="find" type="search" placeholder="Name, place or time period" aria-label="Search the animals" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search">
  <div class="sorts" role="group" aria-label="Sort by">${Object.entries(SORTS).map(([k, v]) => `<button data-s="${k}" aria-pressed="${k === sortBy}">${v[0]}</button>`).join('')}</div><div id="zoo"></div>${backupHTML()}`;
  $$($('collection'), '.savedlist [data-id]').forEach(b => b.onclick = () => openAny(b.dataset.id));
  const box = $('find'); box.value = find; box.oninput = () => { find = box.value; renderZoo(); }; box.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') box.blur(); };
  $$($('collection'), '.sorts button').forEach(b => b.onclick = () => { sortBy = b.dataset.s; $$($('collection'), '.sorts button').forEach(x => x.setAttribute('aria-pressed', x === b)); renderZoo(); });
  renderZoo(); wireBackup($('collection'), () => { renderCollection(); Object.values(FEEDS).forEach(resetFeed); });
}

// Tabs ----------------------------------------------------------------------------------------------
function show(tab) {
  Object.entries({ discover: 'feed', games: 'games', collection: 'collection' }).forEach(([el, t]) => { $(el).hidden = t !== tab; });
  $('top').hidden = tab !== 'feed';
  $$($('tabs'), 'button').forEach(b => b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  if (tab === 'games') renderGames(); if (tab === 'collection') renderCollection();
  if (tab === 'feed') restore();
}
$$($('tabs'), 'button').forEach(b => b.onclick = () => { if (b.dataset.tab === 'feed' && !$('discover').hidden) return resetFeed(FEEDS[mode]); show(b.dataset.tab); });

startReview(); startLog(); renderTop(); Object.values(FEEDS).forEach(resetFeed);
