// AI, automated decision, privacy, security and governance law, on a globe (globe.js) or a timeline (scene, below).
// stateOn() comes from stage.js. rules.json is built weekly from the Federal Register; laws.json is kept by hand.
import * as share from '../../assets/share.js';
import * as Play from '/assets/play.js?v=4'; import { setup as ordering } from './order.js?v=1';
const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const TOPICS = { AI: 'AI', ADMT: 'Automated decisions (ADMT)', Privacy: 'Privacy', Security: 'Security', Governance: 'Governance' };
const STAGES = { proposed: 'Proposed', adopted: 'Adopted, not yet in effect', phasing: 'In effect, more dates ahead', live: 'In effect', paused: 'Paused or lapsed', ended: 'Withdrawn, repealed or struck down' };
const DAY = 864e5, num = s => Date.parse(s + 'T00:00:00Z') / DAY, iso = n => new Date(n * DAY).toISOString().slice(0, 10);
const nice = s => new Date(s + 'T00:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'short', day: 'numeric' });
const local = new Date(), TODAY = [local.getFullYear(), local.getMonth() + 1, local.getDate()].map(n => String(n).padStart(2, '0')).join('-');
const SPAN = { map: '1998-01-01', time: '2018-01-01' }; // the slider starts earlier on the map, where old laws do not crowd out new ones
let A = num(SPAN.map);
const B = num('2028-12-31'), lanes = Object.keys(TOPICS), st = { tp: '', place: '', stage: '', year: '', q: '', day: num(TODAY), sel: null, mine: [], mineT: [], sort: 'last', down: true, more: 0 }, PAGE = innerWidth < 900 ? 15 : 40;
st.more = PAGE;
let checks = {}, ready = false;
let items = [], shown = [], view3 = null, map = null, timer = 0, view = 'map';
const LIVE = ['live', 'phasing'], tell = t => { const m = $('msg'); m.hidden = !t; m.textContent = t || ''; };
const css = v => { const e = document.createElement('i'); e.style.color = `var(${v})`; $('view').append(e); const c = getComputedStyle(e).color; e.remove(); return c; };
const link = u => /^https?:\/\//.test(u || '') ? esc(u) : '#';
const dot = t => `<i class="dot" style="--c:var(--t-${t})"></i>`;

async function start() {
  try {
    const [f, l] = await Promise.all(['rules.json', 'laws.json'].map(async n => { const r = await fetch(new URL(n, import.meta.url), { cache: 'no-cache' }); if (!r.ok) throw r.status; return r.json(); }));
    items = [...l.laws, ...f.slice(1)];
    checks = await fetch(new URL('checks.json', import.meta.url), { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({}));
    // Court rulings and rescissions filed under another number are kept by hand, each with its source.
    for (const r of items) { const x = l.fixes[r.id]; if (x) { r.e = [...r.e.filter(e => !(x.drop || []).includes(e.k)), ...(x.e || [])].sort((a, b) => a.d < b.d ? -1 : 1); r.ctx = x.ctx || r.ctx; } }
    $('read').textContent = `Federal rules read ${nice(f[0].read)}. New state laws last searched for ${nice(l.checked)}.${share.late(f[0].read)}`;
    const ck = l.laws.map(x => checks[x.id]?.s).filter(Boolean), of = k => ck.filter(x => x === k).length;
    if (ck.length) $('proof').textContent = `A script opens the source pages every week and looks for each law's dates. Of ${ck.length} laws, ${of('ok')} show every past date there, ${of('part')} show some, ${of('none')} show none, and ${of('shut')} have pages that a script cannot read. A date found on a page still has to be read in context.`;
  } catch (e) { console.error(e); tell(''); Play.fail($('view'), 'The laws'); return; }
  const at = {}; // a law on two topics is drawn in both rows
  for (const r of items) { r.lane = lanes.indexOf(r.tp[0]); r.off = {}; r.first = r.e.map(e => e.d).filter(Boolean).sort()[0]; r.low = `${r.t} ${r.w} ${r.what} ${r.ctx || ''} ${r.by || ''}`.toLowerCase(); r.tp.forEach(t => (at[t] ??= []).push(r)); }
  for (const k in at) at[k].forEach((r, i) => r.off[k] = ((i + .5) / at[k].length - .5) * .82);
  const n = {}; items.forEach(r => n[r.w] = (n[r.w] || 0) + 1);
  $('place').innerHTML = '<option value="">Everywhere</option><option value="*us">All US states and cities</option><option value="*mine">My footprint</option>' + Object.keys(n).sort((a, b) => a === 'US federal' ? -1 : b === 'US federal' ? 1 : a.localeCompare(b)).map(w => `<option value="${esc(w)}">${esc(w)}</option>`).join('');
  $('stagef').innerHTML = '<option value="">Any stage</option>' + Object.entries(STAGES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
  const ys = [...new Set(items.map(r => r.first.slice(0, 4)))].sort().reverse(), later = ys.filter(y => y >= '2010');
  $('year').innerHTML = '<option value="">Started in any year</option>' + later.map(y => `<option>${y}</option>`).join('') + '<option value="old">Before 2010</option>';
  Object.assign($('day'), { min: A, max: B, value: st.day }); past(); spread(); load(); ready = true;
  update();
  import('/assets/facts.js?v=1').then(m => m.show($('shows'), m.laws(items, TODAY)));
  { let guide = null; const which = ordering({ stage: $('view'), items, day: TODAY, esc, nice, Play, slug: 'regulation-tracker', guide: () => guide, open: r => { st.sel = r.id; if (!shown.some(o => o.r.id === r.id)) { for (const i of ['stagef', 'year', 'q']) $(i).value = ''; Object.assign(st, { tp: '', stage: '', year: '', q: '' }); } go('place', r.w); } });
    const was = Play.keep('regulation-tracker').get('last'), moved = was ? items.filter(r => r.e.some(e => e.d && e.d > was && e.d <= TODAY)).length : 0;
    guide = Play.mount({ slug: 'regulation-tracker', name: 'Regulation tracker', stage: '#view', about: 'Laws on AI, automated decisions, privacy, security and governance, and when each one lands.',
      daily: { ask: 'Five laws. Which came first?', run: d => { if (timer) stop(); which(d); } }, back: () => (moved ? `${moved} ${moved === 1 ? 'law has' : 'laws have'} moved since your last visit.` : ''), onBack: () => { st.sort = 'last'; st.down = true; list(); $('lh').scrollIntoView({ behavior: 'smooth' }); },
      facts: true, games: [['My footprint', mineOpen], ['Which came first?', () => { if (timer) stop(); which(); }]],
      tour: [['#globe', 'The globe', 'Height and light count the laws in effect. Tap a state or country to see its list. Gold beams have a date within 90 days.'], ['#play', 'Play the years', 'Watch the world fill up with rules, or drag to any day, past or future.'], ['#mineb', 'My footprint', 'Pick every place and topic that applies to you and see only what covers you.'], ['#topics', 'One topic at a time', 'AI, automated decisions, privacy, security or governance.']],
      keys: [['← → ↑ ↓', 'Turn the globe'], ['+ −', 'Zoom'], ['Esc', 'Close a panel']] }); }
  try {
    const { globe, VIEWS } = await import('./globe.js?v=8');
    map = await globe({ box: $('globe'), css, names: [...new Set(items.map(r => r.w))], pick: k => { if (fp) return toggle(k); st.sel = null; go('place', k); }, tip, keep: () => { const b = $('view').getBoundingClientRect(); return ['.rt-title', '#topics', '.rt-now', '.rt-right', '.time', '#legend', '#rule'].map(q => document.querySelector(q)).filter(e => e && !e.hidden && e.offsetWidth).map(e => { const r = e.getBoundingClientRect(); return [r.left - b.left - 4, r.top - b.top - 4, r.right - b.left + 4, r.bottom - b.top + 4]; }); } });
    $('jump').innerHTML = Object.keys(VIEWS).map(k => `<button data-v="${k}">${k}</button>`).join('') + '<button data-z=".8" aria-label="Zoom in">+</button><button data-z="1.25" aria-label="Zoom out">−</button>';
    $('jump').onclick = e => { const b = e.target.closest('button'); if (b) b.dataset.v ? map.fly(VIEWS[b.dataset.v]) : map.zoom(+b.dataset.z); };
    new MutationObserver(() => map.paint()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => map.paint());
    tell(''); update(); if (view === 'time') show('time');
  } catch (e) { console.error(e); tell('3D is not available in this browser. Everything is listed below.'); }
}
// What each place has on the chosen day, whatever place is selected, so the rest of the map stays readable.
let byPlace = {}, upcoming = [], sorted = [];
function gather() {
  byPlace = {}; const day = iso(st.day);
  for (const { r, v } of matching(day, true)) { if (v.s === 'ended') continue; const d = byPlace[r.w] ??= { n: 0, total: 0, soon: null, stage: undefined }; d.total++; const live = LIVE.includes(v.s); if (live) d.n++;
    if (live) d.stage = 'live'; else if (v.s === 'adopted' && d.stage !== 'live') d.stage = 'adopted'; else if (v.s === 'proposed' && !d.stage) d.stage = 'proposed'; d.near = (d.near || 0) + v.next.filter(p => num(p.d) - st.day <= 90).length; const x = v.next[0]?.d; if (x && (!d.soon || x < d.soon)) d.soon = x; }
}
const sums = d => d ? `${d.n} in effect, ${d.total - d.n} adopted, paused or proposed${d.soon ? `. Next date ${nice(d.soon)}` : ''}` : 'Nothing listed here for these filters';
function tip(k, e) { const t = $('tip'); t.hidden = !k; if (!k) return; t.innerHTML = `<b>${esc(k)}</b><br>${sums(byPlace[k])}`; const b = $('view').getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; t.style.transform = `translate(${Math.max(6, Math.min(b.width - t.offsetWidth - 6, x - t.offsetWidth / 2))}px,${y > t.offsetHeight + 24 ? y - t.offsetHeight - 18 : y + 22}px)`; }
async function show(v) {
  view = v; $('globe').hidden = $('legend').hidden = $('jump').hidden = $('wide').hidden = v !== 'map'; $('stair').hidden = $('reset').hidden = v === 'map'; $('span').value = SPAN[v]; A = num(SPAN[v]); $('day').min = A; if (st.day < A) st.day = A; $('day').value = st.day; for (const b of $('views').children) b.setAttribute('aria-pressed', b.dataset.w === v);
  view3?.span(true);
  if (v === 'time' && !view3) try { tell('Drawing the timeline'); view3 = await scene(); tell(''); } catch (e) { console.error(e); return tell('3D is not available in this browser. Everything is listed below.'); }
  update();
}
const here = r => st.place === '*us' ? r.st : st.place === '*mine' ? st.mine.includes(r.w) && (!st.mineT.length || r.tp.some(t => st.mineT.includes(t))) : !st.place || r.w === st.place;
function matching(day, anywhere) {
  const out = [];
  for (const r of items) {
    const v = stateOn(r, day);
    if (!v || (!anywhere && !here(r)) || (st.stage && v.s !== st.stage) || (st.year && (st.year === 'old' ? r.first >= '2010' : r.first.slice(0, 4) !== st.year)) || (st.q && !r.low.includes(st.q)) || (anywhere && st.tp && !r.tp.includes(st.tp))) continue;
    out.push({ r, v });
  }
  return out;
}
let lastCount = 0;
function update(light) {
  const day = iso(st.day), c = {}, all = matching(day); all.forEach(o => o.r.tp.forEach(t => c[t] = (c[t] || 0) + 1)); shown = all.filter(o => !st.tp || o.r.tp.includes(st.tp)); gather();
  $('topics').innerHTML = lanes.map(t => `<button data-t="${t}" aria-pressed="${st.tp === t}">${dot(t)}${TOPICS[t]} <b>${c[t] || 0}</b></button>`).join('');
  $('dayout').textContent = day === TODAY ? `Today, ${nice(day)}` : nice(day); $('today').hidden = day === TODAY; const live = shown.filter(o => LIVE.includes(o.v.s)).length; $('count').textContent = live.toLocaleString('en-US'); $('countl').textContent = `${st.tp ? TOPICS[st.tp].replace(' (ADMT)', '').replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase()) + ' ' : ''}${live === 1 ? 'law or rule' : 'laws and rules'} in effect${st.place ? `, ${st.place === '*us' ? 'all US states and cities' : st.place === '*mine' ? 'your footprint' : st.place}` : ''}`; $('day').setAttribute('aria-valuetext', nice(day)); const hk = `${A}|${st.tp}|${st.place}|${st.mine}|${st.mineT}|${st.stage}|${st.year}|${st.q}`; if (hk !== histKey) { histKey = hk; hist(); } $('hist').style.setProperty('--at', (st.day - A) / (B - A));
  if (!light) { next(day); list(day); } card(day); if (view === 'map') map?.draw(byPlace, st.place, st.place === '*mine' ? st.mine : []); else view3?.draw();
  $('wide').innerHTML = ['US federal', 'European Union'].map(k => `<button data-k="${k}" aria-pressed="${st.place === k || st.place === '*mine' && st.mine.includes(k)}">${k} <b>${byPlace[k]?.n || byPlace[k]?.total || 0}</b></button>`).join(''); $('mineb').setAttribute('aria-pressed', st.place === '*mine'); remember(); if (fp) footprint();
}
// The page's state lives in its address, so any view can be shared or bookmarked.
const KEYS = { topic: 'tp', place: 'place', stage: 'stage', year: 'year', q: 'q', law: 'sel' };
function load() {
  const u = share.read(); if (!TOPICS[u.topic]) delete u.topic; if (!STAGES[u.stage]) delete u.stage; if (!items.some(r => r.id === u.law)) delete u.law;
  for (const [k, v] of Object.entries(KEYS)) if (u[k]) st[v] = k === 'q' ? u[k].toLowerCase() : u[k];
  if (u.place && !/^\*(us|mine)$/.test(u.place) && !items.some(r => r.w === u.place)) { $('place').add(new Option(u.place, u.place)); }
  for (const [i, k] of [['place', 'place'], ['stagef', 'stage'], ['year', 'year'], ['q', 'q']]) $(i).value = st[k]; if ($('year').value !== st.year) $('year').value = st.year = '';
  if (u.law && !u.place && u.view !== 'time') $('place').value = st.place = items.find(r => r.id === u.law).w; // so the globe turns to it
  if (st.place === '*mine') { const has = new Set(items.map(r => r.w)); st.mine = (u.mine || '').split('|').filter(k => has.has(k)); st.mineT = (u.about || '').split('|').filter(t => TOPICS[t]); if (!st.mine.length) $('place').value = st.place = ''; }
  if (COLS[u.sort]) { st.sort = u.sort; st.down = u.dir ? u.dir === 'down' : COLS[u.sort][2]; }
  if (/^\d{4}-\d\d-\d\d$/.test(u.day) && num(u.day) >= num('1974-01-01') && num(u.day) <= B) { st.day = num(u.day); if (st.day < A) { SPAN.map = SPAN.time = '1974-01-01'; A = num('1974-01-01'); } }
  $('span').value = SPAN.map; $('day').min = A; $('day').value = st.day; if (u.view === 'time') view = 'time';
}
const remember = () => ready && share.write({ ...Object.fromEntries(Object.entries(KEYS).map(([k, v]) => [k, st[v]])), mine: st.place === '*mine' ? st.mine.join('|') : '', about: st.place === '*mine' ? st.mineT.join('|') : '', day: iso(st.day) === TODAY ? '' : iso(st.day), view: view === 'time' ? 'time' : '', sort: st.sort === 'last' && st.down ? '' : st.sort, dir: st.down === COLS[st.sort][2] ? '' : st.down ? 'down' : 'up' });
// Broad privacy laws by state: when each was passed, and when it started. Florida's is left out, as most trackers do: it covers very few companies.
function spread() {
  const L = items.filter(r => r.broad).map(r => ({ r, a: r.e.find(e => e.k === 'adopted')?.d || r.first, b: r.e.find(e => e.k === 'effective').d })), on = d => [L.filter(l => l.a <= d).length, L.filter(l => l.b <= d).length];
  const [sa, sb] = on(TODAY), soon = items.flatMap(r => { const v = stateOn(r, TODAY); return v ? v.next : []; }).filter(p => num(p.d) - num(TODAY) <= 90).length, gaps = L.filter(l => l.r.e.some(e => e.k === 'adopted')).map(l => num(l.b) - num(l.a)).sort((x, y) => x - y);
  $('finding').innerHTML = `<b>${sa} US states</b> have passed a broad privacy law, and ${sb} are in effect. <b>${soon} dates</b> across all laws land in the next 90 days.`;
  $('spreadp').textContent = `California was first, in 2018. The next was Virginia, in 2021. Since then ${sa - 2} more states have passed one. The typical state gave companies ${Math.round(gaps[gaps.length >> 1] / 30.44)} months between passing the law and its start date.`;
  const ph = innerWidth < 700, Wd = ph ? 360 : 760, Hh = ph ? 230 : 250, l0 = 26, r0 = ph ? 84 : 118, x0 = num('2018-01-01'), x1 = num('2028-06-30'), top = Math.ceil(L.length / 5) * 5, x = d => l0 + (num(d) - x0) / (x1 - x0) * (Wd - l0 - r0), y = n => 14 + (1 - n / top) * (Hh - 44);
  const step = k => { let n = 0, p = `M${x('2018-01-01')} ${y(0)}`; for (const l of [...L].sort((p, q) => p[k] < q[k] ? -1 : 1)) p += `H${x(l[k]).toFixed(1)}V${y(++n).toFixed(1)}`; return p + `H${x(k === 'a' ? TODAY : '2028-06-30')}`; }, ty = x(TODAY);
  const pts = k => { let n = 0; const by = {}; for (const l of [...L].sort((p, q) => p[k] < q[k] ? -1 : 1)) { n++; (by[l[k]] ??= { n, w: [] }).w.push(l.r.w); by[l[k]].n = n; } return Object.entries(by).map(([d, o]) => `<circle class="${k}" cx="${x(d).toFixed(1)}" cy="${y(o.n).toFixed(1)}" r="4"><title>${nice(d)}: ${o.w.map(esc).join(', ')}. ${o.n} ${k === 'a' ? 'passed' : 'in effect'}</title></circle>`).join(''); };
  $('spread').innerHTML = `<svg viewBox="0 0 ${Wd} ${Hh}" role="img" aria-label="States with a broad privacy law: ${sa} passed and ${sb} in effect today. The years are listed below.">${[0, 5, 10, 15, 20, 25].filter(n => n <= top).map(n => `<line class="g" x1="${l0}" x2="${Wd - r0}" y1="${y(n)}" y2="${y(n)}"/><text x="${l0 - 8}" y="${y(n) + 5}" text-anchor="end">${n}</text>`).join('')}${(ph ? [2019, 2022, 2025, 2028] : [2018, 2020, 2022, 2024, 2026, 2028]).map(Y => `<text x="${x(Y + '-01-01')}" y="${Hh - 6}" text-anchor="middle">${Y}</text>`).join('')}<line class="t" x1="${ty}" x2="${ty}" y1="8" y2="${y(0)}"/><text x="${ty - 6}" y="${y(0) - 8}" text-anchor="end">Today</text><path class="a" d="${step('a')}"/><path class="b" d="${step('b')}"/>${pts('a')}${pts('b')}<text class="k a" x="${ty - 10}" y="${y(sa) - 8}" text-anchor="end">${sa} passed</text><text class="k b" x="${Wd - r0 + 8}" y="${y(L.length) + 5}">${L.length} in effect</text><text x="${Wd - r0 + 8}" y="${y(L.length) + 23}">by ${nice(L.map(l => l.b).sort().at(-1)).slice(-4)}</text></svg>`;
  const by = {}; for (const l of [...L].sort((p, q) => p.a < q.a ? -1 : 1)) (by[l.a.slice(0, 4)] ??= []).push(l.r);
  $('spreadl').innerHTML = Object.entries(by).map(([Y, R]) => `<li><b>${Y}</b><span>${R.map(r => `<button class="ln" data-id="${esc(r.id)}">${esc(r.w)}</button>`).join(', ')}</span></li>`).join('');
}
// Bars over the slider: how many laws and rules took effect in each quarter, for the filters in use.
let histKey = '';
const start1 = r => r.e.find(e => e.d && (e.k === 'effective' || e.k === 'applies'));
function hist() {
  const n = 124, c = new Array(n).fill(0), all = items.filter(r => (!st.tp || r.tp.includes(st.tp)) && here(r) && (!st.q || r.low.includes(st.q))); for (const r of all) { const e = start1(r); if (e) { const i = Math.floor((num(e.d) - A) / (B - A) * n); if (i >= 0 && i < n) c[i]++; } }
  const m = Math.max(1, ...c); $('hist').innerHTML = `<svg viewBox="0 0 ${n * 4} 40" preserveAspectRatio="none">${c.map((v, i) => v ? `<rect x="${i * 4 + .5}" y="${(40 - 38 * Math.sqrt(v / m)).toFixed(1)}" width="3" height="${(38 * Math.sqrt(v / m)).toFixed(1)}"/>` : '').join('')}</svg>`;
}
// While the years play, name the laws as they start.
let starts = null, feed = [];
function name(from, to) {
  starts ??= items.map(r => ({ r, e: start1(r) })).filter(o => o.e).sort((a, b) => a.e.d < b.e.d ? -1 : 1); const a = iso(from), b = iso(to), x = starts.filter(o => o.e.d > a && o.e.d <= b && (!st.tp || o.r.tp.includes(st.tp)) && here(o.r));
  if (!x.length) return; x.sort((p, q) => !!p.r.ctx - !!q.r.ctx); feed = [...feed, ...x.slice(-3)].slice(-4); $('feed').innerHTML = feed.map(o => `<li><i class="dot" style="--c:var(--t-${o.r.tp[0]})"></i><span><b>${esc(o.r.t)}</b> ${esc(o.r.w)}, ${o.e.d.slice(0, 4)}</span></li>`).join('');
}
let moreNext = false; $('nmore').onclick = () => { moreNext = true; next(iso(st.day)); };
function next(day) {
  const by = {};
  for (const { r, v } of shown) for (const p of v.next) (by[p.d] ??= []).push({ r, n: p.e.n });
  const days = Object.keys(by).sort(), soon = days.filter(d => num(d) - num(day) <= 90).reduce((s, d) => s + by[d].length, 0);
  upcoming = days.flatMap(d => by[d].map(x => ({ ...x, d }))); $('ics').hidden = !upcoming.length; $('ics').textContent = `Add ${upcoming.length === 1 ? 'this date' : `all ${upcoming.length} dates`} to a calendar`;
  $('nh').textContent = soon ? `${soon} ${soon === 1 ? 'date' : 'dates'} in the next 90 days` : 'What comes next';
  let left = moreNext ? 1e9 : 8; const cut = days.map(d => [d, by[d].slice(0, Math.max(0, left)), left -= by[d].length]).filter(x => x[1].length); $('nmore').hidden = moreNext || upcoming.length <= 8; $('nmore').textContent = `Show all ${upcoming.length} dates`;
  $('next').innerHTML = cut.map(([d, on]) => `<li><time datetime="${d}">${nice(d)}<small>${Math.round(num(d) - num(day))} days</small></time><ul>${on.map(({ r, n }) => `<li><button data-id="${esc(r.id)}">${dot(r.tp[0])}<span><b>${esc(r.t)}</b><small>${esc(r.w)}. ${esc(n)}</small></span></button></li>`).join('')}</ul></li>`).join('') || '<li class="none">No dates are set after this day for what you have chosen.</li>';
}
// Each column: heading, sort value, first direction (true is largest or latest first).
const COLS = { name: ['Law or rule', o => o.r.t.toLowerCase(), false], place: ['Place', o => o.r.w.toLowerCase(), false], topic: ['Topic', o => o.r.lane, false],
  stage: ['Stage', o => Object.keys(STAGES).indexOf(o.v.s), false], first: ['Started', o => o.r.first, true], last: ['Latest step', o => o.v.pts.at(-1).d, true], next: ['Next date', o => o.v.next[0]?.d || '9999', false] };
function list() {
  const [, val] = COLS[st.sort], dir = st.down ? -1 : 1;
  const s = shown.slice().sort((a, b) => { const x = val(a), y = val(b); return x === y ? (a.v.pts.at(-1).d < b.v.pts.at(-1).d ? 1 : -1) : st.sort === 'next' && (x === '9999' || y === '9999') ? (x === '9999' ? 1 : -1) : (x < y ? -1 : 1) * dir; });
  sorted = s; remember(); $('csv').hidden = !s.length;
  $('lh').textContent = `${s.length} ${s.length === 1 ? 'law or rule' : 'laws and rules'}`; $('sort').value = st.sort; $('dir').textContent = st.down ? 'Descending' : 'Ascending';
  $('cols').innerHTML = Object.entries(COLS).map(([k, c]) => `<th scope="col" aria-sort="${st.sort === k ? (st.down ? 'descending' : 'ascending') : 'none'}"><button data-s="${k}">${c[0]}<i aria-hidden="true">${st.sort === k ? (st.down ? '↓' : '↑') : ''}</i></button></th>`).join('');
  $('list').innerHTML = s.slice(0, st.more).map(({ r, v }) => `<tr><th scope="row"><button data-id="${esc(r.id)}">${esc(r.t)}</button></th><td data-l="Place">${esc(r.w)}</td><td data-l="Topic">${r.tp.map(t => `<span class="tp">${dot(t)}${t}</span>`).join('')}</td><td data-l="Stage">${v.s === 'adopted' && r.nostart ? 'Adopted, start date not found' : STAGES[v.s]}${v.comment ? `<small>Comments close ${nice(v.comment)}</small>` : ''}</td><td data-l="Started">${r.gap ? 'By ' : ''}${nice(r.first)}</td><td data-l="Latest step">${nice(v.pts.at(-1).d)}<small>${esc(v.pts.at(-1).e.n)}</small></td><td data-l="Next date">${v.next[0] ? `${nice(v.next[0].d)}<small>${esc(v.next[0].e.n)}</small>` : 'None set'}</td></tr>`).join('') || '<tr><td colspan="7">Nothing matches. Clear a filter or move the date.</td></tr>';
  $('more').hidden = s.length <= st.more; $('more').textContent = `Show ${Math.min(PAGE, s.length - st.more)} more`; $('clear').hidden = !(st.tp || st.place || st.stage || st.year || st.q);
}
// The background: hand-written context, grouped by when each law began.
function past() {
  const eras = [['Before 2010', '0', '2010'], ['2010 to 2017', '2010', '2018'], ['2018 to 2021', '2018', '2022'], ['2022 to 2024', '2022', '2025'], ['2025 and later', '2025', '9']];
  $('past').innerHTML = eras.map(([n, a, b]) => { const x = items.filter(r => r.ctx && r.first >= a && r.first < b).sort((p, q) => p.first < q.first ? -1 : 1); return x.length ? `<details><summary>${n} <span>${x.length}</span></summary><ol>${x.map(r => `<li><time>${r.first.slice(0, 4)}</time><div><button data-id="${esc(r.id)}">${dot(r.tp[0])}${esc(r.t)}</button><p>${esc(r.ctx)}</p></div></li>`).join('')}</ol></details>` : ''; }).join('');
}
// A state with nothing listed is still a place you can pick, so the menu gets it for as long as it is chosen.
function go(_, k) { const s = $('place'); if (k && ![...s.options].some(o => o.value === k)) s.add(new Option(k, k)); s.value = k; set('place', k); }
function placeCard() {
  const k = st.place, d = byPlace[k], over = map?.state(k) ? 'US federal' : '', s = shown.slice().sort((a, b) => Object.keys(STAGES).indexOf(a.v.s) - Object.keys(STAGES).indexOf(b.v.s) || (a.v.pts.at(-1).d < b.v.pts.at(-1).d ? 1 : -1));
  const groups = Object.keys(STAGES).map(g => [g, s.filter(o => o.v.s === g)]).filter(g => g[1].length).sort((a, b) => (LIVE.includes(b[0]) ? 1 : 0) - (LIVE.includes(a[0]) ? 1 : 0));
  $('rule').innerHTML = `<button id="x">Close</button><h2>${esc(k)}</h2><p>${d ? sums(d) : `${esc(sums(d))}. This list may be missing some.`}</p>${over ? `<p><button class="ln" data-k="US federal">US federal rules</button> apply here too (${byPlace['US federal']?.total || 0} listed).</p>` : ''}${groups.map(([g, x]) => `<h3>${STAGES[g]}</h3><ul>${x.map(({ r, v }) => `<li><button class="ln" data-id="${esc(r.id)}">${dot(r.tp[0])}${esc(r.t)}</button>${v.next[0] ? `<small>Next: ${nice(v.next[0].d)}</small>` : ''}</li>`).join('')}</ul>`).join('')}`;
  $('rule').scrollTop = 0; $('x').onclick = () => { go('place', ''); };
}
// Links the weekly check found dead are left out; the page that shows the dates is offered when it is a different one.
function sources(r) {
  const c = checks[r.id] || {}, dead = c.x || [], out = [[r.u, r.official === false ? 'Source (not the official text)' : 'Official source'], [r.u2, 'Official page'], [c.p, 'Page that shows the dates']].filter(([u], i, a) => u && !dead.includes(u) && a.findIndex(b => b[0] === u) === i);
  return out.length ? out : [[r.u, 'Source']];
}
function proof(r) {
  const c = checks[r.id]; if (!c || !c.d) return ''; const past = [...new Set(r.e.map(e => e.d))].filter(d => d <= c.d), n = past.filter(d => c.f.includes(d)).length, when = nice(c.d);
  return `<p><small>${c.s === 'shut' ? `Our script could not open the source on ${when}, so these dates are not checked against it.` : !past.length ? '' : n === past.length ? `${n === 1 ? 'The past date is' : `${n === 2 ? 'Both' : `All ${n}`} past dates are`} written on our source pages, read ${when}.` : `${n} of ${past.length} past dates are written on our source pages, read ${when}. The rest come from other reading.`}</small></p>`;
}
function card(day) {
  const o = st.sel && shown.find(o => o.r.id === st.sel); $('rule').hidden = !o && !(view === 'map' && st.place && !/^\*/.test(st.place)); if ($('rule').hidden) return; if (!o) return placeCard(); const { r, v } = o;
  $('rule').innerHTML = `<button id="x">${view === 'map' && st.place ? 'Back' : 'Close'}</button><h2>${esc(r.t)}</h2><p>${esc(r.w)}${r.by ? ', ' + esc(r.by) : ''}</p><p><strong>${v.s === 'adopted' && r.nostart ? 'Adopted, start date not found' : STAGES[v.s]}</strong>${v.comment ? `. Comments close ${nice(v.comment)}` : ''}</p>${r.what ? `<p>${esc(r.what)}</p>` : ''}${r.ctx ? `<p><strong>Background:</strong> ${esc(r.ctx)}</p>` : ''}<ol>${r.e.filter(e => e.d).map(e => `<li class="${e.d > day ? 'ahead' : ''}"><time>${nice(e.d)}</time>${e.u ? `<a href="${link(e.u)}">${esc(e.n)}</a>` : `<span>${esc(e.n)}</span>`}</li>`).join('')}</ol>${r.dates ? `<p><small>Dates as published: ${esc(r.dates)}</small></p>` : ''}${r.note ? `<p><small>${esc(r.note)}</small></p>` : ''}<p>${sources(r).map(([u, n]) => `<a href="${link(u)}">${n}</a>`).join('<br>')}</p>${proof(r)}`;
  $('rule').scrollTop = 0; $('x').onclick = () => { st.sel = null; update(); };
}

async function scene() {
  const T = await import('../patient-simulator/vendor/three.min.js'), box = $('stair'), W = 25, H = 2.7, D = 2.7, depth = lanes.length * D;
  const ren = new T.WebGLRenderer({ antialias: true, alpha: true }); ren.setPixelRatio(Math.min(devicePixelRatio, 2)); box.prepend(ren.domElement);
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .1, 300), v3 = new T.Vector3(), m4 = new T.Matrix4();
  sc.add(new T.AmbientLight(0xffffff, 2)); const sun = new T.DirectionalLight(0xffffff, 1.8); sun.position.set(5, 20, 12); sc.add(sun);
  const X = d => ((Math.max(A, Math.min(B, typeof d === 'number' ? d : num(d))) - A) / (B - A) - .5) * W, Zl = i => (i - (lanes.length - 1) / 2) * D, Z = (r, t) => Zl(lanes.indexOf(t)) + r.off[t] * D, Y = y => y * H;
  const HOME = { th: .5, ph: 1.14, z: 1 }, dyn = new T.Group(), grid = new T.Group(), labs = []; let cv = { ...HOME }, raf = 0, dots = [], hov = null; sc.add(grid, dyn);
  const lab = (t, x, y, z, c) => { const e = document.createElement('span'); e.textContent = t; e.className = c; $('labels').append(e); labs.push({ e, p: new T.Vector3(x, y, z), c }); return labs.at(-1); };
  ['Proposed', 'Adopted', 'In effect'].forEach((n, i) => lab(n, -W / 2 - .3, Y(i), depth / 2, 'lev'));
  lanes.forEach((t, i) => lab(t === 'ADMT' ? 'Automated decisions' : t, W / 2 + .4, 0, Zl(i), 'lane').e.style.color = `var(--t-${t})`);
  let yrs = [];
  const now = lab('', 0, Y(3) + .2, -depth / 2, 'now'), tip = lab('', 0, 0, 0, 'tip');
  const lines = (p, col, o = 1) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); return new T.LineSegments(g, new T.LineBasicMaterial({ color: col, transparent: o < 1, opacity: o })); };
  const wipe = g => { g.children.forEach(o => { o.geometry.dispose(); o.material.dispose(); o.dispose?.(); }); g.clear(); };
  // A flat bar between two points that share an axis; lines alone are one pixel wide and hard to follow.
  function bar(a, b, w, mat, geo, out) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L > .001) out.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2], a[1] === b[1] ? L : w, a[1] === b[1] ? w : L, w, mat]); }
  function drawGrid() {
    wipe(grid); const p = [], z0 = -depth / 2, z1 = depth / 2, y0 = +iso(A).slice(0, 4), gap = y0 < 2005 ? 5 : 1;
    yrs.forEach(l => { l.e.remove(); labs.splice(labs.indexOf(l), 1); }); yrs = []; for (let y = Math.ceil(y0 / gap) * gap; y <= 2028; y += gap) yrs.push(lab(y, X(`${y}-07-01`), 0, depth / 2 + .8, 'yr'));
    for (let i = 0; i < 3; i++) p.push(-W / 2, Y(i), z0, W / 2, Y(i), z0, -W / 2, Y(i), z0, -W / 2, Y(i), z1);
    for (let i = 0; i <= lanes.length; i++) p.push(-W / 2, 0, z0 + i * D, W / 2, 0, z0 + i * D);
    for (let y = y0; y <= 2029; y += gap) { const x = X(y > 2028 ? B : `${y}-01-01`); p.push(x, 0, z0, x, 0, z1, x, 0, z0, x, Y(3), z0); } grid.add(lines(p, css('--rule-strong')));
  }
  function draw() {
    wipe(dyn); const day = iso(st.day), col = Object.fromEntries(lanes.map(t => [t, new T.Color(css('--t-' + t))])), pale = new T.Color(css('--bg')), grey = new T.Color(css('--low')), ink = new T.Color(css('--fg'));
    const bars = [], balls = [], thin = Math.max(.4, Math.min(1, Math.sqrt(120 / shown.length))); dots = [];   // finer marks when there are many
    for (const { r, v } of shown) for (const t of st.tp ? [st.tp] : r.tp) {
      const z = Z(r, t), on = r.id === st.sel, dim = st.sel && !on, base = v.s === 'ended' ? grey : col[t], c = dim ? base.clone().lerp(pale, .72) : base, soft = c.clone().lerp(pale, .55), w = on ? .12 : .045 * thin;
      const past = v.pts.map(p => [X(p.d), Y(p.y), z]), fut = v.next.map(p => [X(p.d), Y(p.y), z]), here = [X(st.day), past.at(-1)[1], z];
      const walk = (path, k) => { for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i], q = [b[0], a[1], z]; bar(a, q, w, k, 0, bars); bar(q, b, w, k, 0, bars); } };
      walk(v.s === 'ended' ? past : [...past, here], c); if (fut.length) walk([here, ...fut], soft);
      past.forEach((p, i) => { const last = i === past.length - 1; balls.push([p, (last ? .2 : .11) * (on ? 1.5 : thin), c]); dots.push({ p, r, t: v.pts[i] }); });
      fut.forEach((p, i) => { balls.push([p, .17 * (on ? 1.5 : thin), soft]); dots.push({ p, r, t: v.next[i] }); });
    }
    const B1 = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), Math.max(1, bars.length)); B1.count = bars.length;
    bars.forEach((b, i) => { m4.makeScale(b[3], b[4], b[5]).setPosition(b[0], b[1], b[2]); B1.setMatrixAt(i, m4); B1.setColorAt(i, b[6]); });
    const B2 = new T.InstancedMesh(new T.SphereGeometry(1, 16, 12), new T.MeshLambertMaterial(), Math.max(1, balls.length)); B2.count = balls.length;
    balls.forEach((b, i) => { m4.makeScale(b[1], b[1], b[1]).setPosition(...b[0]); B2.setMatrixAt(i, m4); B2.setColorAt(i, b[2]); });
    const wall = new T.Mesh(new T.PlaneGeometry(depth, Y(3)), new T.MeshBasicMaterial({ color: css('--gold'), transparent: true, opacity: .13, side: 2, depthWrite: false })); wall.rotation.y = Math.PI / 2; wall.position.set(X(st.day), Y(3) / 2, 0);
    dyn.add(B1, B2, wall); now.p.x = X(st.day); now.e.textContent = day === TODAY ? 'Today' : nice(day); hov = null; ask();
  }
  function render() {
    raf = 0; const w = box.clientWidth, h = box.clientHeight, asp = w / h, r = (asp > 1.5 ? 36 : asp > 1 ? 44 : Math.min(96, 56 / asp)) * cv.z;
    cam.aspect = asp; cam.position.set(Math.sin(cv.th) * Math.sin(cv.ph) * r, Math.cos(cv.ph) * r + 3, Math.cos(cv.th) * Math.sin(cv.ph) * r); cam.lookAt(0, 2.2, 0);
    if (!$('rule').hidden) cam.setViewOffset(w, h, w > 640 ? 90 : 0, w > 640 ? 0 : h * .3, w, h); else if (w > 900) cam.setViewOffset(w, h, -w * .06, h * .05, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); ren.render(sc, cam);
    const used = []; if (hov) { tip.p.set(...hov.p); tip.e.innerHTML = `<b>${esc(hov.r.t)}</b><br>${nice(hov.t.d)}. ${esc(hov.t.e.n)}`; }
    for (const l of [tip, now, ...labs.filter(l => l !== tip && l !== now)]) {
      if (l === tip && !hov) { l.e.style.visibility = 'hidden'; continue; }
      v3.copy(l.p).project(cam); const lw = l.e.offsetWidth, x = (v3.x + 1) / 2 * w - (l.c === 'lev' ? lw : l.c === 'lane' ? 0 : lw / 2), y = (1 - v3.y) / 2 * h - (l === tip ? l.e.offsetHeight + 14 : 9), x0 = Math.max(6, Math.min(w - lw - 6, x));
      const hide = v3.z > 1 || (l !== tip && used.some(u => x0 < u[0] + u[2] + 4 && x0 + lw + 4 > u[0] && Math.abs(y - u[1]) < 15)); l.e.style.visibility = hide ? 'hidden' : 'visible'; if (!hide && l !== tip) used.push([x0, y, lw]); l.e.style.transform = `translate(${x0}px,${Math.max(4, y)}px)`;
    }
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(render); };
  new ResizeObserver(() => { ren.setSize(box.clientWidth, box.clientHeight); ask(); }).observe(box);
  const el = ren.domElement; el.tabIndex = 0; el.setAttribute('role', 'img'); el.setAttribute('aria-label', '3D timeline of laws and rules by topic. Arrow keys turn it, plus and minus zoom. Everything in it is listed below.');
  const near = (e, max) => { const b = el.getBoundingClientRect(); let best = null, bd = max; for (const o of dots) { v3.set(...o.p).project(cam); const d = Math.hypot((v3.x + 1) / 2 * b.width - e.clientX + b.left, (1 - v3.y) / 2 * b.height - e.clientY + b.top); if (d < bd) { bd = d; best = o; } } return best; };
  const turn = (x, y) => { cv.th = Math.max(-1.5, Math.min(1.5, cv.th + x)); cv.ph = Math.max(.25, Math.min(1.5, cv.ph + y)); ask(); }, zoom = f => { cv.z = Math.max(.35, Math.min(1.4, cv.z * f)); ask(); };
  let drag = null; el.onpointerdown = e => { drag = { x: e.clientX, y: e.clientY, m: 0, t: e.pointerType }; el.setPointerCapture(e.pointerId); };
  el.onpointermove = e => { if (!drag) { const o = near(e, 14); if (o !== hov) { hov = o; el.style.cursor = o ? 'pointer' : ''; ask(); } return; } const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.m += Math.abs(dx) + Math.abs(dy); turn(-dx * .006, drag.t === 'mouse' ? -dy * .005 : 0); drag.x = e.clientX; drag.y = e.clientY; };
  el.onpointerup = e => { const tap = drag && drag.m < 8; drag = null; if (tap) { const o = near(e, 20); st.sel = o ? o.r.id : null; update(); } }; el.onpointercancel = () => drag = null; el.onpointerleave = () => { hov = null; ask(); };
  el.addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); zoom(Math.exp(e.deltaY * .004)); } }, { passive: false });
  el.onkeydown = e => { const k = { ArrowLeft: [.1, 0], ArrowRight: [-.1, 0], ArrowUp: [0, -.08], ArrowDown: [0, .08] }[e.key]; if (k) { e.preventDefault(); turn(...k); } else if (e.key === '+' || e.key === '=') zoom(.88); else if (e.key === '-') zoom(1.14); };
  const re = () => { drawGrid(); draw(); }; new MutationObserver(re).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', re);
  drawGrid(); return { draw, span(quiet) { drawGrid(); if (!quiet) draw(); }, reset() { cv = { ...HOME }; ask(); } };
}
$('rule').onclick = e => { const b = e.target.closest('[data-id],[data-k]'); if (!b) return; if (b.dataset.id) { st.sel = b.dataset.id; update(); } else { st.sel = null; go('place', b.dataset.k); } };
$('wide').onclick = e => { const b = e.target.closest('button'); if (b && fp) return toggle(b.dataset.k); if (b) { const k = st.place === b.dataset.k ? '' : b.dataset.k; st.sel = null; go('place', k); } };
$('views').onclick = e => { const b = e.target.closest('button'); if (b) show(b.dataset.w); };
const stop = () => { if (!timer) return; clearInterval(timer); timer = 0; $('play').textContent = 'Play the years'; $('view').classList.remove('playing'); map?.spin(0); update(); }, goto = d => { st.day = d; $('day').value = d; update(); };
$('topics').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.tp = st.tp === b.dataset.t ? '' : b.dataset.t; update(); document.querySelector(`[data-t=${b.dataset.t}]`).focus(); };
// My footprint: every place and topic that applies to you, at once. It lives in the address like everything else, so a set can be sent to someone.
let fp = false; const isState = k => items.some(r => r.w === k && r.st);
function mineOpen() { if (view !== 'map') show('map'); if (timer) stop(); fp = true; st.sel = null; st.tp = ''; if (!st.mine.length) try { st.mine = JSON.parse(localStorage.getItem('footprint') || '[]').filter(k => items.some(r => r.w === k)); } catch { /* private window */ } $('place').value = '*mine'; $('mine').hidden = false; $('view').classList.add('mining'); set('place', '*mine'); $('mine').querySelector('select').focus({ preventScroll: true }); }
function mineShut(clear) { fp = false; $('mine').hidden = true; $('view').classList.remove('mining'); if (clear || !st.mine.length) { st.mine = []; st.mineT = []; go('place', ''); } else update(); $('mineb').focus({ preventScroll: true }); }
let added = '';
function toggle(k) {
  if (!items.some(r => r.w === k)) { added = `Nothing is listed for ${k} yet.`; return footprint(); } added = ''; const i = st.mine.indexOf(k); if (i >= 0) st.mine.splice(i, 1); else { st.mine.push(k); if (isState(k) && !st.mine.includes('US federal')) { st.mine.push('US federal'); added = 'US federal rules added too. They apply in every state.'; } }
  try { localStorage.setItem('footprint', JSON.stringify(st.mine)); } catch { /* private window */ } set('place', '*mine');
}
function footprint() {
  const all = [...new Set(items.map(r => r.w))].sort((a, b) => a.localeCompare(b)), live = shown.filter(o => LIVE.includes(o.v.s)).length, on = shown.filter(o => ['adopted', 'proposed'].includes(o.v.s)).length, had = document.activeElement?.closest?.('#mine') && document.activeElement.dataset;
  $('mine').innerHTML = `<div class="top"><h2>My footprint</h2><button class="x" data-a="shut" aria-label="Close">×</button></div><p>${st.mine.length ? 'Tap the globe or the list to add more.' : 'Where do you do business? Tap places on the globe, or pick them here.'}</p>
    <div class="chips">${st.mine.map(k => `<button data-k="${esc(k)}" aria-label="Remove ${esc(k)}">${esc(k)} <span aria-hidden="true">×</span></button>`).join('')}<select aria-label="Add a place" data-a="add"><option value="">Add a place</option>${all.filter(k => !st.mine.includes(k)).map(k => `<option>${esc(k)}</option>`).join('')}</select></div>${added ? `<p><small role="status">${esc(added)}</small></p>` : ''}
    ${st.mine.length ? `<div class="chips tps" role="group" aria-label="Topics that matter to you">${lanes.map(t => `<button data-t="${t}" aria-pressed="${st.mineT.includes(t)}">${dot(t)}${t === 'ADMT' ? 'Automated decisions' : t}</button>`).join('')}</div>
    <p class="sum"><span class="big">${live}</span> ${live === 1 ? 'law or rule covers' : 'laws and rules cover'} you ${iso(st.day) === TODAY ? 'today' : `on ${nice(iso(st.day))}`}. <b>${on}</b> more ${on === 1 ? 'is' : 'are'} proposed or on the way.</p>
    <h3>${upcoming.length ? 'What lands next' : 'No dates are set after this one'}</h3><ol>${upcoming.slice(0, 3).map(x => `<li><button data-id="${esc(x.r.id)}"><time>${nice(x.d)}</time><span><b>${esc(x.r.t)}</b><small>${esc(x.r.w)}. ${esc(x.n)}</small></span></button></li>`).join('')}</ol>
    <div class="row"><button class="go" data-a="all">See all ${shown.length}</button><button data-a="link">Copy link</button>${upcoming.length ? '<button data-a="ics">Add dates to calendar</button>' : ''}<button data-a="clear">Clear</button></div>` : ''}`;
  if (had) ($('mine').querySelector(had.t ? `[data-t="${had.t}"]` : '[data-a=add]') || $('mine').querySelector('select')).focus({ preventScroll: true });
}
$('mineb').onclick = () => (fp ? mineShut() : mineOpen());
$('mine').onchange = e => { if (e.target.dataset.a === 'add' && e.target.value) toggle(e.target.value); };
$('mine').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.k) return toggle(d.k); if (d.t) { const i = st.mineT.indexOf(d.t); i < 0 ? st.mineT.push(d.t) : st.mineT.splice(i, 1); return set('place', '*mine'); } if (d.id) { st.sel = d.id; return update(); }
  if (d.a === 'shut') mineShut(); else if (d.a === 'clear') mineShut(true); else if (d.a === 'link') share.copy(b); else if (d.a === 'ics') $('ics').click(); else if (d.a === 'all') { const to = () => $('lh').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); if (document.fullscreenElement) { document.addEventListener('fullscreenchange', () => setTimeout(to, 60), { once: true }); document.exitFullscreen(); } else { dispatchEvent(new Event('full:exit')); setTimeout(to, 60); } } };
