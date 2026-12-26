// The walk: which way you are facing, what you have noticed, and the words, which hang in the space beside what they are about.
const base = new URL(document.getElementById('show').dataset.walk || './', import.meta.url).href, { ROOMS, MEASURED } = await import(base + 'rooms.js?v=7');
const $ = s => document.querySelector(s), q = new URLSearchParams(location.search), N = ROOMS.length - 1;   // the last stop is the first photograph again, one full turn later
const el = Object.fromEntries('show stage dots names hang words rail msg say prev next play seen card cardbtn dial plus minus tilt full hint plain'.split(' ').map(k => [k, document.getElementById(k)]));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches, small = Math.min(innerWidth, innerHeight) < 700, found = new Set(), been = new Set();
const all = ROOMS.slice(0, N).reduce((n, r) => n + r.spots.length, 0), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), mesh = i => i % N, depthLine = r => MEASURED.has(r.pic) ? 'Depth measured from a pair of photographs' : 'Depth estimated from a single view';
let space, idx = 0, spot = -1, far = false, playing = 0, dwell = 0, dwellOn = -1, centres = null;

el.rail.innerHTML = '<li class="thumb" aria-hidden="true"></li>' + ROOMS.map((r, i) => `<li><button type="button" data-i="${i}"><i></i>${esc(r.name)}<small>${r.year}</small></button></li>`).join('');
el.names.innerHTML = ROOMS.slice(0, N).map((r, i) => `<button type="button" data-i="${i}" tabindex="-1"><b>${esc(r.name)}</b><small>${r.year}</small></button>`).join('');
const thumb = el.rail.firstChild, stops = [...el.rail.querySelectorAll('button')], names = [...el.names.children];

