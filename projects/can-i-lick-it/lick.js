// The page around the 3D view: what you picked, what you have licked, the game, and a flat table for browsers that cannot draw 3D.
import { TIERS, ORDER, ROWS, elements } from './elements.js';
import { face } from './faces.js';
import { read, write, copy } from '/assets/share.js';

const E = elements(), bySym = Object.fromEntries(E.map((e, i) => [e.sym, i]));
const $ = id => document.getElementById(id), stage = $('stage'), card = $('card'), tip = $('tip');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, sheet = matchMedia('(max-width: 1000px)');
const q = read(), VIEWS = ['table', 'verdicts', 'tower'];
const fresh = () => ({ lives: 3, score: 0, licks: 0, over: '', by: '' });
// Your picks, licks, ghosts and badges live in this object and nowhere else. A reload forgets them.
const S = { view: VIEWS.includes(q.view) ? q.view : 'table', blind: q.blind === '1', cur: bySym[q.el] ?? -1, licked: new Set(), ghosts: new Set(), badges: new Set(), off: new Set(), run: fresh(), reveal: false, best: 0, last: '' };
const shown = i => !S.blind || S.reveal || S.licked.has(i);
const ink = hex => { const c = [1, 3, 5].map(i => { const v = parseInt(hex.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2] > .2 ? '#0A1020' : '#E6EEFF'; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const PHASE = { s: 'Solid', l: 'Liquid', g: 'Gas' }, DEAD = E.filter(e => e.tier === 'dead').length, SAFE = E.filter(e => e.tier === 'yes' || e.tier === 'maybe').length;
let view = null;

/* ---------- badges: small jokes for licking the right things together ---------- */
const has = s => () => s.split(' ').every(x => S.licked.has(bySym[x]));
const BADGES = [
  ['first', 'First ghost', 'Everyone has one.', () => S.ghosts.size >= 1],
  ['coins', 'Spare change', 'Copper, silver, gold, nickel and zinc: the coin metals.', has('Cu Ag Au Ni Zn')],
  ['air', 'Thin air', 'Five gases licked. None tasted.', () => E.filter((e, i) => e.phase === 'g' && S.licked.has(i)).length >= 5],
  ['noble', 'Noble effort', 'Helium, neon, argon, krypton and xenon.', has('He Ne Ar Kr Xe')],
  ['jewel', 'Jeweler', 'Gold, silver, platinum, palladium and rhodium.', has('Au Ag Pt Pd Rh')],
  ['salt', 'Table salt, the hard way', 'Sodium and chlorine. Together they season dinner.', has('Na Cl')],
  ['heavy', 'Heavy metal', 'Lead, mercury and bismuth, and still standing.', has('Pb Hg Bi')],
  ['rare', 'Rare earth tour', 'All fourteen lickable lanthanides.', has('La Ce Pr Nd Sm Eu Gd Tb Dy Ho Er Tm Yb Lu')],
  ['nine', 'Nine lives', 'Nine ghosts and counting.', () => S.ghosts.size >= 9],
  ['plate', 'Clean plate', 'Every one of the 60 safe ones.', () => E.every((e, i) => e.tier !== 'yes' || S.licked.has(i))],
  ['grave', 'Full graveyard', `All ${DEAD} ways to go.`, () => S.ghosts.size >= DEAD],
  ['all', 'Completionist', 'All 118. Your tongue is a periodic table now.', () => S.licked.size >= E.length],
];
const toasts = []; let toasting = false;
function toast() {
  if (toasting || !toasts.length) return; toasting = true; const [name, how] = toasts.shift(), t = $('toast');
  t.innerHTML = `<small>Badge earned</small><b>${esc(name)}</b><span>${esc(how)}</span>`; t.hidden = false; void t.offsetWidth; t.classList.add('in');
  setTimeout(() => { t.classList.remove('in'); setTimeout(() => { t.hidden = true; toasting = false; toast(); }, 350); }, 3400);
}
function award() { let won = ''; for (const [id, name, how, test] of BADGES) if (!S.badges.has(id) && test()) { S.badges.add(id); toasts.push([name, how]); won = name; } if (won) { say(`Badge earned: ${won}.`); toast(); draw(); } }
// A word or a score that floats up from the slab you licked.
function pop(i, text, kind = '') {
  const at = view.spot && view.spot(i); if (!at) return; const p = document.createElement('span'); p.className = 'puff ' + kind; p.textContent = text; p.style.left = at[0] + 30 + 'px'; p.style.top = at[1] - 30 + 'px'; // beside the face that pops out of the slab $('pops').append(p); setTimeout(() => p.remove(), 1300);
}

/* ---------- the bar ---------- */
function chips() {
  $('tiers').innerHTML = ORDER.map(t => { const all = E.filter(e => e.tier === t), found = all.filter(e => S.licked.has(bySym[e.sym])).length;
    return `<button class="chip" data-t="${t}" aria-pressed="${!S.off.has(t)}"${S.blind ? ' disabled' : ''} style="--c:${TIERS[t].color}"><i></i>${face(t)}<span>${TIERS[t].label}</span><b>${S.blind ? found + ' of ' + all.length : all.length}</b></button>`; }).join('');
}
$('tiers').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b || S.blind) return; const t = b.dataset.t;
  S.off.has(t) ? S.off.delete(t) : S.off.add(t); if (S.off.size === ORDER.length) S.off.clear();
  if (S.cur >= 0 && S.off.has(E[S.cur].tier)) S.cur = -1; chips(); view.refreshAll(); draw(); });
