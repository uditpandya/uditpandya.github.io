// The page around the 3D view: what you picked, what you have licked, and a flat table for browsers that cannot draw 3D.
import { TIERS, ORDER, ROWS, elements } from './elements.js';
import { read, write, copy } from '/assets/share.js';

const E = elements(), bySym = Object.fromEntries(E.map((e, i) => [e.sym, i]));
const $ = id => document.getElementById(id), stage = $('stage'), card = $('card'), tip = $('tip');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, sheet = matchMedia('(max-width: 1000px)');
const q = read(), VIEWS = ['table', 'verdicts', 'tower'];
// Your picks and licks live in this object and nowhere else. A reload forgets them.
const S = { view: VIEWS.includes(q.view) ? q.view : 'table', blind: q.blind === '1', cur: bySym[q.el] ?? -1, licked: new Set(), off: new Set(), streak: 0, best: 0, last: '' };
const shown = i => !S.blind || S.licked.has(i);
const ink = hex => { const c = [1, 3, 5].map(i => { const v = parseInt(hex.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2] > .2 ? '#0A1020' : '#DCE9FF'; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const PHASE = { s: 'Solid', l: 'Liquid', g: 'Gas' };
let view = null;

/* ---------- the bar ---------- */
function chips() {
  $('tiers').innerHTML = ORDER.map(t => { const all = E.filter(e => e.tier === t), found = all.filter(e => S.licked.has(bySym[e.sym])).length;
    return `<button class="chip" data-t="${t}" aria-pressed="${!S.off.has(t)}"${S.blind ? ' disabled' : ''} style="--c:${TIERS[t].color}"><i></i><span>${TIERS[t].label}</span><b>${S.blind ? found + ' of ' + all.length : all.length}</b></button>`; }).join('');
}
$('tiers').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b || S.blind) return; const t = b.dataset.t;
  S.off.has(t) ? S.off.delete(t) : S.off.add(t); if (S.off.size === ORDER.length) S.off.clear();
  if (S.cur >= 0 && S.off.has(E[S.cur].tier)) S.cur = -1; chips(); view.refreshAll(); draw(); });
$('views').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.view = b.dataset.v; marks(); view.setView(S.view); if (S.cur >= 0) view.face(S.cur); save(); });
const marks = () => { for (const b of $('views').children) b.setAttribute('aria-pressed', b.dataset.v === S.view); };
$('blind').addEventListener('click', () => { S.blind = !S.blind; S.licked.clear(); S.off.clear(); S.streak = 0; S.last = ''; $('blind').setAttribute('aria-checked', S.blind);
  say(S.blind ? 'Answers hidden. Lick an element to reveal it.' : 'Answers shown.'); chips(); view.refreshAll(); draw(); save(); });
$('zoom').addEventListener('click', e => { const z = e.target.closest('button')?.dataset.z; if (z === 'in') view.zoom(.8); if (z === 'out') view.zoom(1.25); if (z === 'reset') view.reset(); });

/* ---------- the card and the count ---------- */
function draw() {
  const i = S.cur, n = S.licked.size;
  $('hud').innerHTML = S.last ? esc(S.last) : n ? `<b>${n}</b> licked · streak <b>${S.streak}</b> · best <b>${S.best}</b>` : 'Tap an element to lick it. Drag to turn the view.';
  $('how').textContent = S.blind ? 'The answers are hidden. Lick one to reveal it.' : 'Pick any element to lick it and find out.';
  if (i < 0) {
    card.className = 'lk-card empty';
    card.innerHTML = `<h2>Pick an element</h2><p class="because">Every slab is an element, colored by what happens when a tongue meets it. Taller means worse.</p>
      <ul class="cues"><li><b>Floating</b> a gas</li><li><b>Glossy</b> a liquid</li><li><b>Sparks</b> radioactive</li><li><b>Flickering</b> barely exists</li></ul>
      <p class="fine">Gases count as lickable in theory. Good luck catching one.</p>`;
    return;
  }
  const e = E[i], see = shown(i), t = TIERS[e.tier], col = see ? t.color : '#2B3140', facts = [PHASE[e.phase] + ' at room temperature'];
  if (e.hot) facts.push('Radioactive'); if (e.brief) facts.push('Made a few atoms at a time'); if (see && e.edit) facts.push('Changed from the classic chart');
  card.className = 'lk-card';
  card.innerHTML = `<div class="el"><div class="sq" style="--c:${col};--k:${see ? ink(col) : '#C9D2E3'}"><small>${e.n}</small>${e.sym}</div><div><p class="num">Element ${e.n}</p><h2>${e.name}</h2></div></div>
    <p class="verdict" style="--c:${col}"><i></i>${see ? t.label : 'Not licked yet'}</p>
    <p class="because">${see ? esc(e.why) : 'Lick it to find out.'}</p>
    <p class="fine">${facts.join(' · ')}</p>
    <div class="acts"><button id="go" class="main">${S.licked.has(i) ? 'Lick it again' : 'Lick it'}</button><button id="prev">Previous</button><button id="next">Next</button><button id="share">Copy link</button></div>`;
}
card.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'go') lick(S.cur); if (b.id === 'prev') step(-1); if (b.id === 'next') step(1); if (b.id === 'share') copy(b); });
const say = s => { $('say').textContent = ''; setTimeout(() => { $('say').textContent = s; }, 30); };
const save = () => write({ el: S.cur >= 0 ? E[S.cur].sym : '', view: S.view === 'table' ? '' : S.view, blind: S.blind ? 1 : '' });

