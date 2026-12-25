// Saved state, the feed, the collection and the detail sheet.
const $ = id => document.getElementById(id);

// State ---------------------------------------------------------------------------------
// In the iPhone app the state is handed in by Swift and saved to UserDefaults; in a browser it's localStorage.
const KEY = 'deeptime.v1';
const state = { saved: [], met: {}, seen: {}, best: {}, plays: {}, days: {}, sound: false };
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
const ago = (a, b) => b >= 1 ? `${a} to ${b} million years ago` : a >= 1 ? `${a} million to ${num(b)} years ago` : `${num(a)} to ${num(b)} years ago`;
const metres = m => { const x = m >= 1 ? [m, 'm'] : m >= .01 ? [Math.round(m * 1000) / 10, 'cm'] : [Math.round(m * 1000), 'mm']; const inch = m * 39.37; return `${x[0]} ${x[1]} (${inch >= 24 ? Math.round(inch / 12) + ' ft' : (inch < 3 ? Math.round(inch * 10) / 10 : Math.round(inch)) + ' in'})`; };
const periodOf = c => PERIODS.find(p => c.from <= p.from && c.from > p.to) || PERIODS[0];
const spans = c => PERIODS.filter(p => c.from > p.to && c.to < p.from);
const AGE = 539;
// The small "when it lived" strip. Left is 539 million years ago, right is today.
function strip(c) {
  const ps = spans(c), names = ps.length > 2 ? `${ps[0].name} to ${ps[ps.length - 1].name}` : ps.map(p => p.name).join(' and ');
  return `<div class="when"><p><b>${names}</b>, ${ago(c.from, c.to)}</p><button class="time" aria-label="Timeline. Tap to see the name of each period."><span class="strip">${PERIODS.map(p => `<i class="${ps.includes(p) ? 'in' : ''}" style="flex:${p.from - p.to} 0 0;background:${p.color}"></i>`).join('')}<u style="left:min(${(AGE - c.from) / AGE * 100}%, 100% - 5px);width:${(c.from - c.to) / AGE * 100}%"></u></span></button><div class="ends"><span>539 million years ago</span><span>Today</span></div></div>`;
}

