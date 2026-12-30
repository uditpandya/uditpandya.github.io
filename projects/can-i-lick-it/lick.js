// The page around the 3D view: what you picked, what you have licked, the game, and a flat table for browsers that cannot draw 3D.
import { TIERS, ORDER, ROWS, elements } from './elements.js';
import * as Play from '/assets/play.js?v=2';
import { PAIRS, FLIPS } from './pairs.js?v=1'; const LONERS = FLIPS.split(' ');
import { face } from './faces.js';
import { read, write, copy } from '/assets/share.js';

const E = elements(), bySym = Object.fromEntries(E.map((e, i) => [e.sym, i]));
const $ = id => document.getElementById(id), stage = $('stage'), card = $('card'), tip = $('tip');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, sheet = matchMedia('(max-width: 1000px)');
const q = read(), VIEWS = ['table', 'verdicts', 'tower'];
const fresh = () => ({ lives: 3, score: 0, licks: 0, over: '', by: '' });
// Your picks, licks, ghosts and badges live in this object and nowhere else. A reload forgets them.
const S = { view: VIEWS.includes(q.view) ? q.view : 'table', blind: q.blind === '1', cur: bySym[q.el] ?? -1, licked: new Set(), ghosts: new Set(), badges: new Set(), off: new Set(), run: fresh(), reveal: false, mix: false, first: -1, partners: null, made: new Set(), best: 0, last: '' };
const shown = i => !S.blind || S.reveal || S.licked.has(i);
const ink = hex => { const c = [1, 3, 5].map(i => { const v = parseInt(hex.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2] > .2 ? '#0A1020' : '#E6EEFF'; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const PHASE = { s: 'Solid', l: 'Liquid', g: 'Gas' }, DEAD = E.filter(e => e.tier === 'dead').length, SAFE = E.filter(e => e.tier === 'yes' || e.tier === 'maybe').length;
let view = null;
// Ghosts, badges, licks and mixes stay on this device. A blind run borrows the tongue but not the list.
const K = Play.keep('can-i-lick-it'), mine = new Set(K.get('licked', []).map(s => bySym[s]).filter(i => i >= 0)); let guide = null;
for (const i of mine) if (!S.blind) S.licked.add(i); for (const s of K.get('ghosts', [])) if (s in bySym) S.ghosts.add(bySym[s]); for (const b of K.get('badges', [])) S.badges.add(b); S.best = K.get('best', 0);
{ const had = new Set(K.get('made', [])); PAIRS.forEach((p, k) => had.has(p[0]) && S.made.add(k)); }
const store = () => { K.set('licked', [...mine].map(i => E[i].sym)); K.set('ghosts', [...S.ghosts].map(i => E[i].sym)); K.set('badges', [...S.badges]); K.set('made', [...S.made].map(k => PAIRS[k][0])); K.set('best', S.best); };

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
const PAIR = {}; PAIRS.forEach((p, k) => { const [a, b] = p[0].split(' ').map(s => bySym[s]); PAIR[Math.min(a, b) + '-' + Math.max(a, b)] = k; (PAIR['of' + a] ??= new Set()).add(b); (PAIR['of' + b] ??= new Set()).add(a); });
const mixes = () => { S.partners = !S.mix ? null : S.first < 0 ? new Set(E.map((e, i) => i).filter(i => PAIR['of' + i])) : new Set([S.first, ...(PAIR['of' + S.first] || [])]); };
function mixing(on) { S.quiz = null; S.done = null; S.mix = on; S.first = -1; S.cur = -1; S.last = ''; view.unfuse?.(); mixes(); chips(); view.refreshAll(); draw(); }
function choose(i) {
  if (S.quiz) return;
  if (i < 0) { S.first = S.cur = -1; view.unfuse?.(); mixes(); return draw(); }
  if (S.first < 0 || S.done) { if (S.done && !PAIR['of' + i]) mixes(); S.done = null; view.unfuse?.(); S.first = S.cur = i; mixes(); say(`${E[i].name}. Now pick a second element.`); return draw(); }
  if (i === S.first) { S.last = `${E[i].name} with ${E[i].name} is still ${E[i].name}.`; return draw(); }
  const a = Math.min(S.first, i), b = Math.max(S.first, i), k = PAIR[a + '-' + b];
  if (k == null) { const lone = [a, b].find(x => LONERS.includes(E[x].sym)); S.last = lone != null ? `${E[lone].name} is a noble gas. It would rather be alone.` : `${E[a].name} and ${E[b].name}: no recipe for those two here. The bright ones have one.`; view.shrug?.(i); return draw(); }
  fuseUp(k, a, b);
}
function fuseUp(k, a, b, guess) {
  S.cur = -1; const p = PAIRS[k], fresh = !S.made.has(k); S.busy = true; S.partners = null;
  const show = () => { S.busy = false; S.made.add(k); S.done = { k, a, b, fresh, guess }; store(); if (guess) { const off = Math.abs(ORDER.indexOf(guess) - ORDER.indexOf(p[3])), text = `${off ? 'got it wrong about' : 'called it right on'} ${E[a].name.toLowerCase()} plus ${E[b].name.toLowerCase()}`; S.done.text = text; S.done.off = off; Play.done('can-i-lick-it', { score: [100, 60, 30, 0][off], text }); } S.partners = new Set([a, b]); S.last = fresh ? `New mix. ${p[1]} makes ${S.made.size} of ${PAIRS.length}.` : `${p[1]} again.`; draw(); say(`${p[1]}. ${TIERS[p[3]].label}. ${p[6]}`); card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop'); };
  draw(); view.fuse ? view.fuse(a, b, p[4], p[5], p[3], show) : show();
}
// Today's question: two elements, and you call the answer before they meet.
function daily() { if (S.blind) $('blind').click(); const p = Play.ofDay(PAIRS, 'lick', x => x[0]), k = PAIRS.indexOf(p); mixing(true); S.done = null; const [a, b] = p[0].split(' ').map(s => bySym[s]).sort((x, y) => x - y); S.quiz = { k, a, b }; S.partners = new Set([a, b]); S.last = 'Today\u2019s question.'; draw(); card.querySelector('.calls button')?.focus({ preventScroll: true }); }
const sub = f => esc(f).replace(/([A-Za-z)])(\d+)/g, '$1<sub>$2</sub>').replace(/\)n$/, ')<sub>n</sub>');
function mixCard() {
  const D = S.done, left = `<p class="fine">${S.made.size} of ${PAIRS.length} mixes found</p>`; card.className = 'lk-card';
  if (S.quiz) { const q = S.quiz; card.innerHTML = `<p class="eq">${[q.a, q.b].map(i => `<span class="sq mini" style="--c:${TIERS[E[i].tier].color};--k:${ink(TIERS[E[i].tier].color)}">${E[i].sym}</span>`).join('<i>+</i>')}<i>=</i><b>?</b></p><h2>${E[q.a].name} plus ${E[q.b].name.toLowerCase()}</h2><p class="because">Put them together. Can you lick what they usually make?</p><div class="calls">${ORDER.map(t => `<button data-call="${t}">${face(t)}${TIERS[t].label}</button>`).join('')}</div>`; return; }
  if (D) { const p = PAIRS[D.k], t = TIERS[p[3]], sq = i => `<span class="sq mini" style="--c:${TIERS[E[i].tier].color};--k:${ink(TIERS[E[i].tier].color)}">${E[i].sym}</span>`;
    card.innerHTML = `<p class="eq">${sq(D.a)}<i>+</i>${sq(D.b)}<i>=</i><b>${sub(p[2])}</b></p><h2>${esc(p[1])}</h2><p class="verdict" style="--c:${t.color}">${face(p[3])}${t.label}</p><p class="because">${esc(p[6])}</p>${D.guess ? `<p class="called"><b>${D.off ? 'Not quite.' : 'You called it.'}</b> You said: ${TIERS[D.guess].label.toLowerCase()}.</p>` : left}<div class="acts">${D.guess ? '<button id="mixshare">Share</button>' : ''}<button id="mixagain" class="main">Mix another</button><button id="mixoff">Back to licking</button></div>`; return; }
  card.innerHTML = S.first < 0 ? `<h2>Put two together</h2><p class="because">Pick any bright element, then a second one. Compounds play by different rules.</p><p class="fine">Try the two worst things on the table: sodium and chlorine.</p>${left}<div class="acts"><button id="mixoff">Back to licking</button></div>`
    : `<p class="eq"><span class="sq mini" style="--c:${TIERS[E[S.first].tier].color};--k:${ink(TIERS[E[S.first].tier].color)}">${E[S.first].sym}</span><i>+</i><span class="sq mini q">?</span></p><h2>${E[S.first].name} and what?</h2><p class="because">${PAIR['of' + S.first] ? `${PAIR['of' + S.first].size} ${PAIR['of' + S.first].size === 1 ? 'partner is' : 'partners are'} lit up on the table.` : 'Nothing here will have it. Pick another to start.'}</p>${left}<div class="acts"><button id="mixclear">Start over</button><button id="mixoff">Back to licking</button></div>`;
}
function chips() {
  $('tiers').innerHTML = `<button class="chip mix" id="mix" aria-pressed="${S.mix}"${S.blind ? ' disabled' : ''}><span>Put two together</span><b>${S.made.size} of ${PAIRS.length}</b></button>` + ORDER.map(t => { const all = E.filter(e => e.tier === t), found = all.filter(e => S.licked.has(bySym[e.sym])).length;
    return `<button class="chip" data-t="${t}" aria-pressed="${!S.off.has(t)}"${S.blind ? ' disabled' : ''} style="--c:${TIERS[t].color}"><i></i>${face(t)}<span>${TIERS[t].label}</span><b>${S.blind ? found + ' of ' + all.length : all.length}</b></button>`; }).join('');
}
$('tiers').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b || S.blind) return; if (b.id === 'mix') return mixing(!S.mix); const t = b.dataset.t;
  S.off.has(t) ? S.off.delete(t) : S.off.add(t); if (S.off.size === ORDER.length) S.off.clear();
  if (S.cur >= 0 && S.off.has(E[S.cur].tier)) S.cur = -1; chips(); view.refreshAll(); draw(); });
