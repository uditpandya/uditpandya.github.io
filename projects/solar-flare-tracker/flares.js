// Solar flare tracker: the page. Loads NASA's flare records, works out each flare's journey with sky.js, and wires the map, the card and the list.
import * as Play from '/assets/play.js?v=3';
import { journey, aim, flux, grade, far, span, squash, len, planet, LANDMARKS, LIGHT, LY, craftNote } from './sky.js?v=2';

const $ = id => document.getElementById(id);
const q = new URLSearchParams(location.search);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = Math.min(innerWidth, innerHeight) < 700;
const frozen = q.get('now') ? Date.parse(q.get('now')) : 0, t0 = performance.now();
const clock = () => frozen ? frozen + (q.get('clock') === 'manual' ? 0 : performance.now() - t0) : Date.now();
const stage = $('stage'), card = $('card'), msg = $('msg');
const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const month = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const hm = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const key = f => new Date(f.t).toISOString().slice(0, 16);
const when = f => f.mark ? day.format(f.t) : `${day.format(f.t)}, ${hm.format(f.t)}`;

let F = [], view = null, ride = null, SUNS = {}, mode = 'ride', auto = null, clouds = null, built = 0, S = { sel: -1, xonly: false, filter: 'all', order: 'new', shown: 60 }, J = null, play = null;

function where(f) {
  if (f.lat == null) return 'Place on the Sun not recorded';
  const side = Math.abs(f.lon) > 90 ? 'just over the edge of the Sun' : Math.abs(f.lon) > 75 ? "at the Sun's edge" : Math.abs(f.lon) < 25 ? 'near the middle of the disc' : f.lon > 0 ? 'on the western side' : 'on the eastern side';
  return `${Math.abs(f.lat)}° ${f.lat < 0 ? 'south' : 'north'}, ${Math.abs(f.lon)}° ${f.lon < 0 ? 'east' : 'west'}: ${side}, as Earth saw it`;
}

function load(data) {
  const rows = data.flares.map(r => ({ t: r[0] * 6e4, cls: r[1], lat: r[2], lon: r[3], region: r[4], rec: r[5], cloud: r[6] ? { t: r[6][0] * 6e4, speed: r[6][1], half: r[6][2], lat: r[6][3], lon: r[6][4], shock: r[6][5] * 6e4, kp: r[6][6] } : null }));
  F = [...LANDMARKS.map(l => ({ ...l, mark: true, cloud: null })), ...rows].sort((a, b) => a.t - b.t);
  for (const f of F) {
    f.k = Math.log10(flux(f.cls) / 1e-5); f.left = f.t - len(planet('Earth', f.t)) * LIGHT * 1000;
    const d = f.lat == null ? null : aim(f.lat, f.lon, f.t); f.elon = d ? Math.atan2(d[1], d[0]) : 0; f.span = d ? Math.PI / 2 : Math.PI;
  }
}

