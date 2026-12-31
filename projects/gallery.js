// The Projects gallery: filter by topic, find by word, switch between gallery and list.
// The cards are plain HTML written by tools/build_projects.py, so the page reads the same with this file missing.
// Every choice lives in the address (?topic=health&q=fines&view=list), so it can be shared. Today's results come from play.js and stay in this browser.
import { result, streak, send, clearAll, days } from "/assets/play.js?v=4";

const box = document.getElementById("gallery"), tools = document.getElementById("tools");
const cards = [...document.querySelectorAll("#gal .proj")], chips = [...document.querySelectorAll("#tabs .chip")], views = [...tools.querySelectorAll("[data-view]")];
const find = document.getElementById("find"), status = document.getElementById("status"), empty = document.getElementById("empty");
const phone = matchMedia("(max-width: 960px)"), calm = matchMedia("(prefers-reduced-motion: reduce)");

const url = new URL(location.href);
const S = {
  topic: chips.some(c => c.dataset.topic === url.searchParams.get("topic")) ? url.searchParams.get("topic") : "",
  q: url.searchParams.get("q") || "",
  view: ["grid", "list"].includes(url.searchParams.get("view")) ? url.searchParams.get("view") : "",   // "" follows the screen
};

const view = () => S.view || (phone.matches ? "list" : "grid");
const words = () => S.q.toLowerCase().split(/\s+/).filter(Boolean);
const fits = c => (!S.topic || c.dataset.topics.split(" ").includes(S.topic)) && words().every(w => c.dataset.find.includes(w));

function paint() {
  let n = 0;
  for (const c of cards) { const on = fits(c); c.hidden = !on; n += on; }
  for (const c of chips) c.setAttribute("aria-pressed", c.dataset.topic === S.topic);
  for (const x of document.querySelectorAll("#today li, #now-list > li")) x.hidden = !!S.topic && !x.dataset.topics.split(" ").includes(S.topic);
  for (const id of ["now", "today"]) { const b = document.getElementById(id), l = [...b.querySelectorAll("li")]; b.hidden = !l.some(x => !x.hidden); }
  for (const b of views) b.setAttribute("aria-pressed", b.dataset.view === view());
  box.dataset.view = view();
  if (find.value !== S.q) find.value = S.q;
  empty.hidden = n > 0;
  status.textContent = n === cards.length || !n ? "" : `Showing ${n} of ${cards.length} projects`;
}

function keep() {
  const u = new URL(location.href);
  for (const [k, v] of Object.entries(S)) v ? u.searchParams.set(k, v) : u.searchParams.delete(k);
  history.replaceState(null, "", u);
}

// Change something, then let the cards move to their new places instead of jumping.
function change(set) {
  const go = () => { set(); paint(); keep(); };
  if (!document.startViewTransition || calm.matches) return go();
  const name = () => { for (const c of cards) c.style.viewTransitionName = c.hidden ? "" : "card-" + c.id; };
  name();
  document.startViewTransition(() => { go(); name(); }).finished.finally(() => { for (const c of cards) c.style.viewTransitionName = ""; });
}

for (const c of chips) c.addEventListener("click", () => change(() => { S.topic = c.dataset.topic; const t = document.getElementById("tabs"), y = t.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(t).top) || 0); if (scrollY > y) scrollTo({ top: y, behavior: "instant" }); c.scrollIntoView({ block: "nearest", inline: "center" }); }));
for (const b of views) b.addEventListener("click", () => change(() => { S.view = b.dataset.view; }));
find.addEventListener("input", () => { S.q = find.value.trim() ? find.value : ""; paint(); keep(); });
find.addEventListener("keydown", e => { if (e.key === "Escape" && find.value) { e.preventDefault(); change(() => { S.q = ""; }); } });
document.getElementById("reset").addEventListener("click", () => { change(() => { S.topic = ""; S.q = ""; }); find.focus(); });
phone.addEventListener("change", paint);

