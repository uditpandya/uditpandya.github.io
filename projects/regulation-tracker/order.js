// Which came first? Five laws, tapped in the order they took effect. Only laws with a background note are used, one per year.
export const pool = (items, day) => items.filter(r => r.ctx && !r.gap && r.t.length < 78).map(r => ({ r, d: r.e.find(e => e.d && (e.k === 'effective' || e.k === 'applies'))?.d })).filter(o => o.d && o.d <= day);
export function five(all, rand, shuffle) { const out = []; for (const o of shuffle(all, rand)) if (!out.some(p => p.d.slice(0, 4) === o.d.slice(0, 4))) { out.push(o); if (out.length === 5) break; } return out; }
// Every pair in the right order counts: 10 pairs, so 0 to 100.
export const score = ds => { let ok = 0, n = 0; for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) { n++; ok += ds[i] < ds[j]; } return Math.round(100 * ok / n); };
export function setup({ stage, items, day, esc, nice, open, Play, slug, guide }) {
  const box = document.createElement('section'); box.className = 'pl ord'; box.hidden = true; box.setAttribute('aria-label', 'Which came first?'); stage.append(box); const all = pool(items, day);
  const shut = () => { box.hidden = true; }; box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); shut(); } });
  return function start(daily) {
    const rand = daily ? Play.rng('order' + daily) : Math.random, set = five([...all].sort((a, b) => a.r.id < b.r.id ? -1 : 1), rand, Play.shuffle), pick = []; box.hidden = false;
    box.innerHTML = `<div class="top"><div><small>${daily ? 'Today\u2019s challenge' : 'Five laws'}</small><h2>Which came first?</h2></div><button class="x" type="button" aria-label="Close">×</button></div><p>Tap them in the order they took effect, oldest first.</p><ol>${set.map((o, i) => `<li><button type="button" data-i="${i}"><i></i><span><b>${esc(o.r.t)}</b><small>${esc(o.r.w)}</small></span><em></em></button></li>`).join('')}</ol><div class="row"><small></small><button class="go" type="button" disabled>Check</button></div>`;
    const bs = [...box.querySelectorAll('li button')], go = box.querySelector('.go'), mark = () => { bs.forEach((b, i) => { const n = pick.indexOf(i); b.querySelector('i').textContent = n < 0 ? '' : n + 1; b.setAttribute('aria-pressed', n >= 0); }); go.disabled = pick.length < 5; };
    bs.forEach((b, i) => b.onclick = () => { const k = pick.indexOf(i); k < 0 ? pick.push(i) : pick.splice(k, 1); mark(); }); box.querySelector('.x').onclick = shut; bs[0].focus({ preventScroll: true });
    go.onclick = () => {
      const right = [...set.keys()].sort((a, b) => set[a].d < set[b].d ? -1 : 1), pc = score(pick.map(i => set[i].d)), ol = box.querySelector('ol'); right.forEach((i, n) => { const b = bs[i]; b.querySelector('i').textContent = n + 1; b.querySelector('em').textContent = set[i].d.slice(0, 4); b.classList.add(pick[n] === i ? 'ok' : 'no'); b.onclick = () => { shut(); open(set[i].r); }; ol.append(b.parentElement); });
      const n = right.filter((i, k) => pick[k] === i).length, text = n === 5 ? 'put five laws in order, all right' : `put five laws in order, ${n} in the right place`; if (daily) Play.done(slug, { score: pc, text });
      box.querySelector('h2').textContent = n === 5 ? 'All five.' : pc >= 80 ? 'Nearly.' : pc >= 50 ? 'Some of it.' : 'Not this time.'; box.querySelector('p').textContent = `${n} of 5 in the right place. Tap a law to read about it.`;
      const row = box.querySelector('.row'), s = document.createElement('button'), a = document.createElement('button'); s.type = a.type = 'button'; s.textContent = 'Share'; s.onclick = () => guide().share(s, text); a.textContent = 'Five more'; a.className = 'go'; a.onclick = () => start(); row.replaceChildren(...(daily ? [s] : []), a); a.focus({ preventScroll: true });
    };
  };
}
