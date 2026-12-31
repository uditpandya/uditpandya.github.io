import * as Play from '../../assets/play.js?v=3';
// Call the arrival: a real cloud has left the Sun. When does it hit Earth? Scored against the shock NASA recorded.
const AU = 149597870.7, FROM = 21.5 * 695700, LO = 12, HI = 120, ROUNDS = 5, PRO = 13; // PRO: mean absolute error, in hours, of the best models in Riley et al. 2018
const RAD = Math.PI / 180, hrs = h => `${Math.round(h)} hour${Math.round(h) === 1 ? '' : 's'}`;
export const straight = speed => (AU - FROM) / speed / 3600;
export const off = c => Math.acos(Math.cos(c.lat * RAD) * Math.cos(c.lon * RAD)) / RAD;
const mid = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
export const pool = F => F.map((f, i) => ({ i, f, h: f.cloud && f.cloud.shock ? (f.cloud.shock - f.cloud.t) / 36e5 : 0 })).filter(o => o.h > 15 && o.h < 110);
export function setup({ F, show, open, select, toEarth, still, onClose, share }) {
  const box = document.createElement('section'); box.className = 'pl fc'; box.hidden = true; box.setAttribute('aria-label', 'Call the arrival'); show.append(box);
  const all = pool(F); let g = null, raf = 0; const x = h => 60 + (h - LO) / (HI - LO) * 500, q = s => box.querySelector(s);
  const close = () => { cancelAnimationFrame(raf); g = null; box.hidden = true; show.classList.remove('gaming'); onClose && onClose(); open.focus({ preventScroll: true }); };
  const daily = () => { g = { n: 0, miss: [], used: new Set(), day: Play.today() }; show.classList.add('gaming'); box.hidden = false; ask(); }, start = () => { g = { n: 0, miss: [], used: new Set() }; show.classList.add('gaming'); box.hidden = false; ask(); };
  const strip = (extra = '') => `<svg viewBox="0 0 620 92" role="img" aria-label="Hours after launch, from ${LO} to ${HI}"><defs><radialGradient id="fs"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".5" stop-color="#FFB23E"/><stop offset="1" stop-color="#FF7A1A" stop-opacity="0"/></radialGradient></defs><circle cx="16" cy="38" r="34" fill="url(#fs)"/><line x1="60" x2="560" y1="38" y2="38" stroke="#5A5D78" stroke-width="2"/>${[24, 48, 72, 96, 120].map(h => `<line x1="${x(h)}" x2="${x(h)}" y1="32" y2="44" stroke="#5A5D78" stroke-width="2"/><text x="${x(h)}" y="84" text-anchor="middle">${h / 24} day${h > 24 ? 's' : ''}</text>`).join('')}<path id="fcl" d="M0 -20Q14 0 0 20Q-9 0 0 -20Z" fill="#BFE3FF" opacity=".9" transform="translate(40 38)"/>${extra}</svg>`;
  function ask() {
    let o; if (g.day) o = Play.ofDay(all, 'cloud', x => x.f.cloud.t, g.day); else do o = all[Math.floor(Math.random() * all.length)]; while (g.used.has(o.i)); g.used.add(o.i); g.o = o; g.n++; select(o.i); const c = o.f.cloud, a = off(c), d = new Date(o.f.t).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', year: 'numeric' });
    box.innerHTML = `<div class="top"><div><small>${g.day ? 'Today’s cloud' : `Cloud ${g.n} of ${ROUNDS}`}</small><h2>When does it reach Earth?</h2></div><button class="x" type="button" aria-label="Close">×</button></div>
      <p>${d}. ${/[MX]/.test(o.f.cls[0]) ? 'An' : 'A'} ${o.f.cls[0]} class flare threw a cloud at <b>${c.speed.toLocaleString('en-US')} km a second</b>, spreading ${c.half}° to each side and aimed <b>${a < 12 ? 'almost straight at us' : `${Math.round(a)}° away from us`}</b>.</p>${strip('<g id="fme"><line y1="8" y2="60" stroke="#F0A63C" stroke-width="3"/><circle cy="38" r="8" fill="#F0A63C"/></g>')}
      <input type="range" min="${LO}" max="${HI}" step="1" value="60" aria-label="Your forecast, in hours after launch"><div class="row"><span class="big"></span><button class="go" type="button">Lock it in</button></div>`;
    const r = q('input'), put = () => { q('.big').textContent = hrs(+r.value); r.setAttribute('aria-valuetext', hrs(+r.value)); q('#fme').setAttribute('transform', `translate(${x(+r.value)} 0)`); }; r.oninput = put; put(); q('.x').onclick = close; q('.go').onclick = () => land(+r.value); r.focus({ preventScroll: true });
  }
  function land(me) {
    const { h, f } = g.o, line = straight(f.cloud.speed), miss = Math.abs(me - h); g.miss.push(miss); const flat = Math.round(mid(all.filter(o => o.i !== g.o.i).map(o => o.h))); (g.flat ??= []).push(Math.abs(flat - h)); g.guess = flat; q('input').disabled = true; q('.go').disabled = true; const t0 = performance.now(), T = still ? 1 : 900 + h * 14;
    const go = t => { const k = Math.max(0, Math.min(1, (t - t0) / T)), at = k * h; q('#fcl').setAttribute('transform', `translate(${at < LO ? 40 + at / LO * 20 : x(at)} 38) scale(${1 + k * .5})`); if (k < 1) raf = requestAnimationFrame(go); else done(); }; raf = requestAnimationFrame(go);
    function done() {
      toEarth(); const avg = g.miss.reduce((a, b) => a + b, 0) / g.miss.length, end = g.n >= ROUNDS || !!g.day, text = `called a real solar storm ${miss < .5 ? 'to the hour' : `within ${hrs(miss)}`}`, lx = Math.min(560, x(line)), kp = f.cloud.kp;
      q('svg').insertAdjacentHTML('beforeend', `<line x1="${x(h)}" x2="${x(h)}" y1="6" y2="62" stroke="#9BF0BE" stroke-width="3"/><circle cx="${lx}" cy="38" r="5" fill="none" stroke="#C9CBE0" stroke-width="2"/>`);
      if (g.day) Play.done('solar-flare-tracker', { score: Math.max(0, Math.round(100 - miss * 2)), text }, g.day); else if (end) { const K = Play.keep('solar-flare-tracker'); K.set('best', Math.min(K.get('best', 999), avg)); }
      const v = miss <= 3 ? 'Dead on.' : miss <= PRO ? 'As good as the pros.' : me > h ? 'It beat you here.' : 'It took its time.';
      box.innerHTML = `<div class="top"><div><small>${g.day ? 'Today’s cloud' : `Cloud ${g.n} of ${ROUNDS}`}</small><h2>${v}</h2></div><button class="x" type="button" aria-label="Close">×</button></div>${q('svg').outerHTML}
        <ul class="fkey"><li style="--c:#F0A63C">You <b>${hrs(me)}</b></li><li style="--c:#9BF0BE">Recorded <b>${hrs(h)}</b></li><li style="--c:#C9CBE0">At constant speed <b>${hrs(line)}</b></li></ul>
        <p>You were ${hrs(miss)} ${miss < .5 ? 'out' : me > h ? 'late' : 'early'}. ${line < h - 6 ? 'The solar wind slowed the cloud down on the way.' : line > h + 6 ? 'The solar wind swept the cloud along faster than it set out.' : 'It kept close to its starting speed.'}${kp >= 5 ? ` The magnetic storm that followed reached Kp ${Math.round(kp)} of 9.` : ''}</p>
        ${end && !g.day ? `<p><b>Your average miss is ${hrs(avg)}.</b> The best forecasting models average about ${PRO}, in <a href="https://doi.org/10.1029/2018SW001962" target="_blank" rel="noopener">a study of six years of forecasts</a>. Always answering ${g.guess} hours would have missed by ${hrs(g.flat.reduce((a, b) => a + b, 0) / g.flat.length)} on these. ${avg <= PRO ? 'You kept up with the models, on five clouds.' : 'This is a hard problem, even for them.'}</p>` : ''}
        <div class="row"><small>${g.day ? `The best models miss by about ${PRO} hours on average.` : end ? '' : `Average miss so far: ${hrs(avg)}. The best models: about ${PRO}.`}</small><span>${g.day ? '<button class="sh" type="button">Share</button> ' : ''}<button class="go" type="button">${end ? 'Five more' : 'Next cloud'}</button></span></div>`;
      if (g.day) q('.sh').onclick = e => share(e.target, text); q('.x').onclick = close; q('.go').onclick = () => (end ? start() : ask()); q('.go').focus({ preventScroll: true });
    }
  }
  open.onclick = () => (g ? close() : start()); show.addEventListener('keydown', e => { if (e.key === 'Escape' && g) { e.preventDefault(); e.stopPropagation(); close(); } });
  return { get on() { return !!g; }, close, start, daily };
}
