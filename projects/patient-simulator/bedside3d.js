/*
 * Synthetic Patient Simulator: the bedside room.
 * Licensed under the Apache License, Version 2.0. Anatomy: BodyParts3D (CC BY 4.0) via open-anatomy-3d.
 *
 * One rule runs the scene: you cannot see inside a person until you look. The body arrives whole, under a sheet.
 * The scan arch travels over the bed and what it has passed turns to glass. Everything the simulation knows is shown on
 * the body itself: breathing, colour, stillness, the lines and masks that are running.
 *
 * Axes: the patient lies along world x with the head at -x, face up (+y). A second bed stands behind at -z.
 */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const MODELS = { m: "./models/body/anatomy-male.glb", f: "./models/body/anatomy-female.glb" };
const HIDE = new Set(["breast_l", "breast_r", "vagina", "salivary_glands", "reproductive", "prostate", "uterus", "ovary_l", "ovary_r", "fallopian_tubes", "pituitary", "thymus"]);
const TISSUE = {
  brain: 0xd9aaa6, cerebellum: 0xc9938f, brainstem: 0xc99a90, heart: 0xa3262a, liver: 0x7b2c20, lung_l: 0xd49a9c, lung_r: 0xd49a9c,
  kidney_l: 0x8d3a2e, kidney_r: 0x8d3a2e, pancreas: 0xdcb37c, stomach: 0xcf8f80, spleen: 0x6b2a3a, gallbladder: 0x6f8f4a,
  small_intestine: 0xd9a08e, colon: 0xc98f7a, appendix: 0xc98f7a, esophagus: 0xc98a7a, bladder: 0xd6b48a, trachea: 0xded0bd, bronchi: 0xded0bd
};
const SCAN = 0x5ab4ff, BAD = new THREE.Color(0xff4a3d), OK = new THREE.Color(0x46d39a), GREY = new THREE.Color(0x59606e);
const BED = 0.62, LIFT = BED + 0.128, HALF = 0.478, FAR = -1.62, CLOSED = -1.3, OPEN = 1.35;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = k => k * k * (3 - 2 * k), lerp = (a, b, k) => a + (b - a) * k;

