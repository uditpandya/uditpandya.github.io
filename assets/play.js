// What every project shares: a guide (tour, today's challenge, keys), progress that stays on this device, sharing a result, and a plain message when data fails.
// A project calls mount() once. Nothing here is sent anywhere: it is all in this browser's own storage, under keys that start with "play:".
const get = (k, d) => { try { return JSON.parse(localStorage.getItem('play:' + k)) ?? d; } catch { return d; } };
const put = (k, v) => { try { localStorage.setItem('play:' + k, JSON.stringify(v)); } catch { /* private window: play on without it */ } };
export const keep = slug => ({ get: (k, d) => get(slug + ':' + k, d), set: (k, v) => put(slug + ':' + k, v) });
export function clearAll() { try { for (const k of Object.keys(localStorage)) if (k.startsWith('play:') || k === 'footprint') localStorage.removeItem(k); } catch { /* nothing kept */ } }

/* ---------- one day, one challenge, the same for everyone ---------- */
export const today = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
export const dayNo = s => Math.round(Date.parse(s + 'T00:00:00Z') / 864e5);
export const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0; };
export const rng = seed => { let a = hash(seed); return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
export const shuffle = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Walks through the whole list before anything repeats.
export const ofDay = (list, name, key = x => x, day = today()) => [...list].sort((a, b) => hash(name + key(a)) - hash(name + key(b)))[dayNo(day) % list.length];
export const days = () => get('days', {});
export const result = (slug, day = today()) => days()[day]?.[slug] || null;
// Only the first go of the day counts. Returns true when it did.
export function done(slug, r, day = today()) { const all = days(); if (all[day]?.[slug]) return false; (all[day] ??= {})[slug] = r; for (const d of Object.keys(all).sort().slice(0, -90)) delete all[d]; put('days', all); dispatchEvent(new Event('play:done')); return true; }
export function streak(all = days(), day = today()) { let n = dayNo(day), s = 0; const has = new Set(Object.keys(all).filter(d => Object.keys(all[d]).length).map(dayNo)); if (!has.has(n)) n--; while (has.has(n)) { s++; n--; } return s; }

/* ---------- sharing ---------- */
export async function send(b, text, url = location.origin + location.pathname + '?today=1') {
  const was = b.textContent, said = t => { b.textContent = t; setTimeout(() => { b.textContent = was; }, 2200); };
  if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text, url }); } catch { /* closed the sheet */ } return; }
  try { await navigator.clipboard.writeText(text + ' ' + url); said('Copied'); } catch { said('Could not copy'); }
}
/* ---------- when something does not load ---------- */
export function fail(stage, what) {
  const p = document.createElement('div'); p.className = 'pl oops'; p.setAttribute('role', 'alert'); p.innerHTML = '<h2></h2><p>Check your connection, then try again. Nothing you did caused this.</p><div class="row"><button class="go" type="button">Try again</button></div>';
  p.querySelector('h2').textContent = what + ' did not load.'; p.querySelector('button').onclick = () => location.reload(); stage.append(p); return p;
}

