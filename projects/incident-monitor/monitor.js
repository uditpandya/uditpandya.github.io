// Six public records since 2018. First the plain summary, then the weeks as a landscape (two years at a time),
// then each record cut by who, where and what, then the records themselves.
import * as share from "../../assets/share.js";
import * as THREE from "../patient-simulator/vendor/three.min.js";

const C = { attacks: "#E5399F", privacy: "#8B5CF6", ai: "#2196F3" };
// what: one line for the summary. note: the longer reading. miss: what the record cannot see.
// part: the source is known to add recent events late, so the last weeks are drawn faint and not compared.
const LAYERS = [
  { id: "ransomware", set: "attacks", name: "Ransomware victims claimed", short: "Ransomware", unit: ["victim claimed", "victims claimed"],
    what: "Organisations that ransomware gangs named as victims on their own leak sites.",
    note: "Ransomware gangs lock or steal an organisation's files and demand money. To add pressure, they name the victim on a public site. This counts those names. They are the gangs' claims, not confirmed attacks: some are repeated, recycled or false, and one gang clearing a backlog can make a spike. Victim names are left out here on purpose.",
    miss: "Victims who paid quietly or were never posted. Nobody knows how many that is.", src: ["Ransomware.live", "https://www.ransomware.live/", "Totals by gang, sector and country only"] },
  { id: "breaches", set: "attacks", name: "Data breaches", short: "Data breaches", unit: ["breach", "breaches"],
    what: "Breaches where people's accounts leaked and were added to Have I Been Pwned, a public lookup service.",
    note: "When a company loses its users' account details and the stolen file surfaces, Have I Been Pwned loads it so people can check whether they are in it. This counts those breaches, by the date they were added. The breach itself can be months or years older.",
    miss: "Breaches that never surface as a file of accounts, which is most of them. Breaches reported only to a regulator, such as US health breaches, are not here.", src: ["Have I Been Pwned", "https://haveibeenpwned.com/", "CC BY 4.0. Spam lists, stealer logs and fabricated breaches are left out"] },
  { id: "exploited", set: "attacks", name: "Flaws used in attacks", short: "Flaws used in attacks", unit: ["flaw", "flaws"],
    what: "Software bugs that the US cyber agency confirmed attackers are using.",
    note: "Tens of thousands of software flaws are published every year. Only a small number are known to be used in real attacks. The US Cybersecurity and Infrastructure Security Agency (CISA) keeps the list of those, and federal agencies must fix them by a deadline. Better detection raises this count as well as more attacks.",
    miss: "Flaws attackers use that CISA has no evidence for yet.", src: ["CISA, Known Exploited Vulnerabilities", "https://www.cisa.gov/known-exploited-vulnerabilities-catalog", "Public domain"] },
  { id: "filings", set: "attacks", name: "Hacks reported to investors", short: "Hacks reported to investors", unit: ["report", "reports"],
    what: "US-listed companies telling investors that a cyber attack was serious for the business.",
    note: "Since December 18, 2023, a company listed on a US stock exchange must file a notice within four business days of deciding a cyber incident is material, meaning it matters to investors. This counts the first notice for each incident. The company itself makes the call, so this is the strictest record here.",
    miss: "Private companies, companies listed elsewhere, and every incident a company judged not material.", src: ["SEC EDGAR, Form 8-K Item 1.05", "https://efts.sec.gov/LATEST/search-index?q=%22Item%201.05%22&forms=8-K", "Public domain"] },
  { id: "fines", set: "privacy", name: "European privacy fines", short: "Privacy fines", unit: ["fine", "fines"], part: 8,
    what: "Fines under GDPR, Europe's privacy law, that became public.",
    note: "The General Data Protection Regulation (GDPR) lets regulators in Europe and the UK fine an organisation for misusing or failing to protect personal data. This counts fines that became public, by decision date. Many are published weeks later, so the faint weeks will still rise. A fine cut or cancelled on appeal changes here too.",
    miss: "Fines that are never published, and all privacy enforcement outside GDPR, including the United States.", src: ["enforcementtracker.com, provided by CMS", "https://www.enforcementtracker.com/", "CC BY-NC-SA 4.0. Names are shown only for fines of €1 million or more"] },
  { id: "ai_incidents", set: "ai", name: "AI incidents", short: "AI incidents", unit: ["incident", "incidents"], part: 26,
    what: "Reported cases where an AI system caused harm or nearly did.",
    note: "The AI Incident Database collects news reports of AI causing harm or coming close: a scam made with a cloned voice, a chatbot giving dangerous advice, a self-driving car crash. Editors review each one. This counts incidents by the date they happened. Volunteers add older events for months, so a falling line means unfinished work, not safer AI.",
    miss: "Anything nobody reported or the editors did not accept. Coverage leans to English-language news.", src: ["AI Incident Database", "https://incidentdatabase.ai/", "CC BY-SA 4.0. Kinds of harm come from its MIT risk classification"] },
];
const $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const fmt = n => n.toLocaleString("en-US"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const sum = a => a.reduce((s, x) => s + (x || 0), 0);

const [D, R] = await Promise.all(["data.json", "records.json"].map(async f => (await fetch(new URL(f, import.meta.url), { cache: "no-cache" })).json())).catch(async e => { (await import("/assets/play.js?v=3")).fail(document.querySelector(".dscene"), "The records"); throw e; });
const T = 104, start = new Date(D.start + "T12:00:00"); let off = D.weeks - T;   // the window starts at week "off"
const day = (w, o = 0) => { const d = new Date(start); d.setDate(d.getDate() + (w + off) * 7 + o); return d; };
const dm = (d, y) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", ...(y ? { year: "numeric" } : {}) }), on = s => dm(new Date(s + "T12:00:00"), 1);
const weekOf = s => Math.floor(Math.round((new Date(s + "T12:00:00") - start) / 864e5) / 7);
const money = n => n >= 1e9 ? `${(n / 1e9).toFixed(1)} billion` : n >= 1e6 ? `${(n / 1e6).toFixed(1).replace(".0", "")} million` : n.toLocaleString("en-US");
import("/assets/facts.js?v=1").then(m => m.show($("shows"), m.incidents(R)));
const size = r => r[4] == null ? "" : r[0] === 0 ? `${money(r[4])} ${r[4] === 1 ? "victim" : "victims"}` : r[0] === 1 ? `${money(r[4])} accounts` : `€${money(r[4])}`;
LAYERS.forEach((l, i) => { Object.assign(l, D.layers[l.id], { on: true, all: D.layers[l.id].n, by: {} }); if (i) for (const r of R) if (r[0] === i) (l.by[weekOf(r[1])] ??= []).push(r); });
const slice = () => LAYERS.forEach(l => { l.n = l.all.slice(off, off + T); l.max = Math.max(1, ...l.n); });
const listed = (l, w) => l.id === "ransomware" ? l.items[w + off] || [] : (l.by[w + off] || []).filter(r => l.id !== "fines" || r[4] >= 1e6).sort((a, b) => (b[4] || 0) - (a[4] || 0)).map(r => ({ t: r[2], d: [size(r), r[3], l.id === "fines" || l.id === "filings" ? r[5] : ""].filter(Boolean).join(", "), u: r[6] }));
slice();
const count = (l, n) => n == null ? "Record not started yet" : `${fmt(n)} ${l.unit[n === 1 ? 0 : 1]}`;
let sel = T - 1, state = null, dots = null; const FIRST = location.search, ASK = new URLSearchParams(location.search).get("ask");   // read before the address is first rewritten
 const iso = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-"), remember = () => state && share.write(state());

const yearly = l => { const o = {}; l.all.forEach((n, w) => { if (n == null) return; const y = new Date(+start + (w * 7 + 3) * 864e5).getFullYear(); o[y] = (o[y] || 0) + n; }); return o; };
/* ---------- the summary: six numbers in plain words. These work without 3D ---------- */
const by = Object.fromEntries(LAYERS.map(l => [l.id, l])), CUT = D.cuts || {}, YEAR = D.end.slice(0, 4);
// "The last 12 months" is the last 52 whole weeks, everywhere on the page.
const last = l => sum(l.all.slice(-52)), prev = l => sum(l.all.slice(-104, -52)), inYear = r => weekOf(r[1]) >= D.weeks - 52, before = r => { const w = weekOf(r[1]); return w >= D.weeks - 104 && w < D.weeks - 52; };
const recs = i => R.filter(r => r[0] === i), pc = (a, b) => b ? Math.round((a / b - 1) * 100) : null, pctOf = (a, b) => b ? Math.round(a / b * 100) : 0;
const say = p => p == null ? "new" : p > 1 ? `up ${p}%` : p < -1 ? `down ${-p}%` : "level", cap = s => s.replace(/^./, c => c.toUpperCase());
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const mid = a => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? (s[(n - 1) >> 1] + s[n >> 1]) / 2 : 0; };
const tally = (rows, k) => Object.entries(rows.reduce((o, r) => (r[k] && (o[r[k]] = (o[r[k]] || 0) + 1), o), {})).sort((a, b) => b[1] - a[1]);
let topic = () => {};
{
  $("upd").textContent = `Updated ${on(D.read)}. Records since 2018.${share.late(D.read)}`;
  const sec = (CUT.ransomware?.sectors || []).filter(s => s[2] >= 100).map(s => [s[0], pc(s[1], s[2])]).sort((a, b) => b[1] - a[1])[0], it = CUT.ai_incidents?.intent?.[YEAR], ran = CUT.exploited?.ransom;
  const extra = {
    ransomware: sec ? `Fastest-rising target: ${sec[0].toLowerCase()}, ${say(sec[1])}.` : "",
    breaches: `${cap(money(sum(recs(1).filter(inYear).map(r => r[4]))))} accounts were in them.`,
    exploited: ran ? `${fmt(ran[0])} of them were also used by ransomware gangs.` : "",
    filings: `${fmt(sum(by.filings.all))} since the rule began in December 2023.`,
    fines: `Worth €${money(sum(recs(4).filter(inYear).map(r => r[4] || 0)))}.`,
    ai_incidents: it && it[1] >= 20 ? `In ${YEAR}, ${pctOf(it[0], it[1])}% were a person misusing AI on purpose.` : "",
  };
  for (const l of LAYERS) {
    const a = last(l), b = prev(l), p = pc(a, b), t = el("button", "tile"); t.type = "button"; t.id = "tab-" + l.id; t.dataset.id = l.id; t.setAttribute("role", "tab"); t.setAttribute("aria-controls", "topic"); t.style.setProperty("--c", C[l.set]); t.onclick = () => topic(l.id);
    const Y = Object.entries(yearly(l)), m = Math.max(...Y.map(y => y[1])), w = 190 / 9 - 3;
    t.append(el("span", "nm", l.short), el("span", "big", fmt(a)), el("span", "chg", l.id === "ai_incidents" ? "still being added" : `${say(p)}${l.part ? " so far" : ""}`));
    t.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 190 34" preserveAspectRatio="none" aria-hidden="true">${Y.map(([y, v]) => { const hh = v ? Math.max(2, v / m * 34) : 1; return `<rect x="${(y - 2018) * 190 / 9}" y="${34 - hh}" width="${w}" height="${hh}" rx="1.5"${y === YEAR ? ' class="now"' : ""}/>`; }).join("")}</svg>`);
    l.extra = extra[l.id]; $("tiles").append(t);
  }
  // A few named facts from this year, so the counts have faces.
  const best = i => recs(i).filter(r => r[1].startsWith(YEAR) && r[4] && !r[2].startsWith("Name withheld")).sort((a, b) => b[4] - a[4])[0], top = D.layers.ransomware.top[YEAR], ven = tally(recs(2).filter(r => r[1].startsWith(YEAR)), 5)[0], bb = best(1), bf = best(4);
  const facts = [bb && ["Largest breach added", bb[2], size(bb), bb[6]], bf && ["Largest privacy fine", bf[2], `${size(bf)}, ${bf[5]}`, bf[6]], top && ["Busiest ransomware gang", top[0], `${fmt(top[1])} victims claimed`], ven && ["Vendor with the most flaws under attack", ven[0], `${fmt(ven[1])} flaws`]].filter(Boolean);
  if (facts.length) { const n = $("notable"); n.append(el("h3", "", `So far in ${YEAR}`)); const g = el("dl"); for (const [k, v, s, u] of facts) { const d = el("div"), dd = el("dd"); if (u) { const a = el("a", "", v); a.href = u; dd.append(a); } else dd.append(v); dd.append(el("small", "", s)); d.append(el("dt", "", k), dd); g.append(d); } n.append(g); }
}
function panel() {
  const box = $("week"); box.replaceChildren(el("h2", "", `Week of ${dm(day(sel), 1)}`), el("p", "", sel === T - 1 && off === D.weeks - T ? "The latest full week" : `To ${dm(day(sel, 6), 1)}`));
  const live = LAYERS.filter(l => l.on);
  if (!live.length) box.append(el("p", "", "Turn on an overlay to see its records."));
  for (const l of live) {
    const n = l.n[sel], s = el("section"), h = el("h3"), t = el("span"), items = listed(l, sel), late = l.part && sel + off >= D.weeks - l.part; s.style.setProperty("--c", C[l.set]);
    t.append(el("i"), l.name); h.append(t, el("span", "", n == null ? "Not started" : fmt(n))); s.append(h);
    const li = i => { const e = el("li"); if (i.u) { const a = el("a", "", i.t); a.href = i.u; e.append(a); } else e.append(i.t); e.append(el("small", "", i.d)); return e; };
    if (items.length) {
      const u = el("ul"); u.append(...items.slice(0, 3).map(li)); s.append(u);
      if (items.length > 3) { const d = el("details"), v = el("ul"); d.append(el("summary", "", `Show ${items.length - 3} more`), v); v.append(...items.slice(3).map(li)); s.append(d); }
    }
    if (n == null) s.append(el("small", "", "This record did not exist yet."));
    else if (late) s.append(el("small", "", n ? "More are usually added later." : "None published yet. These usually appear weeks later."));
    if (l.id === "fines" && n) s.append(el("small", "", items.length ? "Fines of €1 million or more are listed." : "None reached €1 million."));
    box.append(s);
  }
  relabel(); remember(); $("scrub").value = sel; $("scrub").setAttribute("aria-valuetext", `Week of ${dm(day(sel), 1)}`); $("prev").disabled = sel === 0; $("next").disabled = sel === T - 1;
}
let redraw = () => {}, rebuild = () => {}, relabel = () => {};
const asof = () => $("asof").textContent = `${dm(day(0), 1)} to ${dm(day(T - 1, 6), 1)}`;
asof();
const pick = w => { w = Math.max(0, Math.min(T - 1, w)); if (w !== sel) { sel = w; panel(); redraw(); } };
$("scrub").max = T - 1; $("scrub").addEventListener("input", e => pick(+e.target.value)); $("prev").onclick = () => pick(sel - 1); $("next").onclick = () => pick(sel + 1);
panel();

