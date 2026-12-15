/*
 * Patient simulator prototype: the explorable body.
 * Licensed under the Apache License, Version 2.0. Anatomy: BodyParts3D (CC BY 4.0) via open-anatomy-3d.
 *
 * What this adds over the current simulator's 3D: zoom and pan, click-to-select with fly-in,
 * hover names, layer toggles, and organs whose colour and motion are driven by the simulation.
 */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

// In the site repository these are ./models/body/anatomy-male.glb and anatomy-female.glb. Here the models are stored as assets of the page.
const MODELS = { m: "./models/body/anatomy-male.glb", f: "./models/body/anatomy-female.glb" };
// Shown only when a condition involves them.
const HIDE = { breast_l: 1, breast_r: 1, vagina: 1, salivary_glands: 1, reproductive: 1, prostate: 1, uterus: 1, ovary_l: 1, ovary_r: 1, fallopian_tubes: 1, pituitary: 1 };
const TISSUE = {
  brain: 0xd9aaa6, cerebellum: 0xc9938f, brainstem: 0xc99a90, heart: 0xa3262a, liver: 0x7b2c20, lung_l: 0xd49a9c, lung_r: 0xd49a9c,
  kidney_l: 0x8d3a2e, kidney_r: 0x8d3a2e, pancreas: 0xdcb37c, stomach: 0xcf8f80, spleen: 0x6b2a3a, gallbladder: 0x6f8f4a,
  small_intestine: 0xd9a08e, colon: 0xc98f7a, appendix: 0xc98f7a, esophagus: 0xc98a7a, bladder: 0xd6b48a, adrenal_l: 0xd9a24a, adrenal_r: 0xd9a24a,
  trachea: 0xded0bd, bronchi: 0xded0bd, larynx: 0xd6baa8, pharynx: 0xc98a7a, tongue: 0xc46260, thymus: 0xd8a890, eye_l: 0xe8e4dc, eye_r: 0xe8e4dc,
  diaphragm: 0x9a4038, uterus: 0xc47a78, ovary_l: 0xdcb2a0, ovary_r: 0xdcb2a0, fallopian_tubes: 0xd6968c, reproductive: 0xd6b2a0,
  pituitary: 0xd6a080, ureter_l: 0xdec4a8, ureter_r: 0xdec4a8, prostate: 0xc89682
};
const GLOW = { keto: 0xf2a33a, water: 0x5ac8e6, harm: 0xff5a52, warn: 0xffb340, calm: 0x7f8794, accent: 0x4da3ff, ok: 0x4cd98b };
const NAMES = {
  lung_l: "Left lung", lung_r: "Right lung", kidney_l: "Left kidney", kidney_r: "Right kidney", small_intestine: "Small intestine",
  adrenal_l: "Left adrenal gland", adrenal_r: "Right adrenal gland", eye_l: "Left eye", eye_r: "Right eye", brainstem: "Brainstem",
  salivary_glands: "Salivary glands", reproductive: "Testes", pulmonary_vessels: "Lung arteries and veins", fallopian_tubes: "Fallopian tubes",
  ovary_l: "Left ovary", ovary_r: "Right ovary", spinal_cord: "Spinal cord", coronary_arteries: "Coronary arteries", vena_cava_inferior: "Inferior vena cava",
  vena_cava_superior: "Superior vena cava", carotid_l: "Left carotid artery", carotid_r: "Right carotid artery", skin: "Whole body"
};
export function pretty(name) {
  if (NAMES[name]) return NAMES[name];
  let side = "", n = name;
  if (/_l$/.test(n)) { side = "Left "; n = n.slice(0, -2); } else if (/_r$/.test(n)) { side = "Right "; n = n.slice(0, -2); }
  n = n.replace(/_/g, " ");
  return side ? side + n : n.charAt(0).toUpperCase() + n.slice(1);
}