$('views').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.view = b.dataset.v; marks(); view.setView(S.view); if (S.cur >= 0) view.face(S.cur); save(); });
const marks = () => { for (const b of $('views').children) b.setAttribute('aria-pressed', b.dataset.v === S.view); };
// A new run: every answer hidden again, three tongues, no score.
function deal() { S.licked.clear(); if (!S.blind) for (const i of mine) S.licked.add(i); S.off.clear(); S.run = fresh(); S.reveal = false; S.last = ''; S.cur = -1; $('over').hidden = true; chips(); view.refreshAll(); draw(); save(); }
$('blind').addEventListener('click', () => { S.blind = !S.blind; if (S.mix) { S.mix = false; S.partners = S.done = null; view.unfuse?.(); } $('blind').setAttribute('aria-checked', S.blind); say(S.blind ? 'Answers hidden. You have three tongues. Lick an element to reveal it.' : 'Answers shown.'); deal(); });
$('zoom').addEventListener('click', e => { const z = e.target.closest('button')?.dataset.z; if (z === 'in') view.zoom(.8); if (z === 'out') view.zoom(1.25); if (z === 'reset') view.reset(); });

/* ---------- the card, the count and the end of a run ---------- */
const RANKS = [[0, 'First lick, last lick'], [1, 'Curious toddler'], [6, 'Lab intern'], [16, 'Careful chemist'], [31, 'Seasoned taster'], [51, 'Periodic sommelier'], [70, 'Immortal tongue']];
const rank = n => RANKS.filter(r => n >= r[0]).pop()[1];
function draw() {
  if (S.mix && !S.blind) { const m = $('mix'); if (m) m.lastChild.textContent = `${S.made.size} of ${PAIRS.length}`; $('hud').innerHTML = `<span class="said">${esc(S.last || (S.first < 0 ? 'Pick the first element.' : 'Now pick a second.'))}</span>`; return mixCard(); }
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
  if (b.dataset.call) { const q = S.quiz; S.quiz = null; return fuseUp(q.k, q.a, q.b, b.dataset.call); } if (b.id === 'mixshare') return guide.share(b, S.done.text);
  if (b.id === 'mixagain' || b.id === 'mixclear') { S.done = null; S.last = ''; return choose(-1); } if (b.id === 'mixoff') { S.done = null; return mixing(false); }
  if (b.id === 'go') lick(S.cur); if (b.id === 'prev') step(-1); if (b.id === 'next') step(1); if (b.id === 'share') copy(b); });