/* ---------- the landscape ---------- */
try { scene(); } catch (e) { console.warn("3D view unavailable; the rest of the page still works.", e); $("view").remove(); }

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

  const names = LAYERS.map(l => { const s = view.appendChild(el("span", "", l.short)); s.append(el("b")); return s; });
  relabel = () => names.forEach((s, i) => { const n = LAYERS[i].n[sel]; s.lastChild.textContent = n == null ? "" : fmt(n); }); relabel();
  let ticks = []; const marks = () => { ticks.forEach(t => t.s.remove()); ticks = []; for (let w = 0; w < T; w++) { const m = day(w, 6); if (m.getDate() <= 7 && m.getMonth() % 3 === 0) { const s = view.appendChild(el("span", "tick", m.toLocaleDateString("en-US", { month: "short", ...(m.getMonth() === 0 || !ticks.length ? { year: "numeric" } : {}) }))); ticks.push({ s, w, major: m.getMonth() % 6 === 0 }); } } }; marks();
  const tip = view.appendChild(el("div", "tip"));

  let W, H, phone, mode = 1, flat = 1, yaw = -.5, vis = LAYERS.map(() => 1), hov = null, raf = 0, last = 0;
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

  const re = () => { if (isLight() !== light) { theme(); redraw(); } }; matchMedia("(prefers-color-scheme: light)").addEventListener("change", re); new MutationObserver(re).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
}
for (const b of document.querySelectorAll(".chip")) b.onclick = () => { const on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", on); LAYERS.forEach(l => { if (l.set === b.dataset.set) l.on = on; }); panel(); redraw(); };

$("reset").onclick = () => { $("period").value = D.weeks - T; $("period").onchange(); };
{ // Two-year windows, newest first
  const p = $("period"), latest = D.weeks - T; p.append(new Option("Latest two years", latest));
  for (let y = +D.end.slice(0, 4) - 1; y >= 2018; y--) { const w = Math.ceil((new Date(y + "-01-01T12:00:00") - start) / 6048e5); if (w <= latest) p.append(new Option(`${y} and ${y + 1}`, w)); }
  p.onchange = () => { off = +p.value; sel = T - 1; slice(); asof(); $("reset").hidden = off === latest; rebuild(); panel(); redraw(); };
}

/* ---------- a closer look: one record at a time, cut by who, where and what. Worked out here, so it stays true each day ---------- */
let showKind = () => {}, topicId = "ransomware";
{
  const place = (() => { try { const n = new Intl.DisplayNames(["en"], { type: "region" }); return c => { try { return n.of(c) || c; } catch { return c; } }; } catch { return c => c; } })();
  // rows: [label, value, text shown, small text under it, link]
  const bars = (rows, wide) => { const m = Math.max(1, ...rows.map(r => Math.abs(r[1]))), long = rows.length > 6 && !/^\d{4}/.test(rows[0][0]); return rows.length ? `<ul class="bars${wide ? " wide" : ""}${long ? " short" : ""}">${rows.map(([k, v, t, s, u]) => `<li><span>${u ? `<a href="${esc(u)}">${esc(k)}</a>` : esc(k)}</span><i><b style="width:${Math.max(.8, Math.abs(v) / m * 100)}%"></b></i><em>${esc(t ?? fmt(v))}${s ? `<small>${esc(s)}</small>` : ""}</em></li>`).join("")}</ul>${long ? `<button type="button" class="all">Show all ${rows.length}</button>` : ""}` : `<p class="fine">Nothing to show yet.</p>`; };
  const list = rows => `<ol class="list">${rows.map(([t, d, u]) => `<li>${u ? `<a href="${esc(u)}">${esc(t)}</a>` : esc(t)}<small>${esc(d)}</small></li>`).join("")}</ol>`;
  const change = (x, y) => !y ? "new this year" : y < 20 || x > y * 4 ? `was ${fmt(y)}` : say(pc(x, y)), sg = n => (n > 0 ? "+" : "") + n + "%", mo = n => n < 1 ? "under 1 month" : `${+n.toFixed(1)} ${n === 1 ? "month" : "months"}`;
  const finding = (set, big, title, words, chart, note) => { const a = el("article", "show"); a.style.setProperty("--c", C[set]); a.append(el("p", "big", big), el("h4", "", title), el("p", "", words)); a.insertAdjacentHTML("beforeend", chart); a.append(el("p", "fine", note)); return a; };
  const ys = [...new Set(R.map(r => r[1].slice(0, 4)))].sort();
  const TOPIC = {
    ransomware({ c, a, b, stat, cut, find }) {
      const S = D.layers.ransomware.stress, rows = k => (c[k] || []).slice(0, 10).map(([n, x, y]) => [k === "countries" ? place(n) : n, x, fmt(x), change(x, y)]);
      stat(fmt(a), "victims claimed in the last 12 months"); stat(cap(say(pc(a, b))), "on the 12 months before");
      if (S) stat(fmt(S.groups[1]), `gangs active, against ${fmt(S.groups[0])} the year before`);
      if (c.peak) stat(fmt(c.peak[0]), `in the busiest week on record, ${on(c.peak[1])}`);
      if (c.sectors) cut("Sectors hit most", `Last 12 months, with the change on the year before. The sector is known for ${pctOf(c.known[0], c.known[2])}% of claims.`, bars(rows("sectors")));
      if (c.countries) cut("Countries hit most", `Last 12 months. The country is known for ${pctOf(c.known[1], c.known[2])}% of claims.`, bars(rows("countries")));
      if (c.groups) cut("Busiest gangs", "Last 12 months. Gangs rename and split often, so a new name is not always a new crew.", bars(rows("groups")));
      if (S) {
        const g = ([x, y]) => Math.round((y / x - 1) * 100), tests = [["Every claim", g(S.all)], ["Without repeat victims", g(S.norepeat)], ["Without bulk dumps", g(S.nodump)], ["Without either", g(S.both)], ["A typical week", g(S.median)]], lo = Math.min(...tests.map(t => t[1])), hi = Math.max(...tests.map(t => t[1])), rep = pctOf(S.all[1] - S.norepeat[1], S.all[1]);
        find(finding("attacks", sg(g(S.all)), lo > 5 ? "The rise in ransomware claims holds up" : lo > 0 ? "The rise in ransomware claims shrinks under testing" : "The change in ransomware claims does not hold up", `Gangs repeat themselves and post old victims in bulk, so the year-on-year change is tested five ways. It ranges from ${sg(lo)} to ${sg(hi)}. ${rep}% of the latest year's claims named a victim already claimed in the year before.`, bars(tests.map(([k, v]) => [k, v, sg(v)]), true), `A bulk dump is 50 or more claims by one gang in one week.${S.life ? ` The typical gang that has gone quiet lasted ${S.life < 1.5 ? "about a month" : `about ${Math.round(S.life)} months`}.` : ""}`));
      }
    },
    breaches({ c, now, a, stat, cut, find }) {
      const pw = c.exposed?.find(x => x[0] === "Passwords");
      stat(fmt(a), "breaches added in the last 12 months"); stat(cap(money(sum(now.map(r => r[4])))), "accounts in them"); stat(fmt(Math.round(mid(now.map(r => r[4])))), "accounts in the typical one");
      if (pw) stat(pctOf(pw[1], c.n[0]) + "%", "exposed passwords, last two years");
      cut("Biggest breaches added", "Last 12 months, by number of accounts.", bars(now.filter(r => !r[2].startsWith("Name withheld")).sort((x, y) => y[4] - x[4]).slice(0, 8).map(r => [r[2], r[4], money(r[4]), r[3].split(".")[0], r[6]]), true));
      if (c.exposed) cut("What was exposed", `Share of the ${fmt(c.n[0])} breaches added in the last two years. Email addresses are in nearly all of them, so they are not shown.`, bars(c.exposed.slice(0, 9).map(([k, x]) => [k, pctOf(x, c.n[0]), pctOf(x, c.n[0]) + "%"])));
      const lag = y => R.filter(r => r[0] === 1 && r[1].startsWith(y)).map(r => { const m = /Breached (\d{4})-(\d\d)/.exec(r[3]); return m && (y - m[1]) * 12 + +r[1].slice(5, 7) - m[2]; }).filter(x => x != null && x >= 0);
      const L = ys.map(y => [y, lag(y)]).filter(x => x[1].length >= 20).map(([y, v]) => [y, mid(v), v.length]), worst = [...L].sort((x, y) => y[1] - x[1])[0];
      if (L.length) find(finding("attacks", mo(L.at(-1)[1]), "How old a breach is when people can look themselves up", `That is the typical gap in ${L.at(-1)[0]} between a breach and the day it became searchable. In ${worst[0]} it was ${mo(worst[1])}.`, bars(L.map(([y, v]) => [y, v, mo(v)])), "Measured to the month, from the breach date to the day Have I Been Pwned added it. The gap also depends on what that service was given each year."));
    },
    exploited({ c, mine, now, a, b, stat, cut, find }) {
      const was = Object.fromEntries(tally(mine.filter(before), 5));
      stat(fmt(a), "flaws added in the last 12 months"); stat(cap(say(pc(a, b))), "on the 12 months before");
      if (c.ransom) stat(fmt(c.ransom[0]), "of them also used by ransomware gangs");
      stat(fmt(new Set(now.map(r => r[5])).size), "vendors affected");
      cut("Vendors with the most flaws under attack", "Last 12 months. A vendor with more products has more flaws to find, so this is not a ranking of who is careless.", bars(tally(now, 5).slice(0, 10).map(([k, x]) => [k, x, fmt(x), change(x, was[k])])));
      if (c.weak) cut("Kind of weakness", "Last 12 months, grouped from the standard weakness codes.", bars(c.weak.map(([k, x, y]) => [k, x, fmt(x), change(x, y)]), true));
      const cve = ys.map(y => { const v = mine.filter(r => r[1].startsWith(y)).map(r => y - (/CVE-(\d{4})/.exec(r[3])?.[1] ?? y)); return [y, v.length ? pctOf(v.filter(x => x >= 3).length, v.length) : 0, v.length]; }).filter(x => x[2] >= 50), k = cve.at(-1);
      if (k) find(finding("attacks", k[1] + "%", k[1] >= 25 ? "Old flaws are still being used" : "Most flaws under attack are recent ones", `Of the ${fmt(k[2])} flaws added to the list in ${k[0]}, ${k[1]}% were first catalogued three or more years earlier.`, bars(cve.map(x => [x[0], x[1], x[1] + "%"])), "Age comes from the year in each flaw's CVE number. The list began in November 2021 and older flaws were loaded in during 2022, which is why that year stands out."));
    },
    filings({ l, mine, now, a, b, stat, cut }) {
      stat(fmt(a), "reports in the last 12 months"); stat(fmt(b), "in the 12 months before"); stat(fmt(mine.length), "since the rule began on Dec 18, 2023");
      cut("Latest reports", "Each links to the filing.", list(mine.slice(0, 8).map(r => [r[2], [on(r[1]), r[5]].filter(Boolean).join(", "), r[6]])));
      cut("By year", "", bars(Object.entries(yearly(l)).map(([y, n]) => [y + (y === YEAR ? ", so far" : ""), n, fmt(n)])));
      cut("Where the companies are based", "US state or country of the company's main office, all reports.", bars(tally(mine, 5).slice(0, 8).map(([k, x]) => [k, x, fmt(x)])));
    },
    fines({ c, mine, now, a, stat, cut, find }) {
      const amt = mine.filter(r => r[4]).sort((x, y) => y[4] - x[4]), all = sum(amt.map(r => r[4])), known = x => x[0] !== "Not stated", row = t => [t[0], t[1], fmt(t[1]), "€" + money(t[2])];
      stat(fmt(a), "fines in the last 12 months, so far"); stat("€" + money(sum(now.map(r => r[4] || 0))), "fined in the last 12 months"); stat("€" + money(all), "fined since May 2018"); stat("€" + fmt(mid(amt.map(r => r[4]))), "the typical fine");
      if (c.types) cut("What gets fined", "Number of fines since 2018, with the money beside each.", bars(c.types.filter(known).slice(0, 8).map(row), true));
      if (c.sectors) cut("Who gets fined", "By sector, since 2018.", bars(c.sectors.filter(known).slice(0, 8).map(row), true));
      if (c.countries) { cut("Countries that fine most often", "Since 2018.", bars(c.countries.slice(0, 8).map(row))); cut("Countries that fine the most money", "Since 2018.", bars([...c.countries].sort((x, y) => y[2] - x[2]).slice(0, 8).map(t => [t[0], t[2], "€" + money(t[2]), `${fmt(t[1])} fines`]))); }
      cut("Ten largest fines", "As the source lists them today.", list(amt.filter(r => !r[2].startsWith("Name withheld")).slice(0, 10).map(r => [r[2], `€${money(r[4])}, ${r[5]}, ${r[1].slice(0, 4)}`, r[6]])));
      const ten = pctOf(sum(amt.slice(0, 10).map(r => r[4])), all), co = c.countries || [], most = co[0], rich = [...co].sort((x, y) => y[2] - x[2])[0];
      if (most && rich) find(finding("privacy", ten + "%", "Ten fines make up most of the money", `There are ${fmt(amt.length)} fines with a known amount, worth €${money(all)}. The ten largest are ${ten}% of it.`,
        bars([[`${most[0]}, share of fines`, pctOf(most[1], mine.length)], [`${most[0]}, share of money`, pctOf(most[2], all)], [`${rich[0]}, share of fines`, pctOf(rich[1], mine.length)], [`${rich[0]}, share of money`, pctOf(rich[2], all)]].map(([k, v]) => [k, v, v + "%"]), true), `${most[0]} fines most often. ${rich[0]} fines the most money${rich[0] === "Ireland" ? ", because large technology companies have their EU base there" : ""}.`));
    },
    ai_incidents({ c, mine, a, stat, cut }) {
      const it = Object.entries(c.intent || {}).filter(x => x[1][1] >= 20), f = c.harms?.[0], n = c.n?.[0];
      stat(fmt(a), "incidents in the last 12 months, still being added"); stat(fmt(mine.length), "since 2018");
      if (f) stat(pctOf(f[1], n) + "%", `were ${f[0].toLowerCase()}, last two years`);
      if (it.length) stat(pctOf(...it.at(-1)[1]) + "%", `were done on purpose in ${it.at(-1)[0]}`);
      if (c.harms) cut("Kind of harm", `The ${fmt(n)} incidents of the last two years, with each kind's share.`, bars(c.harms.slice(0, 9).map(([k, x]) => [k, x, fmt(x), pctOf(x, n) + "%"]), true));
      if (it.length) cut("Done on purpose, by year", "Share of incidents where a person used AI to cause harm on purpose, such as a scam call with a cloned voice. The rest were failures or accidents.", bars(it.map(([y, [p, t]]) => [y, pctOf(p, t), pctOf(p, t) + "%"])));
      if (c.makers) cut("Developers named most often", "Last two years. The database lists an alleged developer for each incident. Being named does not mean being at fault, and widely used systems are named more.", bars(c.makers.map(([k, x, y]) => [k, x, fmt(x), `${fmt(y)} since 2018`])));
    },
  };
  const tabs = $("tiles"), box = $("topic");
  tabs.onkeydown = e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return; const i = LAYERS.findIndex(l => l.id === topicId), n = LAYERS[(i + d + LAYERS.length) % LAYERS.length]; topic(n.id); $("tab-" + n.id).focus(); e.preventDefault(); };
  topic = id => {
    if (!by[id]) return; topicId = id; const l = by[id], i = LAYERS.indexOf(l), mine = recs(i), head = el("div", "about"), stats = el("div", "stats"), cuts = el("div", "cuts"), from = el("p", "from"), a = el("a", "", l.src[0]), go = el("button", "", `See all ${fmt(mine.length)} of these records`);
    for (const t of tabs.children) { const me = t.dataset.id === id; t.setAttribute("aria-selected", me); t.tabIndex = me ? 0 : -1; }
    box.setAttribute("aria-labelledby", "tab-" + id); box.style.setProperty("--c", C[l.set]);
    const why = el("details", "how2"), miss = el("p"); miss.append(el("b", "", "What it misses. "), l.miss); why.append(el("summary", "", "What this counts, and what it misses"), el("p", "", l.note), miss); head.append(el("h3", "", l.name), el("p", "", `${l.what} ${l.extra || ""}`), why);
    TOPIC[id]({ l, c: CUT[id] || {}, mine, now: mine.filter(inYear), a: last(l), b: prev(l),
      stat: (big, words) => { const d = el("div"); d.append(el("b", "", big), el("span", "", words)); stats.append(d); },
      cut: (title, hint, html) => { const s = el("section", "cut"); s.append(el("h4", "", title)); if (hint) s.append(el("p", "", hint)); s.insertAdjacentHTML("beforeend", html); cuts.append(s); },
      find: x => cuts.append(x) });
    a.href = l.src[1]; from.append("Source: ", a, `. ${l.src[2]}.`); go.type = "button"; go.onclick = () => { showKind(i); $("all").open = true; $("all").scrollIntoView({ behavior: still ? "auto" : "smooth" }); };
    box.replaceChildren(head, stats, cuts, from, go); remember();
  };
  box.onclick = e => { const b = e.target.closest("button.all"); if (b) { b.previousElementSibling.classList.remove("short"); b.remove(); } };
  topic(topicId);
}