/* the card */
function trip(j, f, now) {
  const cloudCell = s => {
    if (!f.cloud) return '<td class="no">none seen</td>';
    if (!s.cloud) return '<td class="no">merged by then</td>';
    if (!s.cloud.inPath) return '<td class="no">misses</td>';
    if (s.name === 'Earth' && f.cloud.shock) return `<td>+${span(f.cloud.shock - j.left)} <small>recorded</small><small class="est">estimate +${span(s.cloud.at - j.left)}</small></td>`;
    return `<td class="${s.cloud.at > now ? 'due' : ''}">+${span(s.cloud.at - j.left)}${s.cloud.at > now ? ' <small>on its way</small>' : ''}</td>`;
  };
  return `<table class="trip"><thead><tr><th>World</th><th>Light arrived</th><th>As bright as</th><th>Its cloud</th></tr></thead><tbody>${j.stops.map(s => `<tr data-at="${s.at - j.left}" data-w="${esc(s.name)}" class="${s.at > now ? 'ahead' : ''}">
    <th>${esc(s.name)}${craftNote(s.name) ? `<small>${craftNote(s.name)}</small>` : ''}</th><td>+${span(s.at - j.left)}</td>
    <td>${s.faces === false ? '<span class="no">out of sight</span>' : `<b>${grade(s.flux)}</b>${s.faces == null ? ' <small>if facing</small>' : ''}`}</td>${cloudCell(s)}</tr>`).join('')}</tbody></table>`;
}
function beyond(j, now) {
  const past = j.marks.filter(m => m.at <= now), next = j.marks.filter(m => m.at > now);
  const row = m => `<li class="${m.at > now ? 'ahead' : ''}${m.faces === false ? ' no' : ''}"><span>${esc(m.name)}${m.ly ? ` <small>${m.ly} light-years</small>` : ''}</span><span>${m.faces === false ? 'not in its path' : m.at > now ? (m.at - now < 864e5 * 60 ? 'in ' + span(m.at - now) : month.format(m.at)) : 'passed ' + (now - m.at < 864e5 * 60 ? span(now - m.at) + ' ago' : month.format(m.at))}</span></li>`;
  return `<h3>Beyond the planets</h3><ul class="beyond">${[...past.slice(-3), ...next.slice(0, 4)].map(row).join('')}</ul>${past.length > 3 ? `<p class="fine">${past.length - 3} nearer milestones passed before these.</p>` : ''}`;
}
function drawCard() {
  const f = F[S.sel]; if (!f) { card.innerHTML = ''; return; }
  const now = clock(), j = J = journey(f, now), c = f.cloud;
  const cloud = !c ? (f.mark ? '' : '<p class="cloud"><b>No cloud on record.</b> Most flares send out light and nothing else.</p>')
    : `<p class="cloud"><b>It threw a cloud</b> at ${c.speed.toLocaleString('en-US')} km/s, ${c.half}° to either side of its path.${c.shock ? ` A shock was recorded at Earth ${span(c.shock - c.t)} later.` : ''}${c.kp ? ` The magnetic storm that followed reached Kp ${Math.round(c.kp * 10) / 10} of 9.` : ''} Other dates in the table are estimates.</p>`;
  card.innerHTML = `
    <p class="kick">${f.mark ? esc(f.name) : `NASA record${f.region ? ` · sunspot region ${f.region}` : ''}`}</p>
    <h2><b>${esc(f.cls)}${f.est ? '<sup>+</sup>' : ''}</b> ${when(f)}${f.mark ? '' : ' UTC'}</h2>
    <p class="where">${where(f)}.${f.note ? ' ' + esc(f.note) : ''}</p>
    <div class="now"><b id="front">${far(j.front)}</b><span id="frontsub">how far its light has got${j.front > 2000 ? `, ${Math.round(j.front).toLocaleString('en-US')} AU` : ''}</span></div>
    <div class="acts">${still ? '' : '<button class="go" id="follow" type="button">Follow it out</button>'}<button id="prev" type="button" aria-label="Earlier flare">←</button><button id="next" type="button" aria-label="Later flare">→</button><button id="link" type="button">Copy link</button></div>
    ${trip(j, f, now)}${cloud}${beyond(j, now)}
    <p class="jump">Jump to <button data-j="new">newest</button><button data-j="newx">newest X</button><button data-j="big">brightest since 2010</button><button data-j="1859">1859</button></p>
    ${f.rec ? `<p class="fine"><a href="https://ccmc.gsfc.nasa.gov/DONKI/view/FLR/${f.rec}/-1">NASA's record of this flare</a></p>` : ''}`;
}
function select(i, opt = {}) {
  if (i < 0 || i >= F.length) return;
  stop(); S.sel = i; const f = F[i]; drawCard();
  aimMap();
  for (const tr of document.querySelectorAll('#list tbody tr')) tr.classList.toggle('on', +tr.dataset.i === i);
  if (!opt.quiet) { const u = new URL(location.href); u.searchParams.set('f', key(f)); history.replaceState(null, '', u); $('say').textContent = `${f.cls} flare of ${when(f)}. Its light is ${far(J.front)} out.`; }
  if (opt.frame && view) view.frame(Math.min(7.95, Math.max(2.35, squash(J.front) * 1.25 + .3)));
  boardFlare(f); picker();
}