const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; if (t === 'button') e.type = 'button'; return e; };
const seen = e => { if (!e) return false; const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && r.width > 0 && r.height > 0; };
export function mount(o) {
  const stage = document.querySelector(o.stage), K = keep(o.slug), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; if (!stage) return null;
  const host = stage === document.documentElement ? document.body : stage, ask = new URL(performance.getEntriesByType('navigation')[0]?.name || location.href).searchParams.get('today') || new URLSearchParams(location.search).get('today'), first = !K.get('visits', 0), back = !first && o.back ? o.back() : ''; K.set('visits', K.get('visits', 0) + 1); K.set('last', today());
  /* ----- the button ----- */
  const b = el('button', 'gd ' + (o.cls || '')); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.2 9a2.9 2.9 0 1 1 4.3 2.6c-1 .6-1.5 1.2-1.5 2.4M12 17.6v.1"/></svg><span>Guide</span>'; b.title = 'Guide (?)'; b.setAttribute('aria-expanded', 'false');
  const seat = () => { if (o.corner && innerWidth <= 640) { b.classList.add('corner'); return host.append(b); } const fs = o.into ? null : stage.querySelector('.fs'); if (fs) fs.before(b); else document.querySelector(o.into || o.stage).append(b); }; if (o.into || stage.querySelector('.fs')) seat(); else addEventListener('load', seat, { once: true });
  /* ----- the panel ----- */
  const box = el('section', 'pl guide'); box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Guide'); host.append(box);
  const shut = quiet => { if (box.hidden) return; box.hidden = true; b.setAttribute('aria-expanded', 'false'); if (!quiet) b.focus({ preventScroll: true }); };
  const play = () => { shut(true); hush(); o.daily.run(today()); };
  function open() {
    hush(); const r = o.daily && result(o.slug); box.hidden = false; b.setAttribute('aria-expanded', 'true'); box.replaceChildren();
    const top = el('div', 'gtop'), x = el('button', 'x', '×'); x.setAttribute('aria-label', 'Close'); x.onclick = () => shut(); top.append(el('h2', '', o.name), x); box.append(top, el('p', '', o.about));
    if (o.daily) { const d = el('div', 'day'), t = el('div'), n = streak(); t.append(el('small', '', 'Today\u2019s challenge' + (n > 1 ? `, ${n} days in a row` : '')), el('b', '', r ? r.text[0].toUpperCase() + r.text.slice(1) : o.daily.ask)); d.append(t); const g = el('button', r ? '' : 'go', r ? 'Share' : 'Play'); g.onclick = () => (r ? send(g, line(r)) : play()); d.append(g); if (r) { const a = el('button', '', 'Again'); a.onclick = play; d.append(a); } box.append(d); }
    const why = document.querySelector('#story p')?.textContent; if (why) { const d = el('details', 'whyme'); d.append(el('summary', '', 'Why I made this'), el('p', '', why)); box.append(d); }
    const more = el('div', 'more-to'); if (o.tour) { const t = el('button', '', 'Take the tour'); t.onclick = () => { shut(true); tour(); }; more.append(t); } if (o.facts) { const t = el('button', '', 'What the record shows'); t.onclick = () => { shut(true); const go = () => document.getElementById('shows')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); if (document.fullscreenElement) { document.addEventListener('fullscreenchange', () => setTimeout(go, 80), { once: true }); document.exitFullscreen(); } else { dispatchEvent(new Event('full:exit')); setTimeout(go, 60); } }; more.append(t); } for (const g of o.games || []) { const t = el('button', '', g[0]); t.onclick = () => { shut(true); g[1](); }; more.append(t); } box.append(more);
    if (o.keys && matchMedia('(hover: hover)').matches) { const dl = el('dl', 'keys'); for (const [k, v] of [...o.keys, ['F', 'Full screen'], ['?', 'This guide']]) { const d = el('div'); d.append(el('dt', '', k), el('dd', '', v)); dl.append(d); } box.append(dl); }
    const f = el('p', 'kept'), c = el('button', '', 'Clear it'); f.append(el('small', '', 'Progress is saved in this browser and sent nowhere. '), c); c.onclick = () => { if (c.dataset.sure) { clearAll(); c.textContent = 'Cleared'; c.disabled = true; setTimeout(() => location.reload(), 500); } else { c.dataset.sure = 1; c.textContent = 'Clear everything, in every project?'; } }; box.append(f); (box.querySelector('.go') || x).focus({ preventScroll: true });
  }
  const line = r => `${o.name}, ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}: ${r.text}. Your turn:`;
  b.onclick = () => (box.hidden ? open() : shut());
  /* ----- the tour: a ring of light moves from one control to the next ----- */
  let T = null;
  function tour() {
    hush(); const hb = host.getBoundingClientRect(), steps = o.tour.filter(([q]) => { const t = document.querySelector(q); return seen(t) && (host === document.body || t.getBoundingClientRect().top < hb.bottom - 20); }); if (!steps.length) return; const ring = el('div', 'ring'), card = el('section', 'pl tour'); card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Tour'); host.append(ring, card); let i = 0;
    const y0 = scrollY, end = () => { if (Math.abs(scrollY - y0) > 40) scrollTo({ top: y0, behavior: 'instant' }); ring.remove(); card.remove(); removeEventListener('resize', put); T = null; b.focus({ preventScroll: true }); };
    const put = () => {
      const t = document.querySelector(steps[i][0]), s = host === document.body ? { left: 0, top: 0, width: innerWidth, height: innerHeight } : host.getBoundingClientRect(), r = t.getBoundingClientRect(), p = 8, W = card.offsetWidth, H = card.offsetHeight, lo = Math.max(0, (host === document.body ? 0 : Math.max(0, document.querySelector('header.site')?.getBoundingClientRect().bottom || 0)) - s.top), hi = Math.min(s.height, innerHeight - s.top);   // the part of the stage that is on screen
      let L = r.left - s.left - p, U = r.top - s.top - p, w = r.width + p * 2, h = r.height + p * 2; L = Math.max(4, L); U = Math.max(4, U); w = Math.min(w, s.width - L - 4); h = Math.min(h, s.height - U - 4);
      ring.style.cssText = `left:${L}px;top:${U}px;width:${w}px;height:${h}px;border-radius:${Math.min(26, h / 2)}px`;
      let x = Math.max(12, Math.min(s.width - W - 12, L + w / 2 - W / 2)), y = U + h + 14; if (y + H > hi - 10) y = U - H - 14; if (y < lo + 10) { y = Math.max(lo + 10, Math.min(hi - H - 10, U + h / 2 - H / 2)); x = L + w + 14 + W < s.width ? L + w + 14 : L - W - 14 > 0 ? L - W - 14 : x; if (x > L - W && x < L + w && w > s.width * .6) y = hi - H - 14; }
      card.style.left = x + 'px'; card.style.top = y + 'px';
    };
    const go = n => { if (n < 0) return; if (n >= steps.length) return end(); i = n; const [q, h, p] = steps[i]; document.querySelector(q).scrollIntoView?.({ block: 'nearest', inline: 'center', behavior: 'instant' });
      card.replaceChildren(el('small', '', `${i + 1} of ${steps.length}`), el('h2', '', h), el('p', '', p)); const row = el('div', 'row'), s = el('button', '', i ? 'Back' : 'Skip'), g = el('button', 'go', i === steps.length - 1 ? 'Got it' : 'Next'); s.onclick = () => (i ? go(i - 1) : end()); g.onclick = () => go(i + 1); row.append(s, g); card.append(row); put(); g.focus({ preventScroll: true }); };
    addEventListener('resize', put); T = { end, go: d => go(i + d) }; go(0);
  }
  /* ----- one quiet line: a tour the first time, today's challenge after that ----- */
  let N = null, timer = 0; const hush = () => { clearTimeout(timer); N?.remove(); N = null; };
  function nudge(text, label, run) { N = el('div', 'nudge'); N.setAttribute('role', 'status'); const y = el('button', 'go', label), n = el('button', 'x', '×'); n.setAttribute('aria-label', 'Not now'); y.onclick = () => { hush(); run(); }; n.onclick = hush; N.append(el('span', '', text), y, n); host.append(N); const wait = () => { timer = setTimeout(() => (N && N.matches(':hover, :focus-within') ? wait() : hush()), 20000); }; wait(); }
  document.addEventListener('keydown', e => {
    if (T) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); T.end(); } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); T.go(e.key === 'ArrowRight' ? 1 : -1); } return; }
    if (e.key === 'Escape' && !box.hidden) { e.preventDefault(); e.stopPropagation(); return shut(); }
    if (e.key === '?' && !e.target.closest?.('input:not([type=range]), textarea, select')) { e.preventDefault(); box.hidden ? open() : shut(); }
  }, true);
  if (ask && o.daily) setTimeout(play, 60);
  else setTimeout(() => {
    if (!box.hidden || T || document.querySelector('.pl:not([hidden])')) return;
    if (first && o.tour) nudge('First time here?', 'Show me around', tour);
    else if (o.daily && !result(o.slug) && K.get('nudged') !== today()) { K.set('nudged', today()); nudge((back ? back + ' ' : '') + o.daily.ask, 'Play today\u2019s', play); }
    else if (back) nudge(back, o.backLabel || 'Show me', o.onBack || open);
  }, 2600);
  return { open, tour, play, line, get kept() { return K; }, share: (b, text) => send(b, line({ text })) };
}
