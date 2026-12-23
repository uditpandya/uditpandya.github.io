// Public records since 2018 as a landscape, two years at a time: one row per record, one stack of tiles per week.
// The table underneath lists the records themselves.
import * as THREE from "../patient-simulator/vendor/three.min.js";

const C = { attacks: "#E5399F", privacy: "#8B5CF6", ai: "#2196F3" };
// part: the source is known to add recent events late, so the last weeks are drawn faint and not compared.
const LAYERS = [
  { id: "ransomware", set: "attacks", name: "Ransomware claims", unit: ["claim", "claims"], note: "Victims that criminal groups list on their own sites. They are claims, not confirmed attacks: some are repeated, recycled or false, and one group clearing a backlog can make a spike. Victim names are left out here on purpose." },
  { id: "breaches", set: "attacks", name: "Account breaches", unit: ["breach", "breaches"], note: "Breaches added to Have I Been Pwned, by the date they were added. The breach itself can be months or years older." },
  { id: "exploited", set: "attacks", name: "Flaws under active attack", unit: ["flaw", "flaws"], note: "Added to the US government's Known Exploited Vulnerabilities list. Better detection raises this count as well as more attacks." },
  { id: "filings", set: "attacks", name: "Material company incidents", unit: ["filing", "filings"], note: "US public companies' first filings under Item 1.05 of SEC Form 8-K, found by text search. The company itself decided the incident was material, so this is the strictest record here." },
  { id: "fines", set: "privacy", name: "GDPR fines", unit: ["fine", "fines"], part: 8, note: "Publicly known fines, by decision date. Many are published weeks later and some never are, so the faint weeks will still rise." },
  { id: "ai_incidents", set: "ai", name: "AI incidents", unit: ["incident", "incidents"], part: 26, note: "Harms or near harms in the AI Incident Database, by the date they happened. Volunteers add older events for months, so a falling line here means unfinished work, not safer AI." },
];
const $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const fmt = n => n.toLocaleString("en-US"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const sum = a => a.reduce((s, x) => s + (x || 0), 0);

const [D, R] = await Promise.all(["data.json", "records.json"].map(async f => (await fetch(new URL(f, import.meta.url), { cache: "no-cache" })).json()));
const T = 104, start = new Date(D.start + "T12:00:00"); let off = D.weeks - T;   // the window starts at week "off"
const day = (w, o = 0) => { const d = new Date(start); d.setDate(d.getDate() + (w + off) * 7 + o); return d; };
const dm = (d, y) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", ...(y ? { year: "numeric" } : {}) }), on = s => dm(new Date(s + "T12:00:00"), 1);
const weekOf = s => Math.floor(Math.round((new Date(s + "T12:00:00") - start) / 864e5) / 7);
const money = n => n >= 1e9 ? `${(n / 1e9).toFixed(1)} billion` : n >= 1e6 ? `${(n / 1e6).toFixed(1).replace(".0", "")} million` : n.toLocaleString("en-US");
const size = r => r[5] == null ? "" : r[0] === 0 ? `${money(r[5])} ${r[5] === 1 ? "claim" : "claims"}` : r[0] === 1 ? `${money(r[5])} accounts` : `€${money(r[5])}`;
LAYERS.forEach((l, i) => { Object.assign(l, D.layers[l.id], { on: true, all: D.layers[l.id].n, by: {} }); if (i) for (const r of R) if (r[0] === i) (l.by[weekOf(r[1])] ??= []).push(r); });
const slice = () => LAYERS.forEach(l => { l.n = l.all.slice(off, off + T); l.max = Math.max(1, ...l.n); });
const listed = (l, w) => l.id === "ransomware" ? l.items[w + off] || [] : (l.by[w + off] || []).filter(r => l.id !== "fines" || r[5] >= 1e6).sort((a, b) => (b[5] || 0) - (a[5] || 0)).map(r => ({ t: r[2], d: [size(r), r[3], l.id === "exploited" || l.id === "breaches" ? "" : r[6]].filter(Boolean).join(", "), u: r[7] }));
slice();
const count = (l, n) => n == null ? "Record not started yet" : `${fmt(n)} ${l.unit[n === 1 ? 0 : 1]}`;
let sel = T - 1;

const yearly = l => { const o = {}; l.all.forEach((n, w) => { if (n == null) return; const y = new Date(+start + (w * 7 + 3) * 864e5).getFullYear(); o[y] = (o[y] || 0) + n; }); return o; };
/* ---------- words and small charts: these work without 3D ---------- */
{
  const by = Object.fromEntries(LAYERS.map(l => [l.id, l])), pc = l => Math.round((sum(l.n.slice(52)) / sum(l.n.slice(0, 52)) - 1) * 100);
  const say = p => p > 1 ? `up ${p}%` : p < -1 ? `down ${-p}%` : "flat", f = $("finding");
  f.append("Ransomware claims are ", el("b", "", say(pc(by.ransomware))), " on the year before. GDPR fines are ", el("b", "", say(pc(by.fines))), " so far. Six public records, on one timeline, back to 2018.");
    for (const l of LAYERS) {
    const r = el("article", "row"), a = el("div"), b = el("div"), y1 = sum(l.n.slice(0, 52)), y2 = sum(l.n.slice(52)); r.style.setProperty("--c", C[l.set]);
    const p = pc(l); a.append(el("h3", "", l.name), el("p", "", l.note));
    b.append(el("p", "big", l.id === "ai_incidents" ? "Too early" : (p > 0 ? "+" : "") + p + "%"),
      el("p", "", `${fmt(y1)} in the first year, ${fmt(y2)} in the second`));
    const Y = Object.entries(yearly(l)), m = Math.max(...Y.map(y => y[1])), w = 190 / 9 - 2;
    b.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 190 64" preserveAspectRatio="none" role="img" aria-label="By year: ${Y.map(y => y.join(", ")).join("; ")}">${Y.map(([y, v]) => { const h = v ? Math.max(2, v / m * 62) : 1; return `<rect x="${(y - 2018) * 190 / 9}" y="${64 - h}" width="${w}" height="${h}" rx="2"><title>${y}: ${fmt(v)}</title></rect>`; }).join("")}</svg><small class="yrs"><span>2018</span><span>${Y.at(-1)[0]}</span></small>`);
    r.append(a, b); $("rows").append(r);
  }
}
function panel() {
  const box = $("week"); box.replaceChildren(el("h2", "", `Week of ${dm(day(sel), 1)}`), el("p", "", sel === T - 1 && off === D.weeks - T ? "The latest full week" : `To ${dm(day(sel, 6), 1)}`));
  const live = LAYERS.filter(l => l.on);
  if (!live.length) box.append(el("p", "", "Turn on an overlay to see its records."));
  for (const l of live) {
    const n = l.n[sel], s = el("section"), h = el("h3"), t = el("span"), items = listed(l, sel); s.style.setProperty("--c", C[l.set]);
    t.append(el("i"), l.name); h.append(t, el("span", "", n == null ? "No data" : fmt(n))); s.append(h);
    const li = i => { const e = el("li"); if (i.u) { const a = el("a", "", i.t); a.href = i.u; e.append(a); } else e.append(i.t); e.append(el("small", "", i.d)); return e; };
    if (items.length) {
      const u = el("ul"); u.append(...items.slice(0, 3).map(li)); s.append(u);
      if (items.length > 3) { const d = el("details"), v = el("ul"); d.append(el("summary", "", `Show ${items.length - 3} more`), v); v.append(...items.slice(3).map(li)); s.append(d); }
    }
    if (l.id === "fines" && n) s.append(el("small", "", items.length ? "Fines of €1 million or more are listed." : "None reached €1 million."));
    box.append(s);
  }
  $("scrub").value = sel; $("scrub").setAttribute("aria-valuetext", `Week of ${dm(day(sel), 1)}`); $("prev").disabled = sel === 0; $("next").disabled = sel === T - 1;
}
let redraw = () => {}, rebuild = () => {};
const asof = () => $("asof").textContent = `${dm(day(0), 1)} to ${dm(day(T - 1, 6), 1)}`;
asof();
const pick = w => { w = Math.max(0, Math.min(T - 1, w)); if (w !== sel) { sel = w; panel(); redraw(); } };
$("scrub").max = T - 1; $("scrub").addEventListener("input", e => pick(+e.target.value)); $("prev").onclick = () => pick(sel - 1); $("next").onclick = () => pick(sel + 1);
panel();

/* ---------- the landscape ---------- */
try { scene(); } catch (e) { console.warn("3D view unavailable; the rest of the page still works.", e); $("view").remove(); document.querySelector(".seg").remove(); }

function scene() {
  const view = $("view"), renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  view.prepend(renderer.domElement); renderer.domElement.setAttribute("aria-hidden", "true");
  const isLight = () => { const t = document.documentElement.dataset.theme; return t ? t === "light" : matchMedia("(prefers-color-scheme: light)").matches; };
  const PITCH = .15, X = w => (w - (T - 1) / 2) * PITCH, HIGH = 2.2, LV = 13, L = LAYERS.length;
  const height = (l, n) => !n ? 0 : l.max <= 6 ? n * .3 : n / l.max * HIGH;

  // one instance per tile: x, row, base height, own height; a floor tile keeps empty weeks visible
  const g = new THREE.InstancedBufferGeometry(), box = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0); g.index = box.index; g.attributes.position = box.attributes.position; g.attributes.normal = box.attributes.normal;
  function fill() {
  const a = [], c = [], f = [];
  LAYERS.forEach((l, r) => l.n.forEach((n, w) => {
    a.push(X(w), r, -.03, .03); c.push(0, 0, 0); f.push(w, 1);
    const h = height(l, n), step = l.max <= 6 ? .3 : HIGH / LV, faint = l.part && w + off >= D.weeks - l.part ? .4 : 0;
    for (let y = 0, k = 0; y < h - 1e-4; y += step, k++) { const q = new THREE.Color(C[l.set]).lerp(new THREE.Color("#ffffff"), .02 + .2 * (y / HIGH)); a.push(X(w), r, y, Math.min(step, h - y)); c.push(q.r, q.g, q.b); f.push(w, -faint); }
  }));
  g.dispose();
  g.setAttribute("aA", new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); g.setAttribute("aC", new THREE.InstancedBufferAttribute(new Float32Array(c), 3)); g.setAttribute("aF", new THREE.InstancedBufferAttribute(new Float32Array(f), 2)); g.instanceCount = g._maxInstanceCount = a.length / 4;
  }
  fill();
  const row = LAYERS.map(() => new THREE.Vector3()), U = { uRow: { value: row }, uSel: { value: sel }, uHov: { value: new THREE.Vector2(-9, -9) }, uIn: { value: still ? 1 : 0 }, uH: { value: 1 }, uGold: { value: new THREE.Color() }, uFloor: { value: new THREE.Color() }, uBg: { value: new THREE.Color() }, uLift: { value: .16 } };
  const head = `attribute vec4 aA; attribute vec3 aC; attribute vec2 aF; uniform vec3 uRow[${L}]; uniform float uSel,uIn,uH; uniform vec2 uHov; uniform vec3 uGold,uFloor,uBg; varying vec3 vC;
  vec3 place(vec3 p){ vec3 r=uRow[int(aA.y+.5)]; float isF=step(.5,aF.y); float s=clamp(uIn*2.2-aF.x/${T}.*1.2,0.,1.); s=1.-pow(1.-s,3.);
    float hot=1.-step(.5,abs(aF.x-uSel)); float hov=hot*0.+(1.-step(.5,abs(aF.x-uHov.x)))*(1.-step(.5,abs(aA.y-uHov.y)));
    vC=mix(mix(aC,uBg,max(-aF.y,0.)*1.1),uFloor,isF); vC=mix(vC,uGold,hot); vC=mix(vC,vec3(1.),hov*.45*(1.-isF));
    float k=mix(uH*s,1.,isF)*r.z; float gap=(1.-isF)*.022*min(1.,aA.w*8.);
    return vec3(aA.x+p.x*.122, r.x+aA.z*k+p.y*max(aA.w-gap,0.004)*k, r.y+p.z*.42*step(.02,r.z)); }`;
  const patch = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\n" + head).replace("#include <begin_vertex>", "vec3 transformed=place(position);"); };
  const mat = new THREE.MeshStandardMaterial({ roughness: .4, metalness: .1 });
  mat.onBeforeCompile = sh => { patch(sh); sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vC; uniform float uLift;").replace("#include <color_fragment>", "diffuseColor.rgb=vC;").replace("#include <emissivemap_fragment>", "totalEmissiveRadiance+=vC*uLift;"); };
  const dep = new THREE.MeshDepthMaterial(); dep.onBeforeCompile = patch;
  const mesh = new THREE.Mesh(g, mat); mesh.customDepthMaterial = dep; mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
  const sc = new THREE.Scene(), grp = new THREE.Group(); grp.add(mesh); sc.add(grp);
  const cam = new THREE.PerspectiveCamera(16, 1, 1, 120); cam.position.z = 50; cam.updateMatrixWorld();
  const key = new THREE.DirectionalLight("#fff", 2.2); key.position.set(-8, 16, 14); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.001; key.shadow.normalBias = .03; Object.assign(key.shadow.camera, { left: -13, right: 13, top: 11, bottom: -11, near: 1, far: 50 }); sc.add(key);

  let light;
  const theme = () => {
    light = isLight(); const e = new THREE.Scene(), add = (col, k, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    e.background = new THREE.Color(light ? "#c9ced8" : "#10131c"); add("#fff", light ? 4 : 7, 8, 3, 0, 7, 3); add("#2196F3", 3, 4, 6, -8, 0, 1); add("#E5399F", 3, 4, 5, 7, -3, -4);
    const pm = new THREE.PMREMGenerator(renderer); sc.environment = pm.fromScene(e, .04).texture; pm.dispose(); sc.environmentIntensity = light ? .8 : .6;
    U.uGold.value.set(light ? "#D08F0E" : "#E8A52E"); U.uFloor.value.set(light ? "#cfd4de" : "#1b2130"); U.uBg.value.set(light ? "#dfe3ea" : "#161a24"); U.uLift.value = light ? .06 : .2;
  };
  theme();

  const names = LAYERS.map(l => view.appendChild(el("span", "", l.name)));
  let ticks = []; const marks = () => { ticks.forEach(t => t.s.remove()); ticks = []; for (let w = 0; w < T; w++) { const m = day(w, 6); if (m.getDate() <= 7 && m.getMonth() % 3 === 0) { const s = view.appendChild(el("span", "tick", m.toLocaleDateString("en-US", { month: "short", ...(m.getMonth() === 0 || !ticks.length ? { year: "numeric" } : {}) }))); ticks.push({ s, w, major: m.getMonth() % 6 === 0 }); } } }; marks();
  const tip = view.appendChild(el("div", "tip"));

  let W, H, phone, mode = innerWidth < 720 ? 1 : 0, flat = mode, yaw = -.5, vis = LAYERS.map(() => 1), hov = null, raf = 0, last = 0;
  const v = new THREE.Vector3(), proj = (x, y, z) => { v.set(x, y, z).applyMatrix4(grp.matrixWorld).project(cam); return [(v.x * .5 + .5) * W, (.5 - v.y * .5) * H]; };
  function layout() {
    const e = flat * flat * (3 - 2 * flat), hs = phone ? .8 : .56; U.uH.value = 1 + (hs - 1) * e;
    const rowH = LAYERS.map(l => (l.max <= 6 ? l.max * .3 : HIGH) * hs + (phone ? .95 : .34)), total = sum(rowH.map((h, i) => h * vis[i])), sv = sum(vis);
    let y = total / 2, z = -(sv - 1) / 2 * 1.12;
    LAYERS.forEach((l, i) => { y -= rowH[i] * vis[i]; row[i].set(y * e, z * (1 - e), vis[i]); z += 1.12 * vis[i]; });
    grp.rotation.set(.62 * (1 - e), yaw * (1 - e), 0);
    const vh = 2 * 50 * Math.tan(8 * Math.PI / 180), vw = vh * cam.aspect, wide = T * PITCH;
    const kf = phone ? Math.min(vw / (wide + .8), (vh - .9) / (total + 1)) : Math.min(vw / (wide + 6.6), (vh - .8) / (total + .9)), kl = phone ? vw / (wide + 1.2) : Math.min(vw / (wide + 4.6), vh / 9.6);
    grp.scale.setScalar(kl + (kf - kl) * e); grp.position.set(phone ? 0 : (-1.75 + 4.35 * e) * vw / 24, (-.35 + .25 * e) * vh / 14, 0); grp.updateMatrixWorld();
    names.forEach((s, i) => {
      const p = phone ? proj(X(0) - .06, row[i].x + (l => l.max <= 6 ? l.max * .3 : HIGH)(LAYERS[i]) * U.uH.value * e, row[i].y) : e > .5 ? proj(X(0) - .25, row[i].x + .12, row[i].y) : proj(X(T - 1) + .3, row[i].x, row[i].y);
      if (!phone && e <= .5) p[0] = Math.min(p[0], W - s.offsetWidth - 8);
      s.style.transform = `translate(${p[0]}px,${p[1]}px) ` + (phone ? "translate(0,-120%)" : e > .5 ? "translate(-100%,-70%)" : "translate(0,-50%)"); s.style.opacity = vis[i] > .6 && !(phone && !mode) ? Math.min(1, Math.abs(e - .5) * 2.5) : 0;
    });
    ticks.forEach(t => { const p = proj(X(t.w), (-total / 2 - .16) * e, (sv / 2 * 1.12 + .12) * (1 - e)); const q = t.s.offsetWidth / 2 + 6; t.s.style.transform = `translate(${Math.max(q, Math.min(W - q, p[0]))}px,${p[1]}px) translate(-50%,0)`; t.s.style.opacity = phone && !t.major ? 0 : 1; });
  }
  function frame(now) {
    const dt = still ? 9 : Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; let busy = false;
    const ease = (x, to, k) => { if (Math.abs(to - x) < .002) return to; busy = true; return x + (to - x) * (1 - Math.exp(-dt * k)); };
    flat = ease(flat, mode, 6); vis = vis.map((x, i) => ease(x, LAYERS[i].on ? 1 : 0, 8)); U.uSel.value = sel; if (U.uIn.value < 1) { U.uIn.value = Math.min(1, U.uIn.value + dt / 1.5); busy = true; }
    layout(); renderer.render(sc, cam); raf = busy ? requestAnimationFrame(frame) : 0;
  }
  rebuild = () => { fill(); marks(); show(null); };
  redraw = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  new ResizeObserver(() => { W = view.clientWidth; H = view.clientHeight; phone = W < 640; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); redraw(); }).observe(view);

  // nearest stack to the pointer, measured on screen
  function hit(px, py) {
    let best = null, bd = 18;
    LAYERS.forEach((l, i) => { if (!l.on) return; for (let w = 0; w < T; w++) { const a = proj(X(w), row[i].x, row[i].y), h = height(l, l.n[w]) * U.uH.value, b = proj(X(w), row[i].x + h, row[i].y);
      const dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy, t = q ? Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / q)) : 0, d = Math.hypot(px - a[0] - dx * t, (py - a[1] - dy * t) * .8) - i * .02; if (d < bd) { bd = d; best = { i, w, x: b[0], y: b[1] }; } } });
    return best;
  }
  const show = h => { hov = h; U.uHov.value.set(h ? h.w : -9, h ? h.i : -9); tip.style.opacity = h ? 1 : 0; if (h) { tip.replaceChildren(el("b", "", count(LAYERS[h.i], LAYERS[h.i].n[h.w])), `${LAYERS[h.i].name}, week of ${dm(day(h.w), 1)}`); const tw = tip.offsetWidth, th = tip.offsetHeight; tip.style.transform = `translate(${Math.max(8, Math.min(W - tw - 8, h.x - tw / 2))}px,${h.y - th - 14 < 6 ? h.y + 18 : h.y - th - 14}px)`; } redraw(); };
  let drag = null; const cv = renderer.domElement, at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener("pointerdown", e => { drag = { x: e.clientX, y0: yaw, moved: false }; try { cv.setPointerCapture(e.pointerId); } catch {} });
  cv.addEventListener("pointermove", e => { if (drag) { const d = e.clientX - drag.x; if (Math.abs(d) > 5) drag.moved = true; if (drag.moved && !mode) { yaw = Math.max(-.95, Math.min(.35, drag.y0 + d * .004)); show(null); } } else show(hit(...at(e))); });
  cv.addEventListener("pointerup", e => { if (drag && !drag.moved) { const h = hit(...at(e)); if (h) { show(h); pick(h.w); } } drag = null; });
  cv.addEventListener("pointercancel", () => drag = null); cv.addEventListener("pointerleave", () => { if (!drag) show(null); });

  const seg = [$("land"), $("side")], press = () => seg.forEach((b, i) => b.setAttribute("aria-pressed", mode === i)); press();
  seg.forEach((b, i) => b.onclick = () => { mode = i; press(); show(null); });
  const re = () => { if (isLight() !== light) { theme(); redraw(); } }; matchMedia("(prefers-color-scheme: light)").addEventListener("change", re); new MutationObserver(re).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
}
for (const b of document.querySelectorAll(".chip")) b.onclick = () => { const on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", on); LAYERS.forEach(l => { if (l.set === b.dataset.set) l.on = on; }); panel(); redraw(); };

$("reset").onclick = () => { $("period").value = D.weeks - T; $("period").onchange(); };
{ // Two-year windows, newest first
  const p = $("period"), latest = D.weeks - T; p.append(new Option("Latest two years", latest));
  for (let y = +D.end.slice(0, 4) - 1; y >= 2018; y--) { const w = Math.ceil((new Date(y + "-01-01T12:00:00") - start) / 6048e5); if (w <= latest) p.append(new Option(`${y} and ${y + 1}`, w)); }
  p.onchange = () => { off = +p.value; sel = T - 1; slice(); asof(); $("reset").hidden = off === latest; rebuild(); panel(); redraw(); };
}

/* ---------- year by year ---------- */
{
  const ys = {}; LAYERS.forEach((l, i) => Object.entries(yearly(l)).forEach(([y, n]) => (ys[y] ??= [])[i] = n));
  const best = (i, y) => R.filter(r => r[0] === i && r[1].startsWith(y) && r[5] && !r[2].startsWith("Name withheld")).sort((a, b) => b[5] - a[5])[0];
  $("years").innerHTML = Object.keys(ys).sort().reverse().map(y => { const top = D.layers.ransomware.top[y], b = best(1, y), f = best(4, y), e = document.createElement("i"), x = t => (e.textContent = t, e.innerHTML);
    return `<tr><th scope="row">${y}${y === D.end.slice(0, 4) ? "<small>so far</small>" : ""}</th>${LAYERS.map((l, i) => `<td data-l="${l.name}">${ys[y][i] == null ? "Not started" : fmt(ys[y][i])}</td>`).join("")}<td data-l="Largest breach added">${b ? `${x(b[2])}<small>${size(b)}</small>` : "None"}</td><td data-l="Largest fine">${f ? `${x(f[2])}<small>${size(f)}</small>` : "None"}</td><td data-l="Busiest ransomware group">${top ? `${x(top[0])}<small>${fmt(top[1])} claims</small>` : "No data"}</td></tr>`; }).join("");
}

/* ---------- the records: filter, sort, read ---------- */
{
  const KIND = ["Ransomware group, by week", "Account breach", "Flaw under attack", "Company filing", "GDPR fine", "AI incident"], CAT = ["Group", "What was exposed", "Vendor", "State or country", "Country", "Kind of harm"];
  const PAGE = innerWidth < 900 ? 15 : 50, st = { kind: "", cat: "", year: "", min: 0, q: "", sort: 1, down: true, more: PAGE };
  const COLS = [[1, "Date", true], [0, "Record", false], [2, "Name", false], [5, "Size", true], [6, "Category", false]];
  R.forEach(r => r.low = `${r[2]} ${r[3]} ${r[6]}`.toLowerCase());
  const years = [...new Set(R.map(r => r[1].slice(0, 4)))]; $("ryear").append(...years.map(y => new Option(y, y)));
  $("rkind").append(...KIND.map((k, i) => new Option(k, i))); $("rsort").append(...COLS.map(c => new Option("Sort by " + c[1].toLowerCase(), c[0])));
  const SIZES = { 0: [10, 50, 100], 1: [1e5, 1e6, 1e7, 1e8], 4: [1e5, 1e6, 1e7, 1e8] };
  const kindChanged = () => {
    const k = st.kind, cats = {}; if (k !== "") R.forEach(r => { if (r[0] === +k && r[6]) cats[r[6]] = (cats[r[6]] || 0) + 1; });
    $("rcat").replaceChildren(new Option(k === "" ? "Pick a record type for categories" : `Any ${CAT[k].toLowerCase()}`, ""), ...Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([c, n]) => new Option(`${c} (${fmt(n)})`, c))); $("rcat").disabled = k === "";
    const s = SIZES[k]; $("rmin").replaceChildren(new Option("Any size", 0), ...(s || []).map(n => new Option(size([+k, , , , , n]) + " or more", n))); $("rmin").disabled = !s; st.cat = ""; st.min = 0;
  };
  // Sizes in different units cannot be ranked together, so sorting by size needs one record type.
  function table() {
    const hit = R.filter(r => (st.kind === "" || r[0] === +st.kind) && (!st.cat || r[6] === st.cat) && (!st.year || r[1].startsWith(st.year)) && (!st.min || r[5] >= st.min) && (!st.q || r.low.includes(st.q)));
    const canSize = SIZES[st.kind]; if (st.sort === 5 && !canSize) { st.sort = 1; st.down = true; }
    const k = st.sort, d = st.down ? -1 : 1, v = r => k === 0 ? KIND[r[0]] : typeof r[k] === "string" ? r[k].toLowerCase() : r[k];
    hit.sort((a, b) => { const x = v(a), y = v(b); return x === y || (x == null && y == null) ? (a[1] < b[1] ? 1 : a[1] > b[1] ? -1 : 0) : x == null || x === "" ? 1 : y == null || y === "" ? -1 : (x < y ? -1 : 1) * d; });
    $("rcount").textContent = `${fmt(hit.length)} ${hit.length === 1 ? "record" : "records"}`; $("rsort").value = k; [...$("rsort").options].find(o => o.value === "5").disabled = !canSize; $("rdir").textContent = st.down ? "Descending" : "Ascending";
    $("rcols").replaceChildren(...COLS.map(([i, name]) => { const th = el("th"), b = el("button", "", name); th.scope = "col"; th.setAttribute("aria-sort", k === i ? (st.down ? "descending" : "ascending") : "none"); b.dataset.k = i; b.disabled = i === 5 && !canSize; if (b.disabled) b.title = "Pick breaches, fines or ransomware to sort by size"; b.append(el("i", "", k === i ? (st.down ? " ↓" : " ↑") : "")); th.append(b); return th; }));
    $("records").replaceChildren(...hit.slice(0, st.more).map(r => { const tr = el("tr"), n = el("td"), kind = el("td"), dot = el("i"); kind.style.setProperty("--c", C[LAYERS[r[0]].set]); kind.append(dot, KIND[r[0]]);
      if (r[7]) { const a = el("a", "", r[2]); a.href = r[7]; n.append(a); } else n.append(r[2]); if (r[3]) n.append(el("small", "", r[3]));
      const cells = [el("td", "", on(r[1])), kind, n, el("td", "", size(r)), el("td", "", r[6])]; cells.forEach((c, i) => c.dataset.l = COLS[i][1]); tr.append(...cells); return tr; }));
    if (!hit.length) { const tr = el("tr"), td = el("td", "", "Nothing matches. Clear a filter."); td.colSpan = 5; tr.append(td); $("records").append(tr); }
    $("rmore").hidden = hit.length <= st.more; $("rmore").textContent = `Show ${Math.min(PAGE, hit.length - st.more)} more`; $("rclear").hidden = !(st.kind !== "" || st.year || st.q);
  }
  const set = (k, v) => { st[k] = v; if (k === "kind") kindChanged(); st.more = PAGE; table(); }, dir = k => COLS.find(c => c[0] === k)[2];
  $("rkind").onchange = e => set("kind", e.target.value); $("rcat").onchange = e => set("cat", e.target.value); $("ryear").onchange = e => set("year", e.target.value); $("rmin").onchange = e => set("min", +e.target.value); $("rq").oninput = e => set("q", e.target.value.trim().toLowerCase());
  $("rclear").onclick = () => { for (const i of ["rkind", "ryear", "rq"]) $(i).value = ""; Object.assign(st, { year: "", q: "" }); set("kind", ""); };
  $("rcols").onclick = e => { const b = e.target.closest("button"); if (!b) return; const k = +b.dataset.k; st.down = st.sort === k ? !st.down : dir(k); st.sort = k; table(); $("rcols").querySelector(`[data-k="${k}"]`).focus(); };
  $("rsort").onchange = e => { st.sort = +e.target.value; st.down = dir(st.sort); table(); }; $("rdir").onclick = () => { st.down = !st.down; table(); }; $("rmore").onclick = () => { st.more += PAGE; table(); };
  kindChanged(); table();
}