/* ---- the ride ---- */
const NOTE = {
  Mercury: 'No air to stop them here. The X-rays strike bare rock, which glows back in X-rays of its own.',
  Venus: 'The X-rays stop in the thin air far above the clouds, and strip electrons from it.',
  Earth: 'High in the air the X-rays are stopped. Shortwave radio on the day side can fade within minutes.',
  Mars: 'Thin air, but enough. Orbiters have watched flares charge up its upper atmosphere.',
  Jupiter: 'The giant acts as a poor mirror: X-ray telescopes see a little of the Sun reflected in it.',
  Saturn: 'In 2004 the Chandra telescope caught Saturn echoing a flare back at us.',
  Uranus: 'Tipped on its side, so its seasons last 21 years. One craft has been here: Voyager 2, in 1986.',
  Neptune: 'The last planet. Sunlight is 900 times weaker than at home.',
  Pluto: 'A heart of frozen nitrogen, first seen close up by New Horizons in 2015.',
  'New Horizons': 'It passed Pluto in 2015 and is still sending data from beyond it.',
  'Pioneer 11': 'First to Saturn, in 1979. It fell silent in 1995 and coasts on.',
  'Pioneer 10': 'First past Jupiter, in 1973. Its last faint signal came in 2003.',
  'Voyager 2': 'The only craft to visit all four giants. It left the Sun\'s bubble in 2018.',
  'Voyager 1': 'The farthest thing people have made. It left the Sun\'s bubble in 2012.',
};
const dwell = n => n === 'Sun' ? 7600 : n === 'Earth' && F[S.sel].cloud && F[S.sel].cloud.shock ? 10500 : /Voyager|Horizons|Pioneer/.test(n) ? 5600 : 7000;
function boardFlare(f) {
  if (!ride) return; const p = f.mark ? 0 : SUNS[Math.round(f.t / 6e4)]; hush();
  ride.setFlare(f, J, p ? { src: `img/sun/${Math.round(f.t / 6e4)}.webp`, R: p[0] } : null);
  $('rail').innerHTML = ride.stops.map((n, i) => { const s = J.stops.find(x => x.name === n), late = s && s.at > clock(); return `<li><button type="button" data-i="${i}" class="${s && s.faces === false ? 'dark' : ''}${late ? ' late' : ''}"><i></i><span>${n === 'Now' ? 'Today' : esc(n)}</span><small>${n === 'Sun' ? 'start' : n === 'Now' ? far(J.front) : '+' + span(s.at - J.left)}</small></button></li>`; }).join('');
  ride.go(0, true);
}
function arrive(i) {
  const n = ride.stops[i], f = F[S.sel], s = J.stops.find(x => x.name === n), T = $('third'), photo = !f.mark && SUNS[Math.round(f.t / 6e4)]; let h;
  if (n === 'Sun') h = `<p class="kick">${f.mark ? esc(f.name) : f.region ? 'Sunspot region ' + f.region : 'NASA record'}</p><h2>${esc(f.cls)}${f.est ? '+' : ''}</h2><p class="big">${when(f)}${f.mark ? '' : ' UTC'}</p><p>${photo ? 'This is NASA\'s photograph of the Sun from that moment.' : 'No photo from that moment, so this is the Sun as it looked in May 2024.'}${f.cloud ? ` It threw a cloud at ${f.cloud.speed.toLocaleString('en-US')} km a second.` : ''}</p>`;
  else if (n === 'Now') { const past = J.marks.filter(m => m.star && m.at <= clock() && m.faces !== false), nx = J.marks.find(m => m.star && m.at > clock() && m.faces !== false); h = `<p class="kick">Where its light is today</p><h2 class="long">${far(J.front)}</h2><p class="big">out, and still going</p><p>${past.length ? `It has passed ${past.length === 1 ? past[0].name : `${past.length} of the 19 stars here, ${past[past.length - 1].name} the latest`}.` : 'It has not reached another star yet.'}${nx ? ` Next is ${nx.name}, in ${month.format(nx.at)}.` : ''}</p>`; }
  else {
    const late = s.at > clock(), hit = n === 'Earth' && f.cloud && f.cloud.shock;
    h = `<p class="kick">${late ? 'Will arrive' : 'Light arrived'} +${span(s.at - J.left)}</p><h2>${esc(n)}</h2><p class="big">${s.faces === false ? 'Out of sight, behind the Sun' : `As bright as <b>${grade(s.flux)}</b>`} <span>${far(s.au)}</span></p><p>${s.faces === false ? 'The flare was on the far side of the Sun from here, so none of its light came this way.' : NOTE[n]}${hit ? ` <em>${span(f.cloud.shock - f.cloud.t)} later its cloud hit${f.cloud.kp >= 5 ? `, and the storm reached Kp ${Math.round(f.cloud.kp * 10) / 10} of 9` : ''}. Watch the poles.</em>` : ''}</p>`;
  }
  T.innerHTML = h; T.classList.remove('in'); void T.offsetWidth; T.classList.add('in'); mark(i);
  if (!opening) $('say').textContent = T.textContent; opening = false;
  if (auto) { clearTimeout(auto.id); if (i >= ride.stops.length - 1) hush(); else auto.id = setTimeout(() => auto && ride.go(i + 1), dwell(n)); }
}
let opening = true;
function mark(i) { [...$('rail').children].forEach((li, k) => { const b = li.firstChild; b.toggleAttribute('aria-current', k === i); if (k === i) b.setAttribute('aria-current', 'step'); li.classList.toggle('done', k <= i); if (k === i) { const r = $('rail'); r.scrollTo({ left: li.offsetLeft - r.clientWidth / 2 + li.clientWidth / 2, behavior: still ? 'auto' : 'smooth' }); } }); $('back').disabled = i <= 0; $('on').disabled = i >= ride.stops.length - 1; }
function travel(a, b, k) { const T = $('third'); if (k < .1) T.classList.remove('in'); }
function board() { if (!ride) return; auto = { id: 0 }; $('play').textContent = 'Pause'; $('show').classList.add('riding'); const i = ride.at; ride.go(i < 0 || i >= ride.stops.length - 1 ? 0 : i + 1); }
function hush() { if (auto) clearTimeout(auto.id); auto = null; $('play').textContent = 'Ride the light'; $('show').classList.remove('riding'); }
function hop(i) { hush(); ride && ride.go(i); }
function picker() {
  const el = $('which'); if (!el.options.length) {
    const real = F.map((f, i) => i).filter(i => !F[i].mark), big = [...real].sort((a, b) => F[b].k - F[a].k).slice(0, 10), opt = i => `<option value="${i}">${esc(F[i].cls)} · ${day.format(F[i].t)}${F[i].mark ? ' · ' + esc(F[i].name) : ''}</option>`;
    el.innerHTML = `<optgroup label="Brightest since 2010">${big.map(opt).join('')}</optgroup><optgroup label="Newest X class">${real.filter(i => F[i].k >= 1 && !big.includes(i)).slice(-5).reverse().map(opt).join('')}</optgroup><optgroup label="Before 2010">${F.map((f, i) => i).filter(i => F[i].mark).map(opt).join('')}</optgroup>`;
  }
  let o = [...el.options].find(x => +x.value === S.sel); const old = el.querySelector('[data-extra]'); if (old && old !== o) old.remove();
  if (!o) { o = new Option(`${F[S.sel].cls} · ${day.format(F[S.sel].t)}`, S.sel); o.dataset.extra = 1; el.prepend(o); } o.selected = true;
}
async function setMode(m) {
  mode = m; stop(); hush(); $('show').dataset.mode = m; for (const b of $('mode').children) b.setAttribute('aria-pressed', b.dataset.m === m); $('stage').hidden = m !== 'map'; $('ride').hidden = m === 'map'; if (ride) ride.on = m === 'ride';
  if (m === 'map' && !view) {
    msg.hidden = false; msg.textContent = 'Drawing the map';
    try { const { makeScene } = await import('./scene.js?v=4');
      view = makeScene({ stage, labels: $('labels'), small, still, clock, onFrame: frame, onHover: hover, onPick: at => { if (at.world) return visit(at.world); const i = nearest(at); if (i >= 0) select(i); } });
      view.setFlares(F.map(f => ({ t: f.left, lon: f.elon, span: f.span, k: f.k })), built); view.setClouds(clouds); view.minK = S.xonly ? 1 : 0; aimMap(); msg.hidden = true; window.__flares.view = view;
    } catch (err) { console.warn('map unavailable', err); msg.textContent = 'The map could not start on this device.'; }
  }
  if (view) view.on = m === 'map';
}
function visit(name) { setMode('ride'); const i = ride ? ride.stops.indexOf(name) : -1; if (i >= 0) ride.go(i, true); }
function aimMap() { const f = F[S.sel]; view && view.select({ left: f.left, lon: f.elon, dir: J.dir, cloud: f.cloud ? { t: f.cloud.t, speed: f.cloud.speed, half: f.cloud.half * Math.PI / 180, dir: J.cloudDir } : null }); }
const pickOf = { new: () => F.length - 1, newx: () => F.findLastIndex(f => f.k >= 1), big: () => F.reduce((b, f, i) => !f.mark && (b < 0 || f.k > F[b].k) ? i : b, -1), 1859: () => 0 };