$('mine').onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); mineShut(); } };
function set(k, v) { st[k] = v; st.more = PAGE; update(); };
$('place').onchange = e => { st.sel = null; if (e.target.value === '*mine') return mineOpen();  set('place', e.target.value); }; $('stagef').onchange = e => set('stage', e.target.value); $('year').onchange = e => set('year', e.target.value); $('q').oninput = e => set('q', e.target.value.trim().toLowerCase());
$('clear').onclick = () => { for (const i of ['place', 'stagef', 'year', 'q']) $(i).value = ''; Object.assign(st, { tp: '', place: '', stage: '', year: '', q: '', more: PAGE }); update(); };
$('sort').innerHTML = Object.entries(COLS).map(([k, c]) => `<option value="${k}">Sort by ${c[0].toLowerCase()}</option>`).join('');
const order = (k, flip) => { st.down = flip && st.sort === k ? !st.down : COLS[k][2]; st.sort = k; list(); };
$('cols').onclick = e => { const b = e.target.closest('button'); if (b) { order(b.dataset.s, true); $('cols').querySelector(`[data-s=${b.dataset.s}]`).focus(); } };
$('sort').onchange = e => order(e.target.value); $('dir').onclick = () => { st.down = !st.down; list(); }; $('more').onclick = () => { st.more += PAGE; list(); };
$('span').onchange = e => { SPAN[view] = e.target.value; A = num(e.target.value); $('day').min = A; if (st.day < A) st.day = A; $('day').value = st.day; update(); view3?.span(); };
$('day').oninput = e => { stop(); st.day = +e.target.value; update(); }; $('today').onclick = () => { stop(); goto(num(TODAY)); }; $('reset').onclick = () => view3?.reset();
$('play').onclick = () => { if (timer) return stop(); if (!items.length) return; if (st.day >= num(TODAY)) st.day = A; st.sel = null; feed = []; $('feed').innerHTML = ''; $('view').classList.add('playing'); $('play').textContent = 'Pause'; if (view === 'map' && !st.place) map?.spin(-5);
  let t0 = performance.now(); timer = setInterval(() => { const t = performance.now(), dt = Math.min(.6, (t - t0) / 1000); t0 = t; const was = st.day, y = +iso(was).slice(0, 4), end = was < num(TODAY) ? num(TODAY) : B; st.day = Math.min(end, was + Math.max(1, Math.round(dt * (y < 2010 ? 800 : y < 2017 ? 450 : y < 2023 ? 210 : 120)))); $('day').value = st.day; name(was, st.day); update(true); if (st.day >= end) stop(); }, 100); };
