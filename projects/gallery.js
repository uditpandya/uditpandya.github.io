// The Projects gallery: filter by topic, find by word, switch between gallery and list.
// The cards are plain HTML written by tools/build_projects.py, so the page reads the same with this file missing.
// Every choice lives in the address (?topic=health&q=fines&view=list): shareable, and nothing is stored.

const box = document.getElementById("gallery"), tools = document.getElementById("tools");
const cards = [...document.querySelectorAll("#gal .proj")], chips = [...tools.querySelectorAll(".chip")], views = [...tools.querySelectorAll("[data-view]")];
const find = document.getElementById("find"), status = document.getElementById("status"), empty = document.getElementById("empty");
const phone = matchMedia("(max-width: 720px)"), calm = matchMedia("(prefers-reduced-motion: reduce)");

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

for (const c of chips) c.addEventListener("click", () => change(() => { S.topic = c.dataset.topic; }));
for (const b of views) b.addEventListener("click", () => change(() => { S.view = b.dataset.view; }));
find.addEventListener("input", () => { S.q = find.value.trim() ? find.value : ""; paint(); keep(); });
find.addEventListener("keydown", e => { if (e.key === "Escape" && find.value) { e.preventDefault(); change(() => { S.q = ""; }); } });
document.getElementById("reset").addEventListener("click", () => { change(() => { S.topic = ""; S.q = ""; }); find.focus(); });
phone.addEventListener("change", paint);

tools.hidden = false;
paint();
window.__gallery = { S, cards, paint };