$('views').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.view = b.dataset.v; marks(); view.setView(S.view); if (S.cur >= 0) view.face(S.cur); save(); });
const marks = () => { for (const b of $('views').children) b.setAttribute('aria-pressed', b.dataset.v === S.view); };
// A new run: every answer hidden again, three tongues, no score.
function deal() { S.licked.clear(); S.off.clear(); S.run = fresh(); S.reveal = false; S.last = ''; S.cur = -1; $('over').hidden = true; chips(); view.refreshAll(); draw(); save(); }
$('blind').addEventListener('click', () => { S.blind = !S.blind; $('blind').setAttribute('aria-checked', S.blind); say(S.blind ? 'Answers hidden. You have three tongues. Lick an element to reveal it.' : 'Answers shown.'); deal(); });
$('zoom').addEventListener('click', e => { const z = e.target.closest('button')?.dataset.z; if (z === 'in') view.zoom(.8); if (z === 'out') view.zoom(1.25); if (z === 'reset') view.reset(); });

/* ---------- the card, the count and the end of a run ---------- */
const RANKS = [[0, 'First lick, last lick'], [1, 'Curious toddler'], [6, 'Lab intern'], [16, 'Careful chemist'], [31, 'Seasoned taster'], [51, 'Periodic sommelier'], [70, 'Immortal tongue']];
const rank = n => RANKS.filter(r => n >= r[0]).pop()[1];
function draw() {
  const i = S.cur, n = S.licked.size, r = S.run;
  $('hud').innerHTML = (S.last ? `<span class="said">${esc(S.last)}</span>` : n || S.ghosts.size ? '' : '<span class="said">Tap an element to lick it. Drag to turn the view.</span>') + (S.blind
    ? `<span class="stats"><span class="tongues" role="img" aria-label="${r.lives} of 3 tongues left">${[0, 1, 2].map(k => `<i${k < r.lives ? '' : ' class="lost"'}></i>`).join('')}</span><span>Score <b>${r.score}</b></span><span>Best <b>${Math.max(S.best, r.score)}</b></span>${r.licks && !r.over ? '<button id="walk">Walk away</button>' : ''}</span>`
    : `<span class="stats"><span>Licked <b>${n}</b> of ${E.length}</span><span>Ghosts <b>${S.ghosts.size}</b> of ${DEAD}</span><span>Badges <b>${S.badges.size}</b> of ${BADGES.length}</span></span>`);
  $('how').textContent = S.blind ? 'The answers are hidden and you have three tongues. A please-don\'t costs one. The wrong lick ends the run.' : 'Pick any element and find out. Collect a ghost for every way to go.';
  const medals = `<div class="medals"><h3>Badges <b>${S.badges.size}</b> of ${BADGES.length}</h3><ul>${BADGES.map(([id, name, how]) => `<li${S.badges.has(id) ? ' class="got"' : ''} title="${S.badges.has(id) ? esc(how) : 'Not earned yet'}">${esc(name)}</li>`).join('')}</ul></div>`;
  if (i < 0) {
    card.className = 'lk-card empty';
    card.innerHTML = `<h2>Pick an element</h2><p class="because">Every slab is an element, colored by what happens when a tongue meets it. Taller means worse.</p>
      <ul class="cues"><li><b>Glass</b> a gas, floating</li><li><b>Glossy</b> a liquid</li><li><b>Sparks</b> radioactive</li><li><b>Blinking</b> barely exists</li><li><b>A ghost</b> it got you once</li></ul>
      <p class="cast">${ORDER.map(t => face(t)).join('')}<span>One face for each answer. Lick something to meet them.</span></p>${medals}`;
    return;
  }
  const e = E[i], see = shown(i), t = TIERS[e.tier], col = see ? t.color : '#2A3040', facts = [PHASE[e.phase] + ' at room temperature'];
  if (e.hot) facts.push('Radioactive'); if (e.brief) facts.push('Made a few atoms at a time'); if (see && e.edit) facts.push('Changed from the classic chart');
  card.className = 'lk-card';
  card.innerHTML = `<div class="el"><div class="sq" style="--c:${col};--k:${see ? ink(col) : '#C9D2E3'}"><small>${e.n}</small>${e.sym}</div><div><p class="num">Element ${e.n}</p><h2>${e.name}</h2></div></div>
    <p class="verdict" style="--c:${col}">${see ? face(e.tier) : '<i></i>'}${see ? t.label : 'Not licked yet'}</p>
    <p class="because">${see ? esc(e.why) : 'Lick it to find out.'}</p>
    <p class="fine">${facts.join(' · ')}</p>
    <div class="acts"><button id="go" class="main">${S.licked.has(i) ? 'Lick it again' : 'Lick it'}</button><button id="prev">Previous</button><button id="next">Next</button><button id="share">Copy link</button></div>${medals}`;
}
card.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'go') lick(S.cur); if (b.id === 'prev') step(-1); if (b.id === 'next') step(1); if (b.id === 'share') copy(b); });
$('hud').addEventListener('click', e => { if (e.target.id === 'walk') end('walk'); });
const say = s => { $('say').textContent = ''; setTimeout(() => { $('say').textContent = s; }, 30); };
const save = () => write({ el: S.cur >= 0 ? E[S.cur].sym : '', view: S.view === 'table' ? '' : S.view, blind: S.blind ? 1 : '' });
// The run is over: show every answer, then say how it went.
function end(how, by = '') {
  const r = S.run; if (r.over) return; r.over = how; r.by = by; S.best = Math.max(S.best, r.score); draw();
  setTimeout(() => {
    if (S.run !== r) return; S.reveal = true; view.refreshAll(); chips();
    const title = { dead: TIERS.dead.label, burnt: 'Your tongue has had enough', walk: 'You walked away', done: 'Nothing safe left to lick' }[how];
    const line = { dead: `<b>${esc(by)}</b> got you ${r.licks ? 'after ' + r.licks + (r.licks === 1 ? ' lick' : ' licks') : 'on the first lick'}.`, burnt: `Three please-don'ts in one run, the last of them <b>${esc(by)}</b>.`, walk: `Tongue intact after ${r.licks} ${r.licks === 1 ? 'lick' : 'licks'}. Wise.`, done: `All ${SAFE} of them, and you are still here.` }[how];
    $('over').innerHTML = `${face({ dead: 'dead', burnt: 'dont', walk: 'yes', done: 'yes' }[how])}<h2>${title}</h2><p>${line}</p><p class="tally"><b>${r.score}</b> ${r.score === 1 ? 'point' : 'points'} · ${rank(r.score)}<small>Best this visit: ${S.best}. Every answer is showing now.</small></p>
      <div class="acts"><button id="again" class="main">Go again</button><button id="peek">Show the answers</button><button id="brag">Copy my score</button></div>`;
    $('over').hidden = false; say(`${title}. ${r.score} points. ${rank(r.score)}.`); $('again').focus({ preventScroll: true });
  }, how === 'dead' && view.spot && !still ? 1900 : 350); // a ghost needs a moment to rise
}
$('over').addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; const r = S.run;
  if (b.id === 'again') { deal(); stage.focus({ preventScroll: true }); } if (b.id === 'peek') $('blind').click();
  if (b.id === 'brag') { const text = `${r.over === 'dead' ? r.by + ' got me' : 'I walked away'} after ${r.licks} licks. ${r.score} points, "${rank(r.score)}", on Can I lick it? ${location.origin}${location.pathname}?blind=1`;
    try { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; } catch { b.textContent = 'Could not copy'; } } });