/* ---------- year by year ---------- */
{
  const yr = {}; LAYERS.forEach((l, i) => Object.entries(yearly(l)).forEach(([y, n]) => (yr[y] ??= [])[i] = n));
  const best = (i, y) => R.filter(r => r[0] === i && r[1].startsWith(y) && r[4] && !r[2].startsWith("Name withheld")).sort((a, b) => b[4] - a[4])[0], total = (i, y) => sum(R.filter(r => r[0] === i && r[1].startsWith(y)).map(r => r[4] || 0));
  $("years").innerHTML = Object.keys(yr).sort().reverse().map(y => { const top = D.layers.ransomware.top[y], b = best(1, y), f = best(4, y), under = [, total(1, y) ? `${money(total(1, y))} accounts` : "", , , total(4, y) ? `€${money(total(4, y))}` : ""];
    return `<tr><th scope="row">${y}${y === YEAR ? "<small>so far</small>" : ""}</th>${LAYERS.map((l, i) => `<td data-l="${l.name}">${yr[y][i] == null ? "Not started" : fmt(yr[y][i])}${yr[y][i] && under[i] ? `<small>${under[i]}</small>` : ""}</td>`).join("")}<td data-l="Largest breach added">${b ? `${esc(b[2])}<small>${size(b)}</small>` : "None"}</td><td data-l="Largest fine">${f ? `${esc(f[2])}<small>${size(f)}</small>` : "None"}</td><td data-l="Busiest ransomware gang">${top ? `${esc(top[0])}<small>${fmt(top[1])} claimed</small>` : "No data"}</td></tr>`; }).join("");
}