/* following one flare out: time runs logarithmically, so the light crosses the map at a steady pace */
function follow() {
  if (mode === 'ride') { $('show').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); hush(); ride && ride.go(0, true); return board(); }
  if (!view || !J) return; stop(); $('tip').hidden = true; stage.classList.remove('aim');
  const end = Math.log10(Math.max(200, (clock() - J.left) / 1000));
  play = { from: Math.log10(45), end, t: 0, len: (end - Math.log10(45)) * 2300, seen: new Set(), reach: 0 };
  stage.classList.add('playing'); card.classList.add('playing'); for (const tr of card.querySelectorAll('.trip tbody tr')) tr.classList.add('wait');
  $('follow').textContent = 'Stop';
}
function stop() {
  if (!play) return; play = null; view.age = null; stage.classList.remove('playing'); card.classList.remove('playing'); $('clock').textContent = '';
  for (const tr of card.querySelectorAll('.trip tbody tr')) tr.classList.remove('wait', 'hit');
  if ($('follow')) $('follow').textContent = 'Follow it out'; if (J) { $('front').textContent = far(J.front); }
}
function frame(dt) {
  if (!play) return;
  play.t += dt; const p = Math.min(1, play.t / play.len), age = 10 ** (play.from + (play.end - play.from) * p) * 1000, au = age / 1000 / LIGHT;
  view.age = age; $('clock').innerHTML = `<b>+${span(age)}</b><span>${far(au)} from the Sun</span>`; $('front').textContent = far(au);
  for (const tr of card.querySelectorAll('.trip tbody tr.wait')) if (+tr.dataset.at <= age) { tr.classList.replace('wait', 'hit'); const s = J.stops.find(x => x.name === tr.dataset.w); if (s && s.faces !== false) view.pulse(s.name); }
  const want = Math.min(7.95, Math.max(1.5, squash(au) * 1.55 + .35));
  if (Math.abs(want - play.reach) / want > .14) { play.reach = want; view.frame(want); }
  if (p >= 1) stop();
}

