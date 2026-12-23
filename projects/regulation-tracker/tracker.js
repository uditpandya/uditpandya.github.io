// AI, automated decision, privacy, security and governance rules as threads climbing from proposal to effect.
// stateOn() comes from stage.js. rules.json is built weekly from the Federal Register; laws.json is kept by hand.
const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const TOPICS = { AI: 'AI', ADMT: 'Automated decisions (ADMT)', Privacy: 'Privacy', Security: 'Security', Governance: 'Governance' };
const STAGES = { proposed: 'Proposed', adopted: 'Adopted, not yet in effect', phasing: 'In effect, more dates ahead', live: 'In effect', paused: 'Paused by a court', ended: 'Withdrawn, repealed or struck down' };
const DAY = 864e5, num = s => Date.parse(s + 'T00:00:00Z') / DAY, iso = n => new Date(n * DAY).toISOString().slice(0, 10);
const nice = s => new Date(s + 'T00:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'short', day: 'numeric' });
const local = new Date(), TODAY = [local.getFullYear(), local.getMonth() + 1, local.getDate()].map(n => String(n).padStart(2, '0')).join('-');
let A = num('2018-01-01');
const B = num('2028-12-31'), lanes = Object.keys(TOPICS), st = { tp: '', place: '', stage: '', year: '', q: '', day: num(TODAY), sel: null, sort: 'last', down: true, more: 0 }, PAGE = innerWidth < 900 ? 15 : 40;
st.more = PAGE;
let items = [], shown = [], view3 = null, timer = 0;
const css = v => { const e = document.createElement('i'); e.style.color = `var(${v})`; $('stair').append(e); const c = getComputedStyle(e).color; e.remove(); return c; };
const link = u => /^https?:\/\//.test(u || '') ? esc(u) : '#';
const dot = t => `<i class="dot" style="--c:var(--t-${t})"></i>`;

async function start() {
  try {
    const [f, l] = await Promise.all(['rules.json', 'laws.json'].map(async n => { const r = await fetch(new URL(n, import.meta.url), { cache: 'no-cache' }); if (!r.ok) throw r.status; return r.json(); }));
    items = [...l.laws, ...f.slice(1)];
    // Court rulings and rescissions filed under another number are kept by hand, each with its source.
    for (const r of items) { const x = l.fixes[r.id]; if (x) { r.e = [...r.e.filter(e => !(x.drop || []).includes(e.k)), ...(x.e || [])].sort((a, b) => a.d < b.d ? -1 : 1); r.ctx = x.ctx || r.ctx; } }
    $('read').textContent = `Federal rules read ${nice(f[0].read)}. Other laws checked ${nice(l.checked)}.`;
  } catch (e) { console.error(e); $('msg').textContent = 'The rules did not load. Reload the page to try again.'; return; }
  const at = {}; // a law on two topics is drawn in both rows
  for (const r of items) { r.lane = lanes.indexOf(r.tp[0]); r.off = {}; r.first = r.e.map(e => e.d).filter(Boolean).sort()[0]; r.low = `${r.t} ${r.w} ${r.what} ${r.ctx || ''} ${r.by || ''}`.toLowerCase(); r.tp.forEach(t => (at[t] ??= []).push(r)); }
  for (const k in at) at[k].forEach((r, i) => r.off[k] = ((i + .5) / at[k].length - .5) * .82);
  const n = {}; items.forEach(r => n[r.w] = (n[r.w] || 0) + 1);
  $('place').innerHTML = '<option value="">Everywhere</option><option value="*us">All US states and cities</option>' + Object.keys(n).sort((a, b) => a === 'US federal' ? -1 : b === 'US federal' ? 1 : a.localeCompare(b)).map(w => `<option value="${esc(w)}">${esc(w)}</option>`).join('');
  $('stagef').innerHTML = '<option value="">Any stage</option>' + Object.entries(STAGES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
  const ys = [...new Set(items.map(r => r.first.slice(0, 4)))].sort().reverse(), later = ys.filter(y => y >= '2010');
  $('year').innerHTML = '<option value="">Started in any year</option>' + later.map(y => `<option>${y}</option>`).join('') + '<option value="old">Before 2010</option>';
  Object.assign($('day'), { min: A, max: B, value: st.day }); past();
  update();
  try { view3 = await scene(); $('msg').remove(); view3.draw(); } catch (e) { console.error(e); $('msg').textContent = '3D is not available in this browser. Everything is listed below.'; }
}
function update() {
  const day = iso(st.day), c = {}; shown = [];
  for (const r of items) {
    const v = stateOn(r, day);
    if (!v || (st.place === '*us' ? !r.st : st.place && r.w !== st.place) || (st.stage && v.s !== st.stage) || (st.year && (st.year === 'old' ? r.first >= '2010' : r.first.slice(0, 4) !== st.year)) || (st.q && !r.low.includes(st.q))) continue;
    r.tp.forEach(t => c[t] = (c[t] || 0) + 1);
    if (!st.tp || r.tp.includes(st.tp)) shown.push({ r, v });
  }
  $('topics').innerHTML = lanes.map(t => `<button data-t="${t}" aria-pressed="${st.tp === t}">${dot(t)}${TOPICS[t]} <b>${c[t] || 0}</b></button>`).join('');
  $('dayout').textContent = nice(day) + (day === TODAY ? ' (today)' : ''); $('today').hidden = day === TODAY;
  next(day); list(day); card(day); view3?.draw();
}
function next(day) {
  const by = {};
  for (const { r, v } of shown) for (const p of v.next) (by[p.d] ??= []).push({ r, n: p.e.n });
  const days = Object.keys(by).sort(), soon = days.filter(d => num(d) - num(day) <= 90).reduce((s, d) => s + by[d].length, 0);
  $('nh').textContent = soon ? `${soon} ${soon === 1 ? 'date' : 'dates'} in the next 90 days` : 'What comes next';
  $('next').innerHTML = days.slice(0, 12).map(d => `<li><time datetime="${d}">${nice(d)}<small>${Math.round(num(d) - num(day))} days</small></time><ul>${by[d].map(({ r, n }) => `<li><button data-id="${esc(r.id)}">${dot(r.tp[0])}<span><b>${esc(r.t)}</b><small>${esc(r.w)}. ${esc(n)}</small></span></button></li>`).join('')}</ul></li>`).join('') || '<li>No dates are set after this day for what you have chosen.</li>';
}
// Each column: heading, sort value, first direction (true is largest or latest first).
const COLS = { name: ['Law or rule', o => o.r.t.toLowerCase(), false], place: ['Place', o => o.r.w.toLowerCase(), false], topic: ['Topic', o => o.r.lane, false],
  stage: ['Stage', o => Object.keys(STAGES).indexOf(o.v.s), false], first: ['Started', o => o.r.first, true], last: ['Latest step', o => o.v.pts.at(-1).d, true], next: ['Next date', o => o.v.next[0]?.d || '9999', false] };
function list() {
  const [, val] = COLS[st.sort], dir = st.down ? -1 : 1;
  const s = shown.slice().sort((a, b) => { const x = val(a), y = val(b); return x === y ? (a.v.pts.at(-1).d < b.v.pts.at(-1).d ? 1 : -1) : st.sort === 'next' && (x === '9999' || y === '9999') ? (x === '9999' ? 1 : -1) : (x < y ? -1 : 1) * dir; });
  $('lh').textContent = `${s.length} ${s.length === 1 ? 'law or rule' : 'laws and rules'}`; $('sort').value = st.sort; $('dir').textContent = st.down ? 'Descending' : 'Ascending';
  $('cols').innerHTML = Object.entries(COLS).map(([k, c]) => `<th scope="col" aria-sort="${st.sort === k ? (st.down ? 'descending' : 'ascending') : 'none'}"><button data-s="${k}">${c[0]}<i aria-hidden="true">${st.sort === k ? (st.down ? '↓' : '↑') : ''}</i></button></th>`).join('');
  $('list').innerHTML = s.slice(0, st.more).map(({ r, v }) => `<tr><th scope="row"><button data-id="${esc(r.id)}">${esc(r.t)}</button></th><td data-l="Place">${esc(r.w)}</td><td data-l="Topic">${r.tp.map(t => `<span class="tp">${dot(t)}${t}</span>`).join('')}</td><td data-l="Stage">${STAGES[v.s]}${v.comment ? `<small>Comments close ${nice(v.comment)}</small>` : ''}</td><td data-l="Started">${r.gap ? 'By ' : ''}${nice(r.first)}</td><td data-l="Latest step">${nice(v.pts.at(-1).d)}<small>${esc(v.pts.at(-1).e.n)}</small></td><td data-l="Next date">${v.next[0] ? `${nice(v.next[0].d)}<small>${esc(v.next[0].e.n)}</small>` : 'None set'}</td></tr>`).join('') || '<tr><td colspan="7">Nothing matches. Clear a filter or move the date.</td></tr>';
  $('more').hidden = s.length <= st.more; $('more').textContent = `Show ${Math.min(PAGE, s.length - st.more)} more`; $('clear').hidden = !(st.tp || st.place || st.stage || st.year || st.q);
}
// The background: hand-written context, grouped by when each law began.
function past() {
  const eras = [['Before 2010', '0', '2010'], ['2010 to 2017', '2010', '2018'], ['2018 to 2021', '2018', '2022'], ['2022 to 2024', '2022', '2025'], ['2025 and later', '2025', '9']];
  $('past').innerHTML = eras.map(([n, a, b], i) => { const x = items.filter(r => r.ctx && r.first >= a && r.first < b).sort((p, q) => p.first < q.first ? -1 : 1); return x.length ? `<details${i ? '' : ' open'}><summary>${n} <span>${x.length}</span></summary><ol>${x.map(r => `<li><time>${r.first.slice(0, 4)}</time><div><button data-id="${esc(r.id)}">${dot(r.tp[0])}${esc(r.t)}</button><p>${esc(r.ctx)}</p></div></li>`).join('')}</ol></details>` : ''; }).join('');
}
function card(day) {
  const o = st.sel && shown.find(o => o.r.id === st.sel); $('rule').hidden = !o; if (!o) return; const { r, v } = o;
  $('rule').innerHTML = `<button id="x">Close</button><h2>${esc(r.t)}</h2><p>${esc(r.w)}${r.by ? ', ' + esc(r.by) : ''}</p><p><strong>${STAGES[v.s]}</strong>${v.comment ? `. Comments close ${nice(v.comment)}` : ''}</p>${r.what ? `<p>${esc(r.what)}</p>` : ''}${r.ctx ? `<p><strong>Background:</strong> ${esc(r.ctx)}</p>` : ''}<ol>${r.e.filter(e => e.d).map(e => `<li class="${e.d > day ? 'ahead' : ''}"><time>${nice(e.d)}</time>${e.u ? `<a href="${link(e.u)}">${esc(e.n)}</a>` : `<span>${esc(e.n)}</span>`}</li>`).join('')}</ol>${r.dates ? `<p><small>Dates as published: ${esc(r.dates)}</small></p>` : ''}${r.note ? `<p><small>${esc(r.note)}</small></p>` : ''}<p><a href="${link(r.u)}">${r.official === false ? 'Source (not the official text)' : 'Official source'}</a></p>`;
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
    const bars = [], balls = []; dots = [];
    for (const { r, v } of shown) for (const t of st.tp ? [st.tp] : r.tp) {
      const z = Z(r, t), on = r.id === st.sel, dim = st.sel && !on, base = v.s === 'ended' ? grey : col[t], c = dim ? base.clone().lerp(pale, .72) : base, soft = c.clone().lerp(pale, .55), w = on ? .12 : .045;
      const past = v.pts.map(p => [X(p.d), Y(p.y), z]), fut = v.next.map(p => [X(p.d), Y(p.y), z]), here = [X(st.day), past.at(-1)[1], z];
      const walk = (path, k) => { for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i], q = [b[0], a[1], z]; bar(a, q, w, k, 0, bars); bar(q, b, w, k, 0, bars); } };
      walk(v.s === 'ended' ? past : [...past, here], c); if (fut.length) walk([here, ...fut], soft);
      past.forEach((p, i) => { const last = i === past.length - 1; balls.push([p, (last ? .2 : .11) * (on ? 1.5 : 1), c]); dots.push({ p, r, t: v.pts[i] }); });
      fut.forEach((p, i) => { balls.push([p, .17 * (on ? 1.5 : 1), soft]); dots.push({ p, r, t: v.next[i] }); });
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
    if (!$('rule').hidden) cam.setViewOffset(w, h, w > 640 ? 200 : 0, w > 640 ? 0 : h * .3, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); ren.render(sc, cam);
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
  drawGrid(); return { draw, span() { drawGrid(); draw(); }, reset() { cv = { ...HOME }; ask(); } };
}
const stop = () => { clearInterval(timer); timer = 0; $('play').textContent = 'Play'; }, goto = d => { st.day = d; $('day').value = d; update(); };
$('topics').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.tp = st.tp === b.dataset.t ? '' : b.dataset.t; update(); document.querySelector(`[data-t=${b.dataset.t}]`).focus(); };
const set = (k, v) => { st[k] = v; st.more = PAGE; update(); };
$('place').onchange = e => set('place', e.target.value); $('stagef').onchange = e => set('stage', e.target.value); $('year').onchange = e => set('year', e.target.value); $('q').oninput = e => set('q', e.target.value.trim().toLowerCase());
$('clear').onclick = () => { for (const i of ['place', 'stagef', 'year', 'q']) $(i).value = ''; Object.assign(st, { tp: '', place: '', stage: '', year: '', q: '', more: PAGE }); update(); };
$('sort').innerHTML = Object.entries(COLS).map(([k, c]) => `<option value="${k}">Sort by ${c[0].toLowerCase()}</option>`).join('');
const order = (k, flip) => { st.down = flip && st.sort === k ? !st.down : COLS[k][2]; st.sort = k; list(); };
$('cols').onclick = e => { const b = e.target.closest('button'); if (b) { order(b.dataset.s, true); $('cols').querySelector(`[data-s=${b.dataset.s}]`).focus(); } };
$('sort').onchange = e => order(e.target.value); $('dir').onclick = () => { st.down = !st.down; list(); }; $('more').onclick = () => { st.more += PAGE; list(); };
$('span').onchange = e => { A = num(e.target.value); $('day').min = A; if (st.day < A) st.day = A; $('day').value = st.day; update(); view3?.span(); };
$('day').oninput = e => { stop(); st.day = +e.target.value; update(); }; $('today').onclick = () => { stop(); goto(num(TODAY)); }; $('reset').onclick = () => view3?.reset();
$('play').onclick = () => { if (timer) return stop(); if (!items.length) return; if (st.day >= B) st.day = A; $('play').textContent = 'Pause'; timer = setInterval(() => { goto(Math.min(B, st.day + 10)); if (st.day >= B) stop(); }, 90); };
for (const i of ['next', 'list', 'past']) $(i).onclick = e => { const b = e.target.closest('button'); if (!b) return; stop(); st.sel = b.dataset.id; if (!shown.some(o => o.r.id === st.sel)) { $('clear').click(); if (!shown.some(o => o.r.id === st.sel)) goto(num(TODAY)); } update(); $('stair').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center' }); };
start();