// Tap the strip to see which period you touched. The arrows reach the ones too thin for a finger.
function closeEra() { const e = document.querySelector('.era'); if (!e) return; $$(e.parentNode, '.strip .sel').forEach(x => x.classList.remove('sel')); e.remove(); }
function openEra(when, n) {
  const still = when.querySelector('.era') ? ' still' : ''; closeEra(); const p = PERIODS[n], mid = (AGE - (p.from + p.to) / 2) / AGE * 100, last = PERIODS.length - 1;
  when.querySelectorAll('.strip i')[n].classList.add('sel');
  when.querySelector('.time').insertAdjacentHTML('beforebegin', `<div class="era${still}" style="--e:${p.color};--x:${mid}%;bottom:calc(100% - ${when.querySelector('.time').offsetTop + 9}px)"><button data-n="${n - 1}" aria-label="Earlier period"${n ? '' : ' disabled'}><svg viewBox="0 0 20 20"><path d="M13 3 6 10l7 7"/></svg></button><div role="status"><b>${p.name}</b><span>${p.to ? ago(p.from, p.to) : `${p.from} million years ago to today`}</span><small>${p.note}</small></div><button data-n="${n + 1}" aria-label="Later period"${n < last ? '' : ' disabled'}><svg viewBox="0 0 20 20"><path d="m7 3 7 7-7 7"/></svg></button></div>`);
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

// Feed ----------------------------------------------------------------------------------------
const BONE = '<path d="M7.200 14.500a2.700 2.700 0 1 0-3 3.900 2.700 2.700 0 1 0 4.300 1.900l7.300-7.300a2.700 2.700 0 1 0 3.900-3 2.700 2.700 0 1 0-4.400-1.800Z"/>';
let filter = 'all', cards = [], decks = {}, benders = [], myths = [];
const key = (c, i) => `${c.id}:${i}`;

// Deals animals in random order, least-seen first, and picks a fact you haven't had yet.
function nextAnimal() {
  let deck = decks[filter];
  if (!deck || !deck.length) deck = decks[filter] = shuffle(CREATURES.filter(c => filter === 'all' || c.g === filter)).sort((a, b) => (state.met[a.id] || 0) - (state.met[b.id] || 0));
  const c = deck.shift(), order = shuffle(range(c.facts.length)).sort((a, b) => (state.seen[key(c, a)] || 0) - (state.seen[key(c, b)] || 0));
  return { type: 'animal', c, i: state.met[c.id] ? order[0] : 0 };
}
const fromPool = (pool, src) => { if (!pool.length) pool.push(...shuffle(src)); return pool.pop(); };
function nextCard() {
  const n = cards.length + 1;
  if (n % 15 === 0) return { type: 'pause', g: pickOne(GAMES) };
  if (n % 4 === 0) return filter !== 'all' ? { type: 'quiz', pair: datedPair() } : [{ type: 'bender', b: fromPool(benders, BENDERS) }, { type: 'quiz', pair: datedPair() }, { type: 'myth', m: fromPool(myths, MYTHS) }][(n / 4 - 1) % 3];
  return nextAnimal();
}

function animalHTML(d, n) {
  const { c, i } = d, on = state.saved.includes(key(c, i));
  return `${sceneSVG(c.id, c.scene, n * 13 + c.id.length)}<div class="info"><div><h2>${c.name}</h2><p class="say">${c.say}</p></div><p class="fact">${c.facts[i]}</p>${strip(c)}</div>
  <div class="rail"><button class="save${on ? ' saved' : ''}" aria-pressed="${on}"><svg viewBox="0 0 24 24">${BONE}</svg><span>${on ? 'Saved' : 'Save'}</span></button><button class="more"><svg viewBox="0 0 24 24"><circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/></svg>More</button></div>`;
}
const flat = html => `<div class="in">${html}</div>`;
function specialHTML(d) {
  if (d.type === 'bender') { const b = d.b, max = Math.max(...b.rows.map(r => r[1])); return flat(`<h2>${b.t}</h2><div class="rows">${b.rows.map(r => `<div><p><span>${r[0]}</span><span>${r[2] || (r[1] < 1 ? `${num(r[1])} years` : `${r[1]} million years`)}</span></p><i style="width:calc(${r[1] / max * 100}% + 22px)"></i></div>`).join('')}</div><p class="note">${b.n}</p>`); }
  if (d.type === 'quiz') return flat(`<h2>Which appeared first?</h2><div class="picks">${d.pair.map(pickCard).join('')}</div><p class="note">&nbsp;</p>`);
  if (d.type === 'myth') return flat(`<h2>${d.m[0]}</h2><div class="tf"><button class="big">True</button><button class="big">False</button></div><p class="note" style="min-height:4.2em">What do you think?</p>`);
  return flat(`${art(d.g.art, 'hero')}<h2>That’s 15 cards</h2><p class="note">A good place to stop. Or give your brain a quick stretch with ${d.g.name}.</p><button class="big">Play ${d.g.name}</button>`);
}
const flatColor = d => d.type === 'bender' ? d.b.c : d.type === 'quiz' ? '#34b2c9' : d.type === 'myth' ? '#ffe04a' : d.g.c;

function fill(el) {
  if (el.dataset.full) return; el.dataset.full = 1;
  const n = +el.dataset.n, d = cards[n];
  if (d.type === 'animal') {
    el.innerHTML = animalHTML(d, n);
    el.querySelector('.save').onclick = () => toggleSave(el, d);
    el.querySelector('.more').onclick = () => openSheet(d.c.id);
    return;
  }
  el.classList.add('flat'); el.style.setProperty('--c', flatColor(d)); el.innerHTML = specialHTML(d);
  if (d.type === 'quiz') {
    const done = i => { revealPicks(el, d.pair); const first = d.pair[0].from > d.pair[1].from ? 0 : 1, gap = Math.abs(d.pair[0].from - d.pair[1].from); el.querySelector('.note').textContent = `${i === first ? 'Yes!' : 'Not this time.'} ${d.pair[first].name} came about ${Math.round(gap)} million years earlier.`; };
    if (d.a != null) done(d.a); $$(el, '.pick').forEach((p, i) => p.onclick = () => { if (d.a != null) return; d.a = i; const ok = i === (d.pair[0].from > d.pair[1].from ? 0 : 1); haptic(ok ? 'success' : 'error'); done(i); });
  }
  if (d.type === 'myth') {
    const bs = $$(el, '.big'), done = i => { bs[d.m[1] ? 0 : 1].classList.add('yes'); if ((i === 0) !== d.m[1]) bs[i].classList.add('no'); el.querySelector('.note').textContent = `${d.m[1] ? 'True.' : 'False.'} ${d.m[2]}`; };
    if (d.a != null) done(d.a); bs.forEach((b, i) => b.onclick = () => { if (d.a != null) return; d.a = i; haptic((i === 0) === d.m[1] ? 'success' : 'error'); done(i); });
  }
  if (d.type === 'pause') el.querySelector('.big').onclick = () => openGame(d.g.id);
}
function toggleSave(el, d, only) {
  const k = key(d.c, d.i), at = state.saved.indexOf(k); if (at >= 0 && only) return;
  at >= 0 ? state.saved.splice(at, 1) : state.saved.unshift(k); save(); haptic('light');
  const b = el.querySelector('.save'), on = at < 0; b.classList.toggle('saved', on); b.setAttribute('aria-pressed', on); b.lastChild.textContent = on ? 'Saved' : 'Save';
}

let current = 0;
function addCards(n) { for (let i = 0; i < n; i++) { cards.push(nextCard()); const s = document.createElement('article'); s.className = 'card'; s.dataset.n = cards.length - 1; $('feed').append(s); } }
// Only the cards near you hold artwork, so the feed can run for ever without slowing down.
function settle() {
  const f = $('feed'), n = Math.round(f.scrollTop / Math.max(1, f.clientHeight)); if (cards.length - n < 6) addCards(8);
  [...f.children].forEach((el, i) => { if (Math.abs(i - n) <= 2) fill(el); else if (el.dataset.full) { el.innerHTML = ''; delete el.dataset.full; } el.classList.toggle('on', i === n); });
  if (n !== current || !cards[n].counted) { if (n !== current) closeEra(); current = n; count(cards[n]); }
}
function count(d) { if (d.counted || $('feed').hidden) return; d.counted = 1; if (d.type !== 'animal') return; const isNew = !state.met[d.c.id]; state.met[d.c.id] = (state.met[d.c.id] || 0) + 1; const k = key(d.c, d.i); state.seen[k] = (state.seen[k] || 0) + 1; save(); const met = CREATURES.filter(c => state.met[c.id]).length; if (isNew && (met === 1 || met % 10 === 0)) toast(met === 1 ? 'First animal in your collection' : `You’ve now met ${met} animals`); }
function resetFeed() { cards = []; current = 0; $('feed').innerHTML = ''; $('feed').scrollTop = 0; addCards(8); settle(); }
let ticking = false;
$('feed').addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; settle(); }); } }, { passive: true });
addEventListener('resize', () => { $('feed').scrollTop = current * $('feed').clientHeight; settle(); });
// Double tap to save, like you'd expect
let lastTap = 0;
$('feed').addEventListener('click', e => {
  const el = e.target.closest('.card'), now = Date.now(); if (!el || e.target.closest('button, .era')) return;
  const d = cards[+el.dataset.n];
  if (now - lastTap < 320 && d.type === 'animal') { toggleSave(el, d, true); const r = el.getBoundingClientRect(); el.insertAdjacentHTML('beforeend', `<svg class="pop" viewBox="0 0 24 24" style="left:${e.clientX - r.left}px;top:${e.clientY - r.top}px">${BONE}</svg>`); const p = el.lastChild; setTimeout(() => p.remove(), 800); lastTap = 0; } else lastTap = now;
});
addEventListener('keydown', e => {
  if (e.key === 'Escape') { const x = !$('play').hidden ? $('play') : !$('sheet').hidden ? $('sheet') : null; if (x) x.querySelector('.x').click(); return; }
  if ($('feed').hidden || !$('sheet').hidden || !$('play').hidden) return;
  const step = { ArrowDown: 1, ArrowUp: -1, PageDown: 1, PageUp: -1 }[e.key]; if (step) { e.preventDefault(); $('feed').scrollTo({ top: Math.max(0, current + step) * $('feed').clientHeight, behavior: 'smooth' }); }
});

