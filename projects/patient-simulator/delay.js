// The cost of an hour: 239 conditions as rows, treatment delay as columns, harm added as height. Data: delay.json (tools/build_delay.js).
import * as THREE from "./vendor/three.min.js";
const $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const D = await (await fetch(new URL("delay.json", import.meta.url), { cache: "no-cache" })).json();
const DL = D.delays, ND = DL.length, sys = Object.fromEntries(D.systems.map(s => [s.id, s.label]));
const dur = h => h < 1 ? Math.round(h * 60) + " min" : (h % 1 ? h.toFixed(1) : h) + " h", long = h => h < 1 ? Math.round(h * 60) + " minutes" : h === 1 ? "an hour" : (h % 1 ? h.toFixed(1) : h) + " hours";
const pts = x => { const v = x * 100; return v < 1 ? "under 1" : String(Math.round(v)); }, unit = x => Math.round(x * 100) === 1 ? "point" : "points";
const cost = (r, i) => r.g[i] - r.g[0], val = (r, x) => { const i = Math.min(ND - 2, Math.floor(x)); return r.g[i] + (r.g[i + 1] - r.g[i]) * (x - i) - r.g[0]; };
// Order: how soon 30 points are lost, then how much is lost in a day.
const turn = r => { for (let x = 0; x <= ND - 1; x += .02) if (val(r, x) >= .3) return x; return ND + 1 - cost(r, ND - 1); };
const R = D.rows.map(r => ({ ...r, o: turn(r) })).sort((a, b) => a.o - b.o), byId = Object.fromEntries(R.map((r, i) => [r.id, i]));
const KIND = ["Every minute", "Quiet, then a cliff", "A steady climb", "Slow to turn"];
let dl = DL.indexOf(1), cur = byId["postpartum-hemorrhage"] ?? 0, area = "", redraw = () => {};
const shown = r => !area || r.s === area;