/* ---------- picking and licking ---------- */
function select(i, quiet) {
  if (i === S.cur) return; S.cur = i; S.last = '';
  view.face(i); if (i >= 0) { if (!quiet) say(`${E[i].name}, element ${E[i].n}. ${shown(i) ? TIERS[E[i].tier].label + '. ' + E[i].why : 'Not licked yet.'}`); }
  draw(); save();
}
function lick(i) {
  if (S.blind && S.run.over) return;
  if (i < 0 || (S.off.has(E[i].tier) && !S.blind)) { select(-1); return; }
  const moved = i !== S.cur; S.cur = i; if (moved) { draw(); save(); }
  view.lick(i, () => land(i));
}
// The moment the tongue touches: the answer shows, a ghost may rise, and in a blind run the score moves.
function land(i) {
  const e = E[i], t = TIERS[e.tier], first = !S.licked.has(i), dead = e.tier === 'dead', r = S.run; S.licked.add(i); S.last = '';
  const newGhost = dead && !S.ghosts.has(i); if (dead) S.ghosts.add(i);
  if (S.blind) {
    if (dead) end('dead', e.name);
    else if (first) { const pts = { yes: 1, maybe: 2, dont: 3 }[e.tier]; r.score += pts; r.licks++; if (e.tier === 'dont') r.lives--; pop(i, e.tier === 'dont' ? `+${pts} · ow` : `+${pts}`, e.tier);
      if (!r.lives) end('burnt', e.name); else if (E.every((x, k) => (x.tier !== 'yes' && x.tier !== 'maybe') || S.licked.has(k))) end('done'); }
    else pop(i, 'Again?');
    if (e.tier === 'dont' && r.lives > 0) S.last = `${e.name} cost you a tongue. ${r.lives} left.`;
  } else if (dead) S.last = newGhost ? `New ghost. ${e.name} makes ${S.ghosts.size} of ${DEAD}.` : `${e.name} again. Its ghost says hello.`;
  else pop(i, e.phase === 'g' ? 'Missed.' : { yes: 'Fine.', maybe: 'Hmm.', dont: 'Ow.' }[e.tier], e.tier);
  if (!dead && e.phase === 'g' && !S.last) S.last = `${e.name} is a gas. You licked the air where it was.`;
  view.refresh(i); chips(); draw();
  say(`${e.name}. ${t.label}. ${e.why}`); award();
  card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
}
// Next and previous skip whatever the chips have hidden.
function step(d) { let i = S.cur < 0 ? (d > 0 ? -1 : 0) : S.cur; for (let k = 0; k < E.length; k++) { i = (i + d + E.length) % E.length; if (S.blind || !S.off.has(E[i].tier)) break; } select(i); }
// Up and down walk a column of the table, wherever the slabs are standing now.
function column(d) {
  if (S.cur < 0) return select(0); let { row, col } = E[S.cur];
  for (let k = 0; k < 9; k++) { row += d; if (row < 0 || row > 8) return; const s = ROWS[row][col]; if (s in bySym) return select(bySym[s]); }
}
stage.addEventListener('keydown', e => {
  const k = e.key; if (e.target.closest('#over')) return;
  if (k === 'ArrowRight') step(1); else if (k === 'ArrowLeft') step(-1); else if (k === 'ArrowDown') column(1); else if (k === 'ArrowUp') column(-1);
  else if ((k === 'Enter' || k === ' ') && e.target === stage) { if (S.cur < 0) select(0); else lick(S.cur); } else if (k === 'Escape') select(-1); else return;
  e.preventDefault();
});
function hover(i, ev) {
  if (i < 0 || !ev) { tip.hidden = true; return; }
  const e = E[i], b = stage.getBoundingClientRect(); tip.hidden = false;
  tip.innerHTML = `<b>${e.n} ${e.name}</b>${shown(i) ? TIERS[e.tier].label : 'Lick to find out'}`;
  tip.style.left = Math.min(b.width - tip.offsetWidth - 8, Math.max(8, ev.clientX - b.left + 14)) + 'px'; tip.style.top = Math.max(8, ev.clientY - b.top - tip.offsetHeight - 12) + 'px';
}

