// Where a law or rule stands on a given day, and its path up the stairs. Dates are YYYY-MM-DD strings.
// Heights: 0 proposed, 1 adopted, 2 in effect, and a small step up for each later phase.
function stateOn(item, day) {
  const steps = item.e.filter(e => e.d && e.k !== 'note'), past = steps.filter(e => e.d <= day);
  if (!past.length) return null;
  const last = past[past.length - 1].k, ended = last === 'withdrawn' || last === 'repealed', paused = last === 'paused';
  const settled = past.some(e => e.k !== 'proposed'), live = past.some(e => e.k === 'effective' || e.k === 'applies');
  const ahead = ended || paused || !settled ? [] : steps.filter(e => e.d > day);
  let y = 0, phases = 0;
  const place = e => {
    if (e.k === 'adopted') y = Math.max(y, 1);
    else if (e.k === 'effective' || e.k === 'applies') y = Math.max(y, 2 + Math.min(1, .2 * phases++));
    return { d: e.d, y, e };
  };
  const pts = past.map(place), next = ahead.map(place);
  const s = ended ? 'ended' : paused ? 'paused' : live ? (next.length ? 'phasing' : 'live') : settled ? 'adopted' : 'proposed';
  const comment = item.e.filter(e => e.c && e.d <= day && e.c >= day).map(e => e.c).sort().pop() || null;
  return { s, pts, next, comment };
}
if (typeof module !== 'undefined') module.exports = { stateOn };
