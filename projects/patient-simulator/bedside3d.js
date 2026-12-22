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
  // A: jaundice, flush, spots, neck veins.  B: mottling, sweat, unused, unused.  Positions are in body metres.
  const SKINFN = `float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
    float seg(vec2 p, vec2 a, vec2 b){ vec2 q = p-a, d = b-a; return length(q - d * clamp(dot(q,d)/dot(d,d), 0.0, 1.0)); }
    vec3 signs(vec3 c){
      c = mix(c, vec3(0.62, 0.42, 0.06), 0.62 * uSignA.x);
      c = mix(c, vec3(0.66, 0.13, 0.10), (0.34 + 0.22 * vn(vBP.xy * 34.0)) * uSignA.y);
      float web = smoothstep(0.09, 0.0, abs(vn(vBP.xy * 26.0) - 0.5)); c = mix(c, vec3(0.30, 0.10, 0.24), 0.55 * web * uSignB.x);
      vec2 g = vBP.xy * 78.0, id = floor(g); float r = 0.16 + 0.22 * h21(id + 7.0), d = length(fract(g) - 0.5 - 0.22 * (vec2(h21(id), h21(id + 3.0)) - 0.5));
      c = mix(c, vec3(0.20, 0.015, 0.07), uSignA.z * step(0.62, h21(id + 1.7)) * smoothstep(r, r - 0.1, d) * 0.9);
      vec2 q = vec2(abs(vBP.x), vBP.y / uH); q.y = (q.y - 0.8) * uH; float wob = 0.003 * sin(q.y * 90.0), v = seg(q + vec2(wob, 0.0), vec2(0.052, 0.085 * uH), vec2(0.030, 0.022 * uH));
      c = mix(c, vec3(0.16, 0.20, 0.44), uSignA.w * smoothstep(0.0062, 0.0018, v) * step(0.0, vBP.z + 0.06) * 0.8);
      return c; }
  `;
  function openable(mat, U, glass, breath, hem) {
    mat.customProgramCacheKey = () => [glass, hem, breath].join("|");
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = (hem ? "attribute float aEdge; varying float vEdge;\n" : "") + "varying float vWX; varying vec3 vWP; varying vec3 vBP; uniform float uBreath; uniform float uBelly;\n" + sh.vertexShader.replace("#include <begin_vertex>",
        "#include <begin_vertex>\n" + (hem ? " vEdge = aEdge;" : "") + (breath || "") + "\n vBP = position; vWP = (modelMatrix * vec4(transformed, 1.0)).xyz; vWX = vWP.x;");
      sh.fragmentShader = (hem ? "varying float vEdge;\n" : "") + "varying float vWX; uniform float uScan; uniform vec3 uTint; uniform float uTintK; varying vec3 vWP; varying vec3 vBP; uniform vec4 uWin; uniform vec4 uSignA; uniform vec4 uSignB; uniform float uH;\n" + (glass ? "" : SKINFN) + sh.fragmentShader
        .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\n float win = length(vWP.xz - uWin.xy) - uWin.z; if (vWX < uScan || win < 0.0) discard;" + (hem ? " if (vEdge < 0.92) discard;" : ""))
        .replace("#include <color_fragment>", "#include <color_fragment>\n" + (glass ? "" : " diffuseColor.rgb = signs(diffuseColor.rgb); diffuseColor.rgb = mix(diffuseColor.rgb, uTint, uTintK);"))
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n" + (glass ? "" : " roughnessFactor = mix(roughnessFactor, 0.16 + 0.3 * step(0.55, h21(floor(vBP.xy * 260.0))), uSignB.y);"))
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(0.25,0.62,1.0) * 1.6 * smoothstep(0.045, 0.0, vWX - uScan) * step(-1.2, uScan) + vec3(0.25,0.62,1.0) * 1.2 * smoothstep(0.012, 0.0, win) * step(0.01, uWin.z);");
    };
    return mat;
  }
  // Glass: bright at grazing angles, so it reads as an outline and never as fog. Drawn only behind the scan line.
  function glass(color, base, gain, power, U) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uColor: { value: new THREE.Color(color) }, uBase: { value: base }, uGain: { value: gain }, uPower: { value: power }, uScan: U.uScan, uWin: U.uWin },
      vertexShader: "varying vec3 vN; varying vec3 vV; varying vec3 vX; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vX = w.xyz; vec4 mv = viewMatrix * w; vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
      fragmentShader: "uniform vec3 uColor; uniform float uBase, uGain, uPower, uScan; uniform vec4 uWin; varying vec3 vN; varying vec3 vV; varying vec3 vX; void main(){ if (vX.x > uScan && length(vX.xz - uWin.xy) > uWin.z) discard; float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uPower); gl_FragColor = vec4(uColor, clamp(uBase + f * uGain, 0.0, 1.0)); }"
    });
  }

  // ---------- furniture ----------
  const white = new THREE.MeshStandardMaterial({ color: 0xf4f5f8, roughness: 0.75 }), shellWhite = white.clone(), metal = new THREE.MeshStandardMaterial({ color: 0xc9d0dc, roughness: 0.35, metalness: 0.6 }), DAY = new THREE.Color(0xf4f5f8), NIGHT = new THREE.Color(0x1d2433), STEEL = new THREE.Color(0xc9d0dc), STEELN = new THREE.Color(0x3a4356), CLOTH = new THREE.Color(0xffffff), CLOTHN = new THREE.Color(0x3b4664);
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
  // Everything that is not a scanner comes on a trolley.
  const cart = new THREE.Group(); scene.add(cart); cart.position.set(1.42, 0, 0);
  mesh(new RoundedBoxGeometry(0.34, 0.03, 0.5, 4, 0.012), shellWhite, 0, 0.84, 0, cart); mesh(new RoundedBoxGeometry(0.34, 0.03, 0.5, 4, 0.012), shellWhite, 0, 0.4, 0, cart);
  [[-0.14, -0.22], [0.14, -0.22], [-0.14, 0.22], [0.14, 0.22]].forEach(([x, z]) => mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.86, 10), metal, x, 0.43, z, cart));
  const glassTube = new THREE.MeshPhysicalMaterial({ color: 0xdfeaf5, roughness: 0.08, transparent: true, opacity: 0.45, depthWrite: false }), red = new THREE.MeshStandardMaterial({ color: 0x8f1a20, roughness: 0.3 }), blueS = new THREE.MeshStandardMaterial({ color: 0x6fa8dc, roughness: 0.45 }), screen = new THREE.MeshBasicMaterial({ color: 0x9cc9f5 });
  const trays = {};
  function tray(names, build) { const g = new THREE.Group(); build(g); cart.add(g); names.forEach(n => { trays[n] = g; }); }
  tray(["lab", "needle"], g => { mesh(new RoundedBoxGeometry(0.12, 0.05, 0.34, 4, 0.01), blueS, 0, 0.88, 0, g); for (let i = 0; i < 4; i++) { const z = -0.12 + i * 0.08; mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.13, 16), glassTube, 0, 0.96, z, g); mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.07, 16), red, 0, 0.935, z, g); mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.025, 16), blueS, 0, 1.03, z, g); } });
  tray(["us", "ecg", "scope"], g => { mesh(new RoundedBoxGeometry(0.04, 0.27, 0.38, 5, 0.018), shellWhite, 0.03, 1.02, 0, g).rotation.z = -0.16; const s = mesh(new THREE.PlaneGeometry(0.33, 0.22), screen, 0.006, 1.025, 0, g); s.rotation.set(0, -Math.PI / 2, 0); s.rotation.order = "YXZ"; s.rotation.x = -0.16; s.castShadow = false; });
  tray(["bedside"], g => { const c = new THREE.CatmullRomCurve3([[0.02, 0.9, -0.12], [-0.08, 0.875, -0.02], [0.05, 0.875, 0.08], [-0.02, 0.875, 0.16]].map(p => new THREE.Vector3(...p))); mesh(new THREE.TubeGeometry(c, 50, 0.007, 10), blueS, 0, 0, 0, g); mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.014, 24), metal, -0.02, 0.88, 0.17, g); });
  const probe = new THREE.Group(); scene.add(probe); probe.visible = false; mesh(new THREE.CapsuleGeometry(0.018, 0.09, 8, 18), shellWhite, 0, 0.1, 0, probe); mesh(new RoundedBoxGeometry(0.07, 0.035, 0.026, 5, 0.012), blueS, 0, 0.03, 0, probe); probe.rotation.set(0.35, 0.4, 0.25);
  const scanner = () => tool === "ct" || tool === "mri" || tool === "xray";

  // ---------- what is running: drip stand and oxygen ----------
  const kit = new THREE.Group(); scene.add(kit);
  const arm = new THREE.Vector3(-0.12, BED + 0.13, 0.27), lines = [], bags = {}, tubeMat = new THREE.MeshPhysicalMaterial({ color: 0xdfeaf5, roughness: 0.2, transparent: true, opacity: 0.75 });
  mesh(new THREE.CylinderGeometry(0.011, 0.011, 1.55, 12), metal, 0.34, 0.78, 0.74, kit); mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.03, 24), metal, 0.34, 0.02, 0.74, kit);
  mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 8), metal, 0.34, 1.55, 0.74, kit).rotation.x = Math.PI / 2;
  [["fluid", 0x9ed3f0, 0.6], ["press", 0xe9b44c, 0.74], ["blood", 0x9d1b22, 0.88]].forEach(([k, col, z]) => {
    const g = new THREE.Group(), bagMat = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.2, clearcoat: 1, transparent: k === "fluid", opacity: k === "fluid" ? 0.72 : 1 });
    const b = mesh(new RoundedBoxGeometry(0.035, k === "press" ? 0.13 : 0.2, k === "press" ? 0.07 : 0.115, 5, 0.016), bagMat, 0.34, k === "press" ? 1.45 : 1.42, z, g); b.castShadow = true;
    const c = () => new THREE.CatmullRomCurve3([new THREE.Vector3(0.34, 1.32, z), new THREE.Vector3(0.33, 1.0, z), new THREE.Vector3(0.2, 0.7, 0.6), new THREE.Vector3(lerp(0.2, arm.x, 0.6), 0.78, 0.44), arm]);
    const line = new THREE.Mesh(new THREE.TubeGeometry(c(), 50, 0.0045, 8), k === "blood" ? bagMat : tubeMat); g.add(line); lines.push(() => { line.geometry.dispose(); line.geometry = new THREE.TubeGeometry(c(), 50, 0.0045, 8); }); kit.add(g); bags[k] = g;
  });
  Object.defineProperty(bags, "redraw", { value: () => lines.forEach(f => f()) });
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
    Object.values(airway).forEach(g => { g.visible = false; g.position.copy(M).multiplyScalar(1 - kid); g.scale.setScalar(kid); kit.add(g); });
  }

  // ---------- a patient ----------
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), cache = {};
  let signLook = {}, kid = 1, tool = "ct", ready = false, token = 0, keys = [], lead = [], patients = [], marks = {}, scanned = false;
  const BASIS = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0));

  function bakeSkin(o) {                                   // into metres, body axes
    const src = o.geometry, p = src.attributes.position, n = p.count, a = new Float32Array(n * 3), v = new THREE.Vector3(); o.updateMatrix();
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrix); v.toArray(a, i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); g.setAttribute("normal", src.attributes.normal); g.setIndex(src.index); return g;
  }
  // The sheet is draped, not modelled: take the height of the body under it, let the cloth span the hollows, then hang the edges.
  function drape(pos, H, X0, at, lift, wide) {
    const NX = 130, NZ = 70, x0 = X0 - at(0.735), x1 = 1.09, top = new Float32Array(NX * NZ).fill(BED + 0.006), n = pos.length / 3;
    for (let i = 0; i < n; i++) {
      const bx = pos[i * 3], by = pos[i * 3 + 1], bz = pos[i * 3 + 2];
      if (Math.abs(bx) > 0.112 * H * wide && by > at(0.38)) continue;                     // arms lie on top of the sheet
      const wx = X0 - by, wz = -bx, fx = (wx - x0) / (x1 - x0) * (NX - 1), fz = (wz + HALF) / (2 * HALF) * (NZ - 1), ix = Math.round(fx), iz = Math.round(fz);
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const X = ix + dx, Z = iz + dz; if (X < 0 || Z < 0 || X >= NX || Z >= NZ) continue; const k = X * NZ + Z, y = bz + lift + 0.012; if (y > top[k]) top[k] = y; }
    }
    // Cloth cannot follow a steep drop: limit the slope away from every high point, so toes and shoulders hold up a tent.
    const sx = (x1 - x0) / (NX - 1) * 0.95, sz = 2 * HALF / (NZ - 1) * 0.95;
    const LEGS = Math.round((X0 - at(0.31) - x0) / (x1 - x0) * (NX - 1));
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
    const p = skin.attributes.position.array, nr = skin.attributes.normal, ix = skin.index, keep = [], used = new Map(), P = [], ED = [], v = new THREE.Vector3();
    const inside = i => { const y = p[i * 3 + 1] / H, z = p[i * 3 + 2]; return y - 0.42 * z > 0.895 && Math.abs(p[i * 3]) < 0.12; };
    const at = i => { if (used.has(i)) return used.get(i); v.fromBufferAttribute(nr, i).normalize(); const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], e = clamp((y / H - 0.42 * z - 0.925) / 0.02, 0, 1), d = 0.004 + 0.016 * Math.sqrt(e) + 0.0016 * Math.sin(Math.atan2(x, z) * 26) * e; ED.push(y / H - 0.42 * z); P.push(x + v.x * d, y + v.y * d, z + v.z * d); const n = used.size; used.set(i, n); return n; };
    for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i), b = ix.getX(i + 1), c = ix.getX(i + 2); if (inside(a) && inside(b) && inside(c)) keep.push(at(a), at(b), at(c)); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("aEdge", new THREE.Float32BufferAttribute(ED, 1)); g.setIndex(keep); g.computeVertexNormals(); return g;
  }
  function patient(data, z) {
    const root = new THREE.Group(), body = new THREE.Group(), inside = new THREE.Group(), U = { uScan: { value: scanned ? OPEN : CLOSED }, uBreath: { value: 0 }, uTint: { value: new THREE.Color(0x9fb0c8) }, uTintK: { value: 0 }, uWin: { value: new THREE.Vector4() }, uSignA: { value: new THREE.Vector4() }, uSignB: { value: new THREE.Vector4() }, uBelly: { value: 0 }, uH: { value: data.H } };
    root.position.z = z; const pillow = bed(root); if (data.map) { pillow.position.y = data.lift + data.nape - 0.03; pillow.scale.set(0.8, 1, 0.7); pillow.position.x = -0.84; }
    body.matrixAutoUpdate = false; body.matrix.copy(BASIS).setPosition(data.X0, data.lift, 0); root.add(body); body.add(inside);
    const f = n => n.toFixed(4), cy = f(data.at(0.735)), wx = f(data.X0 - data.at(0.70)), by = f(data.at(0.6)), bx = f(data.X0 - data.at(0.6)), k = data.H / 1.7, K = f(k);
    const rise = " float br = exp(-pow((position.y - " + cy + ") / (0.17 * " + K + "), 2.0)) * exp(-pow(position.x / (0.2 * " + K + "), 2.0)) * smoothstep(0.0, 0.08 * " + K + ", position.z); transformed.z += br * uBreath + uBelly * exp(-pow((position.y - " + by + ") / (0.12 * " + K + "), 2.0)) * exp(-pow(position.x / (0.13 * " + K + "), 2.0)) * smoothstep(0.0, 0.06 * " + K + ", position.z);";
    const skin = new THREE.Mesh(data.skin, openable(new THREE.MeshPhysicalMaterial({ color: 0xd8b7a2, roughness: 0.62, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xffb8a0) }), U, false, rise));
    skin.castShadow = skin.receiveShadow = true; body.add(skin);
    const hat = new THREE.Mesh(data.cap, openable(new THREE.MeshStandardMaterial({ color: 0xc3d2ee, roughness: 0.95, side: THREE.DoubleSide }), U, true, "", true)); hat.castShadow = true; body.add(hat);
    const ghost = new THREE.Mesh(data.skin, glass(0x9fc4f2, 0.02, 0.62, 2.4, U)); ghost.renderOrder = 6; body.add(ghost);
    const sheet = new THREE.Mesh(data.sheet, openable(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide }), U, true,
      " float br = exp(-pow((position.x - (" + wx + ")) / (0.16 * " + K + "), 2.0)) * exp(-pow(position.z / (0.2 * " + K + "), 2.0)); transformed.y += br * uBreath + uBelly * exp(-pow((position.x - (" + bx + ")) / (0.14 * " + K + "), 2.0)) * exp(-pow(position.z / (0.15 * " + K + "), 2.0));"));
    sheet.castShadow = sheet.receiveShadow = true; root.add(sheet);
    const parts = {};
    data.scene.children.forEach(g => {
      if (g.name === "skin" || g.name === "nerves" && !keys.includes("spinal_cord")) return;
      g.children.forEach(o => {
        const must = keys.includes(o.name) || keys.includes("@" + g.name);
        if (!must && (g.name === "muscles" || g.name === "vessels" || g.name === "nerves" || HIDE.has(o.name))) return;
        const m = new THREE.Mesh(o.geometry); m.name = o.name;
        if (data.map) {                                     // re-proportioned about its own centre, so it can still beat and breathe
          data.geo = data.geo || {}; let q = data.geo[o.name];
          if (!q) { const src = o.geometry.attributes.position, a = new Float32Array(src.count * 3), v = new THREE.Vector3(); o.updateMatrix(); const c = data.map(o.position.clone()); for (let i = 0; i < src.count; i++) { data.map(v.fromBufferAttribute(src, i).applyMatrix4(o.matrix)).sub(c).toArray(a, i * 3); }
            const g2 = new THREE.BufferGeometry(); g2.setAttribute("position", new THREE.BufferAttribute(a, 3)); g2.setAttribute("normal", o.geometry.attributes.normal); g2.setIndex(o.geometry.index); q = data.geo[o.name] = { g: g2, c }; }
          m.geometry = q.g; m.position.copy(q.c);
        } else { m.position.copy(o.position); m.scale.copy(o.scale); m.quaternion.copy(o.quaternion); } m.userData = { s0: m.scale.clone(), must, w: lead.includes(o.name) ? 1 : 0.22 };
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
    root.updateMatrixWorld(true); return { root, U, ghost, skin, data, sheet, inside, parts, st: { hr: 80, rr: 16, spo2: 98, sbp: 120, temp: 37, bad: 0, dead: false, treated: false }, phB: 0, phH: 0, amp: 0.012 };
  }
  function drop(p) { scene.remove(p.root); p.root.traverse(o => { if (o.isMesh && o.material !== white && o.material !== metal) o.material.dispose(); }); }

  // Height and proportions by age (rounded growth-chart medians). The head is a quarter of a newborn and an eighth of an adult.
  const GROW = [[0, 0.5, 0.25, 0.36], [0.5, 0.67, 0.235, 0.37], [1, 0.75, 0.225, 0.38], [2, 0.87, 0.2, 0.41], [5, 1.09, 0.172, 0.44], [9, 1.33, 0.155, 0.455], [13, 1.56, 0.14, 0.468], [16, 1.7, 0.135, 0.47]];
  function grown(H, age) {
    if (age == null || age >= 16) return { H, at: f => f * H, map: null, wide: 1, scale: 1 };
    let i = 1; while (GROW[i][0] < age) i++; const a = GROW[i - 1], b = GROW[i], t = (age - a[0]) / (b[0] - a[0]), h = lerp(a[1], b[1], t), head = lerp(a[2], b[2], t), leg = lerp(a[3], b[3], t);
    const F = [[0, 0], [0.47, leg], [0.862, 1 - head], [1, 1]], fy = f => { if (f >= 1) return h * f; let j = 1; while (F[j][0] < f) j++; const p = F[j - 1], q = F[j]; return h * (p[1] + (q[1] - p[1]) * Math.max(0, f - p[0]) / (q[0] - p[0])); };
    const wide = lerp(1.32, 1, clamp(age / 13, 0, 1)), body = h / H * wide, skull = head * h / (0.138 * H);
    return { H: h, at: fy, wide, scale: h / H, map(v) { const f = v.y / H, k = ease(clamp((f - 0.835) / 0.06, 0, 1)), s = lerp(body, skull, k); v.set(v.x * s, fy(f), v.z * s); return v; } };
  }
  function remap(g, map) { const p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { map(v.fromBufferAttribute(p, i)); p.setXYZ(i, v.x, v.y, v.z); } return g; }

  async function fetchModel(k, age) {
    const id = k + (age == null || age >= 16 ? "" : age.toFixed(2)); if (cache[id]) return cache[id];
    const base = await fetchBase(k), G = grown(base.H, age); let skin = base.skin, hat = base.cap, m = base.mouth.clone();
    if (G.map) { const cp = g => { const c = new THREE.BufferGeometry(); c.setAttribute("position", new THREE.BufferAttribute(g.attributes.position.array.slice(), 3)); if (g.attributes.aEdge) c.setAttribute("aEdge", g.attributes.aEdge); c.setIndex(g.index); remap(c, G.map); c.computeVertexNormals(); return c; }; skin = cp(skin); hat = cp(hat); G.map(m); }
    const pos = skin.attributes.position.array; let low = 0; for (let i = 0; i < pos.length; i += 3) if (pos[i + 1] > G.at(0.5) && pos[i + 1] < G.at(0.8)) low = Math.min(low, pos[i + 2]);
    let nape = 0; for (let i = 0; i < pos.length; i += 3) if (pos[i + 1] > G.at(0.9)) nape = Math.min(nape, pos[i + 2]);
    const X0 = G.H - 0.86, lift = BED - low - 0.016;
    // Where the near arm really is, read from the mesh, since the two bodies hold their arms differently.
    const limb = f => { let n = 0, x = 0, z = 0; for (let i = 0; i < pos.length; i += 3) if (pos[i] < -0.115 * G.H * G.wide && Math.abs(pos[i + 1] - G.at(f)) < 0.012 * G.H) { n++; x += pos[i]; z = Math.max(z, pos[i + 2]); } return new THREE.Vector3(X0 - G.at(f), (n ? z : 0.05) + lift, n ? -x / n : 0.28); };
    return cache[id] = { arm: limb(0.565), hand: limb(0.5), scene: base.scene, skin, cap: hat, H: G.H, at: G.at, map: G.map, nape, X0, lift, k: G.scale, sheet: drape(pos, G.H, X0, G.at, lift, G.wide), mouth: new THREE.Vector3(X0 - m.y, m.z + lift, 0) };
  }
  const bases = {};
  async function fetchBase(k) {
    if (bases[k]) return bases[k];
    const url = (opts.models && opts.models[k]) || MODELS[k];
    const gltf = opts.fetchModel ? await loader.parseAsync(await opts.fetchModel(k, opts.onProgress), "") : await new Promise((ok, no) => loader.load(url, ok, e => { if (e.total) opts.onProgress(e.loaded / e.total); }, no));
    const s = gltf.scene, skinNode = s.children.find(g => g.name === "skin").children[0], skin = bakeSkin(skinNode), pos = skin.attributes.position.array;
    skin.computeBoundingBox(); const H = skin.boundingBox.max.y; let my = -1, eye = 0, en = 0;
    s.traverse(o => { if (/^eye_/.test(o.name)) { eye += o.position.y; en++; } });
    const lip = (en ? eye / en : 0.935 * H) - 0.068; for (let i = 0; i < pos.length; i += 3) if (Math.abs(pos[i]) < 0.012 && Math.abs(pos[i + 1] - lip) < 0.01) my = Math.max(my, pos[i + 2]);
    return bases[k] = { scene: s, skin, cap: cap(skin, H), H, mouth: new THREE.Vector3(0, lip, my) };
  }
  // Put a patient in the bed. list: mesh names the condition involves.
  async function admit(k, list, first, age, look) {
    const mine = ++token; ready = false; keys = list; lead = first || list; scanned = false; canvas.style.opacity = 0;
    let data; try { data = await fetchModel(k, age); } catch (e) { if (mine === token) opts.onError("The body model did not load. The case still works with the buttons."); return false; }
    if (mine !== token) return false;
    patients.forEach(drop); signLook = look || {}; patients = [patient(data, 0)]; mouth = data.mouth; kid = data.k; buildAirway();
    const H = data.H, q = data.k, w = (x, f, z) => new THREE.Vector3(data.X0 - data.at(f), z * q + data.lift, -x * q);
    marks = { face: mouth.clone().add(new THREE.Vector3(-0.02, 0.05 * q, 0)), chest: w(0, 0.7, 0.14), arm: data.arm.clone(), test: new THREE.Vector3(1.4, 1.1, 0), you: new THREE.Vector3(-1.2, 0.8, 0.2), other: new THREE.Vector3(-1.2, 0.8, FAR + 0.2),
      "s-head": w(0.05, 0.965, 0.1), "s-eyes": w(-0.03, 0.935, 0.1), "s-mouth": mouth.clone(), "s-neck": w(0.045, 0.85, 0.06), "s-heart": w(0.04, 0.73, 0.13), "s-chest": w(-0.08, 0.745, 0.12), "s-belly": w(-0.02, 0.6, 0.13), "s-back": w(-0.14, 0.62, 0.02), "s-pelvis": w(0, 0.5, 0.12), "s-legs": w(-0.1, 0.33, 0.08), "s-arm": data.hand.clone(), "s-skin": w(0.15, 0.79, 0.07) };
    arm.setFromMatrixPosition(new THREE.Matrix4().setPosition(marks.arm)); bags.redraw();
    const box = new THREE.Box3(); patients[0].root.updateMatrixWorld(true); let any = false; Object.values(patients[0].parts).forEach(m => { if (m.userData.must && (m.userData.w === 1)) { box.expandByObject(m); any = true; } });
    marks.organ = any ? box.getCenter(new THREE.Vector3()) : marks.chest.clone(); marks.size = any ? clamp(box.getSize(new THREE.Vector3()).length(), 0.22, 0.9) : 0.6;
    setTwin(false); win = null; probe.visible = false; arch.position.x = OPEN; Object.values(trays).forEach(g => { g.visible = false; }); if (trays[tool]) trays[tool].visible = true; dimT = dim = rest(); ready = true; renderer.shadowMap.needsUpdate = true; go("bed", 0); canvas.style.opacity = 1; support({}); return true;
  }
  function setTwin(on) {
    if (on && patients.length < 2) { const p = patient(patients[0].data, FAR); p.U.uSignA.value.copy(patients[0].U.uSignA.value); patients.push(p); }
    if (!on && patients.length > 1) drop(patients.pop());
  }
  function sexOf() { return null; }
  function support(s) {
    ["fluid", "press", "blood"].forEach(k => { bags[k].visible = !!s[k]; });
    kit.children.forEach(c => { if (c.isMesh) c.visible = !!(s.fluid || s.press || s.blood); });
    if (airway.vent) { airway.vent.visible = !!s.vent; airway.mask.visible = !s.vent && s.o2 === 2; airway.nasal.visible = !s.vent && s.o2 === 1; }
  }

  // ---------- the scan ----------
  const night = matchMedia("(prefers-color-scheme: dark)"), rest = () => (night.matches ? 0.36 : 0);     // lamplight when the device is dark
  let sweep = null, dim = rest(), dimT = dim; night.addEventListener("change", () => { if (!scanned) dimT = rest(); });
  function scan(ms, whole) {
    if (scanned && !whole) return Promise.resolve();
    const local = !whole && !scanner(), first = !scanned; scanned = true; dimT = 1; patients.forEach(p => { p.inside.visible = true; });
    if (whole) { patients.forEach(p => { p.U.uScan.value = OPEN; }); probe.visible = false; sweep = null; return Promise.resolve(); }
    if (first && local) { const c = marks.organ, r = clamp(marks.size * 0.62, 0.15 * kid, 0.42 * kid); patients[0].U.uWin.value.set(c.x, c.z, 0, 0); win = { t0: performance.now(), r, ms: still ? 0 : ms }; probe.visible = tool === "us"; probe.position.set(c.x + r * 0.75, c.y + 0.14 * kid, c.z + r * 0.55); return new Promise(ok => setTimeout(ok, still ? 0 : ms)); }
    if (still || !ms) { patients.forEach(p => { p.U.uScan.value = OPEN; }); return Promise.resolve(); }
    return new Promise(ok => { sweep = { t0: performance.now(), ms, ok }; });
  }
  let win = null;
  function close() { scanned = false; dimT = rest(); sweep = null; arch.position.x = OPEN; patients.forEach(p => { p.U.uScan.value = CLOSED; p.U.uWin.value.z = 0; p.inside.visible = false; }); win = null; probe.visible = false; }

  // ---------- camera: fit a set of points between the controls, whatever the screen ----------
  let view = "bed", from = null, to = null, tw = null, yaw = 0, pitch = 0, zoom = 1, insets = { top: 0, bottom: 0, left: 0, right: 0 };
  const camNow = { pos: new THREE.Vector3(2, 3, 4), tgt: new THREE.Vector3() };
  function shot(v) {
    const W = canvas.clientWidth || 1, HH = canvas.clientHeight || 1, tall = W / HH < 0.95, P = (x, y, z) => new THREE.Vector3(x, y, z); let dir, pts;
    if (v === "close") { const r = marks.size * 0.62, c = marks.organ; dir = tall ? P(0.4, 1, 0.45) : P(0.2, 0.8, 1); pts = [P(c.x - r, c.y, c.z), P(c.x + r, c.y, c.z), P(c.x, c.y + r, c.z), P(c.x, c.y - r, c.z), P(c.x, c.y, c.z + r), P(c.x, c.y, c.z - r)]; }
    else if (v === "exam") { const e = patients[0].data, foot = e.X0 - e.at(0.36); dir = tall ? P(0.3, 1, 0.02) : P(0.02, 1.1, 1); pts = []; [-0.94, foot].forEach(x => [BED + 0.02, BED + 0.24 * kid].forEach(y => [-0.4 * kid, 0.4 * kid].forEach(z => pts.push(P(x, y, z))))); }
    else if (v === "look") {                       // after the scan: from the crown to the hips, or further if the trouble is lower
      if (!scanner() && view !== "twin") { const c = marks.organ, R = Math.max(0.46 * kid, clamp(marks.size * 0.62, 0.15 * kid, 0.42 * kid) * 1.7); dir = tall ? P(0.42, 1, 0.1) : P(0.06, 1, 1); pts = []; [-R, R].forEach(x => [-R * 0.62, R * 0.62].forEach(z => pts.push(P(c.x + x, c.y, c.z + z)))); }
      else {
      const foot = Math.max(0.12, marks.organ.x + Math.min(marks.size, 0.7) * 0.5); dir = tall ? P(0.42, 1, 0.1) : P(0.1, 0.92, 1);
      pts = []; [-0.98, Math.min(foot, foot * kid + (1 - kid) * -0.55)].forEach(x => [BED + 0.05, 0.98].forEach(y => [-0.36, 0.36].forEach(z => pts.push(P(x, y, z)))));
      }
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
    renderer.shadowMap.needsUpdate = true;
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
    if (win && patients[0]) { const k = win.ms ? ease(Math.min(1, (now - win.t0) / win.ms)) : 1; patients[0].U.uWin.value.z = Math.max(0.0001, win.r * k); if (k >= 1) win = null; }
    dim += (dimT - dim) * Math.min(1, dt * 3); if (still) dim = dimT;
    key.intensity = lerp(2.3, 0.5, dim); hemi.intensity = lerp(1, 0.18, dim); scene.environmentIntensity = lerp(0.62, 0.2, dim); rim.intensity = lerp(0.7, 1.5, dim); floor.material.opacity = lerp(0.2, 0.5, dim);
    white.color.lerpColors(DAY, NIGHT, dim); metal.color.lerpColors(STEEL, STEELN, dim); arch.visible = view !== "twin" && view !== "close" && view !== "exam";
    tubeMat.opacity = lerp(0.75, 0.3, dim);
    if (scanner()) cart.visible = false; else { arch.visible = false; cart.visible = view === "bed"; }
    archGlow.opacity = sweep ? 1 : 0.45;
    patients.forEach(p => {
      p.sheet.material.color.lerpColors(CLOTH, CLOTHN, dim);
      const s = p.st, alive = !s.dead && s.rr > 0; p.phB += dt * s.rr / 60 * Math.PI * 2; p.phH += dt * s.hr / 60 * Math.PI * 2;
      const target = alive && !still ? 0.011 + 0.014 * clamp((s.rr - 14) / 20, 0, 1) : 0; p.amp += (target - p.amp) * Math.min(1, dt * 2); const inh = 0.5 - 0.5 * Math.cos(p.phB); p.U.uBreath.value = p.amp * inh;
      const t = p.U.uTint.value, low = clamp((112 - s.sbp) / 50, 0, 1), blue = clamp((94 - s.spo2) / 18, 0, 1), hot = clamp((s.temp - 37.8) / 2.5, 0, 1);
      let k = 0; if (s.dead) { t.copy(DEADC); k = 0.85; } else if (signLook.blue || signLook.pale) { t.copy(PALE).lerp(BLUE, signLook.blue ? 0.9 : 0); k = (signLook.blue ? 0.6 : 0.5) * (s.treated ? s.bad : 1); } else if (blue > 0.02 || low > 0.02) { t.copy(PALE).lerp(BLUE, blue / (blue + low + 0.001)); k = 0.62 * Math.max(low, blue); } else if (hot) { t.copy(RED); k = 0.4 * hot; }
      p.U.uTintK.value += (k - p.U.uTintK.value) * Math.min(1, dt * 3 + (still ? 1 : 0));
      const L = signLook, g = s.dead ? 0 : (s.treated ? s.bad : 0.72 + 0.28 * s.bad), S1 = p.U.uSignA.value, S2 = p.U.uSignB.value, on = k => (L[k] ? g : 0);
      S1.set(on("jaundice"), on("flush"), on("spots"), on("veins")); S2.set(on("mottled"), on("sweat"), 0, 0); p.U.uBelly.value = 0.055 * p.data.k * on("belly");
      const jig = L.shake && alive && !still ? 0.0016 * g * Math.sin(now * 0.055) * (0.5 + 0.5 * Math.sin(now * 0.0021)) : 0; p.skin.position.x = jig; p.skin.position.y = jig * 0.6;
      if (!p.inside.visible) return;
      const gu = p.ghost.material.uniforms; gu.uColor.value.copy(s.dead ? GREY : LIVE).lerp(BAD, s.dead || s.treated ? 0 : 0.75 * s.bad); gu.uGain.value = s.dead ? 0.35 : view === "twin" ? 1 : 0.66; gu.uBase.value = s.dead ? 0.02 : view === "twin" ? 0.07 : 0.025;
      const beat = alive && s.hr > 0 && !still ? Math.pow(Math.max(0, Math.sin(p.phH)), 6) : 0, air = 1 + p.amp * 3 * inh;
      ["lung_l", "lung_r"].forEach(n => { const o = p.parts[n]; if (o) o.scale.copy(o.userData.s0).multiplyScalar(air); }); if (p.parts.heart) p.parts.heart.scale.copy(p.parts.heart.userData.s0).multiplyScalar(1 + 0.05 * beat);
      Object.values(p.parts).forEach(o => { if (!o.userData.must || !o.material.emissive) return; o.material.emissive.copy(s.dead ? GREY : s.treated ? OK : BAD); o.material.emissiveIntensity = s.dead ? 0.12 : (s.treated ? 0.1 + 0.35 * s.bad : 0.2 + 0.75 * s.bad) * (0.8 + 0.2 * beat) * o.userData.w; });
    });
    renderer.render(scene, camera);
    if (opts.onFrame) opts.onFrame();
  }
  // Watch how long frames really take and step down until the room moves: fewer pixels, then a still shadow, then half the frames.
  let tier = 0, slow = 0, seen = 0, prev = 0, skip = false;
  function pace(now) {
    const gap = now - prev; prev = now; if (gap > 2500 || !ready || tw || sweep) { slow = seen = 0; return; }
    seen++; if (gap > 30) slow++; if (seen < 50 && !(gap > 90 && slow > 10)) return; if (slow > seen / 2 && tier < 3) { tier++; if (tier < 3) renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier === 1 ? 1.4 : 1)); if (tier >= 2) renderer.shadowMap.autoUpdate = false; resize(); } slow = seen = 0;
  }
  let running = true; const loop = now => { requestAnimationFrame(loop); if (!running || document.hidden) return; pace(now); skip = tier === 3 && !skip; if (!skip) step(now); }; requestAnimationFrame(loop);

  return {
    admit, scan, close, support, go, twin: setTwin, step,
    tool(t) { tool = t; }, run(on) { running = on; last = performance.now(); },
    set(i, s) { if (patients[i]) Object.assign(patients[i].st, s); },
    at(name) { const m = name === "scan" ? (scanner() ? v3.set(arch.position.x, 1.36, 0) : v3.copy(marks.test || v3)) : marks[name] && v3.copy(marks[name]); if (!m) return null; m.project(camera); return { x: (m.x + 1) / 2 * canvas.clientWidth, y: (1 - m.y) / 2 * canvas.clientHeight, ok: m.z < 1 }; },
    insets(o) { insets = o; resize(); }, isOpen: () => scanned, tier: () => tier, kid: () => kid, ready: () => ready
  };
}
window.Room3D = { create };
window.dispatchEvent(new Event("room3d-ready"));