export function create(canvas, opts) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); }
  catch (e) { opts.onError("This browser could not start 3D. The case still works with the buttons."); return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.setClearColor(0, 0);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- room ----------
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24, 1, 0.05, 40);
  const hemi = new THREE.HemisphereLight(0xffffff, 0xb9c0d0, 1); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff4e6, 2.3); key.position.set(-2.6, 4.2, 2.2); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.012;
  Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 0.5, far: 10 }); scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0x9db8ff, 0.7); rim.position.set(2, 1.6, -4); scene.add(rim);
  {
    const pm = new THREE.PMREMGenerator(renderer), sc = new THREE.Scene();
    const add = (g, c, p) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); if (p) { m.position.set(...p); m.lookAt(0, 0, 0); } sc.add(m); };
    add(new THREE.SphereGeometry(20, 24, 12), new THREE.Color(0.5, 0.53, 0.6)); add(new THREE.PlaneGeometry(12, 7), new THREE.Color(5, 4.8, 4.5), [-5, 8, 5]); add(new THREE.PlaneGeometry(4, 9), new THREE.Color(1.6, 1.9, 2.6), [9, 3, -3]);
    scene.environment = pm.fromScene(sc, 0.04).texture; pm.dispose();
  }
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.2, color: 0x1a2440 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  // ---------- a material that turns to glass once the scan line has passed ----------
  function openable(mat, U, glass, breath) {
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = "varying float vWX; uniform float uBreath;\n" + sh.vertexShader.replace("#include <begin_vertex>",
        "#include <begin_vertex>\n" + (breath || "") + "\n vWX = (modelMatrix * vec4(transformed, 1.0)).x;");
      sh.fragmentShader = "varying float vWX; uniform float uScan; uniform vec3 uTint; uniform float uTintK; uniform vec3 uSpot; uniform float uSpotK;\n" + sh.fragmentShader
        .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\n if (vWX < uScan) discard;")
        .replace("#include <color_fragment>", "#include <color_fragment>\n" + (glass ? "" : " diffuseColor.rgb = mix(diffuseColor.rgb, uTint, uTintK);"))
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(0.25,0.62,1.0) * 1.6 * smoothstep(0.045, 0.0, vWX - uScan) * step(-1.2, uScan);");
    };
    return mat;
  }
  // Glass: bright at grazing angles, so it reads as an outline and never as fog. Drawn only behind the scan line.
  function glass(color, base, gain, power, U) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uColor: { value: new THREE.Color(color) }, uBase: { value: base }, uGain: { value: gain }, uPower: { value: power }, uScan: U.uScan },
      vertexShader: "varying vec3 vN; varying vec3 vV; varying float vX; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vX = w.x; vec4 mv = viewMatrix * w; vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
      fragmentShader: "uniform vec3 uColor; uniform float uBase, uGain, uPower, uScan; varying vec3 vN; varying vec3 vV; varying float vX; void main(){ if (vX > uScan) discard; float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uPower); gl_FragColor = vec4(uColor, clamp(uBase + f * uGain, 0.0, 1.0)); }"
    });
  }

  // ---------- furniture ----------
  const white = new THREE.MeshStandardMaterial({ color: 0xf4f5f8, roughness: 0.75 }), shellWhite = white.clone(), metal = new THREE.MeshStandardMaterial({ color: 0xc9d0dc, roughness: 0.35, metalness: 0.6 }), DAY = new THREE.Color(0xf4f5f8), NIGHT = new THREE.Color(0x1d2433), STEEL = new THREE.Color(0xc9d0dc), STEELN = new THREE.Color(0x3a4356);
  function mesh(geo, mat, x, y, z, parent) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
  function bed(parent) {
    mesh(new RoundedBoxGeometry(2.12, 0.15, 0.9, 5, 0.06), white, 0, BED - 0.075, 0, parent);
    mesh(new RoundedBoxGeometry(2.16, 0.05, 0.9, 3, 0.02), metal, 0, BED - 0.18, 0, parent);
    mesh(new RoundedBoxGeometry(0.62, 0.36, 0.34, 4, 0.05), metal, 0, BED - 0.38, 0, parent);
    mesh(new RoundedBoxGeometry(1.5, 0.07, 0.62, 4, 0.03), metal, 0, 0.045, 0, parent);
    mesh(new RoundedBoxGeometry(0.045, 0.34, 0.9, 4, 0.02), white, -1.1, BED + 0.03, 0, parent);
    mesh(new RoundedBoxGeometry(0.045, 0.22, 0.9, 4, 0.02), white, 1.1, BED - 0.02, 0, parent);
    const p = mesh(new RoundedBoxGeometry(0.36, 0.1, 0.62, 6, 0.05), white, -0.84, BED + 0.02, 0, parent); return p;
  }
  // The scan arch waits at the foot of the bed.
  const arch = new THREE.Group(); scene.add(arch);
  {
    const pts = [[0, 0.02, 0.64], [0, 0.4, 0.64], [0, 0.78, 0.64]]; for (let i = 1; i < 12; i++) { const a = Math.PI * i / 12; pts.push([0, 0.78 + 0.6 * Math.sin(a), 0.64 * Math.cos(a)]); } pts.push([0, 0.78, -0.64], [0, 0.4, -0.64], [0, 0.02, -0.64]);
    const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
    mesh(new THREE.TubeGeometry(c, 90, 0.055, 18), shellWhite, 0, 0, 0, arch);
  }
  const archGlow = new THREE.MeshBasicMaterial({ color: SCAN, transparent: true, opacity: 0.9 });
  {
    const pts = []; for (let i = 0; i <= 20; i++) { const a = Math.PI * i / 20; pts.push(new THREE.Vector3(0, 0.78 + 0.54 * Math.sin(a), 0.58 * Math.cos(a))); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.008, 8), archGlow); arch.add(m);
  }
  arch.position.x = OPEN;

  // ---------- what is running: drip stand and oxygen ----------
  const kit = new THREE.Group(); scene.add(kit);
  const bags = {}, tubeMat = new THREE.MeshPhysicalMaterial({ color: 0xdfeaf5, roughness: 0.2, transparent: true, opacity: 0.75 });
  mesh(new THREE.CylinderGeometry(0.011, 0.011, 1.55, 12), metal, 0.34, 0.78, 0.74, kit); mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.03, 24), metal, 0.34, 0.02, 0.74, kit);
  mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 8), metal, 0.34, 1.55, 0.74, kit).rotation.x = Math.PI / 2;
  [["fluid", 0x9ed3f0, 0.6], ["press", 0xe9b44c, 0.74], ["blood", 0x9d1b22, 0.88]].forEach(([k, col, z]) => {
    const g = new THREE.Group(), bagMat = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.2, clearcoat: 1, transparent: k === "fluid", opacity: k === "fluid" ? 0.72 : 1 });
    const b = mesh(new RoundedBoxGeometry(0.035, k === "press" ? 0.13 : 0.2, k === "press" ? 0.07 : 0.115, 5, 0.016), bagMat, 0.34, k === "press" ? 1.45 : 1.42, z, g); b.castShadow = true;
    const arm = new THREE.Vector3(-0.12, BED + 0.13, 0.27), c = new THREE.CatmullRomCurve3([new THREE.Vector3(0.34, 1.32, z), new THREE.Vector3(0.33, 1.0, z), new THREE.Vector3(0.2, 0.7, 0.6), new THREE.Vector3(0.02, 0.8, 0.42), arm]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 50, 0.0045, 8), k === "blood" ? bagMat : tubeMat)); kit.add(g); bags[k] = g;
  });
  const airway = {}; let mouth = new THREE.Vector3(-0.68, 0.85, 0);
  function buildAirway() {
    Object.values(airway).forEach(g => kit.remove(g));
    const M = mouth, V = (x, y, z) => new THREE.Vector3(M.x + x, M.y + y, M.z + z), T = (pts, r, mat) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 10), mat);
    airway.nasal = new THREE.Group(); airway.nasal.add(T([V(-0.03, 0.018, 0), V(-0.035, 0.0, 0.05), V(-0.05, -0.06, 0.085), V(0.08, -0.12, 0.13), V(0.0, -0.16, 0.36)], 0.0045, tubeMat));
    airway.nasal.add(T([V(-0.03, 0.018, 0), V(-0.035, 0.0, -0.05), V(-0.05, -0.06, -0.085)], 0.0045, tubeMat));
    airway.mask = new THREE.Group();
    const cup = new THREE.Mesh(new THREE.SphereGeometry(0.055, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.62), new THREE.MeshPhysicalMaterial({ color: 0xc8e6ff, roughness: 0.12, transparent: true, opacity: 0.5, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }));
    cup.position.copy(V(-0.012, 0.0, 0)); cup.scale.set(1.15, 0.85, 0.85); airway.mask.add(cup, T([V(-0.01, 0.045, 0), V(0.04, 0.08, 0.05), V(0.1, 0.0, 0.2), V(0.05, -0.16, 0.42)], 0.008, tubeMat));
    airway.vent = new THREE.Group(); const blue = new THREE.MeshStandardMaterial({ color: 0x6fa8dc, roughness: 0.4 });
    airway.vent.add(T([V(0, -0.005, 0), V(0.005, 0.07, 0.0), V(0.0, 0.13, 0.06), V(-0.1, 0.12, 0.24), V(-0.3, -0.1, 0.42)], 0.011, blue));
    Object.values(airway).forEach(g => { g.visible = false; kit.add(g); });
  }

  // ---------- a patient ----------
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), cache = {};
  let ready = false, token = 0, keys = [], lead = [], patients = [], marks = {}, scanned = false;
  const BASIS = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0));

  function bakeSkin(o) {                                   // into metres, body axes
    const src = o.geometry, p = src.attributes.position, n = p.count, a = new Float32Array(n * 3), v = new THREE.Vector3(); o.updateMatrix();
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrix); v.toArray(a, i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); g.setAttribute("normal", src.attributes.normal); g.setIndex(src.index); return g;
  }
  // The sheet is draped, not modelled: take the height of the body under it, let the cloth span the hollows, then hang the edges.
  function drape(pos, H) {
    const NX = 130, NZ = 70, x0 = H / 2 - 0.735 * H, x1 = 1.09, top = new Float32Array(NX * NZ).fill(BED + 0.006), n = pos.length / 3;
    for (let i = 0; i < n; i++) {
      const bx = pos[i * 3], by = pos[i * 3 + 1], bz = pos[i * 3 + 2];
      if (Math.abs(bx) > 0.112 * H && by > 0.38 * H) continue;                     // arms lie on top of the sheet
      const wx = H / 2 - by, wz = -bx, fx = (wx - x0) / (x1 - x0) * (NX - 1), fz = (wz + HALF) / (2 * HALF) * (NZ - 1), ix = Math.round(fx), iz = Math.round(fz);
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const X = ix + dx, Z = iz + dz; if (X < 0 || Z < 0 || X >= NX || Z >= NZ) continue; const k = X * NZ + Z, y = bz + LIFT + 0.012; if (y > top[k]) top[k] = y; }
    }
    // Cloth cannot follow a steep drop: limit the slope away from every high point, so toes and shoulders hold up a tent.
    const sx = (x1 - x0) / (NX - 1) * 0.95, sz = 2 * HALF / (NZ - 1) * 0.95;
    const LEGS = Math.round((0.33 - x0) / (x1 - x0) * (NX - 1));
    for (let pass = 0; pass < 2; pass++) {
      for (let i = LEGS; i < NX; i++) for (let j = 0; j < NZ; j++) { const k = i * NZ + j; if (i) top[k] = Math.max(top[k], top[k - NZ] - sx); if (j) top[k] = Math.max(top[k], top[k - 1] - sz); }
      for (let i = NX - 1; i >= LEGS; i--) for (let j = NZ - 1; j >= 0; j--) { const k = i * NZ + j; if (i < NX - 1) top[k] = Math.max(top[k], top[k + NZ] - sx); if (j < NZ - 1) top[k] = Math.max(top[k], top[k + 1] - sz); }
    }
    let s = top.slice();
    for (let it = 0; it < 40; it++) { const q = s.slice(); for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const a = i ? i - 1 : 0, b = i < NX - 1 ? i + 1 : i, c = j ? j - 1 : 0, d = j < NZ - 1 ? j + 1 : j; q[i * NZ + j] = Math.max(top[i * NZ + j], (s[a * NZ + j] + s[b * NZ + j] + s[i * NZ + c] + s[i * NZ + d] + 2 * s[i * NZ + j]) / 6); } s = q; }
    for (let it = 0; it < 9; it++) { const q = s.slice(); for (let i = 1; i < NX - 1; i++) for (let j = 1; j < NZ - 1; j++) q[i * NZ + j] = (s[(i - 1) * NZ + j] + s[(i + 1) * NZ + j] + s[i * NZ + j - 1] + s[i * NZ + j + 1] + 2 * s[i * NZ + j]) / 6 + 0.0006; s = q; }
    const SIDE = 16, W = NZ + 2 * SIDE, P = [], C = [], I = [], band = new THREE.Color(0xffffff), cloth = new THREE.Color(0xa9bcdf);
    for (let i = 0; i < NX; i++) for (let j = 0; j < W; j++) {
      const x = lerp(x0, x1, i / (NX - 1)), k = j - SIDE; let y, z;
      if (k >= 0 && k < NZ) { z = -HALF + 2 * HALF * k / (NZ - 1); y = s[i * NZ + k] + 0.0022 * Math.sin(x * 23 + z * 9) * Math.sin(z * 17 - x * 6); const e = clamp((Math.abs(z) - HALF + 0.05) / 0.05, 0, 1); y -= 0.018 * e * e; }
      else { const side = k < 0 ? -1 : 1, d = (k < 0 ? -k : k - NZ + 1) / SIDE, r = Math.min(1, d * 3); z = side * (HALF + 0.026 * Math.sin(r * Math.PI / 2) + 0.012 * d * Math.sin(x * 19 + side)); y = s[i * NZ + (k < 0 ? 0 : NZ - 1)] - 0.018 - 0.27 * d - 0.018 * d * Math.sin(x * 5); }
      P.push(x, y, z); const c = i < 11 ? band : cloth; C.push(c.r, c.g, c.b);
      if (i && j) { const a = (i - 1) * W + j - 1, b = a + 1, c2 = i * W + j - 1, d = c2 + 1; I.push(a, b, c2, b, d, c2); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  // A ward cap, cut from the scalp itself and puffed out a little.
  function cap(skin, H) {
    const p = skin.attributes.position.array, nr = skin.attributes.normal, ix = skin.index, keep = [], used = new Map(), P = [], v = new THREE.Vector3();
    const inside = i => { const y = p[i * 3 + 1] / H, z = p[i * 3 + 2]; return y - 0.42 * z > 0.925 && Math.abs(p[i * 3]) < 0.12; };
    const at = i => { if (used.has(i)) return used.get(i); v.fromBufferAttribute(nr, i).normalize(); const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], e = clamp((y / H - 0.42 * z - 0.925) / 0.02, 0, 1), d = 0.004 + 0.016 * Math.sqrt(e) + 0.0016 * Math.sin(Math.atan2(x, z) * 26) * e; P.push(x + v.x * d, y + v.y * d, z + v.z * d); const n = used.size; used.set(i, n); return n; };
    for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i), b = ix.getX(i + 1), c = ix.getX(i + 2); if (inside(a) && inside(b) && inside(c)) keep.push(at(a), at(b), at(c)); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(keep); g.computeVertexNormals(); return g;
  }
  function patient(data, z) {
    const root = new THREE.Group(), body = new THREE.Group(), inside = new THREE.Group(), U = { uScan: { value: scanned ? OPEN : CLOSED }, uBreath: { value: 0 }, uTint: { value: new THREE.Color(0x9fb0c8) }, uTintK: { value: 0 }, uSpot: { value: new THREE.Vector3() }, uSpotK: { value: 0 } };
    root.position.z = z; bed(root);
    body.matrixAutoUpdate = false; body.matrix.copy(BASIS).setPosition(data.H / 2, LIFT, 0); root.add(body); body.add(inside);
    const cy = (0.735 * data.H).toFixed(3), wx = (data.H / 2 - 0.70 * data.H).toFixed(3);
    const rise = " float br = exp(-pow((position.y - " + cy + ") / 0.17, 2.0)) * exp(-pow(position.x / 0.2, 2.0)) * smoothstep(0.0, 0.08, position.z); transformed.z += br * uBreath;";
    const skin = new THREE.Mesh(data.skin, openable(new THREE.MeshPhysicalMaterial({ color: 0xd8b7a2, roughness: 0.62, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xffb8a0) }), U, false, rise));
    skin.castShadow = skin.receiveShadow = true; body.add(skin);
    const hat = new THREE.Mesh(data.cap, openable(new THREE.MeshStandardMaterial({ color: 0xc3d2ee, roughness: 0.95, side: THREE.DoubleSide }), U, true)); hat.castShadow = true; body.add(hat);
    const ghost = new THREE.Mesh(data.skin, glass(0x9fc4f2, 0.02, 0.62, 2.4, U)); ghost.renderOrder = 6; body.add(ghost);
    const sheet = new THREE.Mesh(data.sheet, openable(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide }), U, true,
      " float br = exp(-pow((position.x - (" + wx + ")) / 0.16, 2.0)) * exp(-pow(position.z / 0.2, 2.0)); transformed.y += br * uBreath;"));
    sheet.castShadow = sheet.receiveShadow = true; root.add(sheet);
    const parts = {};
    data.scene.children.forEach(g => {
      if (g.name === "skin" || g.name === "nerves" && !keys.includes("spinal_cord")) return;
      g.children.forEach(o => {
        const must = keys.includes(o.name) || keys.includes("@" + g.name);
        if (!must && (g.name === "muscles" || g.name === "vessels" || g.name === "nerves" || HIDE.has(o.name))) return;
        const m = new THREE.Mesh(o.geometry); m.position.copy(o.position); m.scale.copy(o.scale); m.quaternion.copy(o.quaternion); m.name = o.name; m.userData = { s0: o.scale.clone(), must, w: lead.includes(o.name) ? 1 : 0.22 };
        if (g.name === "skeleton") { m.material = glass(must ? 0xff9a6a : 0xdfe6f2, 0.03, must ? 0.8 : 0.42, 1.8, U); m.renderOrder = 4; }
        else {
          const vein = /^vein|vena/.test(o.name), pulm = /pulmonary/.test(o.name), base = new THREE.Color(g.name === "vessels" ? (pulm ? 0x9a6ac0 : vein ? 0x4a6fd8 : 0xd23a35) : g.name === "muscles" ? 0x9c4036 : TISSUE[o.name] || 0xb88c80);
          m.material = new THREE.MeshPhysicalMaterial({ color: must ? base : base.clone().lerp(GREY, 0.55), roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3, transparent: !must, opacity: must ? 1 : 0.2, depthWrite: must });
          if (must) m.material.emissive = BAD.clone(); m.renderOrder = must ? 2 : 3;
        }
        parts[o.name] = m; inside.add(m);
      });
    });
    inside.visible = scanned; scene.add(root);
    root.updateMatrixWorld(true); return { root, U, ghost, skin, inside, parts, st: { hr: 80, rr: 16, spo2: 98, sbp: 120, temp: 37, bad: 0, dead: false, treated: false }, phB: 0, phH: 0, amp: 0.012 };
  }
  function drop(p) { scene.remove(p.root); p.root.traverse(o => { if (o.isMesh && o.material !== white && o.material !== metal) o.material.dispose(); }); }

  async function fetchModel(k) {
    if (cache[k]) return cache[k];
    const url = (opts.models && opts.models[k]) || MODELS[k];
    const gltf = opts.fetchModel ? await loader.parseAsync(await opts.fetchModel(k, opts.onProgress), "") : await new Promise((ok, no) => loader.load(url, ok, e => { if (e.total) opts.onProgress(e.loaded / e.total); }, no));
    const s = gltf.scene, skinNode = s.children.find(g => g.name === "skin").children[0], skin = bakeSkin(skinNode), pos = skin.attributes.position.array;
    skin.computeBoundingBox(); const H = skin.boundingBox.max.y; let my = -1, eye = 0, en = 0;
    s.traverse(o => { if (/^eye_/.test(o.name)) { eye += o.position.y; en++; } });
    const lip = (en ? eye / en : 0.935 * H) - 0.068; for (let i = 0; i < pos.length; i += 3) if (Math.abs(pos[i]) < 0.012 && Math.abs(pos[i + 1] - lip) < 0.01) my = Math.max(my, pos[i + 2]);
    return cache[k] = { scene: s, skin, sheet: drape(pos, H), cap: cap(skin, H), H, mouth: new THREE.Vector3(H / 2 - lip, my + LIFT, 0) };
  }
  // Put a patient in the bed. list: mesh names the condition involves.
  async function admit(k, list, first) {
    const mine = ++token; ready = false; keys = list; lead = first || list; scanned = false; canvas.style.opacity = 0;
    let data; try { data = await fetchModel(k); } catch (e) { if (mine === token) opts.onError("The body model did not load. The case still works with the buttons."); return false; }
    if (mine !== token) return false;
    patients.forEach(drop); patients = [patient(data, 0)]; mouth = data.mouth; buildAirway();
    const H = data.H, w = (x, y, z) => new THREE.Vector3(H / 2 - y, z + LIFT, -x);
    marks = { face: mouth.clone().add(new THREE.Vector3(-0.02, 0.05, 0)), chest: w(0, 0.7 * H, 0.14), arm: w(-0.165 * H, 0.565 * H, 0.06), you: new THREE.Vector3(-1.2, 0.8, 0.2), other: new THREE.Vector3(-1.2, 0.8, FAR + 0.2) };
    const box = new THREE.Box3(); patients[0].root.updateMatrixWorld(true); let any = false; Object.values(patients[0].parts).forEach(m => { if (m.userData.must && (m.userData.w === 1)) { box.expandByObject(m); any = true; } });
    marks.organ = any ? box.getCenter(new THREE.Vector3()) : marks.chest.clone(); marks.size = any ? clamp(box.getSize(new THREE.Vector3()).length(), 0.22, 0.9) : 0.6;
    setTwin(false); arch.position.x = OPEN; dimT = dim = 0; ready = true; go("bed", 0); canvas.style.opacity = 1; support({}); return true;
  }
  function setTwin(on) {
    if (on && patients.length < 2) { patients.push(patient(cache[sexOf()], FAR)); }
    if (!on && patients.length > 1) drop(patients.pop());
  }
  function sexOf() { return Object.keys(cache).find(k => cache[k].skin === patients[0].skin.geometry); }
  function support(s) {
    ["fluid", "press", "blood"].forEach(k => { bags[k].visible = !!s[k]; });
    kit.children.forEach(c => { if (c.isMesh) c.visible = !!(s.fluid || s.press || s.blood); });
    if (airway.vent) { airway.vent.visible = !!s.vent; airway.mask.visible = !s.vent && s.o2 === 2; airway.nasal.visible = !s.vent && s.o2 === 1; }
  }

  // ---------- the scan ----------
  let sweep = null, dim = 0, dimT = 0;
  function scan(ms) {
    if (scanned) return Promise.resolve();
    scanned = true; dimT = 1; patients.forEach(p => { p.inside.visible = true; });
    if (still || !ms) { patients.forEach(p => { p.U.uScan.value = OPEN; }); return Promise.resolve(); }
    return new Promise(ok => { sweep = { t0: performance.now(), ms, ok }; });
  }
  function close() { scanned = false; dimT = 0; sweep = null; arch.position.x = OPEN; patients.forEach(p => { p.U.uScan.value = CLOSED; p.inside.visible = false; }); }

  // ---------- camera: fit a set of points between the controls, whatever the screen ----------
  let view = "bed", from = null, to = null, tw = null, yaw = 0, pitch = 0, zoom = 1, insets = { top: 0, bottom: 0, left: 0, right: 0 };
  const camNow = { pos: new THREE.Vector3(2, 3, 4), tgt: new THREE.Vector3() };
  function shot(v) {
    const W = canvas.clientWidth || 1, HH = canvas.clientHeight || 1, tall = W / HH < 0.95, P = (x, y, z) => new THREE.Vector3(x, y, z); let dir, pts;
    if (v === "close") { const r = marks.size * 0.62, c = marks.organ; dir = tall ? P(0.4, 1, 0.45) : P(0.2, 0.8, 1); pts = [P(c.x - r, c.y, c.z), P(c.x + r, c.y, c.z), P(c.x, c.y + r, c.z), P(c.x, c.y - r, c.z), P(c.x, c.y, c.z + r), P(c.x, c.y, c.z - r)]; }
    else if (v === "look") {                       // after the scan: from the crown to the hips, or further if the trouble is lower
      const foot = Math.max(0.12, marks.organ.x + Math.min(marks.size, 0.7) * 0.5); dir = tall ? P(0.42, 1, 0.1) : P(0.1, 0.92, 1);
      pts = []; [-0.98, foot].forEach(x => [BED + 0.05, 0.98].forEach(y => [-0.36, 0.36].forEach(z => pts.push(P(x, y, z)))));
    }
    else {
      const z0 = v === "twin" ? FAR - 0.45 : -0.5, y1 = 1.0; dir = tall ? P(v === "twin" ? 0.42 : 0.62, 1, v === "twin" ? 0.02 : 0.2) : v === "twin" ? P(0.18, 0.78, 1) : P(0.16, 0.66, 1);
      pts = []; [-1.13, v === "bed" ? 1.42 : 1.13].forEach(x => [v === "twin" ? 0.5 : 0.25, y1].forEach(y => [z0, 0.55].forEach(z => pts.push(P(x, y, z)))));
      if (tall && v === "bed") pts = pts.filter(p => p.x < 1.2 || p.y < 1);
    }
    dir.normalize(); const sph = new THREE.Spherical().setFromVector3(dir); sph.theta += yaw; sph.phi = clamp(sph.phi - pitch, 0.12, 1.45); dir.setFromSpherical(sph);
    const c = new THREE.Box3().setFromPoints(pts).getCenter(P(0, 0, 0)), cam = camera.clone(); cam.clearViewOffset(); cam.aspect = W / HH; cam.updateProjectionMatrix();
    const fw = (W - insets.left - insets.right) / W, fh = (HH - insets.top - insets.bottom) / HH, q = P(0, 0, 0); let d = 6, tgt = c.clone();
    for (let it = 0; it < 14; it++) {                           // centre the points, then set the distance that just holds them
      cam.position.copy(tgt).addScaledVector(dir, d); cam.lookAt(tgt); cam.updateMatrixWorld(true);
      let x0 = 9, x1 = -9, y0 = 9, y2 = -9; pts.forEach(p => { q.copy(p).project(cam); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y2 = Math.max(y2, q.y); });
      const hh = Math.tan(camera.fov * Math.PI / 360) * d, right = P(1, 0, 0).applyQuaternion(cam.quaternion), up = P(0, 1, 0).applyQuaternion(cam.quaternion);
      tgt.addScaledVector(right, (x0 + x1) / 2 * hh * W / HH).addScaledVector(up, (y0 + y2) / 2 * hh);
      d *= Math.pow(Math.max((x1 - x0) / 2 / fw, (y2 - y0) / 2 / fh), 0.8);
    }
    d *= zoom; return { pos: tgt.clone().addScaledVector(dir, d), tgt };
  }
  function go(v, ms) {
    view = v; yaw = pitch = 0; zoom = 1; if (!ready && !patients.length) return; to = shot(v);
    if (still || !ms) { camNow.pos.copy(to.pos); camNow.tgt.copy(to.tgt); tw = null; } else { from = { pos: camNow.pos.clone(), tgt: camNow.tgt.clone() }; tw = { t0: performance.now(), ms }; }
  }
  const touches = new Map(); let pinch = 0;
  canvas.addEventListener("pointerdown", e => { touches.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", e => {
    const o = touches.get(e.pointerId); if (!o || !patients.length) return;
    if (touches.size === 1) { yaw = clamp(yaw - (e.clientX - o[0]) * 0.005, -1.3, 1.3); pitch = clamp(pitch + (e.clientY - o[1]) * 0.004, -0.5, 0.5); }
    touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (touches.size === 2) { const [a, b] = [...touches.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom = clamp(zoom * pinch / d, 0.35, 1.3); pinch = d; }
    tw = null; to = shot(view); camNow.pos.copy(to.pos); camNow.tgt.copy(to.tgt);
  });
  ["pointerup", "pointercancel"].forEach(n => canvas.addEventListener(n, e => { touches.delete(e.pointerId); pinch = 0; }));
  canvas.addEventListener("wheel", e => { e.preventDefault(); if (!patients.length) return; zoom = clamp(zoom * Math.exp(e.deltaY * 0.001), 0.35, 1.3); tw = null; to = shot(view); camNow.pos.copy(to.pos); camNow.tgt.copy(to.tgt); }, { passive: false });

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.setViewOffset(w, h, (insets.right - insets.left) / 2, (insets.bottom - insets.top) / 2, w, h); camera.updateProjectionMatrix();
    if (patients.length && !tw) { to = shot(view); camNow.pos.copy(to.pos); camNow.tgt.copy(to.tgt); }
  }
  new ResizeObserver(resize).observe(canvas);

  // ---------- every frame ----------
  const v3 = new THREE.Vector3(), PALE = new THREE.Color(0xcfd2d6), BLUE = new THREE.Color(0x7f93bd), RED = new THREE.Color(0xe08a78), LIVE = new THREE.Color(0x9fc4f2), DEADC = new THREE.Color(0xa9afb8);
  let last = performance.now();
  function step(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (tw) { const k = ease(Math.min(1, (now - tw.t0) / tw.ms)); camNow.pos.lerpVectors(from.pos, to.pos, k); camNow.tgt.lerpVectors(from.tgt, to.tgt, k); if (k >= 1) tw = null; }
    camera.position.copy(camNow.pos); camera.lookAt(camNow.tgt);
    if (sweep) {
      const k = Math.min(1, (now - sweep.t0) / sweep.ms), a = Math.min(1, k / 0.3), b = clamp((k - 0.3) / 0.7, 0, 1);      // the arch runs up to the head, then reads its way back down
      arch.position.x = k < 0.3 ? lerp(OPEN, -1.12, ease(a)) : lerp(-1.12, OPEN, ease(b)); if (k >= 0.3) patients.forEach(p => { p.U.uScan.value = arch.position.x; });
      if (k >= 1) { const ok = sweep.ok; sweep = null; ok(); }
    }
    dim += (dimT - dim) * Math.min(1, dt * 3); if (still) dim = dimT;
    key.intensity = lerp(2.3, 0.5, dim); hemi.intensity = lerp(1, 0.18, dim); scene.environmentIntensity = lerp(0.62, 0.2, dim); rim.intensity = lerp(0.7, 1.5, dim); floor.material.opacity = lerp(0.2, 0.5, dim);
    white.color.lerpColors(DAY, NIGHT, dim); metal.color.lerpColors(STEEL, STEELN, dim); arch.visible = view !== "twin" && view !== "close";
    tubeMat.opacity = lerp(0.75, 0.3, dim);
    archGlow.opacity = sweep ? 1 : 0.45;
    patients.forEach(p => {
      const s = p.st, alive = !s.dead && s.rr > 0; p.phB += dt * s.rr / 60 * Math.PI * 2; p.phH += dt * s.hr / 60 * Math.PI * 2;
      const target = alive && !still ? 0.011 + 0.014 * clamp((s.rr - 14) / 20, 0, 1) : 0; p.amp += (target - p.amp) * Math.min(1, dt * 2); const inh = 0.5 - 0.5 * Math.cos(p.phB); p.U.uBreath.value = p.amp * inh;
      const t = p.U.uTint.value, low = clamp((112 - s.sbp) / 50, 0, 1), blue = clamp((94 - s.spo2) / 18, 0, 1), hot = clamp((s.temp - 37.8) / 2.5, 0, 1);
      let k = 0; if (s.dead) { t.copy(DEADC); k = 0.85; } else if (blue > 0.02 || low > 0.02) { t.copy(PALE).lerp(BLUE, blue / (blue + low + 0.001)); k = 0.62 * Math.max(low, blue); } else if (hot) { t.copy(RED); k = 0.4 * hot; }
      p.U.uTintK.value += (k - p.U.uTintK.value) * Math.min(1, dt * 3 + (still ? 1 : 0));
      if (!p.inside.visible) return;
      const gu = p.ghost.material.uniforms; gu.uColor.value.copy(s.dead ? GREY : LIVE).lerp(BAD, s.dead || s.treated ? 0 : 0.75 * s.bad); gu.uGain.value = s.dead ? 0.35 : view === "twin" ? 1 : 0.66; gu.uBase.value = s.dead ? 0.02 : view === "twin" ? 0.07 : 0.025;
      const beat = alive && s.hr > 0 && !still ? Math.pow(Math.max(0, Math.sin(p.phH)), 6) : 0, air = 1 + p.amp * 3 * inh;
      ["lung_l", "lung_r"].forEach(n => { const o = p.parts[n]; if (o) o.scale.copy(o.userData.s0).multiplyScalar(air); }); if (p.parts.heart) p.parts.heart.scale.copy(p.parts.heart.userData.s0).multiplyScalar(1 + 0.05 * beat);
      Object.values(p.parts).forEach(o => { if (!o.userData.must || !o.material.emissive) return; o.material.emissive.copy(s.dead ? GREY : s.treated ? OK : BAD); o.material.emissiveIntensity = s.dead ? 0.12 : (s.treated ? 0.1 + 0.35 * s.bad : 0.2 + 0.75 * s.bad) * (0.8 + 0.2 * beat) * o.userData.w; });
    });
    renderer.render(scene, camera);
    if (opts.onFrame) opts.onFrame();
  }
  let running = true; const loop = now => { requestAnimationFrame(loop); if (running && !document.hidden) step(now); }; requestAnimationFrame(loop);

  return {
    admit, scan, close, support, go, twin: setTwin, step,
    run(on) { running = on; last = performance.now(); },
    set(i, s) { if (patients[i]) Object.assign(patients[i].st, s); },
    at(name) { const m = name === "scan" ? v3.set(arch.position.x, 1.36, 0) : marks[name] && v3.copy(marks[name]); if (!m) return null; m.project(camera); return { x: (m.x + 1) / 2 * canvas.clientWidth, y: (1 - m.y) / 2 * canvas.clientHeight, ok: m.z < 1 }; },
    insets(o) { insets = o; resize(); }, isOpen: () => scanned, ready: () => ready
  };
}
window.Room3D = { create };
window.dispatchEvent(new Event("room3d-ready"));