tools.hidden = document.getElementById("tabs").hidden = false;
paint();
// Today: tick off what is done, and offer to share it once something is.
const tiles = [...document.querySelectorAll("#today li")];
function tally() {
  let n = 0, sum = 0; const lines = [];
  for (const t of tiles) { const r = result(t.dataset.slug), em = t.querySelector("em"), a = t.querySelector("a"); t.classList.toggle("done", !!r); em.dataset.ask ??= em.textContent; em.textContent = r ? r.text[0].toUpperCase() + r.text.slice(1) : em.dataset.ask; a.setAttribute("aria-label", `${t.dataset.title}. ${r ? "Done. " : ""}${em.textContent}`); if (r) { n++; sum += r.score; lines.push(`${t.dataset.title}: ${r.score}`); } }
  const s = streak(), p = document.getElementById("today-p"); if (n) p.textContent = `${n === tiles.length ? "All " + n + " done" : `${n} of ${tiles.length} done`}, ${Math.round(sum / n)} out of 100 on average.${s > 1 ? ` ${s} days in a row.` : ""}`; else if (s) p.textContent = `${s === 1 ? "You played yesterday" : `${s} days in a row so far`}. Any one of these keeps it going.`;
  document.getElementById("today-share").hidden = !n; document.getElementById("today-note").hidden = !Object.keys(days()).length;
  document.getElementById("today-share").onclick = e => send(e.target, `My ${new Date().toLocaleDateString("en-US", { month: "long", day: "numeric" })}: ${n} of ${tiles.length} challenges. ${lines.join(", ")}.`, location.origin + "/projects/");
}
document.getElementById("today-clear").onclick = e => { if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = "Clear progress in every project?"; return; } clearAll(); location.reload(); };
tally(); addEventListener("pageshow", tally); addEventListener("storage", tally);
/* ---------- right now: a scoreboard for each project with live data ---------- */
const DAY = 864e5, nice = (d, o = { month: "short", day: "numeric" }) => new Date(d).toLocaleDateString("en-US", { timeZone: "UTC", ...o }), num = n => n.toLocaleString("en-US"), here = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const ago = iso => { const n = Math.round((here() - Date.parse(iso)) / DAY); return n <= 0 ? "Updated today" : n === 1 ? "Updated yesterday" : `Updated ${nice(iso)}`; };
export function boards(N, today = here()) {
  const out = [], pair = (n, k) => n.slice(-4 * (k + 1), n.length - 4 * k).reduce((a, b) => a + b, 0), span = end => `to ${nice(end)}`;
  const t = Date.parse(N.sun.read) + DAY, F = N.sun.flares.map(([m, c]) => [m * 6e4, c]), A = F.filter(f => f[0] >= t - 30 * DAY), B = F.filter(f => f[0] < t - 30 * DAY && f[0] >= t - 60 * DAY), last = F.at(-1);
  const big = N.laws.dates.filter(([d]) => Date.parse(d) >= today), near = big.filter(([d]) => Date.parse(d) - today <= 30 * DAY), D = near.length ? near.reduce((a, b) => (b[1] > a[1] ? b : a)) : big[0];
  if (D) { const n = Math.round((Date.parse(D[0]) - today) / DAY); out.push({ slug: "regulation-tracker", topics: "ai privacy-security", read: N.laws.read, when: n === 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`, hot: true, title: `Landing ${nice(D[0], { month: "long", day: "numeric" })}`, rows: [[D[1] === 1 ? "Law or rule" : "Laws and rules", D[1]], [D[3] === 1 ? "Place" : "Places", D[3]]], foot: D[3] > 1 ? `${D[3] > 2 ? "Most in " : ""}${D[2].join(" and ")}` : D[2][0], stat: `${D[1]} land${D[1] === 1 ? "s" : ""} ${nice(D[0])}`, lead: 0, url: "/projects/regulation-tracker/" }); }
  out.push({ slug: "solar-flare-tracker", topics: "science", read: N.sun.read, when: "30 days", title: "Big solar flares", rows: [["Last 30 days", A.length], ["30 days before", B.length]], foot: last ? `Latest: ${last[1]} on ${nice(last[0])}` : "", stat: `${A.length} big flare${A.length === 1 ? "" : "s"} in 30 days`, url: "/projects/solar-flare-tracker/" });
  for (const [k, title, stat, ask] of [["ransomware", "Ransomware claims", "claims", "ransomware"], ["exploited", "Flaws under attack", "", ""]]) { const L = N[k], a = pair(L.n, 0), b = pair(L.n, 1); out.push({ slug: "incident-monitor", topics: "privacy-security ai", read: L.read, when: span(L.end), title, rows: [["Last 4 weeks", a], ["4 weeks before", b]], foot: b ? `${a >= b ? "Up" : "Down"} ${Math.round(Math.abs(a / b - 1) * 100)}%` : "", stat: stat ? `${num(a)} ${stat} in 4 weeks` : "", url: "/projects/incident-monitor/" }); }
  return out;
}
fetch(new URL("now.json", import.meta.url), { cache: "no-cache" }).then(r => (r.ok ? r.json() : Promise.reject(r.status))).then(N => {
  const list = document.getElementById("now-list");
  for (const b of boards(N)) {
    const li = el("li"), a = el("a", "board" + (b.hot ? " hot" : "")), top = el("span", "bt"), dl = el("span", "rows"), lead = b.lead ?? (b.rows[0][1] >= b.rows[1][1] ? 0 : 1); a.href = b.url; li.dataset.topics = b.topics;
    top.append(el("span", "fresh", ago(b.read)), el("span", "when", b.when)); b.rows.forEach(([k, n], i) => { const r = el("span", "row" + (i === lead ? " lead" : "")); r.append(el("span", "", k), document.createTextNode(" "), el("b", "", num(n))); dl.append(r); });
    a.append(top, el("strong", "", b.title), dl, el("span", "foot", b.foot)); li.append(a); list.append(li);
    const s = document.querySelector(`[data-stat="${b.slug}"]`); if (s && b.stat && !s.textContent) { s.textContent = b.stat; s.classList.add("live"); }
  }
  paint();
}).catch(() => { /* the page is whole without it */ });
/* a new set of challenges at midnight, on this reader's clock */
const left = () => { const p = document.getElementById("today-p"), d = new Date(), m = Math.ceil((new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d) / 6e4), h = Math.floor(m / 60); let s = document.getElementById("today-left"); if (!s) { s = el("span"); s.id = "today-left"; p.after(s); } s.textContent = `New ones in ${h ? `${h} h ` : ""}${m % 60} min`; };
left(); setInterval(left, 3e4);
window.__gallery = { S, cards, paint };