/* pointing at the map */
function nearest(at) {
  if (!at || at.r == null) return -1;
  const now = clock(); let best = -1, score = at.slack;
  for (let i = 0; i < F.length; i++) {
    const f = F[i]; if (S.xonly && f.k < 1) continue;
    const d = Math.abs(squash(Math.max(0, now - f.left) / 1000 / LIGHT) - at.r); if (d >= score) continue;
    let a = Math.abs(at.lon - f.elon) % (2 * Math.PI); if (a > Math.PI) a = 2 * Math.PI - a; if (a > f.span) continue;
    score = d * (f.k >= 1 ? .55 : 1); best = i;
  }
  return best;
}
function hover(at, e) {
  if (at && at.world && !play) { const tip = $('tip'), b = stage.getBoundingClientRect(); tip.hidden = false; stage.classList.add('aim'); tip.textContent = `Visit ${at.world}`; tip.style.transform = `translate(${Math.min(b.width - 190, e.clientX - b.left + 14)}px,${e.clientY - b.top + 14}px)`; return; }
  const i = play ? -1 : nearest(at), tip = $('tip'); tip.hidden = i < 0; stage.classList.toggle('aim', i >= 0); if (i < 0) return;
  const b = stage.getBoundingClientRect(); tip.textContent = `${F[i].cls} · ${when(F[i])}`; tip.style.transform = `translate(${Math.min(b.width - 190, e.clientX - b.left + 14)}px,${e.clientY - b.top + 14}px)`;
}