// Drop the loose cartilage pieces the source larynx mesh carries far below the neck.
function trimStrays(geo) {
  const pos = geo.attributes.position, idx = geo.index;
  if (!pos || !idx || pos.count < 100) return;
  const ys = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) ys[i] = pos.getY(i);
  ys.sort();
  const range = ys[ys.length - 1] - ys[0];
  let best = 0, at = 0;
  for (let i = 1; i < ys.length; i++) { const g = ys[i] - ys[i - 1]; if (g > best) { best = g; at = i; } }
  if (!(range > 0) || best / range < 0.2 || at / ys.length > 0.1) return;
  const cut = (ys[at] + ys[at - 1]) / 2, keep = [];
  for (let i = 0; i < idx.count; i += 3) {
    const a = idx.getX(i), b = idx.getX(i + 1), c = idx.getX(i + 2);
    if (pos.getY(a) > cut && pos.getY(b) > cut && pos.getY(c) > cut) keep.push(a, b, c);
  }
  geo.setIndex(keep);
  geo.computeBoundingBox(); geo.computeBoundingSphere();
}

// A see-through shell that is bright at grazing angles: reads as an outline, never as fog.
function shell(color, base, gain, power) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.FrontSide,
    uniforms: { uColor: { value: new THREE.Color(color) }, uBase: { value: base }, uGain: { value: gain }, uPower: { value: power } },
    vertexShader: "varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
    fragmentShader: "uniform vec3 uColor; uniform float uBase; uniform float uGain; uniform float uPower; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uPower); gl_FragColor = vec4(uColor, clamp(uBase + f * uGain, 0.0, 1.0)); }"
  });
}

function studio(renderer, scene) {
  try {
    const pm = new THREE.PMREMGenerator(renderer), sc = new THREE.Scene(), junk = [];
    const add = (geo, col, pos) => {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
      if (pos) { m.position.set(pos[0], pos[1], pos[2]); m.lookAt(0, 0, 0); }
      sc.add(m); junk.push(m);
    };
    add(new THREE.SphereGeometry(20, 24, 12), new THREE.Color(0.06, 0.06, 0.07));
    add(new THREE.PlaneGeometry(9, 6), new THREE.Color(7, 6.8, 6.4), [3, 7, 8]);
    add(new THREE.PlaneGeometry(3, 9), new THREE.Color(2.4, 2.8, 3.4), [-9, 1, 3]);
    add(new THREE.PlaneGeometry(10, 10), new THREE.Color(0.5, 0.32, 0.28), [0, -9, 2]);
    scene.environment = pm.fromScene(sc, 0.03).texture;
    junk.forEach(m => { m.geometry.dispose(); m.material.dispose(); });
    pm.dispose();
  } catch (e) { /* lamps still light the model */ }
}

