// Where a rule stands on a given day, from its documents alone. Dates are YYYY-MM-DD strings.
function stageOn(rule, day) {
  let past = rule.e.filter(e => e.d <= day);
  if (!past.length) return null;
  // A new proposal after a final rule, under the same number, starts the climb again.
  const lastFinal = past.map(e => e.k).lastIndexOf('final');
  const again = past.findIndex((e, i) => lastFinal >= 0 && i > lastFinal && e.k === 'proposed' && e.d > past[lastFinal].d);
  if (again > 0) past = past.slice(again);
  const last = k => past.filter(e => k.includes(e.k)).pop();
  const start = past.find(e => e.k === 'proposed' || e.k === 'extended'), final = last(['final']), gone = last(['withdrawn']);
  const pts = [];
  const firstFinal = past.find(e => e.k === 'final');
  if (start && !(final && firstFinal.d < start.d)) pts.push([start.d, 0]);
  const comment = past.filter(e => e.k === 'proposed' || e.k === 'extended').map(e => e.c).filter(Boolean).sort().pop() || null;
  if (gone && gone === past[past.length - 1]) {
    if (final) pts.push([firstFinal.d, 2]);
    if (!final || gone.d > firstFinal.d) pts.push([gone.d, final ? 2 : start ? 1 : 0]);
    return { s: 'withdrawn', pts, comment, effect: null };
  }
  if (final) {
    if (comment && pts.length && comment > start.d && comment < firstFinal.d) pts.push([comment, 1]);
    const first = firstFinal;
    pts.push([first.d, 2]);
    const dated = past.filter(e => (e.k === 'final' || e.k === 'delayed') && e.f).pop();
    const effect = dated ? dated.f : null;
    if (effect && effect <= day) { pts.push([effect < first.d ? first.d : effect, 3]); return { s: 'effective', pts, comment, effect }; }
    return { s: 'final', pts, comment, effect };
  }
  if (!pts.length) return null; // only a date change so far; the rule itself predates the window
  if (comment && comment >= day) return { s: 'open', pts, comment, effect: null };
  if (comment && start) pts.push([comment < start.d ? start.d : comment, 1]);
  return { s: 'waiting', pts, comment, effect: null };
}
if (typeof module !== 'undefined') module.exports = { stageOn };