/* the list */
function drawList() {
  const now = clock();
  let rows = F.map((f, i) => i).filter(i => { const f = F[i]; return S.filter === 'x' ? f.k >= 1 : S.filter === 'cloud' ? !!f.cloud : S.filter === 'old' ? f.mark : true; });
  rows.sort(S.order === 'big' ? (a, b) => F[b].k - F[a].k || b - a : S.order === 'old' ? (a, b) => a - b : (a, b) => b - a);
  $('list').tBodies[0].innerHTML = rows.slice(0, S.shown).map(i => { const f = F[i]; return `<tr data-i="${i}" class="${i === S.sel ? 'on' : ''}"><th><button type="button">${when(f)}</button></th><td class="${f.k >= 1 ? 'x' : 'm'}">${esc(f.cls)}${f.est ? '+' : ''}</td><td>${f.lat == null ? 'not recorded' : `${Math.abs(f.lat)}°${f.lat < 0 ? 'S' : 'N'} ${Math.abs(f.lon)}°${f.lon < 0 ? 'E' : 'W'}`}${f.mark ? ` <small>${esc(f.name)}</small>` : ''}</td><td>${f.cloud ? f.cloud.speed.toLocaleString('en-US') + ' km/s' : ''}</td><td>${far((now - f.left) / 1000 / LIGHT)}</td></tr>`; }).join('');
  $('more').hidden = rows.length <= S.shown; $('count').textContent = `Showing ${Math.min(S.shown, rows.length).toLocaleString('en-US')} of ${rows.length.toLocaleString('en-US')}`;
}

function headline(data) {
  const now = clock(), last = F[F.length - 1], j = journey(last, now), real = F.filter(f => !f.mark), first = real[0];
  const nextStop = j.stops.find(s => s.at > now && s.faces !== false);
  const tail = nextStop ? ` It reaches ${nextStop.name} in ${span(nextStop.at - now)}.` : j.front < 2000 ? ' It is past every spacecraft we have sent.' : '';
  $('finding').innerHTML = `The newest big flare, an <b>${last.cls}</b> on ${day.format(last.t)}, has sent its light <b>${far(j.front)}</b>.${tail} NASA has logged ${real.length.toLocaleString('en-US')} since ${month.format(first.t)}. Light from the first is <b>${far((now - first.left) / 1000 / LIGHT)}</b> away. <span class="built">Records to ${day.format(Date.parse(data.built))}.</span>`;
}

/* wiring */
$('mapplay').addEventListener('click', () => play ? stop() : follow());
$('rail').addEventListener('click', e => { const b = e.target.closest('button'); if (b) hop(+b.dataset.i); });
$('play').addEventListener('click', () => auto ? hush() : board());
$('back').addEventListener('click', () => hop(ride.at - 1)); $('on').addEventListener('click', () => hop(ride.at + 1));
$('which').addEventListener('change', e => select(+e.target.value, { frame: true }));
$('mode').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setMode(b.dataset.m); });
$('ride').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') hop(Math.max(0, ride.at - 1)); else if (e.key === 'ArrowRight') hop(Math.min(ride.stops.length - 1, ride.at + 1)); else if (e.key === 'Escape') hush(); else return; e.preventDefault(); });
$('ride').addEventListener('pointerdown', () => { if (auto) hush(); });
card.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'follow') return play ? stop() : follow();
  if (b.id === 'prev') return select(S.sel - 1, { frame: true });
  if (b.id === 'next') return select(S.sel + 1, { frame: true });
  if (b.dataset.j) return select(pickOf[b.dataset.j](), { frame: true });
  if (b.id === 'link') { try { await navigator.clipboard.writeText(location.href); b.textContent = 'Copied'; } catch { b.textContent = 'Could not copy'; } }
});
$('views').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !view) return; stop(); view.view(+b.dataset.r); for (const x of $('views').children) x.setAttribute('aria-pressed', x === b); });
$('zoom').addEventListener('click', e => { const b = e.target.closest('button'); if (b && view) { view.zoom(+b.dataset.z); for (const x of $('views').children) x.setAttribute('aria-pressed', false); } });
$('xonly').addEventListener('click', () => { S.xonly = !S.xonly; $('xonly').setAttribute('aria-checked', S.xonly); if (view) view.minK = S.xonly ? 1 : 0; });
$('filters').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.filter = b.dataset.f; S.shown = 60; for (const x of $('filters').children) x.setAttribute('aria-pressed', x === b); drawList(); });
$('order').addEventListener('change', e => { S.order = e.target.value; S.shown = 60; drawList(); });
$('more').addEventListener('click', () => { S.shown += 120; drawList(); });
$('list').addEventListener('click', e => { const tr = e.target.closest('tbody tr'); if (!tr) return; select(+tr.dataset.i, { frame: true }); $('show').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); });
stage.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') select(S.sel - 1, { frame: true }); else if (e.key === 'ArrowRight') select(S.sel + 1, { frame: true }); else if (e.key === 'Escape') stop(); else return; e.preventDefault(); });

