// The fewest lives that reach from one birthday back to somebody. Two people are linked if they were both alive for ten years or more: they could have met.
export const MEET = 10;
export const overlap = (a, b) => Math.min(a.e, b.e) - Math.max(a.b, b.b);
/* steps(y): how few people it takes to reach `to` from someone born in year y. Going back as far as you can at each link is never worse, so this is exact. */
export function plan(list, to) {
  const L = list.filter(p => p.b < 1941).sort((a, b) => a.b - b.b), min = new Map(), best = []; // best[i]: among people i.. sorted by death, fewest steps
  /* work outward from the target: level 0 can meet them directly, level 1 can meet a level 0 person born earlier, and so on */
  let reach = to.e - MEET; const levels = [reach]; for (let k = 0; k < 90; k++) { let far = reach; for (const p of L) if (p.b <= reach && p.e - MEET > far) far = p.e - MEET; if (far <= reach) break; reach = far; levels.push(reach); } void min; void best;
  return y => { const i = levels.findIndex(r => y <= r); return i < 0 ? Infinity : i; };
}
/* one shortest chain, by way of the best-known people unless told to shuffle */
export function chain(list, from, to, rnd) {
  const steps = plan(list, to), out = []; let y = from, n = steps(y); if (n === Infinity) return null;
  while (n > 0) { const c = list.filter(p => p !== to && p.e >= y + MEET && p.b < y && steps(p.b) === n - 1 && !out.includes(p)); if (!c.length) return null; c.sort((a, b) => b.fame - a.fame); const p = rnd ? c[Math.floor(rnd() * rnd() * Math.min(c.length, 40))] : c[0]; out.push(p); y = p.b; n--; }
  out.push(to); return out;
}
export const when = y => (y < 0 ? `${-y} BC` : y < 500 ? `AD ${y}` : `${y}`); export const dates = p => (p.b < 0 && p.e < 0 ? `${-p.b} to ${-p.e} BC` : p.b < 0 ? `${-p.b} BC to AD ${p.e}` : p.b < 500 ? `AD ${p.b} to ${p.e}` : `${p.b} to ${p.e}`);
export const read = d => d.people.map(([name, b, e, j, fame, l]) => ({ name, b, e, job: d.jobs[j], field: d.fields[j], fame, land: d.lands[l] || '' }));