function renderFilters() {
  $('filters').innerHTML = Object.entries({ all: 'All', dino: 'Dinosaurs', sea: 'Sea', bug: 'Bugs', beast: 'Beasts' }).map(([k, v]) => `<button data-f="${k}" aria-pressed="${k === filter}">${v}</button>`).join('');
  $$($('filters'), 'button').forEach(b => b.onclick = () => { if (filter === b.dataset.f) return; filter = b.dataset.f; renderFilters(); resetFeed(); });
}

// Detail sheet ------------------------------------------------------------------------------
const HUMAN = 'M50 0a11 11 0 1 1 0 22a11 11 0 1 1 0-22ZM36 26H64Q74 27 75 38L79 84Q79 90 74 90T68 85L64 52V108L66 190Q66 200 58 200T50 192V118L50 192Q50 200 42 200T34 190L36 108V52L32 85Q31 90 26 90T21 84L25 38Q26 27 36 26Z';
const HAND = 'M26 198V150Q8 128 4 104Q2 94 10 93T22 104L32 118V34Q32 24 40 24T48 34V92L50 12Q50 2 58 2T66 12L68 92L74 20Q75 11 83 12T90 22L88 98L98 48Q100 40 107 42T112 52L104 126Q100 146 90 156V198Z';
function openSheet(id) {
  const c = byId[id], p = periodOf(c), box = $('sheet'); box.style.setProperty('--c', p.color); box.hidden = false; box.scrollTop = 0;
  box.innerHTML = `<div class="head"><button class="x" aria-label="Close"><svg viewBox="0 0 20 20"><path d="M4 4l12 12M16 4 4 16"/></svg></button><div style="padding-right:52px"><h1>${c.name}</h1><p>${c.say}</p></div>${art(c.id)}</div>
  <div class="body">${strip(c)}<dl class="stats">${[['Name means', c.means], ['Size', `${metres(c.size)} ${c.dim}`], ['Weight', c.mass], ['Ate', c.diet], ['Found in', c.place], ['Kind', KINDS[c.id] || 'Dinosaur']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
  <section><h2>Next to you</h2><div class="scale"></div></section><section><h2>Good to know</h2><ul class="facts">${c.facts.map(f => `<li>${f}</li>`).join('')}</ul></section></div>`;
  box.querySelector('.x').onclick = () => { box.hidden = true; box.innerHTML = ''; if (!$('collection').hidden) renderCollection(); };
  const hero = box.querySelector('.head .art'), bb = hero.getBBox(); hero.setAttribute('viewBox', `-6 ${bb.y - 4} 412 ${bb.height + 8}`);
  const w = c.vis || c.size, h = w * bb.height / bb.width, tiny = Math.max(w, h) < .7;
  const rh = tiny ? .18 : 1.7, rw = rh * (tiny ? .58 : .5), gap = Math.max(w, rw) * .08, W = w + rw + gap, H = Math.max(h, rh) * 1.02;
  // Keep the picture from getting taller than it is wide
  const VW = Math.max(W, H * 1.25), off = (VW - W) / 2;
  box.querySelector('.scale').innerHTML = `<svg viewBox="0 0 ${VW * 100} ${H * 100}"><g transform="translate(${off * 100} ${(H - rh) * 100}) scale(${rh / 2})"><path d="${tiny ? HAND : HUMAN}" fill="#17130f" transform="${tiny ? '' : 'translate(-10 0)'}"/></g><svg x="${(off + rw + gap) * 100}" y="${(H - h) * 100}" width="${w * 100}" height="${h * 100}" viewBox="${bb.x} ${bb.y} ${bb.width} ${bb.height}">${artInner(c.id)}</svg></svg><p>${tiny ? 'Compared with an adult hand.' : 'Compared with an adult person.'} Sizes are approximate.</p>`;
}