try {
  const data = await (await fetch('data.json?v=' + Math.floor(Date.now() / 36e5))).json();
  load(data); headline(data); drawList();
  built = Date.parse(data.built); SUNS = await fetch('img/sun/index.json').then(r => r.json()).catch(() => ({}));
  { const now = clock(); clouds = F.filter(f => f.cloud && now - f.cloud.t < 600 * 864e5).map(f => { const d = aim(f.cloud.lat, f.cloud.lon, f.cloud.t); return { t: f.cloud.t, speed: f.cloud.speed, lon: Math.atan2(d[1], d[0]), half: f.cloud.half * Math.PI / 180 }; }); }
  try {
    if (q.get('flat')) throw new Error('flat');
    const { makeRide } = await import('./ride.js?v=4');
    ride = makeRide({ host: $('ride'), labels: $('rlabels'), small, still, onArrive: arrive, onTravel: travel }); msg.hidden = true;
    import('/assets/facts.js?v=1').then(m => m.show($('shows'), m.solar(F)));
    import('./forecast.js?v=4').then(m => { let guide = null; const G = m.setup({ share: (b, t) => guide.share(b, t), F, show: $('show'), open: $('call'), still, select: i => { if (mode !== 'ride') setMode('ride'); select(i, { frame: true }); hop(0); }, toEarth: () => { const k = ride.stops.findIndex(x => (x.name || x) === 'Earth'); if (k > 0) hop(k); } });
      guide = Play.mount({ slug: 'solar-flare-tracker', name: 'Solar flare tracker', stage: '#show', about: 'Every big flare NASA has logged since 2010, and how far its light has got.',
        daily: { ask: 'A real cloud has left the Sun. When does it hit Earth?', run: G.daily },
        back: () => { const was = Play.keep('solar-flare-tracker').get('last'), n = was ? F.filter(f => f.t > Date.parse(was + 'T23:59:59Z')).length : 0; return n ? `${n} new ${n === 1 ? 'flare' : 'flares'} since your last visit.` : ''; },
        facts: true, games: [['Forecast five clouds', G.start], ['Open the map', () => setMode('map')]],
        tour: [['#play', 'Ride the light', 'Leave the Sun at the speed of light and pass every planet on the way out.'], ['#rail, .rail', 'Jump to any stop', 'Each dot is a world or a probe, with how long the light took to get there.'], ['#which', 'Pick another flare', 'The strongest and the newest are all here.'], ['#call', 'Forecast one', 'Guess when a real cloud reached Earth, then see what was recorded.'], ['#mode', 'Ride or map', 'The map shows every flare at once, spreading into the galaxy.']],
        keys: [['← →', 'Last or next stop'], ['Space', 'Ride or pause']] }); });
  } catch (err) {
    if (err.message !== 'flat') console.warn('3D ride unavailable; the card and the list still work.', err);
    $('show').classList.add('flat'); msg.textContent = 'The 3D ride could not start on this device. Everything it shows is written out below.';
  }
  const want = q.get('f'), i = want ? F.findIndex(f => key(f) === want) : -1;
  select(i >= 0 ? i : F.findIndex(f => key(f) === '2024-05-14T16:51'), { quiet: i < 0 });
  setInterval(() => { if (!play && J && F[S.sel]) { J.front = (clock() - J.left) / 1000 / LIGHT; if ($('front')) $('front').textContent = far(J.front); } }, 1000);
  window.__flares = { F, S, view, ride, setMode, select, follow, stop, nearest, get J() { return J; }, get play() { return play; } };
} catch (err) {
  console.error(err); msg.textContent = ''; Play.fail($('show'), 'The flare records');
}