let walls = []; walls.t = 0;
/* words */
let word = { key: '', pose: null }, shown = { pose: null };
function setWords(key, html, pose) { if (word.key === key) return; word = { key, pose }; el.words.classList.remove('in'); clearTimeout(setWords.t); setWords.t = setTimeout(() => { shown = { pose }; el.words.innerHTML = html; el.words.classList.add('in'); hang(); }, still ? 0 : 240); }
const roomHTML = r => `<p class="kick">${esc(r.place)}</p><h2>${esc(r.title)}</h2><p>${esc(r.text)}</p>${ROOMS[N] === r ? `<p class="on"><a href="${el.show.dataset.next}">${esc(el.show.dataset.nextline)}</a></p>` : `<p class="how">${depthLine(r)}</p>`}`, spotHTML = s => `<h3>${esc(s.name)}</h3><p>${esc(s.text)}</p>`;
const allHTML = () => `<p class="kick">${esc(el.show.dataset.title)}</p><h2>Nine photographs, one circle</h2><p>They hang as if all nine cameras had stood on the same spot. Drag to turn the ring, and choose one to step inside.</p>${found.size ? `<p class="how">${found.size} of ${all} details noticed</p>` : ''}`;
function hang() {
  const p = space.pose(), at = shown.pose; let v = 1, tr = 'none';
  if (at && !space.tall()) { const a = clamp(wrap(at.Y - p.Y), -1.2, 1.2), dx = Math.tan(a) * p.focal, dy = -Math.tan(clamp(at.X - p.X, -.6, .6)) * p.focal, k = clamp(4 ** ((p.Z - at.Z) * .55), .7, 1.5); v = (1 - ss(.2, .44, Math.abs(dx) / p.W)) * (1 - ss(.16, .46, Math.abs(p.Z - at.Z))); tr = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) perspective(1100px) rotateY(${clamp(a * 46, -34, 34).toFixed(2)}deg) scale(${k.toFixed(3)})`; }
  el.hang.style.transform = tr; el.hang.style.opacity = v.toFixed(3);
}

/* every frame */
function frame(dt) {
  const p = space.pose(), r = ROOMS[idx], tall = space.tall(), f = p.Z < -.42; if (f !== far) { far = f; el.show.classList.toggle('far', far); if (far) spot = -1; controls(); }
  if (spot >= 0 && !space.busy && word.pose && (Math.abs(wrap(p.Y - word.pose.Y)) * p.focal > p.W * (tall ? .4 : .27) || Math.abs(p.Z - word.pose.Z) > .3)) { spot = -1; dwellOn = -1; controls(); }
  if (far) setWords('all' + found.size, allHTML(), null); else if (spot < 0) setWords('r' + idx, roomHTML(r), space.home(mesh(idx), r.at)); hang();
  /* rings on the photograph you are facing */
  const aim = space.aim(); let best = -1, bd = p.H * .13;
  [...el.dots.children].forEach((b, i) => { const s = r.spots[i], c = space.project(mesh(idx), [s.at[0], s.at[1] + (s.low ?? .055) * (1 - .75 * ss(.2, .8, p.Z))]), on = !far && !(spot >= 0) && p.Z > -.08 && c.d > 0 && c.x > 16 && c.x < p.W - 16 && c.y > 54 && c.y < p.H * (tall ? .6 : 1) - (tall ? 0 : 96); b.style.transform = `translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px)`; if (b.classList.contains('on') !== on) { b.classList.toggle('on', on); b.tabIndex = on ? 0 : -1; }
    const d = Math.hypot(c.x - aim.x, c.y - aim.y); if (d < bd) { best = i; bd = d; } });
  // look at something for a moment, close up, and it tells you what it is
  if (best >= 0 && spot < 0 && !far && !space.busy && p.Z > .34 && !playing) { if (dwellOn !== best) { dwellOn = best; dwell = 0; } else if ((dwell += dt) > 420) { spot = best; notice(best); setWords(`s${idx}-${best}`, spotHTML(r.spots[best]), { Y: p.Y, X: p.X, Z: p.Z }); controls(); } } else if (spot < 0) dwellOn = -1;
  /* names under the ring: they fade with their photograph, and give way to the words, the buttons and the line of years */
  if (p.o > .5 && (walls.t -= dt) < 0) { const o = el.stage.getBoundingClientRect(); walls = [...el.show.querySelectorAll('.hang .glass, .drive, .side, .rail, .over .btn')].map(e => e.getBoundingClientRect()).filter(b => b.width).map(b => [b.left - o.left - 8, b.top - o.top - 4, b.right - o.left + 8, b.bottom - o.top + 4]); walls.t = 250; names.forEach(b => { b.w = b.offsetWidth; b.h = b.offsetHeight; }); }
  if (p.o > .4) { const put = walls.slice(); names.map((b, i) => { const c = space.label(i), k = clamp(3.1 / c.d, .62, 1.12), hw = (b.w || 90) * k / 2 - 6; return { b, c, k, box: [c.x - hw, c.y + 4, c.x + hw, c.y + (b.h || 56) * k], to: p.o > .5 && c.d > 0 ? c.on * ss(.5, .85, p.o) : 0 }; }).sort((m, n) => n.to - m.to || Math.abs(m.c.x - p.W / 2) - Math.abs(n.c.x - p.W / 2)).forEach(({ b, c, k, box, to }) => {
    if (to > .02 && put.some(w => box[2] > w[0] && box[0] < w[2] && box[3] > w[1] && box[1] < w[3])) to = 0; else if (to > .02) put.push(box);
    const on = b.v = (b.v ?? 0) + (to - (b.v ?? 0)) * (still ? 1 : 1 - Math.exp(-dt / 110)); b.style.opacity = on.toFixed(2); b.style.pointerEvents = on > .4 ? 'auto' : 'none'; if (on > .01) b.style.transform = `translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px) translate(-50%, 0) scale(${k.toFixed(3)})`; }); }
  else if (names.some(b => b.v !== 0)) names.forEach(b => { b.v = 0; b.style.opacity = 0; b.style.pointerEvents = 'none'; });
  /* the dial and the line of years */
  cone.setAttribute('transform', `rotate(${(p.Y * 57.2958).toFixed(2)})`); const w = Math.min(1.2, p.half) * 57.2958; if (Math.abs(w - cone.w) > .4 || !cone.w) { cone.w = w; const s = Math.sin(w / 57.2958) * 27, c = Math.cos(w / 57.2958) * 27; cone.setAttribute('d', `M0 0L${-s} ${-c}A27 27 0 0 1 ${s} ${-c}Z`); }
  if (!centres) { centres = stops.map(b => b.parentElement.offsetLeft + b.parentElement.offsetWidth / 2); } { const R = space.rooms, m = mesh(idx), a = wrap(p.Y - R[m].th), nb = a > 0 ? (m + 1) % N : (m + N - 1) % N, k = clamp(Math.abs(a) / Math.abs(wrap(R[nb].th - R[m].th))), to = clamp(idx + Math.sign(a), 0, N); thumb.style.transform = `translateX(${(centres[idx] + (centres[to] - centres[idx]) * k).toFixed(1)}px)`; }
}

/* the dial: the whole circle, and which part of it you can see */
let cone; function dial() {
  const arc = (a, b, r) => `M${(Math.sin(a) * r).toFixed(2)} ${(-Math.cos(a) * r).toFixed(2)}A${r} ${r} 0 0 1 ${(Math.sin(b) * r).toFixed(2)} ${(-Math.cos(b) * r).toFixed(2)}`;
  el.dial.innerHTML = `<svg viewBox="-50 -50 100 100" aria-hidden="true"><path class="cone"/>${space.rooms.map(r => `<path class="seg" d="${arc(r.th - r.w / 2 + .055, r.th + r.w / 2 - .055, 38)}"/>`).join('')}</svg>`; cone = el.dial.querySelector('.cone'); cone.w = 0;
}
const segs = () => el.dial.querySelectorAll('.seg').forEach((s, i) => { s.classList.toggle('done', been.has(i)); s.classList.toggle('now', mesh(idx) === i); });

function controls() {
  const r = ROOMS[idx], inS = spot >= 0; el.show.classList.toggle('near', inS); el.prev.setAttribute('aria-label', far ? 'Step back inside' : inS ? 'Step back' : 'Previous photograph');
  el.next.textContent = far ? 'Step inside' : inS && spot < r.spots.length - 1 ? 'Next detail' : idx === N ? 'See the whole circle' : 'Next photograph'; el.seen.textContent = found.size ? `${found.size} of ${all} noticed` : ''; el.stage.classList.toggle('deep', space.pose().Z > .06 || inS);
}
function notice(i) { if (idx < N) found.add(mesh(idx) + '-' + i); else found.add('0-0'); el.dots.children[i]?.classList.add('was'); const s = ROOMS[idx].spots[i]; el.say.textContent = `${s.name}. ${s.text}`; }
function setRoom(i) {
  idx = i; spot = -1; dwellOn = -1; been.add(mesh(i)); const r = ROOMS[i]; stops.forEach((b, k) => { b.parentElement.classList.toggle('done', k <= i); k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
  { const b = stops[i].parentElement, c = el.rail; if (c.scrollWidth > c.clientWidth + 4) c.scrollTo({ left: b.offsetLeft - c.clientWidth / 2 + b.clientWidth / 2, behavior: still ? 'auto' : 'smooth' }); }
  el.dots.innerHTML = r.spots.map((s, k) => `<button type="button" data-s="${k}" tabindex="-1" class="${found.has(mesh(i) + '-' + k) ? 'was' : ''}"><i></i><span>${esc(s.name)}</span></button>`).join(''); segs(); controls();
  history.replaceState(null, '', i ? '#' + r.id : location.pathname + location.search); el.say.textContent = `${r.place}. ${r.title}. ${r.text}`;
}
const enter = (i, turn = 0) => { setRoom(i); return space.go(space.home(mesh(i), ROOMS[i].at), { turn, room: mesh(i) }); };
const look = i => { const s = ROOMS[idx].spots[i], g = space.spot(mesh(idx), s); spot = i; notice(i); setWords(`s${idx}-${i}`, spotHTML(s), g); controls(); return space.go(g, { ms: 2300, room: mesh(idx) }); };
const back = () => { spot = -1; dwellOn = -1; controls(); return space.go(space.home(mesh(idx), ROOMS[idx].at), { ms: 1700, room: mesh(idx) }); }, overview = () => space.go({ Y: space.rooms[mesh(idx)].th, X: 0, Z: -1 }, { ms: 2600, room: mesh(idx) });
const onward = () => far ? enter(idx) : spot >= 0 && spot < ROOMS[idx].spots.length - 1 ? look(spot + 1) : idx === N ? overview() : enter(idx + 1, 1), before = () => far ? enter(idx) : spot >= 0 ? back() : enter(idx ? idx - 1 : N - 1, -1);

/* the guided walk */
const stop = () => { el.hint.classList.remove('in'); if (!playing) return; clearTimeout(playing); playing = 0; el.show.classList.remove('playing'); el.play.textContent = 'Guided walk'; };
const readFor = s => Math.max(5600, 2600 + s.length * 52);
function guide() { const r = ROOMS[idx], now = spot < 0 ? r.text : r.spots[spot].text; el.show.classList.add('playing'); el.play.textContent = 'Pause';
  playing = setTimeout(async () => { if (spot < r.spots.length - 1) await look(spot + 1); else if (idx === N) { stop(); overview(); return; } else await enter(idx + 1, 1); if (playing) guide(); }, readFor(now)); }

/* the original card */
function openCard() {
  stop(); const r = ROOMS[idx], pair = r.pic !== 'bullard', flat = r.pic === 'foller';
  el.card.querySelector('.body').innerHTML = `<figure><img src="${base}img/${r.pic}-card.webp" alt="The original photograph on its card mount"></figure><div class="say"><h2>${esc(r.card)}</h2><p>${esc(r.who)}. ${esc(r.place)}.<br>${esc(r.kept)}. <a href="${r.url}">See the record</a></p>
    ${pair ? `<div class="flick" style="background-image:url(${base}img/${r.pic}-pair.webp)" role="img" aria-label="The left and right pictures, shown in turn"></div><p>${flat ? '<b>The same view, twice.</b> The two halves of this card do not differ enough to measure depth from, so it was always flat, even through a viewer. The depth you see is a computer’s estimate from one picture.' : '<b>Two pictures, taken side by side.</b> The two halves are shown here in turn. Near things jump more than far things, and that jump is what the depth is measured from.'}</p>` : '<p><b>One picture, not a pair.</b> This was printed as a single small card, about the size of a playing card. The depth you see is a computer’s estimate, so read it as a way of looking, not a measurement.</p>'}</div>`;
  el.card.showModal();
}

/* hands */
el.rail.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { stop(); const i = +b.dataset.i; enter(i, i === idx + 1 ? 1 : i === idx - 1 ? -1 : 0); } });
el.names.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { stop(); enter(+b.dataset.i); } }); el.names.addEventListener('pointerover', e => { const b = e.target.closest('button'); space.hover = b ? +b.dataset.i : null; });
el.dots.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { stop(); look(+b.dataset.s); } });
el.next.addEventListener('click', () => { stop(); onward(); }); el.prev.addEventListener('click', () => { stop(); before(); }); el.cardbtn.addEventListener('click', openCard);
el.play.addEventListener('click', () => { if (playing) return stop(); if (far || (idx === N && spot >= 0)) enter(far ? idx : 0).then(guide); else { if (spot < 0) look(0); guide(); } });
el.dial.addEventListener('click', () => { stop(); far ? enter(idx) : overview(); }); el.plus.addEventListener('click', () => { stop(); space.zoom(.26); }); el.minus.addEventListener('click', () => { stop(); space.zoom(-.26); });
el.tilt.addEventListener('click', async () => { const on = await space.motion(el.tilt.getAttribute('aria-pressed') !== 'true'); el.tilt.setAttribute('aria-pressed', on); });
el.full.addEventListener('click', () => { document.fullscreenElement ? document.exitFullscreen() : el.show.requestFullscreen?.().catch(() => { }); });
el.card.addEventListener('click', e => { if (e.target === el.card || e.target.closest('.x')) el.card.close(); });
el.show.addEventListener('keydown', e => { const k = e.key; if (e.ctrlKey || e.metaKey || e.altKey || !space) return; if (e.target.closest('#rail, #names') && k !== 'Escape') return;
  const act = { ArrowRight: onward, ArrowLeft: before, ArrowUp: () => space.zoom(.16), ArrowDown: () => space.zoom(-.16), '+': () => space.zoom(.16), '=': () => space.zoom(.16), '-': () => space.zoom(-.16), w: () => space.zoom(.12), s: () => space.zoom(-.12), a: () => space.turn(-.16), d: () => space.turn(.16), Escape: () => spot >= 0 || space.pose().Z > .1 ? back() : far ? enter(idx) : overview() }[k]; if (!act || (k === 'Escape' && document.fullscreenElement)) return; e.preventDefault(); stop(); act(); });
const tap = ({ x, y, twice, room }) => { stop(); const p = space.pose(); if (far) { if (room != null) enter(room); } else if (twice) { if (p.Z > .3) back(); else { const a = space.angles(x, y); space.go({ Y: a.Y, X: a.X, Z: .72 }, { ms: 1700 }); } } else if (room !== mesh(idx) && p.Z < .2) enter(room === 0 && idx >= N - 1 ? N : room); };
addEventListener('visibilitychange', () => document.hidden && stop()); addEventListener('hashchange', () => { const i = ROOMS.findIndex(r => '#' + r.id === location.hash); if (i >= 0 && i !== idx) enter(i); });

/* without 3D: the same photographs and words, one after another */
function flat() {
  el.show.classList.add('flat'); el.msg.textContent = ''; el.plain.hidden = false;
  el.plain.innerHTML = ROOMS.slice(0, N).map(r => `<article><img src="${base}img/${r.pic}-card.webp" alt="" loading="lazy" decoding="async"><p class="kick">${esc(r.place)}</p><h2>${esc(r.title)}</h2><p>${esc(r.text)}</p><ul>${r.spots.map(s => `<li><b>${esc(s.name)}.</b> ${esc(s.text)}</li>`).join('')}</ul></article>`).join('');
}
(async () => {
  try {
    if (q.has('flat')) throw 0; const slow = setTimeout(() => { el.msg.textContent = 'Developing the photographs'; }, 500);
    const [{ makeSpace }, meta] = await Promise.all([import('./space.js?v=2'), fetch(base + 'depth.json?v=2').then(r => r.json())]);
    space = makeSpace({ host: el.stage, pad: el.show, meta, base, order: ROOMS.slice(0, N).map(r => r.pic), small, still, onFrame: frame, onTap: tap, onMove: stop, onRoom: m => { const i = m === 0 && idx >= N - 1 ? N : m; if (i !== idx) setRoom(i); } });
    space.onLost = () => { stop(); flat(); }; const sized = () => { centres = null; el.show.classList.toggle('tall', space.tall()); }; space.onSize = sized; sized(); dial(); if (!('DeviceOrientationEvent' in window) || !touch) el.tilt.hidden = true; if (!el.show.requestFullscreen) el.full.hidden = true;
    const i = Math.max(0, ROOMS.findIndex(r => '#' + r.id === location.hash)); setRoom(i); window.__walk = { space, enter, look, overview, back, ROOMS, get idx() { return idx; }, get spot() { return spot; }, get far() { return far; }, found };
    await space.start(mesh(i), ROOMS[i].at); clearTimeout(slow); el.msg.textContent = ''; if (!q.has('hold')) space.run();
    el.hint.textContent = touch ? 'Drag to look all the way round. Pinch to move in or out.' : 'Drag to look all the way round. Scroll to move in or out.'; setTimeout(() => el.hint.classList.add('in'), 3200); setTimeout(() => el.hint.classList.remove('in'), 13000);
  } catch (e) { if (e) console.error(e); flat(); }
})();