// Games page ----------------------------------------------------------------------------------
function dailyThree() { const d = new Date(), r = rng(d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate()), a = [...GAMES]; for (let i = 0; i < 5; i++) r(); const out = []; for (const s of ['Speed', 'Memory', 'Focus']) { const g = a.filter(x => x.skill === s && x.id !== 'breathe'); out.push(g[Math.floor(r() * g.length)]); } return out; }
const streak = () => { let n = 0; const d = new Date(); if (!(state.days[today(d)] || []).length) d.setDate(d.getDate() - 1); while ((state.days[today(d)] || []).length) { n++; d.setDate(d.getDate() - 1); } return n; };
function renderGames() {
  const three = dailyThree(), done = state.days[today()] || [], left = three.filter(g => !done.includes(g.id)).length, s = streak();
  $('games').innerHTML = `<h1>Games</h1><p class="lead">Short rounds. The only person to beat is you.</p>
  <div class="today"><h2>Today’s three</h2><p>${left ? `One for speed, one for memory, one for focus.` : 'All done. See you tomorrow.'}${s > 1 ? ` ${s} days in a row.` : ''}</p><div>${three.map(g => `<button data-g="${g.id}" class="${done.includes(g.id) ? 'done' : ''}">${g.name}<span>${done.includes(g.id) ? 'Done' : g.skill}</span></button>`).join('')}</div></div>
  ${Object.entries(SKILLS).map(([k, v]) => `<h2>${k}</h2><p class="lead" style="margin:-8px 0 12px">${v}</p><div class="grid">${GAMES.filter(g => g.skill === k).map(g => `<button class="tile" data-g="${g.id}" style="--c:${g.c}">${art(g.art)}<b>${g.name}</b><small>${state.best[g.id] == null ? 'New' : g.id === 'breathe' ? 'Calm' : `Best ${state.best[g.id]} ${g.unit}`}</small></button>`).join('')}</div>`).join('')}
  <button class="big alt" id="sound" style="margin-top:28px" aria-pressed="${state.sound}">Sound is ${state.sound ? 'on' : 'off'}</button>`;
  $$($('games'), '[data-g]').forEach(b => b.onclick = () => openGame(b.dataset.g));
  $('sound').onclick = () => { state.sound = !state.sound; save(); $('sound').textContent = `Sound is ${state.sound ? 'on' : 'off'}`; $('sound').setAttribute('aria-pressed', state.sound); beep(523, .15); };
}