/* ---------- words, lists and charts: these work without 3D ---------- */
const X = i => 34 + i / (ND - 1) * 268, Y = v => 128 - v * 112;
const spark = r => `<svg viewBox="0 0 120 36" aria-hidden="true"><path d="M${r.g.map((v, i) => `${(i / (ND - 1) * 118 + 1).toFixed(1)} ${(34 - (v - r.g[0]) * 32).toFixed(1)}`).join("L")}" fill="none" stroke="var(--magenta)" stroke-width="2"/></svg>`;
function panel() {
  const r = R[cur], c = cost(r, dl), b = $("card"); b.replaceChildren();
  b.append(el("h2", "", r.l), el("p", "", `${sys[r.s]}. ${KIND[r.k]}.`));
  const big = el("p", "big"); big.append(`+${pts(c)} `, el("small", "", `${unit(c)} of harm for waiting ${long(DL[dl])}`)); if (c * 100 < 1) big.firstChild.textContent = "Under 1 ", big.lastChild.textContent = `point of harm for waiting ${long(DL[dl])}`; b.append(big);
  const ticks = [[0, "0"], [DL.indexOf(.5), "30 min"], [DL.indexOf(2), "2 h"], [DL.indexOf(6), "6 h"], [ND - 1, "24 h"]];
  b.insertAdjacentHTML("beforeend", `<svg class="ln" viewBox="0 0 310 152" role="img" aria-label="Final harm against treatment delay, from ${Math.round(r.g[0] * 100)} with no delay to ${Math.round(r.g[ND - 1] * 100)} at 24 hours">${[0, .5, 1].map(v => `<line x1="34" x2="302" y1="${Y(v)}" y2="${Y(v)}" class="gr"/><text x="28" y="${Y(v) + 4}" text-anchor="end">${v * 100}</text>`).join("")}${ticks.map(([i, t]) => `<text x="${X(i)}" y="147" text-anchor="${i ? i === ND - 1 ? "end" : "middle" : "start"}">${t}</text>`).join("")}<path d="M${r.g.map((v, i) => X(i).toFixed(1) + " " + Y(v).toFixed(1)).join("L")}" class="cv"/><line x1="${X(dl)}" x2="${X(dl)}" y1="${Y(1)}" y2="${Y(0)}" class="me"/><circle cx="${X(dl)}" cy="${Y(r.g[dl])}" r="5" class="dot"/></svg>`);
  const dlst = el("dl"), row = (a, v) => dlst.append(el("dt", "", a), el("dd", "", v));
  row("Measured as", r.m); row("Treatment", r.tx); row("Fastest benchmark", dur(+r.T.toFixed(2)) + " after onset");
  row("If timings are off", `An hour costs ${pts(r.lo)} to ${pts(r.hi)} points in 8 of 10 tests. It stays in this group in ${Math.round(r.st * 100)}%.`); b.append(dlst);
  const a = el("a", "", "Play this case in the simulator"); a.href = "index.html#" + r.id; b.append(a); $("find").value = r.l;
}
function list() {
  $("listH").textContent = `What waiting ${long(DL[dl])} costs`; $("dlab").textContent = long(DL[dl]);
  const t = R.filter(shown).sort((a, b) => cost(b, dl) - cost(a, dl)).slice(0, 14); $("top").replaceChildren(...t.map(r => {
    const li = el("li"), b = el("button"), c = cost(r, dl); b.type = "button"; b.append(el("span", "nm", r.l), el("span", "vl", pts(c)), el("i")); b.lastChild.style.width = Math.max(.5, c * 100) + "%"; b.onclick = () => pick(byId[r.id], true); li.append(b); return li;
  }));
}
const pick = (i, scroll) => { cur = i; panel(); redraw(); if (scroll) $("board").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" }); };
{
  const i1 = DL.indexOf(1), i6 = DL.indexOf(6), s = R.map(r => cost(r, i1)).sort((a, b) => b - a), share = Math.round(sum(s.slice(0, 20)) / sum(s) * 100), quiet = R.filter(r => r.k === 1).sort((a, b) => cost(b, i6) - cost(a, i6));
  function sum(a) { return a.reduce((x, y) => x + y, 0); }
  $("finding").replaceChildren("In this simulator, ", el("b", "", `20 of ${R.length} emergencies`), ` carry ${share}% of the harm from a one-hour delay. Another ${quiet.length} `, el("b", "", "look calm at one hour"), ", then take half of everything by six.");
  $("quiet").replaceChildren(...quiet.map(r => { const li = el("li"), b = el("button"); b.type = "button"; b.append(el("span", "nm", r.l)); b.insertAdjacentHTML("beforeend", spark(r)); b.append(el("span", "vl", `${pts(cost(r, i1))} at 1 h, ${pts(cost(r, i6))} at 6 h`)); b.onclick = () => pick(byId[r.id], true); li.append(b); return li; }));
  $("frag").textContent = `Which conditions land here depends heavily on the timings: only ${quiet.filter(r => r.st >= .7).length} of the ${quiet.length} held their place in 70% of tests. But about ${Math.round(R.reduce((x, r) => x + r.q, 0))} conditions fit the pattern in any one test, so trust the pattern more than the list.`;
  $("names").replaceChildren(...R.map(r => { const o = el("option"); o.value = r.l; return o; }));
  $("area").append(...D.systems.map(s => { const o = el("option", "", s.label); o.value = s.id; return o; }));
  $("find").addEventListener("change", e => { const q = e.target.value.trim().toLowerCase(), i = R.findIndex(r => r.l.toLowerCase() === q), j = i < 0 ? R.findIndex(r => r.l.toLowerCase().includes(q)) : i; if (q && j >= 0) pick(j); else e.target.value = R[cur].l; });
  $("find").addEventListener("focus", e => e.target.select());
  $("area").addEventListener("change", e => { area = e.target.value; list(); redraw(); });
  $("delay").max = ND - 1; $("delay").min = 1; $("delay").value = dl; const set = () => { dl = +$("delay").value; $("delay").setAttribute("aria-valuetext", long(DL[dl])); panel(); list(); redraw(); }; $("delay").addEventListener("input", set); set();
  const k = D.checks, p = x => Math.round(x * 100); $("ck1").textContent = `${(k.septicPerHour * 100).toFixed(1)}`; $("ck2").textContent = `${(k.strokePerHour * 100).toFixed(1)} points of brain tissue an hour`; $("ck3").textContent = k.torsion.map(p).join("%, ") + "%"; $("ck4").textContent = p(k.dissection48) + "% dead at 48 hours, untreated"; 
  const EV = D.evidence.filter(e => !e.why), NO = D.evidence.filter(e => e.why), fixed = new Set(EV.filter(e => e.was).map(e => e.id));
  $("cover").replaceChildren("The treated outcome of ", el("b", "", `${new Set(EV.map(e => e.id)).size} of ${R.length} conditions`), ` is held against published patient data: ${EV.length} comparisons across ${new Set(EV.map(e => e.s)).size} body systems. `, el("b", "", `${fixed.size} were out by more than a factor of two`), ", every one of them because the simulator was too kind to a treated patient. None was more than twice too harsh. A further ", el("b", "", `${new Set([...NO, ...D.unmatched].map(e => e.id).filter(id => !EV.some(e => e.id === id))).size} conditions were searched`), " and produced nothing that could judge the model.");
  $("ev").replaceChildren(...EV.slice().sort((x, y) => (fixed.has(y.id) - fixed.has(x.id)) || y.pct - x.pct).map(e => {
    const tr = el("tr"), n = el("td", "", e.l), who = el("td", "", e.who), st = el("td", "", `${e.pct}% `), was = el("td", "", e.was == null ? "Not changed" : p(e.was / 100) + "%"), now = el("td", "", p(e.now / 100) + "%"), a = el("a", "", "Source");
    n.append(el("span", "sys", sys[e.s] || "")); a.href = e.src; st.append(a);
    who.dataset.l = "Study"; st.dataset.l = "They had"; was.dataset.l = "Before"; now.dataset.l = "Now";
    tr.append(n, who, st, was, now); return tr;
  }));
  $("gap").replaceChildren(...D.unmatched.map(u => { const li = el("li"); li.append(el("b", "", u.l + ". "), u.why); return li; }));
  $("nope").replaceChildren(...NO.map(e => { const li = el("li"); li.append(el("b", "", `${e.l}: ${e.who}, ${e.pct}%`), e.why + " "); const a = el("a", "", "Source"); a.href = e.src; li.append(a); return li; }));
}

/* ---------- the coast ---------- */
try { scene(); } catch (e) { console.warn("3D view unavailable; the rest of the page still works.", e); $("view").remove(); document.querySelector(".seg").remove(); }
function scene() {
  const view = $("view"), renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  view.prepend(renderer.domElement); renderer.domElement.setAttribute("aria-hidden", "true");
  const isLight = () => { const t = document.documentElement.dataset.theme; return t ? t === "light" : matchMedia("(prefers-color-scheme: light)").matches; };
  const NC = (ND - 1) * 2 + 1, NR = R.length, PX = .4, PZ = .054, HI = 3.1, wx = c => (c - (NC - 1) / 2) * PX, wz = r => (r - (NR - 1) / 2) * PZ;
  const a = [], h = []; R.forEach((r, i) => { for (let c = 0; c < NC; c++) { a.push(wx(c), wz(i), i, c); h.push(Math.max(0, val(r, Math.min(ND - 1.0001, c / 2)))); } });
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), g = new THREE.InstancedBufferGeometry(); g.index = box.index; g.attributes.position = box.attributes.position; g.attributes.normal = box.attributes.normal;
  g.setAttribute("aA", new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); g.setAttribute("aH", new THREE.InstancedBufferAttribute(new Float32Array(h), 1)); const vis = new THREE.InstancedBufferAttribute(new Float32Array(h.length).fill(1), 1); g.setAttribute("aV", vis); g.instanceCount = h.length;
  const U = { uSel: { value: cur }, uHov: { value: -9 }, uCol: { value: dl * 2 }, uIn: { value: still ? 1 : 0 }, uGold: { value: new THREE.Color() }, uFloor: { value: new THREE.Color() }, uLift: { value: .2 } };
  const head = `attribute vec4 aA; attribute float aH,aV; uniform float uSel,uHov,uCol,uIn; uniform vec3 uGold,uFloor; varying vec3 vC;
  vec3 place(vec3 p){ float s=clamp(uIn*2.4-aA.w/${NC}.*.6-aA.z/${NR}.*.8,0.,1.); s=1.-pow(1.-s,3.); float hh=aH*aV*s;
    vec3 a=vec3(.013,.305,.896),b=vec3(.258,.107,.922),c=vec3(.783,.040,.347); vec3 k=hh<.5?mix(a,b,hh*2.):mix(b,c,hh*2.-1.); k=mix(uFloor,k,smoothstep(.004,.07,hh));
    float row=1.-step(.5,abs(aA.z-uSel)), hov=1.-step(.5,abs(aA.z-uHov)), col=1.-step(.5,abs(aA.w-uCol)); k=mix(k,uGold,max(row,col*.62)); vC=mix(k,vec3(1.),hov*(1.-row)*.6);
    float wide=max(row,hov); return vec3(aA.x+p.x*${(PX * .93).toFixed(3)}, p.y*(hh*${HI.toFixed(1)}+.03+wide*.05), aA.y+p.z*(${(PZ * .86).toFixed(4)}+wide*.06)); }`;
  const patch = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\n" + head).replace("#include <begin_vertex>", "vec3 transformed=place(position);"); };
  const mat = new THREE.MeshStandardMaterial({ roughness: .42, metalness: .1 }); mat.onBeforeCompile = sh => { patch(sh); sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vC; uniform float uLift;").replace("#include <color_fragment>", "diffuseColor.rgb=vC;").replace("#include <emissivemap_fragment>", "totalEmissiveRadiance+=vC*uLift;"); };
  const dep = new THREE.MeshDepthMaterial(); dep.onBeforeCompile = patch; const mesh = new THREE.Mesh(g, mat); mesh.customDepthMaterial = dep; mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
  const sc = new THREE.Scene(), grp = new THREE.Group(); grp.add(mesh); sc.add(grp); const cam = new THREE.PerspectiveCamera(18, 1, 1, 140); cam.position.z = 52; cam.updateMatrixWorld();
  const key = new THREE.DirectionalLight("#fff", 2.3); key.position.set(-9, 14, 12); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.001; key.shadow.normalBias = .03; Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 50 }); sc.add(key);
  let light; const theme = () => {
    light = isLight(); const e = new THREE.Scene(), add = (col, k, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    e.background = new THREE.Color(light ? "#c9ced8" : "#10131c"); add("#fff", light ? 4 : 7, 8, 3, 0, 7, 3); add("#2196F3", 3, 4, 6, -8, 0, 1); add("#E5399F", 3, 4, 5, 7, -3, -4); const pm = new THREE.PMREMGenerator(renderer); sc.environment = pm.fromScene(e, .04).texture; pm.dispose(); sc.environmentIntensity = light ? .8 : .6;
    U.uGold.value.set(light ? "#D08F0E" : "#E8A52E"); U.uFloor.value.set(light ? "#ccd2dd" : "#1b2130"); U.uLift.value = light ? .06 : .2;
  }; theme();
  const lab = (t, c) => view.appendChild(el("span", c || "", t)), ticks = [[0, "No delay"], [DL.indexOf(.25), "15 min"], [DL.indexOf(1), "1 h"], [DL.indexOf(3), "3 h"], [DL.indexOf(6), "6 h"], [ND - 1, "24 h"]].map(([i, t]) => ({ i, s: lab(t, "tick") })), ends = [lab("Turns fastest", "tick"), lab("Turns slowest", "tick")], tip = view.appendChild(el("div", "tip"));
  let W, H, phone, mode = innerWidth < 720 ? 1 : 0, flat = mode, yaw = .62, hov = null, raf = 0, last = 0; const v = new THREE.Vector3(), proj = (x, y, z) => { v.set(x, y, z).applyMatrix4(grp.matrixWorld).project(cam); return [(v.x * .5 + .5) * W, (.5 - v.y * .5) * H]; };
  function layout() {
    const e = flat * flat * (3 - 2 * flat), vh = 2 * 52 * Math.tan(9 * Math.PI / 180), vw = vh * cam.aspect, wX = NC * PX, wZ = NR * PZ;
    grp.rotation.set(.56 + (Math.PI / 2 - .56) * e, yaw * (1 - e), 0); const kl = Math.min(vw / 22, vh / 14.8); grp.scale.set(kl + (vw * .93 / wX - kl) * e, kl, kl + (vh * .8 / wZ - kl) * e); grp.position.set(0, (-.01 - .02 * e) * vh, 0); grp.updateMatrixWorld();
    const zf = wZ / 2 + .35; ticks.forEach(t => { const p = e > .5 ? proj(wx(t.i * 2), 0, -wZ / 2 - .2) : proj(wx(t.i * 2), 0, zf), q = t.s.offsetWidth / 2 + 6; t.s.style.transform = `translate(${Math.max(q, Math.min(W - q, p[0]))}px,${p[1]}px) translate(-50%,${e > .5 ? "-190%" : "20%"})`; t.s.style.opacity = phone && t.i === DL.indexOf(.25) ? 0 : 1; });
    [[-wZ / 2, 0], [wZ / 2, 1]].forEach(([z, i]) => { const s = ends[i], p = i ? proj(wx(NC - 1) + .5, 0, z) : proj(wx(0) - .3, 0, z); s.style.transform = e > .5 ? `translate(10px,${i ? H - 26 : 8}px)` : `translate(${Math.max(s.offsetWidth * .5 + 4, Math.min(W - s.offsetWidth - 8, p[0]))}px,${p[1]}px) translate(${i ? "0,-50%" : "-45%,70%"})`; });
  }
  function frame(now) {
    const dt = still ? 9 : Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; let busy = false; if (Math.abs(mode - flat) > .002) { flat += (mode - flat) * (1 - Math.exp(-dt * 6)); busy = true; } else flat = mode;
    if (U.uIn.value < 1) { U.uIn.value = Math.min(1, U.uIn.value + dt / 1.7); busy = true; }
    let ch = false; R.forEach((r, i) => { const to = shown(r) ? 1 : 0, x = vis.array[i * NC]; if (Math.abs(to - x) > .003 || (x !== to)) { const n = Math.abs(to - x) < .01 ? to : x + (to - x) * (1 - Math.exp(-dt * 8)); vis.array.fill(n, i * NC, i * NC + NC); ch = true; if (n !== to) busy = true; } }); if (ch) vis.needsUpdate = true;
    U.uSel.value = cur; U.uCol.value = dl * 2; layout(); renderer.render(sc, cam); raf = busy ? requestAnimationFrame(frame) : 0;
  }
  redraw = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  new ResizeObserver(() => { W = view.clientWidth; H = view.clientHeight; phone = W < 640; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); redraw(); }).observe(view);
  const hit = (px, py) => { let best = null, bd = 13; R.forEach((r, i) => { if (!shown(r)) return; for (let c = 0; c < NC; c++) { const p = proj(wx(c), h[i * NC + c] * HI, wz(i)), d = Math.hypot((px - p[0]) * .45, py - p[1]) - i * .004; if (d < bd) { bd = d; best = { i, c, x: p[0], y: p[1] }; } } }); return best; };
  const show = q => { hov = q; U.uHov.value = q ? q.i : -9; tip.style.opacity = q ? 1 : 0; if (q) { const r = R[q.i], x = q.c / 2, d = DL[Math.floor(x)] + (DL[Math.min(ND - 1, Math.floor(x) + 1)] - DL[Math.floor(x)]) * (x % 1); tip.replaceChildren(el("b", "", r.l), `${pts(h[q.i * NC + q.c])} points lost at a delay of ${dur(d >= 1 ? Math.round(d * 10) / 10 : d)}`); const tw = tip.offsetWidth, th = tip.offsetHeight; tip.style.transform = `translate(${Math.max(8, Math.min(W - tw - 8, q.x - tw / 2))}px,${q.y - th - 14 < 6 ? q.y + 18 : q.y - th - 14}px)`; } redraw(); };
  let drag = null; const cv = renderer.domElement, at = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  cv.addEventListener("pointerdown", e => { drag = { x: e.clientX, y0: yaw, moved: false }; try { cv.setPointerCapture(e.pointerId); } catch {} });
  cv.addEventListener("pointermove", e => { if (drag) { const d = e.clientX - drag.x; if (Math.abs(d) > 5) drag.moved = true; if (drag.moved && !mode) { yaw = Math.max(-.2, Math.min(1.15, drag.y0 + d * .004)); show(null); } } else show(hit(...at(e))); });
  cv.addEventListener("pointerup", e => { if (drag && !drag.moved) { const q = hit(...at(e)); if (q) { show(q); pick(q.i); } } drag = null; }); cv.addEventListener("pointercancel", () => drag = null); cv.addEventListener("pointerleave", () => { if (!drag) show(null); });
  const seg = [$("land"), $("side")], press = () => seg.forEach((b, i) => b.setAttribute("aria-pressed", mode === i)); press(); seg.forEach((b, i) => b.onclick = () => { mode = i; press(); show(null); });
  const re = () => { if (isLight() !== light) { theme(); redraw(); } }; matchMedia("(prefers-color-scheme: light)").addEventListener("change", re); new MutationObserver(re).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
}