/* ---------- the records: filter, sort, read ---------- */
{
  const KIND = ["Ransomware gang, one week", "Data breach", "Flaw used in attacks", "Hack reported to investors", "Privacy fine", "AI incident"], CAT = ["Gang", "Passwords or not", "Vendor", "State or country", "Country", "Area of harm"];
  const PAGE = innerWidth < 900 ? 15 : 50, st = { kind: "", cat: "", year: "", min: 0, q: "", sort: 1, down: true, more: PAGE, sample: true };   // sample: the first view shows the three newest of each kind, so no one kind fills the page
  const COLS = [[1, "Date", true], [0, "Record", false], [2, "Name", false], [4, "Size", true], [5, "Category", false]];
  R.forEach(r => r.low = `${r[2]} ${r[3]} ${r[5]}`.toLowerCase());
  const years = [...new Set(R.map(r => r[1].slice(0, 4)))]; $("ryear").append(...years.map(y => new Option(y, y)));
  $("rkind").append(...KIND.map((k, i) => new Option(k, i))); $("rsort").append(...COLS.map(c => new Option("Sort by " + c[1].toLowerCase(), c[0])));
  const SIZES = { 0: [10, 50, 100], 1: [1e5, 1e6, 1e7, 1e8], 4: [1e5, 1e6, 1e7, 1e8] };
  const kindChanged = () => {
    const k = st.kind, cats = {}; if (k !== "") R.forEach(r => { if (r[0] === +k && r[5]) cats[r[5]] = (cats[r[5]] || 0) + 1; });
    $("rcat").replaceChildren(new Option(k === "" ? "Pick a kind first" : `Any ${CAT[k].toLowerCase()}`, ""), ...Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([c, n]) => new Option(`${c} (${fmt(n)})`, c))); $("rcat").disabled = k === "";
    const s = SIZES[k]; $("rmin").replaceChildren(new Option("Any size", 0), ...(s || []).map(n => new Option(size([+k, , , , n]) + " or more", n))); $("rmin").disabled = !s; st.cat = ""; st.min = 0;
  };
  // Sizes in different units cannot be ranked together, so sorting by size needs one record type.
  let found = [];
  function table() {
    const plain = st.sample && st.kind === "" && !st.cat && !st.year && !st.min && !st.q && st.sort === 1 && st.down;
    const hit = plain ? KIND.flatMap((k, i) => R.filter(r => r[0] === i).slice(0, 3)) : R.filter(r => (st.kind === "" || r[0] === +st.kind) && (!st.cat || r[5] === st.cat) && (!st.year || r[1].startsWith(st.year)) && (!st.min || r[4] >= st.min) && (!st.q || r.low.includes(st.q)));
    const canSize = SIZES[st.kind]; if (st.sort === 4 && !canSize) { st.sort = 1; st.down = true; }
    const k = st.sort, d = st.down ? -1 : 1, v = r => k === 0 ? KIND[r[0]] : typeof r[k] === "string" ? r[k].toLowerCase() : r[k];
    if (!plain) hit.sort((a, b) => { const x = v(a), y = v(b); return x === y || (x == null && y == null) ? (a[1] < b[1] ? 1 : a[1] > b[1] ? -1 : 0) : x == null || x === "" ? 1 : y == null || y === "" ? -1 : (x < y ? -1 : 1) * d; });
    found = plain ? R : hit; remember(); $("rcsv").hidden = !hit.length;
    $("rcount").textContent = plain ? `The three newest of each kind. There are ${fmt(R.length)} records in all.` : `${fmt(hit.length)} ${hit.length === 1 ? "record" : "records"}`; $("rsort").value = k; [...$("rsort").options].find(o => o.value === "4").disabled = !canSize; $("rdir").textContent = st.down ? "Descending" : "Ascending";
    $("rcols").replaceChildren(...COLS.map(([i, name]) => { const th = el("th"), b = el("button", "", name); th.scope = "col"; th.setAttribute("aria-sort", k === i ? (st.down ? "descending" : "ascending") : "none"); b.dataset.k = i; b.disabled = i === 4 && !canSize; if (b.disabled) b.title = "Pick breaches, fines or ransomware to sort by size"; b.append(el("i", "", k === i ? (st.down ? " ↓" : " ↑") : "")); th.append(b); return th; }));
    $("records").replaceChildren(...hit.slice(0, st.more).map(r => { const tr = el("tr"), n = el("td"), kind = el("td"), dot = el("i"); kind.style.setProperty("--c", C[LAYERS[r[0]].set]); kind.append(dot, KIND[r[0]]);
      if (r[6]) { const a = el("a", "", r[2]); a.href = r[6]; n.append(a); } else n.append(r[2]); if (r[3]) n.append(el("small", "", r[3]));
      const cells = [el("td", "", on(r[1])), kind, n, el("td", "", size(r)), el("td", "", r[5])]; cells.forEach((c, i) => c.dataset.l = COLS[i][1]); tr.append(...cells); return tr; }));
    if (!hit.length) { const tr = el("tr"), td = el("td", "", "Nothing matches. Clear a filter."); td.colSpan = 5; tr.append(td); $("records").append(tr); }
    $("rmore").hidden = !plain && hit.length <= st.more; $("rmore").textContent = plain ? `Show all ${fmt(R.length)} records` : `Show ${Math.min(PAGE, hit.length - st.more)} more`; $("rclear").hidden = !(st.kind !== "" || st.year || st.q);
  }
  const set = (k, v) => { st[k] = v; st.sample = false; if (k === "kind") kindChanged(); st.more = PAGE; table(); }, dir = k => COLS.find(c => c[0] === k)[2];
  $("rkind").onchange = e => set("kind", e.target.value); $("rcat").onchange = e => set("cat", e.target.value); $("ryear").onchange = e => set("year", e.target.value); $("rmin").onchange = e => set("min", +e.target.value); $("rq").oninput = e => set("q", e.target.value.trim().toLowerCase());
  $("rclear").onclick = () => { for (const i of ["rkind", "ryear", "rq"]) $(i).value = ""; Object.assign(st, { year: "", q: "", sort: 1, down: true }); set("kind", ""); st.sample = true; table(); };
  $("rcols").onclick = e => { const b = e.target.closest("button"); if (!b) return; const k = +b.dataset.k; st.down = st.sort === k ? !st.down : dir(k); st.sort = k; st.sample = false; table(); $("rcols").querySelector(`[data-k="${k}"]`).focus(); };
  $("rsort").onchange = e => { st.sort = +e.target.value; st.down = dir(st.sort); st.sample = false; table(); }; $("rdir").onclick = () => { st.down = !st.down; st.sample = false; table(); }; $("rmore").onclick = () => { if (st.sample) st.sample = false; else st.more += PAGE; table(); };
  showKind = i => { $("rkind").value = i; set("kind", String(i)); };
  $("rcsv").onclick = () => share.csv("incident-records.csv", [["Date", "Record", "Name", "Detail", "Size", "Size is in", "Category", "Link"], ...found.map(r => [r[1], KIND[r[0]], r[2], r[3], r[4], r[4] == null ? "" : ["claims", "accounts", "", "", "euros"][r[0]], r[5], r[6]])]);
  $("rlink").onclick = e => share.copy(e.target);
  const u = share.read(); if (KIND[u.type]) st.kind = u.type; kindChanged(); if (u.all || u.type || u.year || u.q || u.sort) st.sample = false; if (by[u.topic]) topic(u.topic);
  const take = (id, k, v) => { if (v && [...$(id).options].some(o => o.value === v)) { $(id).value = v; st[k] = k === "min" ? +v : v; } };
  $("rkind").value = st.kind; take("rcat", "cat", u.cat); take("ryear", "year", u.year); take("rmin", "min", u.min); if (u.q) { $("rq").value = u.q; st.q = u.q.toLowerCase(); }
  if (COLS.some(c => String(c[0]) === u.sort)) { st.sort = +u.sort; st.down = u.dir ? u.dir === "down" : dir(st.sort); }
  if (u.from) { const o = [...$("period").options].find(o => o.text.startsWith(u.from)); if (o) { $("period").value = o.value; $("period").onchange(); } }
  if (/^\d{4}-\d\d-\d\d$/.test(u.week)) pick(weekOf(u.week) - off);
  state = () => ({ ask: (dots ? dots.ask() : ASK) || "", topic: topicId === LAYERS[0].id ? "" : topicId, all: !st.sample && st.kind === "" && !st.year && !st.q ? 1 : "", type: st.kind, cat: st.cat, year: st.year, min: st.min || "", q: st.q, sort: st.sort === 1 && st.down ? "" : st.sort, dir: st.down === dir(st.sort) ? "" : st.down ? "down" : "up", from: off === D.weeks - T ? "" : $("period").selectedOptions[0].text.slice(0, 4), week: sel === T - 1 ? "" : iso(day(sel)) });
  table();
}

/* ---------- the dots at the top of the page ---------- */
import("./dots.js?v=8").then(m => m.mount({ D, R, topic: id => topic(id), start: ASK, changed: id => { if (id && id !== topicId) topic(id); else remember(); }, yearOf: r => new Date(+start + (weekOf(r[1]) * 7 + 3) * 864e5).getFullYear() })).then(d => { dots = d; remember(); }).catch(e => { console.warn("The dots could not be drawn.", e); document.querySelector(".dscene").remove(); });
{ // A link that names a week, a filter or a section opens the fold that holds it.
  const q = new URLSearchParams(FIRST), open = id => { const d = $(id); if (d?.matches("details.fold")) { d.open = true; d.scrollIntoView(); } };
  if (q.get("week") || q.get("from")) open("weeks"); if (["type", "cat", "year", "q", "all", "sort"].some(k => q.get(k))) open("all"); const jump = () => open(location.hash.slice(1)); jump(); addEventListener("hashchange", jump);
}