/* ---------- picking and licking ---------- */
function select(i, quiet) {
  if (i === S.cur) return; S.cur = i; S.last = '';
  view.face(i); if (i >= 0) { if (!quiet) say(`${E[i].name}, element ${E[i].n}. ${shown(i) ? TIERS[E[i].tier].label + '. ' + E[i].why : 'Not licked yet.'}`); }
  draw(); save();
}
function lick(i) {
  if (i < 0 || (S.off.has(E[i].tier) && !S.blind)) { select(-1); return; }
  const fresh = i !== S.cur; S.cur = i; if (fresh) { draw(); save(); }
  view.lick(i, () => land(i));
}
// The moment the tongue touches: the answer shows, and a streak grows or ends.
function land(i) {
  const e = E[i], t = TIERS[e.tier], first = !S.licked.has(i); S.licked.add(i);
  if (e.tier === 'dead') { S.last = `${t.label}. ${e.name} ${S.streak ? 'ended a streak of ' + S.streak : 'got you on the first lick'}.`; S.streak = 0; }
  else { if (first) S.streak++; S.best = Math.max(S.best, S.streak); S.last = e.phase === 'g' ? `${e.name} is a gas. You licked the air where it was.` : ''; }
  view.refresh(i); chips(); draw();
  say(`${e.name}. ${t.label}. ${e.why}`);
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
  const k = e.key; if (k === 'ArrowRight') step(1); else if (k === 'ArrowLeft') step(-1); else if (k === 'ArrowDown') column(1); else if (k === 'ArrowUp') column(-1);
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
  const paint = i => { const e = E[i], see = shown(i), col = see ? TIERS[e.tier].color : '#2B3140', b = cells[i];
    b.textContent = e.sym; b.style.background = col; b.style.color = see ? ink(col) : '#C9D2E3'; b.setAttribute('aria-label', `${e.name}, ${see ? TIERS[e.tier].label : 'not licked yet'}`);
    b.classList.toggle('off', S.off.has(e.tier) && !S.blind); b.classList.toggle('mine', S.licked.has(i)); };
  const all = () => { cells.forEach((b, i) => { paint(i); b.classList.toggle('cur', i === S.cur); }); };
  return { setView() {}, refresh: all, refreshAll: all, lick: (i, cb) => { cb(); all(); }, zoom() {}, reset() {}, face: all, resize() {}, step() {} };
}

/* ---------- start ---------- */
$('all').innerHTML = E.map(e => `<tr><td>${e.n}</td><th scope="row">${e.name} <small>${e.sym}</small></th><td data-l="Answer"><i style="--c:${TIERS[e.tier].color}"></i>${TIERS[e.tier].label}</td><td data-l="Why">${esc(e.why)}</td></tr>`).join('');
document.querySelector('.edits').addEventListener('click', e => { const b = e.target.closest('button[data-el]'); if (!b) return; S.blind && $('blind').click(); S.off.clear(); chips(); view.refreshAll(); select(bySym[b.dataset.el]); stage.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }); stage.focus({ preventScroll: true }); });
marks(); $('blind').setAttribute('aria-checked', S.blind);
const reserve = () => sheet.matches ? { top: 86, bottom: card.offsetHeight + 16 } : { top: 58, bottom: 52 };
try {
  if (q.flat) throw new Error('flat');
  const { makeScene } = await import('./scene.js');
  view = makeScene({ stage, labels: $('labels'), E, S, still, manual: q.clock === 'manual', reserve, shown, onPick: i => (i < 0 ? select(-1) : lick(i)), onHover: hover });
} catch (err) { if (err.message !== 'flat') console.warn('3D view unavailable, showing the flat table.', err); view = flat(); }
$('msg').remove(); chips(); draw(); view.refreshAll(); view.resize();
sheet.addEventListener('change', () => view.resize());
window.__lick = { S, E, view, select, lick };