$('hud').addEventListener('click', e => { if (e.target.id === 'walk') end('walk'); });
const say = s => { $('say').textContent = ''; setTimeout(() => { $('say').textContent = s; }, 30); };
const save = () => write({ el: S.cur >= 0 ? E[S.cur].sym : '', view: S.view === 'table' ? '' : S.view, blind: S.blind ? 1 : '' });
// The run is over: show every answer, then say how it went.
function end(how, by = '') {
  const r = S.run; if (r.over) return; r.over = how; r.by = by; S.best = Math.max(S.best, r.score); store(); draw();
  setTimeout(() => {
    if (S.run !== r) return; S.reveal = true; view.refreshAll(); chips();
    const title = { dead: TIERS.dead.label, burnt: 'Your tongue has had enough', walk: 'You walked away', done: 'Nothing safe left to lick' }[how];
    const line = { dead: `<b>${esc(by)}</b> got you ${r.licks ? 'after ' + r.licks + (r.licks === 1 ? ' lick' : ' licks') : 'on the first lick'}.`, burnt: `Three please-don'ts in one run, the last of them <b>${esc(by)}</b>.`, walk: `Tongue intact after ${r.licks} ${r.licks === 1 ? 'lick' : 'licks'}. Wise.`, done: `All ${SAFE} of them, and you are still here.` }[how];
    $('over').innerHTML = `${face({ dead: 'dead', burnt: 'dont', walk: 'yes', done: 'yes' }[how])}<h2>${title}</h2><p>${line}</p><p class="tally"><b>${r.score}</b> ${r.score === 1 ? 'point' : 'points'} · ${rank(r.score)}<small>Your best: ${S.best}. Every answer is showing now.</small></p>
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
  if (S.mix && !S.blind) { if (!S.busy) choose(i); return; }
  if (S.blind && S.run.over) return;
  if (i < 0 || (S.off.has(E[i].tier) && !S.blind)) { select(-1); return; }
  const moved = i !== S.cur; S.cur = i; if (moved) { draw(); save(); }
  view.lick(i, () => land(i));
}
// The moment the tongue touches: the answer shows, a ghost may rise, and in a blind run the score moves.
function land(i) {
  const e = E[i], t = TIERS[e.tier], first = !S.licked.has(i), dead = e.tier === 'dead', r = S.run; S.licked.add(i); if (!S.blind) mine.add(i); S.last = '';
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
  say(`${e.name}. ${t.label}. ${e.why}`); award(); store();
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
  else if ((k === 'Enter' || k === ' ') && e.target === stage) { if (S.cur < 0) select(0); else lick(S.cur); } else if (k === 'Escape') { if (S.mix) mixing(false); else select(-1); } else return;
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
  const { makeScene } = await import('./scene.js?v=6');
  view = makeScene({ stage, labels: $('labels'), E, S, still, manual: q.clock === 'manual', reserve, shown, onPick: i => (i < 0 ? select(-1) : lick(i)), onHover: hover });
} catch (err) { if (err.message !== 'flat') console.warn('3D view unavailable, showing the flat table.', err); view = flat(); }
$('msg').remove(); chips(); draw(); view.refreshAll(); view.resize();
sheet.addEventListener('change', () => view.resize());
guide = Play.mount({ slug: 'can-i-lick-it', name: 'Can I lick it?', stage: '.lk-board', about: 'All 118 elements, judged by tongue. Real chemistry, terrible advice.',
  daily: { ask: 'Two elements meet. Can you lick what they make?', run: daily },
  back: () => (S.ghosts.size || S.made.size ? `Welcome back. ${S.ghosts.size} of ${DEAD} ghosts, ${S.made.size} of ${PAIRS.length} mixes.` : ''),
  games: [['Hide the answers', () => { if (!S.blind) $('blind').click(); }], ['Put two together', () => { if (S.blind) $('blind').click(); mixing(true); }]],
  tour: [['.lk-stage, #tiers', 'Lick anything', 'Tap a slab and find out. Color and height tell you how bad an idea it is. Drag to turn the table.'], ['#mix', 'Put two together', 'Pick two elements and watch them become something else. The two worst ones make dinner.'], ['#views', 'Three ways to stand it up', 'The usual table, sorted by verdict, or wound into a tower.'], ['#blind', 'Hide the answers', 'Three tongues, no colors. See how far you get.']],
  keys: [['← →', 'Next element'], ['↑ ↓', 'Up and down a column'], ['Enter', 'Lick it'], ['Esc', 'Let go']] });
window.__lick = { S, E, view, select, lick, end };