export function create(canvas, opts) {
  opts = opts || {};
  const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); }
  catch (e) { if (opts.onError) opts.onError("This browser could not start 3D. Use the organ buttons below."); return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.02, 60);
  scene.add(camera);
  scene.add(new THREE.HemisphereLight(0xfff1ea, 0x30262c, 0.45));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 4, 6); camera.add(key);
  const rim = new THREE.DirectionalLight(0xbfd4ff, 1.1); rim.position.set(-4, 2, -6); camera.add(rim);
  studio(renderer, scene);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.09;
  controls.enablePan = true; controls.enableZoom = true; controls.zoomSpeed = 0.9; controls.rotateSpeed = 0.7;
  controls.minDistance = 0.18; controls.maxDistance = 6.5; controls.screenSpacePanning = true;

  const HOME = { target: new THREE.Vector3(0, 1.27, 0.01), pos: new THREE.Vector3(0.42, 1.33, 2.12) };
  camera.position.copy(HOME.pos); controls.target.copy(HOME.target); controls.update();

  const layers = { skin: true, skeleton: true, muscles: false, vessels: false, organs: true };
  const groups = {}, parts = {}, pickable = [], forced = new Set(), forcedGroups = {};
  let root = null, current = null, loadToken = 0;
  const state = { hr: 80, rr: 16, depth: 0, organs: {}, lens: true };
  let hovered = null, selected = null, tween = null, alive = true, ready = false, paused = false, tBreath = 0, tBeat = 0, last = performance.now();

  function organMat(name) {
    const m = new THREE.MeshPhysicalMaterial({ color: TISSUE[name] || 0xa98278, roughness: 0.46, metalness: 0, clearcoat: 0.45, clearcoatRoughness: 0.28, sheen: 0.3, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xff9a8c), envMapIntensity: 1.0 });
    m.userData.base = new THREE.Color(TISSUE[name] || 0xa98278);
    return m;
  }

  function clearModel() {
    if (root) { scene.remove(root); root.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); root = null; }
    Object.keys(parts).forEach(k => delete parts[k]); Object.keys(groups).forEach(k => delete groups[k]);
    pickable.length = 0; hovered = null; selected = null; ready = false;
  }
  // Load the male ("m") or female ("f") body. Loading the one already shown does nothing.
  function load(key) {
    key = key === "f" ? "f" : "m";
    if (key === current) return;
    current = key; clearModel();
    const token = ++loadToken, url = (opts.models && opts.models[key]) || MODELS[key];
    if (opts.onProgress) opts.onProgress(0);
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(url, gltf => {
      if (!alive || token !== loadToken) return;
      root = gltf.scene;
      root.traverse(o => {
        if (!o.isMesh) return;
        const group = o.parent && o.parent.name;
        o.userData.group = group; o.userData.s0 = o.scale.clone();
        if (/^larynx/.test(o.name)) trimStrays(o.geometry);
        if (group === "skin") { o.material = shell(0xbfd0e6, 0.015, 0.5, 2.6); o.renderOrder = 5; }
        else if (group === "skeleton") { o.material = shell(0xe9e2d0, 0.04, 0.55, 1.8); o.renderOrder = 3; }
        else if (group === "muscles") { o.material = new THREE.MeshStandardMaterial({ color: o.name === "diaphragm" ? 0x9a4038 : 0x8c352e, roughness: 0.6 }); }
        else if (group === "vessels") {
          const vein = /^vein|vena/.test(o.name), pulm = /pulmonary/.test(o.name);
          o.material = new THREE.MeshStandardMaterial({ color: pulm ? 0x8a5aa8 : vein ? 0x3f62c4 : 0xc4332f, roughness: 0.45 });
        }
        else if (group === "nerves") { o.material = new THREE.MeshStandardMaterial({ color: 0xe6d27a, roughness: 0.6 }); }
        else { o.material = organMat(o.name); }
        if (o.material.color) o.material.userData.base = o.material.color.clone();
        parts[o.name] = o;
      });
      root.children.forEach(g => { groups[g.name] = g; });
      scene.add(root);
      applyLayers(); paint(); ready = true;
      if (opts.onReady) opts.onReady(Object.keys(parts).filter(n => parts[n].userData.group === "organs"), key);
    }, ev => { if (opts.onProgress && ev.total && token === loadToken) opts.onProgress(ev.loaded / ev.total); }, () => { if (token === loadToken && opts.onError) opts.onError("The body model did not load. Everything else still works."); });
  }

  function applyLayers() {
    pickable.length = 0;
    Object.keys(groups).forEach(n => { groups[n].visible = true; });
    Object.keys(parts).forEach(n => {
      const o = parts[n], g = o.userData.group, must = forced.has(n) || !!forcedGroups[g];
      o.visible = must || (g !== "nerves" && !!layers[g] && !HIDE[n]);
      if (!o.visible || g === "skin") return;
      if (g === "skeleton" && layers.organs && !must) return;      // bones are only pickable once the organs are peeled away
      pickable.push(o);
    });
  }

  const GREY = new THREE.Color(0x4a4a52), WHITE = new THREE.Color(0xffffff), tmp = new THREE.Color();
  function liveFor(n, g) { return state.organs[n] || state.organs["@" + g] || null; }
  function paint() {
    Object.keys(parts).forEach(n => {
      const o = parts[n], m = o.material, g = o.userData.group, live = state.lens ? liveFor(n, g) : null;
      if (g === "skin" || g === "skeleton") {
        // Shells: tint and thicken the outline when the simulation points at them.
        const skin = g === "skin", on = live && live.color !== "none";
        m.uniforms.uColor.value.setHex(on ? (GLOW[live.color] || GLOW.calm) : (skin ? 0xbfd0e6 : 0xe9e2d0));
        m.uniforms.uBase.value = (skin ? 0.015 : 0.04) + (on ? 0.03 + 0.07 * Math.max(0, Math.min(1, live.v)) : 0);
        m.uniforms.uGain.value = (skin ? 0.5 : 0.55) + (on ? 0.3 : 0);
        return;
      }
      const base = m.userData.base, organ = g === "organs";
      // With something selected, everything else turns to a ghost so the selection shows through.
      if (selected && n !== selected) { m.color.copy(base).lerp(GREY, 0.6); m.transparent = true; m.opacity = 0.14; m.depthWrite = false; }
      else if (organ && state.lens && !live && n !== selected) { m.color.copy(base).lerp(GREY, 0.78); m.transparent = true; m.opacity = 0.42; m.depthWrite = false; }
      else { m.color.copy(base); m.transparent = false; m.opacity = 1; m.depthWrite = true; }
      let e = 0; tmp.setHex(0x000000);
      if (live && live.color !== "none" && !(selected && n !== selected)) { tmp.setHex(GLOW[live.color] || GLOW.calm); e = 0.12 + 0.75 * Math.max(0, Math.min(1, live.v)); if (live.color === "calm") m.color.copy(base).lerp(GREY, 0.55); }
      if (n === selected) { m.color.copy(base); if (!e) { tmp.copy(base); e = 0.4; } else e = Math.max(e, 0.4); }
      if (n === hovered && n !== selected) { tmp.lerp(WHITE, 0.5); e = Math.max(e, 0.35); }
      m.emissive.copy(tmp); m.emissiveIntensity = e;
      m.needsUpdate = true;
    });
  }

  // Point the body at a condition: make the named structures visible whatever the layer switches say, and frame them.
  function focus(names, fly) {
    forced.clear(); Object.keys(forcedGroups).forEach(k => delete forcedGroups[k]);
    (names || []).forEach(n => { if (n.charAt(0) === "@") forcedGroups[n.slice(1)] = true; else forced.add(n); });
    if (!ready) return;
    applyLayers(); paint();
    if (fly === false) return;
    const box = new THREE.Box3(); let any = false;
    forced.forEach(n => { if (parts[n] && n !== "skin") { box.expandByObject(parts[n]); any = true; } });
    if (!any) { home(); return; }
    const c = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length() / 2;
    if (r > 0.55) home(); else flyTo(c, Math.max(0.9, r * 4.2), 800);
  }

  function flyTo(target, dist, ms) {
    const off = camera.position.clone().sub(controls.target);
    const d = dist == null ? off.length() : dist;
    tween = { t0: performance.now(), ms: ms || 650, fromT: controls.target.clone(), toT: target.clone(), fromP: camera.position.clone(), toP: target.clone().add(off.normalize().multiplyScalar(d)) };
  }
  function select(name, fly) {
    selected = name && parts[name] ? name : null;
    paint();
    if (selected && fly !== false) {
      const box = new THREE.Box3().setFromObject(parts[selected]), c = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length() / 2;
      flyTo(c, Math.max(0.6, r * 5.2));
    }
  }
  function home() { tween = { t0: performance.now(), ms: 700, fromT: controls.target.clone(), toT: HOME.target.clone(), fromP: camera.position.clone(), toP: HOME.pos.clone() }; }

  // Picking: a click is a press and release in nearly the same place.
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let down = null, moveQueued = false, lastMove = null;
  function hit(ev) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const h = ray.intersectObjects(pickable, false);
    return h.length ? h[0].object.name : null;
  }
  canvas.addEventListener("pointerdown", ev => { down = { x: ev.clientX, y: ev.clientY, t: performance.now() }; tween = null; });
  canvas.addEventListener("pointerup", ev => {
    if (!down || !ready) return;
    const moved = Math.hypot(ev.clientX - down.x, ev.clientY - down.y), quick = performance.now() - down.t < 500;
    down = null;
    if (moved > 5 || !quick) return;
    const n = hit(ev);
    select(n, true);
    if (opts.onSelect) opts.onSelect(n);
  });
  canvas.addEventListener("pointermove", ev => {
    lastMove = ev;
    if (moveQueued || down || !ready) return;
    moveQueued = true;
    requestAnimationFrame(() => {
      moveQueued = false;
      const n = hit(lastMove);
      if (n !== hovered) { hovered = n; paint(); canvas.classList.toggle("picking", !!n); }
      if (opts.onHover) opts.onHover(n, lastMove);
    });
  });
  canvas.addEventListener("pointerleave", () => { if (hovered) { hovered = null; paint(); } canvas.classList.remove("picking"); if (opts.onHover) opts.onHover(null); });
  canvas.tabIndex = 0;
  canvas.addEventListener("keydown", ev => {
    const k = ev.key; let a = 0, z = 1;
    if (k === "ArrowLeft") a = 0.18; else if (k === "ArrowRight") a = -0.18; else if (k === "+" || k === "=") z = 0.85; else if (k === "-") z = 1.18; else return;
    ev.preventDefault();
    const off = camera.position.clone().sub(controls.target);
    off.applyAxisAngle(new THREE.Vector3(0, 1, 0), a).multiplyScalar(z);
    camera.position.copy(controls.target).add(off);
  });

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas);
  resize();

  function frame(now) {
    if (!alive) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (paused) return;
    if (!canvas.clientWidth) return;
    if (tween) {
      let k = Math.min(1, (now - tween.t0) / tween.ms); k = k * k * (3 - 2 * k);
      controls.target.lerpVectors(tween.fromT, tween.toT, k); camera.position.lerpVectors(tween.fromP, tween.toP, k);
      if (k >= 1) tween = null;
    }
    controls.update();
    if (ready && !still) {
      tBreath += dt * state.rr / 60 * Math.PI * 2; tBeat += dt * state.hr / 60 * Math.PI * 2;
      const b = 1 + (0.018 + 0.04 * state.depth) * (0.5 + 0.5 * Math.sin(tBreath));
      ["lung_l", "lung_r"].forEach(n => { const o = parts[n]; if (o) o.scale.copy(o.userData.s0).multiplyScalar(b); });
      const hb = 1 + 0.045 * Math.pow(Math.max(0, Math.sin(tBeat)), 6);
      if (parts.heart) parts.heart.scale.copy(parts.heart.userData.s0).multiplyScalar(hb);
      if (parts.diaphragm) parts.diaphragm.position.y = (parts.diaphragm.userData.y0 == null ? (parts.diaphragm.userData.y0 = parts.diaphragm.position.y) : parts.diaphragm.userData.y0) - (0.004 + 0.008 * state.depth) * (0.5 + 0.5 * Math.sin(tBreath));
    }
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
  load(opts.sex || "m");

  return {
    setLayer(name, on) { layers[name] = !!on; applyLayers(); },
    layers() { return Object.assign({}, layers); },
    setLens(on) { state.lens = !!on; paint(); },
    update(s) { state.hr = s.hr; state.rr = s.rr; state.depth = s.depth; state.organs = s.organs; if (ready) paint(); },
    select, home, focus, load,
    pause(on) { paused = !!on; },
    sex() { return current; },
    has(name) { return !!parts[name]; },
    dispose() { alive = false; ro.disconnect(); controls.dispose(); renderer.dispose(); }
  };
}

window.Body3D = { create, pretty };
window.dispatchEvent(new Event("body3d-ready"));