// Collection -------------------------------------------------------------------------------------
function renderCollection() {
  const met = CREATURES.filter(c => state.met[c.id]).length, saved = state.saved.map(k => { const [id, i] = k.split(':'); return byId[id] && byId[id].facts[i] ? { c: byId[id], f: byId[id].facts[i] } : null; }).filter(Boolean);
  $('collection').innerHTML = `<h1>Collection</h1><p class="lead">You’ve met ${met} of ${CREATURES.length} animals.</p><div class="meter"><i style="width:${met / CREATURES.length * 100}%"></i></div>
  <h2>Saved facts</h2>${saved.length ? `<div class="savedlist">${saved.map(s => `<button data-id="${s.c.id}">${art(s.c.id)}<span><b>${s.c.name}</b>${s.f}</span></button>`).join('')}</div>` : '<p class="empty">Double-tap a card in the feed, or tap the bone, to keep a fact here.</p>'}
  ${Object.entries(GROUPS).map(([g, name]) => `<h2>${name}</h2><div class="grid zoo">${CREATURES.filter(c => c.g === g).sort((a, b) => b.from - a.from).map(c => state.met[c.id] ? `<button class="met" data-id="${c.id}" style="--c:${periodOf(c).color}">${art(c.id)}${c.name}</button>` : `<button data-id="" aria-label="Not met yet">${art(c.id, 'sil')}<span style="color:var(--dim)">Not met yet</span></button>`).join('')}</div>`).join('')}`;
  $$($('collection'), '[data-id]').forEach(b => b.onclick = () => b.dataset.id ? openSheet(b.dataset.id) : toast('Keep scrolling to find this one'));
}

// Tabs ----------------------------------------------------------------------------------------------
function show(tab) {
  ['feed', 'games', 'collection'].forEach(t => { $(t).hidden = t !== tab; });
  $('filters').hidden = tab !== 'feed';
  $$($('tabs'), 'button').forEach(b => b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  if (tab === 'games') renderGames(); if (tab === 'collection') renderCollection();
  if (tab === 'feed') { $('feed').scrollTop = current * $('feed').clientHeight; settle(); }
}
$$($('tabs'), 'button').forEach(b => b.onclick = () => { if (b.dataset.tab === 'feed' && !$('feed').hidden) return resetFeed(); show(b.dataset.tab); });

renderFilters(); resetFeed();