/* ---------- the flat table, for when 3D is not available ---------- */
function flat() {
  stage.classList.add('flat'); $('views').hidden = true; $('zoom').hidden = true;
  const grid = document.createElement('div'); grid.className = 'grid'; stage.prepend(grid);
  const cells = E.map((e, i) => { const b = document.createElement('button'); b.style.gridColumn = e.col + 1; b.style.gridRow = e.row + (e.row > 6 ? 2 : 1); b.tabIndex = -1;
    b.addEventListener('click', () => lick(i)); grid.append(b); return b; });
  const paint = i => { const e = E[i], see = shown(i), col = see ? TIERS[e.tier].color : '#2A3040', b = cells[i];
    b.textContent = e.sym; b.style.background = col; b.style.color = see ? ink(col) : '#C9D2E3'; b.setAttribute('aria-label', `${e.name}, ${see ? TIERS[e.tier].label : 'not licked yet'}`);
    b.classList.toggle('off', S.off.has(e.tier) && !S.blind); b.classList.toggle('mine', S.licked.has(i)); b.classList.toggle('gone', S.ghosts.has(i)); };
  const all = () => { cells.forEach((b, i) => { paint(i); b.classList.toggle('cur', i === S.cur); }); };
  return { setView() {}, refresh: all, refreshAll: all, lick: (i, cb) => { cb(); all(); }, zoom() {}, reset() {}, face: all, resize() {}, step() {} };
}