$('link').onclick = e => share.copy(e.target);
$('csv').onclick = () => share.csv('laws-and-rules.csv', [['Law or rule', 'Place', 'Topics', 'Stage', 'Started', 'Latest step', 'What it was', 'Next date', 'What it is', 'What it does', 'Source', 'Official'], ...sorted.map(({ r, v }) => [r.t, r.w, r.tp.join('; '), STAGES[v.s], r.first, v.pts.at(-1).d, v.pts.at(-1).e.n, v.next[0]?.d, v.next[0]?.e.n, r.what, sources(r)[0][0], r.official !== false ? 'yes' : 'no'])]);
$('ics').onclick = () => share.ics('regulation-dates.ics', upcoming.map(({ r, n, d }) => ({ id: `${r.id}-${d}`, d, t: `${r.t} (${r.w})`, n: `${n}. Not legal advice: check the source.`, u: sources(r)[0][0] })));
for (const i of ['next', 'list', 'past', 'spreadl']) $(i).onclick = e => { const b = e.target.closest('button'); if (!b) return; stop(); st.sel = b.dataset.id; if (!shown.some(o => o.r.id === st.sel)) { $('clear').click(); if (!shown.some(o => o.r.id === st.sel)) goto(num(TODAY)); } if (view === 'map') { const w = items.find(r => r.id === st.sel).w; $('place').value = w; st.place = w; } update(); $('view').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center' }); };
start();