/* ---------- start ---------- */
$('all').innerHTML = E.map(e => `<tr><td>${e.n}</td><th scope="row">${e.name} <small>${e.sym}</small></th><td data-l="Answer"><i style="--c:${TIERS[e.tier].color}"></i>${TIERS[e.tier].label}</td><td data-l="Why">${esc(e.why)}</td></tr>`).join('');
document.querySelector('.edits').addEventListener('click', e => { const b = e.target.closest('button[data-el]'); if (!b) return; S.blind && $('blind').click(); S.off.clear(); chips(); view.refreshAll(); select(bySym[b.dataset.el]); stage.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }); stage.focus({ preventScroll: true }); });
marks(); $('blind').setAttribute('aria-checked', S.blind);
const reserve = () => sheet.matches ? { top: 196, bottom: card.offsetHeight + 22, right: 0 } : { top: document.querySelector('.lk-over').offsetHeight + 26, bottom: 70, right: stage.clientWidth - card.offsetLeft };
try {
  if (q.flat) throw new Error('flat');
  const { makeScene } = await import('./scene.js?v=5');
  view = makeScene({ stage, labels: $('labels'), E, S, still, manual: q.clock === 'manual', reserve, shown, onPick: i => (i < 0 ? select(-1) : lick(i)), onHover: hover });
} catch (err) { if (err.message !== 'flat') console.warn('3D view unavailable, showing the flat table.', err); view = flat(); }
$('msg').remove(); chips(); draw(); view.refreshAll(); view.resize();
sheet.addEventListener('change', () => view.resize());
window.__lick = { S, E, view, select, lick, end };
