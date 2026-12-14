/*
 * 3D anatomy for the patient simulator: a beating heart, the bowel and a whole body.
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 * Uses three.js (MIT license, see vendor/three.LICENSE).
 *
 * The heart is a real anatomical model, BodyParts3D (CC BY 4.0, see models/heart/ATTRIBUTION.md).
 * The bowel is a real anatomical model too, BodyParts3D (CC BY 4.0, see models/gut/ATTRIBUTION.md).
 * The whole body is BodyParts3D as well, with a few organs drawn by the simulator (see models/body/ATTRIBUTION.md).
 * build(host, model) returns { svg, update(view, extra), dispose() }, the same shape as the 2D renderers,
 * so the app can swap between them. When WebGL is missing, the app keeps the 2D drawings.
 */
import * as THREE from "./vendor/three.min.js";

var TAU = Math.PI * 2;
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function sm(x) { var u = clamp(x, 0, 1); return u * u * (3 - 2 * u); }
function ramp(x, a, b) { return sm((x - a) / (b - a)); }
function lerp(a, b, u) { return a + (b - a) * u; }
function srgb(r, g, b) { return new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace); }

var SUPPORTED = { lad: 1, mvp: 1, midgut: 1, sigmoid: 1, intussusception: 1 };
var glOk = null;
function webglAvailable() {
  if (glOk !== null) return glOk;
  try {
    var c = document.createElement("canvas");
    glOk = !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch (e) { glOk = false; }
  return glOk;
}

// ------------------------------------------------------------ shared scene shell
function Stage(host, model) {
  var self = this;
  host.innerHTML = "";
  this.host = host;
  this.wrap = document.createElement("div");
  this.wrap.className = "a3";
  host.appendChild(this.wrap);
  var canvas = document.createElement("canvas");
  canvas.className = "a3-canvas";
  canvas.setAttribute("role", "img");
  canvas.setAttribute("tabindex", "0");
  canvas.setAttribute("aria-label", model.label + ", 3D model");
  this.wrap.appendChild(canvas);
  this.labelLayer = document.createElement("div");
  this.labelLayer.className = "a3-labels";
  this.labelLayer.setAttribute("aria-hidden", "true");
  this.wrap.appendChild(this.labelLayer);
  this.bar = document.createElement("div");
  this.bar.className = "a3-bar";
  var hint = document.createElement("span");
  hint.className = "a3-hint";
  hint.textContent = "Drag or use the arrow keys to turn";
  this.bar.appendChild(hint);
  this.resetBtn = this.button("Reset view", function () { self.yaw = self.yaw0; self.pitch = self.pitch0; self.kick(); });
  this.wrap.appendChild(this.bar);
  this.canvas = canvas;

  this.renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  this.renderer.localClippingEnabled = true;
  this.scene = new THREE.Scene();
  this.camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  this.hemi = new THREE.HemisphereLight(0xfff4ee, 0x40303a, 1.4); this.scene.add(this.hemi);
  var key = this.key = new THREE.DirectionalLight(0xffffff, 2.0); key.position.set(3, 4, 6); this.scene.add(key);
  var rim = this.rim = new THREE.DirectionalLight(0xbfd4ff, 0.9); rim.position.set(-4, 1, -5); this.scene.add(rim);
  this.root = new THREE.Group();
  this.scene.add(this.root);
  this.yaw = this.yaw0 = 0; this.pitch = this.pitch0 = 0;
  this.labels = [];
  this.alive = true; this.raf = 0; this.visible = true; this.time = 0; this.last = 0;
  this.dist = 9;

  // turning the model
  var drag = null;
  canvas.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; try { canvas.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } });
  canvas.addEventListener("pointermove", function (e) {
    if (!drag || drag.id !== e.pointerId) return;
    self.yaw += (e.clientX - drag.x) * 0.01;
    self.pitch = clamp(self.pitch + (e.clientY - drag.y) * 0.01, -1.2, 1.2);
    drag.x = e.clientX; drag.y = e.clientY;
    self.kick();
  });
  function end() { drag = null; }
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
  canvas.addEventListener("keydown", function (e) {
    var k = e.key, used = true;
    if (k === "ArrowLeft") self.yaw -= 0.2;
    else if (k === "ArrowRight") self.yaw += 0.2;
    else if (k === "ArrowUp") self.pitch = clamp(self.pitch - 0.2, -1.2, 1.2);
    else if (k === "ArrowDown") self.pitch = clamp(self.pitch + 0.2, -1.2, 1.2);
    else used = false;
    if (used) { e.preventDefault(); self.kick(); }
  });

  // run the animation only while the model is on screen and motion is on
  this.tick = function (now) {
    self.raf = 0;
    if (!self.alive) return;
    var dt = self.last ? Math.min(0.1, (now - self.last) / 1000) : 0;
    self.last = now;
    var anim = self.motionOn();
    if (anim) self.time += dt;
    self.root.rotation.set(self.pitch, self.yaw, 0);
    if (self.step) self.step(self.time, dt, anim);
    self.renderer.render(self.scene, self.camera);
    self.placeLabels();
    if (anim && self.visible && !document.hidden) self.raf = requestAnimationFrame(self.tick);
  };
  this.onVis = function () { self.kick(); };
  document.addEventListener("visibilitychange", this.onVis);
  if (window.MutationObserver) {
    this.mo = new MutationObserver(function () { self.kick(); });
    this.mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }
  if (window.IntersectionObserver) {
    this.io = new IntersectionObserver(function (es) { self.visible = es[0].isIntersecting; self.kick(); });
    this.io.observe(canvas);
  }
  if (window.ResizeObserver) {
    this.ro = new ResizeObserver(function () { self.resize(); });
    this.ro.observe(this.wrap);
  }
  this.resize();
}
Stage.prototype.button = function (text, fn, pressed) {
  var b = document.createElement("button");
  b.type = "button"; b.className = "btn btn-quiet a3-btn"; b.textContent = text;
  if (pressed != null) b.setAttribute("aria-pressed", pressed ? "true" : "false");
  b.addEventListener("click", fn);
  this.bar.appendChild(b);
  return b;
};
Stage.prototype.motionOn = function () {
  return !document.body.classList.contains("no-motion");
};
Stage.prototype.kick = function () {
  if (!this.alive || this.raf) return;
  this.last = 0;
  this.raf = requestAnimationFrame(this.tick);
};
Stage.prototype.resize = function () {
  var w = this.wrap.clientWidth || 340;
  // the single-condition stage is taller, so a whole body fits
  var tall = this.host.closest && this.host.closest(".is-tall");
  var h = Math.round(tall ? clamp(w * 0.98, 340, 600) : clamp(w * 0.78, 280, 440));
  this.renderer.setSize(w, h, false);
  this.canvas.style.width = "100%";
  this.canvas.style.height = h + "px";
  this.w = w; this.h = h;
  var aspect = w / h;
  this.camera.aspect = aspect;
  this.camera.position.set(0, 0, this.dist / Math.min(1, Math.pow(aspect, 0.85)));
  this.camera.lookAt(0, 0, 0);
  this.camera.updateProjectionMatrix();
  this.kick();
};
// A label pinned to a point. getPos returns the point in obj's frame; show decides if it is drawn.
Stage.prototype.label = function (text, obj, getPos, show) {
  var el = document.createElement("span");
  el.className = "a3-label";
  el.textContent = text;
  this.labelLayer.appendChild(el);
  var L = { el: el, obj: obj, getPos: getPos, show: show };
  this.labels.push(L);
  return L;
};
Stage.prototype.placeLabels = function () {
  var v = new THREE.Vector3();
  for (var i = 0; i < this.labels.length; i++) {
    var L = this.labels[i];
    var on = (!L.show || L.show()) && L.obj.visible;
    if (on) {
      var p = L.getPos();
      v.copy(p).applyMatrix4(L.obj.matrixWorld).project(this.camera);
      on = v.z < 1;
      var x = (v.x + 1) / 2 * this.w, y = (1 - v.y) / 2 * this.h;
      L.el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) translate(-50%,-50%)";
    }
    L.el.style.display = on ? "" : "none";
  }
};
Stage.prototype.dispose = function () {
  this.alive = false;
  if (this.raf) cancelAnimationFrame(this.raf);
  document.removeEventListener("visibilitychange", this.onVis);
  if (this.mo) this.mo.disconnect();
  if (this.io) this.io.disconnect();
  if (this.ro) this.ro.disconnect();
  this.scene.traverse(function (o) {
    if (o.geometry) o.geometry.dispose();
    if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { m.dispose(); });
  });
  if (this.envTex) this.envTex.dispose();
  this.renderer.dispose();
  if (this.renderer.forceContextLoss) this.renderer.forceContextLoss();
  this.host.innerHTML = "";
};

// ------------------------------------------------------------ wet tissue
// Living tissue is wet: a glossy film over muscle with a fine, uneven grain. The grain and a faint mottling
// are drawn in the shader from the model's own coordinates, so they move with the beating wall.
var TISSUE_GLSL = [
  "varying vec3 vObjP;",
  "uniform float uBump; uniform float uFreq; uniform float uMottle;",
  "float tHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }",
  "float tNoise(vec3 x) {",
  "  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);",
  "  return mix(mix(mix(tHash(i), tHash(i + vec3(1, 0, 0)), f.x), mix(tHash(i + vec3(0, 1, 0)), tHash(i + vec3(1, 1, 0)), f.x), f.y),",
  "             mix(mix(tHash(i + vec3(0, 0, 1)), tHash(i + vec3(1, 0, 1)), f.x), mix(tHash(i + vec3(0, 1, 1)), tHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);",
  "}",
  "float tFbm(vec3 p) { return 0.5 * tNoise(p) + 0.3 * tNoise(p * 2.03 + 3.1) + 0.2 * tNoise(p * 4.01 + 7.7); }",
  "float tGrain(vec3 p) { float r = 1.0 - abs(2.0 * tNoise(p) - 1.0); return 0.55 * r * r + 0.3 * tNoise(p * 2.7 + 5.0) + 0.15 * tNoise(p * 6.1 + 1.3); }",
  "vec3 tPerturb(vec3 sp, vec3 sn, vec2 dh, float fd) {",
  "  vec3 sx = normalize(dFdx(sp)), sy = normalize(dFdy(sp));",
  "  vec3 r1 = cross(sy, sn), r2 = cross(sn, sx);",
  "  float det = dot(sx, r1) * fd;",
  "  return normalize(abs(det) * sn - sign(det) * (dh.x * r1 + dh.y * r2));",
  "}"
].join("\n");
function tissueShader(sh) {
  var u = this.userData;
  sh.uniforms.uBump = { value: u.bump }; sh.uniforms.uFreq = { value: u.freq }; sh.uniforms.uMottle = { value: u.mottle };
  sh.vertexShader = sh.vertexShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vObjP;")
    .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObjP = transformed;");
  sh.fragmentShader = sh.fragmentShader
    .replace("#include <common>", "#include <common>\n" + TISSUE_GLSL)
    .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= 1.0 + uMottle * (2.0 * tFbm(vObjP * 0.9) - 1.0);\n" +
      "if (!gl_FrontFacing) diffuseColor.rgb *= 0.6;")
    .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n" +
      "{ float th = tGrain(vObjP * uFreq) * 0.05 * uBump; normal = tPerturb(-vViewPosition, normal, vec2(dFdx(th), dFdy(th)), faceDirection); }")
    .replace("#include <clearcoat_normal_fragment_begin>", "#include <clearcoat_normal_fragment_begin>\n" +
      "#ifdef USE_CLEARCOAT\nclearcoatNormal = normalize(mix(clearcoatNormal, normal, 0.9));\n#endif")
    // the inside of a cut wall is muscle seen end on: darker and without the wet film
    .replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\n" +
      "#ifdef USE_CLEARCOAT\nif (!gl_FrontFacing) material.clearcoat *= 0.3;\n#endif");
}
function tissue(color, o) {
  o = o || {};
  var m = new THREE.MeshPhysicalMaterial({
    color: color, vertexColors: !!o.vc, metalness: 0, side: THREE.DoubleSide,
    roughness: o.r != null ? o.r : 0.45,
    clearcoat: o.cc != null ? o.cc : 0.8, clearcoatRoughness: o.ccr != null ? o.ccr : 0.16,
    sheen: o.sheen != null ? o.sheen : 0.35, sheenRoughness: 0.5, sheenColor: srgb(255, 150, 140),
    clippingPlanes: o.clip || null
  });
  m.userData.bump = o.bump != null ? o.bump : 1;
  m.userData.freq = o.freq || 6.5;
  m.userData.mottle = o.mottle != null ? o.mottle : 0.14;
  m.onBeforeCompile = tissueShader;
  m.customProgramCacheKey = function () { return "tissue1"; };
  return m;
}
// A soft studio built in code and turned into reflections: a large softbox above and in front, a strip
// to the left, a dim warm bounce below. Without it a glossy surface has nothing to reflect.
function studioLight(S) {
  try {
    var pm = new THREE.PMREMGenerator(S.renderer), sc = new THREE.Scene(), junk = [];
    function add(geo, color, pos) {
      var m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: color, side: THREE.DoubleSide }));
      if (pos) { m.position.set(pos[0], pos[1], pos[2]); m.lookAt(0, 0, 0); }
      sc.add(m); junk.push(m);
    }
    add(new THREE.SphereGeometry(20, 24, 12), new THREE.Color(0.05, 0.04, 0.04));
    add(new THREE.PlaneGeometry(8, 5), new THREE.Color(7, 6.8, 6.5), [3, 7, 8]);
    add(new THREE.PlaneGeometry(3, 9), new THREE.Color(3, 3, 3), [-9, 1, 3]);
    add(new THREE.PlaneGeometry(6, 3), new THREE.Color(2.2, 2.2, 2.4), [-2, 4, -9]);
    add(new THREE.PlaneGeometry(10, 10), new THREE.Color(0.5, 0.3, 0.28), [0, -9, 2]);
    S.envTex = pm.fromScene(sc, 0.03).texture;
    S.scene.environment = S.envTex;
    junk.forEach(function (m) { m.geometry.dispose(); m.material.dispose(); });
    pm.dispose();
  } catch (e) { /* no reflections; the lamps still light the model */ }
  S.renderer.toneMapping = THREE.NeutralToneMapping;
  S.renderer.toneMappingExposure = 0.95;
  S.hemi.intensity = 0.55;
  S.key.intensity = 2.3;
  S.rim.color.set(0xffe2da); S.rim.intensity = 1.1;
}
// The exported normals are stored in 8 bits and follow every facet. Recompute them from the surface and
// average each with its neighbours once, so glossy light runs smoothly over the muscle.
function smoothNormals(g) {
  g.deleteAttribute("normal");
  g.computeVertexNormals();
  var n = g.attributes.normal.array, idx = g.index.array, acc = new Float32Array(n.length);
  for (var t = 0; t < idx.length; t += 3) {
    var a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
    for (var j = 0; j < 3; j++) {
      var s = n[a + j] + n[b + j] + n[c + j];
      acc[a + j] += s; acc[b + j] += s; acc[c + j] += s;
    }
  }
  for (var k = 0; k < n.length; k += 3) {
    var x = acc[k], y = acc[k + 1], z = acc[k + 2], l = Math.sqrt(x * x + y * y + z * z);
    if (l > 1e-6) { n[k] = x / l; n[k + 1] = y / l; n[k + 2] = z / l; }
  }
  g.attributes.normal.needsUpdate = true;
}

// ------------------------------------------------------------ heart
// The heart is a real anatomical model: BodyParts3D, an adult male heart built from MRI (TARO) and refined
// by anatomists, from The Database Center for Life Science, CC BY 4.0. models/heart/ATTRIBUTION.md lists
// the source and every change. The disease is drawn on that heart at run time: the blocked LAD, the muscle
// it feeds, the mitral leaflet that bulges back, and the leak.
var HEART_JSON = new URL("./models/heart/heart.json", import.meta.url).href;
var HEART_BIN = new URL("./models/heart/heart.bin", import.meta.url).href;
var heartData = null;
function loadHeart() {
  if (!heartData) {
    heartData = Promise.all([
      fetch(HEART_JSON).then(function (r) { if (!r.ok) throw new Error("heart.json " + r.status); return r.json(); }),
      fetch(HEART_BIN).then(function (r) { if (!r.ok) throw new Error("heart.bin " + r.status); return r.arrayBuffer(); })
    ]).then(function (res) {
      var M = res[0], buf = res[1], nv = M.counts.vertices, ni = M.counts.indices, o = 0;
      var D = { M: M };
      D.pos = new Float32Array(buf, 0, nv * 3); o = nv * 12;
      D.idx = new Uint16Array(buf, o, ni); o += ni * 2;
      D.nrm = new Int8Array(buf, o, nv * 3); o += nv * 3;
      D.terr = new Uint8Array(buf, o, nv); o += nv;
      D.tag = new Uint8Array(buf, o, nv);
      return D;
    });
    heartData.catch(function () { heartData = null; });
  }
  return heartData;
}
// which look each part takes
function heartClass(p) {
  if (p.group === "la") return /Wall/.test(p.name) ? "la" : "pv";
  if (p.group === "ra") return /Wall/.test(p.name) ? "ra" : "cava";
  return p.group;
}

function buildHeart(host, model) {
  var S = new Stage(host, model);
  var kind = model.id;
  studioLight(S);
  S.dist = 10.4; S.resize();
  var heart = new THREE.Group();
  S.root.add(heart);

  var cutPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 1e6);
  var cutLocal = new THREE.Plane();
  var clip = [cutPlane];
  var cut = kind === "mvp";

  // Natural tones, as on a real heart: deep red muscle, the great vessels in the same tissue, the veins darker.
  // Disease shows the way it does on tissue: starved muscle turns dusky, dying muscle pale, scar whitish.
  var MUSCLE = srgb(138, 40, 34), MUSCLE_IN = srgb(108, 30, 28);
  var ISCH = srgb(84, 36, 58), DEADG = srgb(166, 116, 96), SCAR = srgb(222, 208, 196);
  var ARTERY = srgb(178, 40, 34), STARVED = srgb(74, 32, 50);
  var LEAF = srgb(232, 212, 190), PROLAPSE = srgb(226, 170, 92);
  var LOOK = {
    vent: { vc: true }, la: { c: srgb(134, 40, 36) }, pv: { c: srgb(128, 38, 36) },
    ra: { c: srgb(132, 40, 38) }, cava: { c: srgb(104, 32, 38), bump: 0.5 }, ao: { c: srgb(146, 46, 40), bump: 0.5 },
    pa: { c: srgb(138, 44, 40), bump: 0.5 }, cor: { vc: true, bump: 0.25, r: 0.35 }, cv: { c: srgb(96, 26, 32), bump: 0.25, r: 0.35 },
    mvA: { c: LEAF, r: 0.4, bump: 0.3, sheen: 0.1 }, mvP: { vc: true, r: 0.4, bump: 0.3, sheen: 0.1 },
    pap: { c: srgb(126, 34, 32) }, aov: { c: LEAF, r: 0.4, bump: 0.3, sheen: 0.1 }
  };
  var MOVES = { vent: 1, cor: 1, cv: 1, pap: 1, mvA: 1, mvP: 1 };

  var status = document.createElement("p");
  status.className = "a3-status";
  status.textContent = "Loading the heart model…";
  S.wrap.appendChild(status);
  var credit = document.createElement("p");
  credit.className = "a3-credit";
  credit.innerHTML = 'Heart model: <a href="' + new URL("./models/heart/ATTRIBUTION.md", import.meta.url).href +
    '">BodyParts3D</a>, © The Database Center for Life Science, ' +
    '<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Changed: heart parts selected, re-encoded, and disease drawn on top.';
  S.host.appendChild(credit);

  var V = {}, hr = 72, phase = 0, rate = 1, ready = false;
  var st = { sys: 0, mT: 1, bulge: 0, dil: 0, la: 0, af: false, mrN: 0, sev: 0 };
  var G = {}, A = {}, clot, stent, jet, jetMat, ring, ringMat, jetDir, coapt, plaxQ, plaxPos, labs = {};
  var apex, lax, L, lvC, ann, dax, cutDist = 10.4;
  function frame() { var d = cut ? cutDist : 10.4; if (S.dist !== d) { S.dist = d; S.resize(); } }

  function vec(a) { return new THREE.Vector3(a[0], a[1], a[2]); }

  loadHeart().then(function (D) {
    if (!S.alive) return;
    var M = D.M;
    apex = vec(M.axis.apex); lax = vec(M.axis.dir); L = M.axis.length; lvC = vec(M.lvCenter);
    ann = vec(M.mitral.center); dax = vec(M.mitral.toAtrium);
    // merge the parts of each class into one mesh
    var byClass = {};
    M.parts.forEach(function (p) { var c = heartClass(p); (byClass[c] = byClass[c] || []).push(p); });
    Object.keys(byClass).forEach(function (c) {
      var ps = byClass[c], nv = 0, ni = 0;
      ps.forEach(function (p) { nv += p.vn; ni += p.iN; });
      var pos = new Float32Array(nv * 3), nrm = new Int8Array(nv * 3), terr = new Float32Array(nv), tag = new Uint8Array(nv), idx = new Uint32Array(ni);
      var v = 0, i = 0;
      ps.forEach(function (p) {
        pos.set(D.pos.subarray(p.v0 * 3, (p.v0 + p.vn) * 3), v * 3);
        nrm.set(D.nrm.subarray(p.v0 * 3, (p.v0 + p.vn) * 3), v * 3);
        for (var k = 0; k < p.vn; k++) { terr[v + k] = D.terr[p.v0 + k] / 255; tag[v + k] = D.tag[p.v0 + k]; }
        for (k = 0; k < p.iN; k++) idx[i + k] = D.idx[p.i0 + k] + v;
        v += p.vn; i += p.iN;
      });
      var g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setAttribute("normal", new THREE.BufferAttribute(nrm, 3, true));
      g.setIndex(new THREE.BufferAttribute(idx, 1));
      smoothNormals(g);
      var look = LOOK[c] || { c: MUSCLE };
      if (look.vc) g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
      g.computeBoundingSphere();
      g.boundingSphere.radius *= 1.3;
      var m = new THREE.Mesh(g, tissue(look.vc ? 0xffffff : look.c, { vc: look.vc, r: look.r, bump: look.bump, sheen: look.sheen, clip: clip }));
      m.frustumCulled = false;
      heart.add(m);
      G[c] = { mesh: m, geo: g, rest: pos.slice(), terr: terr, tag: tag, nv: nv };
    });

    // the clot and the stent sit on the LAD, at the place the export marked
    var cAt = vec(M.clot.at), cDir = vec(M.clot.dir), cR = M.clot.radius;
    clot = new THREE.Mesh(new THREE.SphereGeometry(cR * 1.35, 24, 16), tissue(srgb(58, 12, 16), { r: 0.5, bump: 0.6, sheen: 0 }));
    clot.scale.set(1, 2.2, 1);
    clot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), cDir);
    clot.position.copy(cAt);
    stent = new THREE.Mesh(new THREE.CylinderGeometry(cR * 1.25, cR * 1.25, cR * 6, 12, 6, true),
      new THREE.MeshStandardMaterial({ color: 0xd8dde3, metalness: 0.8, roughness: 0.3, wireframe: true }));
    stent.quaternion.copy(clot.quaternion);
    stent.position.copy(cAt);
    heart.add(clot, stent);

    // the mitral leak: a jet thrown back into the left atrium, away from the bulging back leaflet
    var cA = new THREE.Vector3(), cP = new THREE.Vector3();
    centroid(G.mvA, cA); centroid(G.mvP, cP);
    var ap = cA.clone().sub(cP); ap.addScaledVector(dax, -ap.dot(dax)).normalize();
    jetDir = dax.clone().addScaledVector(ap, 0.45).normalize();
    coapt = ann.clone().addScaledVector(dax, -0.22);
    var jg = new THREE.ConeGeometry(1, 1, 28, 1, true);
    jg.rotateX(Math.PI); jg.translate(0, 0.5, 0);
    jetMat = new THREE.MeshStandardMaterial({ color: srgb(70, 140, 255), emissive: srgb(30, 70, 170), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
    jet = new THREE.Mesh(jg, jetMat);
    jet.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), jetDir);
    jet.position.copy(coapt);
    heart.add(jet);
    // the ring of the valve: a faint line to judge the bulge against, and the repair band after surgery
    ringMat = new THREE.MeshStandardMaterial({ color: 0xe6e9ee, metalness: 0.6, roughness: 0.3, transparent: true, opacity: 0.35 });
    ring = new THREE.Mesh(new THREE.TorusGeometry(M.mitral.ringRadius * 1.05, 0.03, 10, 56), ringMat);
    ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dax);
    ring.position.copy(ann);
    heart.add(ring);

    // long-axis cut, as in an echo's long-axis view: through the apex, the mitral valve and the aortic valve
    var av = new THREE.Vector3(); centroid(G.aov, av);
    var n = new THREE.Vector3().subVectors(ann, apex).cross(new THREE.Vector3().subVectors(av, apex)).normalize();
    if (n.x + n.z < 0) n.negate();
    cutLocal.set(n.clone().negate(), n.dot(ann));
    // turn the heart so the cut faces the viewer, base up and to the left
    var y = lax.clone().addScaledVector(n, -lax.dot(n)).normalize(), x = new THREE.Vector3().crossVectors(y, n);
    var B = new THREE.Matrix4().makeBasis(x, y, n).transpose();
    var Rz = new THREE.Matrix4().makeRotationZ(0.6);
    plaxQ = new THREE.Quaternion().setFromRotationMatrix(Rz.multiply(B));
    // frame what stays after the cut: the box around the kept half of the heart, turned to face the viewer
    var lo = new THREE.Vector3(1e9, 1e9, 1e9), hi = new THREE.Vector3(-1e9, -1e9, -1e9), q = new THREE.Vector3();
    ["vent", "la", "ao", "aov", "mvA", "mvP", "pap"].forEach(function (c) {
      var g = G[c]; if (!g) return;
      for (var k = 0; k < g.nv; k += 2) {
        q.set(g.rest[k * 3], g.rest[k * 3 + 1], g.rest[k * 3 + 2]);
        if (cutLocal.distanceToPoint(q) < 0) continue;
        q.applyQuaternion(plaxQ); lo.min(q); hi.max(q);
      }
    });
    // centre on the valves, between the mitral ring, the aortic valve and the middle of the left ventricle,
    // close enough that the leaflets and the leak read clearly; the apex may run off the bottom
    var mid = ann.clone().multiplyScalar(0.45).add(av.clone().multiplyScalar(0.2)).add(lvC.clone().multiplyScalar(0.35)).applyQuaternion(plaxQ);
    plaxPos = new THREE.Vector3(-mid.x, -mid.y, -hi.z);   // the cut face sits where the whole heart's middle would be
    var half = Math.min(Math.max((hi.y - lo.y) / 2, (hi.x - lo.x) / 2 / 1.15), 1.95);
    cutDist = Math.max(5, half / 0.315 * 1.15);

    var lb = M.labels;
    labs.LV = S.label("LV", heart, function () { return vec(lb.LV); });
    labs.RV = S.label("RV", heart, function () { return vec(lb.RV); }, function () { return !cut; });
    labs.LA = S.label("LA", heart, function () { return vec(lb.LA); });
    labs.RA = S.label("RA", heart, function () { return vec(lb.RA); }, function () { return !cut; });
    labs.Ao = S.label("Aorta", heart, function () { return cut ? av.clone().lerp(vec(lb.Aorta), 0.3) : vec(lb.Aorta); });
    labs.PA = S.label("Pulmonary artery", heart, function () { return vec(lb.PA); }, function () { return !cut; });
    if (kind === "lad") {
      labs.LAD = S.label("LAD", heart, function () { return vec(lb.LAD); });
      labs.clot = S.label("Clot", clot, function () { return new THREE.Vector3(0.35, 0, 0); }, function () { return clot.visible; });
      labs.stent = S.label("Stent", stent, function () { return new THREE.Vector3(0.35, 0, 0); }, function () { return stent.visible; });
      var tp = G.vent.rest, best = -1, bw = 0;
      for (var k = 0; k < G.vent.nv; k++) {   // a point well inside the territory, on the front surface
        var s = G.vent.terr[k] * (tp[k * 3 + 2] > 0.5 ? 1 : 0) * (G.vent.tag[k] ? 0 : 1) - Math.abs(new THREE.Vector3(tp[k * 3], tp[k * 3 + 1], tp[k * 3 + 2]).sub(apex).dot(lax) - L * 0.35) * 0.3;
        if (s > bw) { bw = s; best = k; }
      }
      var terrPt = best >= 0 ? new THREE.Vector3(tp[best * 3], tp[best * 3 + 1], tp[best * 3 + 2]).multiplyScalar(1.04) : apex.clone();
      labs.terr = S.label("", heart, function () { return terrPt; }, function () { return !!labs.terr.el.textContent; });
    } else {
      labs.mv = S.label("Mitral valve", heart, function () { return ann.clone().addScaledVector(dax, -0.55); }, function () { return cut; });
      var pc = new THREE.Vector3(), pw = 0;
      for (var j = 0; j < G.mvP.nv; j++) {   // the middle of the bulging part of the back leaflet
        var ww = G.mvP.tag[j] / 255; ww *= ww * ww;
        pc.x += G.mvP.rest[j * 3] * ww; pc.y += G.mvP.rest[j * 3 + 1] * ww; pc.z += G.mvP.rest[j * 3 + 2] * ww; pw += ww;
      }
      pc.multiplyScalar(1 / (pw || 1));
      var away = pc.clone().sub(ann); away.addScaledVector(dax, -away.dot(dax)).normalize();
      labs.bulge = S.label("Bulging leaflet", heart, function () { return pc.clone().addScaledVector(dax, 0.35 * st.sev).addScaledVector(away, 0.55); }, function () { return cut && st.sev > 0.35; });
      labs.leak = S.label("Leak", heart, function () { return coapt.clone().addScaledVector(jetDir, 0.9 + 1.6 * st.mrN); }, function () { return jet.visible && st.mrN > 0.25; });
    }
    status.remove();
    ready = true;
    frame();
    apply();
    S.kick();
  }).catch(function () {
    status.textContent = "The heart model could not load. The flat diagrams still work.";
  });

  function centroid(g, out) {
    out.set(0, 0, 0);
    for (var k = 0; k < g.nv; k++) { out.x += g.rest[k * 3]; out.y += g.rest[k * 3 + 1]; out.z += g.rest[k * 3 + 2]; }
    return out.multiplyScalar(1 / g.nv);
  }

  function paint() {
    var g = G.vent, col = g.geo.attributes.color.array, c = new THREE.Color(), tgt = new THREE.Color();
    var dead = V.dead || 0, isch = kind === "lad" && V.ischemic;
    for (var k = 0; k < g.nv; k++) {
      var inner = g.tag[k], base = inner ? MUSCLE_IN : MUSCLE, w = kind === "lad" ? g.terr[k] : 0, amt = 0;
      c.copy(base);
      if (w > 0.004) {
        // Cell death starts at the inner wall and spreads outward.
        var dl = inner ? clamp(dead * 1.7, 0, 1) : clamp((dead - 0.25) / 0.65, 0, 1);
        if (isch) { tgt.copy(ISCH).lerp(DEADG, sm(dl)); amt = 0.9; }
        else if (dead > 0.04) { tgt.copy(base).lerp(SCAR, sm(dl * 1.4)); amt = 0.9; }
        if (amt) c.lerp(tgt, w * amt);
      }
      col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
    }
    g.geo.attributes.color.needsUpdate = true;
    var cg = G.cor, cc = cg.geo.attributes.color.array, starve = kind === "lad" && !!V.occluded;
    for (k = 0; k < cg.nv; k++) {
      c.copy(starve && cg.tag[k] ? STARVED : ARTERY);
      cc[k * 3] = c.r; cc[k * 3 + 1] = c.g; cc[k * 3 + 2] = c.b;
    }
    cg.geo.attributes.color.needsUpdate = true;
    // the back leaflet that bulges is tinted amber, more for a worse bulge
    var mg = G.mvP, mc = mg.geo.attributes.color.array;
    for (k = 0; k < mg.nv; k++) {
      c.copy(LEAF).lerp(PROLAPSE, clamp(st.sev * 1.3 * mg.tag[k] / 255, 0, 0.85));
      mc[k * 3] = c.r; mc[k * 3 + 1] = c.g; mc[k * 3 + 2] = c.b;
    }
    mg.geo.attributes.color.needsUpdate = true;
  }

  function apply() {
    if (!ready) return;
    if (kind === "lad") {
      var dead = V.dead || 0, motion = clamp(V.motion == null ? 1 : V.motion, 0, 1);
      st.mT = motion;
      st.bulge = motion < 0.3 ? ramp(dead, 0.3, 0.8) : 0;
      st.dil = 0.05 * ramp(dead, 0.3, 0.9) * (motion < 0.5 ? 1 : 0.5);
      clot.visible = !!V.occluded;
      stent.visible = !!V.reperfused;
      // the left atrium's ear lies over the start of the LAD; see through it so the clot or stent shows
      var see = clot.visible || stent.visible, lm = G.la.mesh.material;
      lm.transparent = see; lm.opacity = see ? 0.4 : 1; lm.depthWrite = !see; lm.needsUpdate = true;
      st.sev = 0; st.la = 0; st.af = false; st.mrN = 0;
      ring.visible = false;
    } else {
      st.mT = 1; st.bulge = 0; st.dil = 0.6 * (V.lv || 0);
      clot.visible = false; stent.visible = false;
      st.mrN = clamp((V.mr || 0) / 3.4, 0, 1);
      st.sev = V.repaired ? 0 : 0.3 + 0.7 * st.mrN;
      st.la = 0.6 * (V.la || 0); st.af = !!V.af;
      ring.visible = true;
      ringMat.opacity = V.repaired ? 1 : 0.35;
      ringMat.transparent = !V.repaired;
      ring.scale.set(V.repaired ? 0.92 : 1, V.repaired ? 0.92 : 1, V.repaired ? 2.2 : 1);
    }
    if (labs.terr) {
      var d = V.dead || 0;
      labs.terr.el.textContent = V.ischemic ? (d < 0.15 ? "Starved muscle" : "Dying muscle") : (d > 0.04 ? "Scar" : "");
    }
    paint();
  }

  function beat(dt, anim) {
    if (anim) {
      phase += dt * hr / 60 * rate;
      if (phase >= 1) { phase -= 1; rate = st.af ? 0.65 + Math.random() * 0.8 : 1; }
    }
    var sys = 0, atr = 0;
    if (!anim) sys = 1; // a still frame shows peak squeeze, when the valve and the wall tell the most
    else {
      if (phase > 0.12 && phase < 0.47) sys = Math.sin(Math.PI * (phase - 0.12) / 0.35);
      if (st.af) atr = 0.12 * (0.5 + 0.5 * Math.sin(S.time * 41));
      else if (phase < 0.12) atr = Math.sin(Math.PI * phase / 0.12);
    }
    return { sys: sys, atr: atr };
  }

  // The ventricles squeeze toward the long axis and shorten a little. The base, where the atria and great
  // vessels join, stays put. Muscle that has lost its blood moves less, and dead muscle can bulge out.
  var P0 = new THREE.Vector3();
  function ventField(g, sys) {
    var R = g.rest, P = g.geo.attributes.position.array, T = g.terr, inner = g.tag, isVent = g === G.vent;
    var ax = apex.x, ay = apex.y, az = apex.z, lx = lax.x, ly = lax.y, lz = lax.z;
    for (var k = 0; k < g.nv; k++) {
      var x = R[k * 3] - ax, y = R[k * 3 + 1] - ay, z = R[k * 3 + 2] - az;
      var h = x * lx + y * ly + z * lz;
      var rx = x - h * lx, ry = y - h * ly, rz = z - h * lz;
      var tp = sm((0.93 * L - h) / (0.33 * L));
      var w = T[k];
      var a = sys * (isVent && inner[k] ? 0.1 : 0.06) * tp * (1 - w * (1 - st.mT));
      a -= sys * 0.06 * st.bulge * w * tp;
      var sr = (1 - a) * (1 + st.dil * tp), sh = 1 - 0.02 * sys * tp;
      P[k * 3] = ax + h * sh * lx + rx * sr;
      P[k * 3 + 1] = ay + h * sh * ly + ry * sr;
      P[k * 3 + 2] = az + h * sh * lz + rz * sr;
    }
  }
  // the back leaflet bulges into the atrium while the valve is shut; both leaflets swing open in diastole
  function leaflets(g, sys, post) {
    var R = g.rest, P = g.geo.attributes.position.array, W = g.tag;
    var shut = clamp(sys * 3, 0, 1), open = 1 - clamp(sys * 5, 0, 1);
    var bil = post ? st.sev * 0.6 * shut : 0;
    for (var k = 0; k < g.nv; k++) {
      var w = W[k] / 255;
      if (w < 0.004) continue;
      var x = R[k * 3] - ann.x, y = R[k * 3 + 1] - ann.y, z = R[k * 3 + 2] - ann.z;
      var h = x * dax.x + y * dax.y + z * dax.z;
      var rx = x - h * dax.x, ry = y - h * dax.y, rz = z - h * dax.z, rl = Math.sqrt(rx * rx + ry * ry + rz * rz) || 1;
      var out = 0.1 * open * w / rl, up = bil * w - 0.08 * open * w;
      P[k * 3] += rx * out + dax.x * up;
      P[k * 3 + 1] += ry * out + dax.y * up;
      P[k * 3 + 2] += rz * out + dax.z * up;
    }
  }
  function scaleAbout(g, c, s) {
    var R = g.rest, P = g.geo.attributes.position.array;
    for (var k = 0; k < g.nv * 3; k += 3) {
      P[k] = c.x + (R[k] - c.x) * s; P[k + 1] = c.y + (R[k + 1] - c.y) * s; P[k + 2] = c.z + (R[k + 2] - c.z) * s;
    }
    g.geo.attributes.position.needsUpdate = true;
  }

  S.step = function (time, dt, anim) {
    if (!ready) return;
    var b = beat(dt, anim);
    st.sys = b.sys;
    for (var c in MOVES) { ventField(G[c], b.sys); }
    leaflets(G.mvA, b.sys, false);
    leaflets(G.mvP, b.sys, true);
    for (c in MOVES) G[c].geo.attributes.position.needsUpdate = true;
    // the left atrium grows away from the valve when it is stretched, and gives its small squeeze before each beat
    var la = (1 + st.la) * (1 - 0.04 * b.atr);
    scaleAbout(G.la, ann, la); scaleAbout(G.pv, ann, la);
    P0.set(0, 0, 0);
    scaleAbout(G.ra, centroid(G.ra, P0), 1 - 0.03 * b.atr);
    // the jet shows while the valve is shut
    jet.visible = kind === "mvp" && st.mrN > 0.06 && b.sys > 0.02 && !V.repaired;
    jetMat.opacity = 0.75 * sm(b.sys * 3);
    jet.scale.set(0.16 + 0.5 * st.mrN, 0.5 + 1.9 * st.mrN, 0.16 + 0.5 * st.mrN);
    // view: the long-axis cut for the valve, the whole heart from the front otherwise
    if (cut) { heart.quaternion.copy(plaxQ); heart.position.copy(plaxPos); }
    else { heart.quaternion.identity(); heart.position.set(0, -0.15, 0); }
    if (cut) { S.root.updateMatrixWorld(); cutPlane.copy(cutLocal).applyMatrix4(heart.matrixWorld); }
    else cutPlane.set(new THREE.Vector3(0, 0, -1), 1e6);
  };

  var cutBtn = S.button(cut ? "Show the whole heart" : "Cut along the long axis", function () {
    cut = !cut;
    cutBtn.textContent = cut ? "Show the whole heart" : "Cut along the long axis";
    cutBtn.setAttribute("aria-pressed", cut ? "true" : "false");
    if (ready) frame();
    S.kick();
  }, cut);

  return {
    svg: S.canvas,
    update: function (v, extra) {
      V = Object.assign({}, v);
      hr = (extra && extra.hr) || 72;
      apply();
      S.kick();
    },
    dispose: function () { credit.remove(); S.dispose(); }
  };
}

// ------------------------------------------------------------ bowel
// The bowel is a real anatomical model too: BodyParts3D, from The Database Center for Life Science, CC BY 4.0.
// It holds the stomach, the duodenum, the small bowel in 55 pieces laid end to end, the colon, the mesentery
// and the mesenteric vessels; models/gut/ATTRIBUTION.md lists the source and every change. Each vertex also
// carries the middle of its tube and its distance along the bowel, so the disease can be drawn by moving the
// real surface: the midgut winds around its artery, the sigmoid swells and twists on its neck, and the end of
// the small bowel slides into the colon.
var GUT_JSON = new URL("./models/gut/gut.json", import.meta.url).href;
var GUT_BIN = new URL("./models/gut/gut.bin", import.meta.url).href;
var gutData = null;
function loadGut() {
  if (!gutData) {
    gutData = Promise.all([
      fetch(GUT_JSON).then(function (r) { if (!r.ok) throw new Error("gut.json " + r.status); return r.json(); }),
      fetch(GUT_BIN).then(function (r) { if (!r.ok) throw new Error("gut.bin " + r.status); return r.arrayBuffer(); })
    ]).then(function (res) {
      var M = res[0], buf = res[1], nv = M.counts.vertices, ni = M.counts.indices, o = 0;
      var D = { M: M };
      D.pos = new Float32Array(buf, 0, nv * 3); o = nv * 12;
      D.ctr = new Float32Array(buf, o, nv * 3); o += nv * 12;
      D.s = new Float32Array(buf, o, nv); o += nv * 4;
      D.idx = new Uint16Array(buf, o, ni); o += ni * 2;
      D.tw = new Uint8Array(buf, o, nv); o += nv;
      D.isch = new Uint8Array(buf, o, nv); o += nv;
      D.sig = new Uint8Array(buf, o, nv);
      return D;
    });
    gutData.catch(function () { gutData = null; });
  }
  return gutData;
}

// Natural tones, as the bowel looks in the abdomen: salmon small bowel, a greyer colon, yellow mesenteric fat,
// red arteries and dark veins. Starved bowel turns dusky, then dark.
var GUT_LOOK = {
  stomach: { c: srgb(196, 116, 104) }, duo: { c: srgb(206, 134, 110) }, sb: { c: srgb(212, 128, 112) },
  app: { c: srgb(198, 136, 116) }, asc: { c: srgb(192, 138, 116) }, trans: { c: srgb(192, 138, 116) },
  desc: { c: srgb(192, 138, 116) }, rect: { c: srgb(180, 118, 104) },
  mes: { c: srgb(228, 192, 124), r: 0.4, bump: 0.6, sheen: 0.15, mottle: 0.22 },
  art: { c: srgb(178, 40, 34), r: 0.35, bump: 0.25 }, vein: { c: srgb(82, 50, 88), r: 0.35, bump: 0.25 }
};
var DUSKY_T = srgb(116, 56, 80), DARK_T = srgb(46, 24, 32);
function starve(base, perf, w, out) {
  var k = (1 - clamp(perf, 0, 1)) * w;
  return k < 0.5 ? out.copy(base).lerp(DUSKY_T, k / 0.5) : out.copy(DUSKY_T).lerp(DARK_T, (k - 0.5) / 0.5);
}
var GUT_SHOW = {
  midgut: ["stomach", "duo", "sb", "app", "asc", "trans", "desc", "rect", "mes", "art", "vein"],
  sigmoid: ["duo", "app", "asc", "trans", "desc", "rect", "art", "vein"],
  intussusception: ["sb", "app", "asc", "trans", "desc", "rect", "art", "vein"]
};
var GUT_MOVES = { duo: 0.07, sb: 0.07, app: 0.03, asc: 0.035, trans: 0.035, desc: 0.035, rect: 0.02 };

// A centerline with distances along it and a frame at each point that turns as little as possible.
function Line(pts, S) {
  var n = pts.length, i;
  this.p = pts; this.S = S; this.n = n;
  this.T = []; this.N = []; this.B = [];
  for (i = 0; i < n; i++) {
    var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    this.T.push(b.clone().sub(a).normalize());
  }
  var t0 = this.T[0], up = Math.abs(t0.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  this.transport(new THREE.Vector3().crossVectors(t0, up).normalize());
}
Line.prototype.transport = function (n0, nEnd) {
  var n = this.n, N = n0.clone(), q = new THREE.Quaternion(), i;
  this.N = [N.clone()]; this.B = [new THREE.Vector3().crossVectors(this.T[0], N)];
  for (i = 1; i < n; i++) {
    q.setFromUnitVectors(this.T[i - 1], this.T[i]);
    N.applyQuaternion(q);
    N.addScaledVector(this.T[i], -N.dot(this.T[i])).normalize();
    this.N.push(N.clone());
    this.B.push(new THREE.Vector3().crossVectors(this.T[i], N));
  }
  if (nEnd) {
    // spread the leftover turn along the line so the last frame matches nEnd
    var T = this.T[n - 1], a = this.N[n - 1], b = nEnd.clone().addScaledVector(T, -nEnd.dot(T)).normalize();
    var ang = Math.atan2(new THREE.Vector3().crossVectors(a, b).dot(T), a.dot(b));
    for (i = 0; i < n; i++) {
      q.setFromAxisAngle(this.T[i], ang * i / (n - 1));
      this.N[i].applyQuaternion(q); this.B[i].crossVectors(this.T[i], this.N[i]);
    }
  }
};
Line.prototype.find = function (s) {
  var S = this.S, lo = 0, hi = this.n - 1;
  if (s <= S[0]) return { i: 0, f: 0 };
  if (s >= S[hi]) return { i: hi - 1, f: 1 };
  while (hi - lo > 1) { var m = (lo + hi) >> 1; if (S[m] <= s) lo = m; else hi = m; }
  return { i: lo, f: (s - S[lo]) / Math.max(1e-9, S[lo + 1] - S[lo]) };
};
Line.prototype.at = function (s, out) { var k = this.find(s); return out.copy(this.p[k.i]).lerp(this.p[k.i + 1], k.f); };
Line.prototype.frame = function (s, T, N, B) {
  var k = this.find(s);
  T.copy(this.T[k.i]).lerp(this.T[k.i + 1], k.f).normalize();
  N.copy(this.N[k.i]).lerp(this.N[k.i + 1], k.f);
  N.addScaledVector(T, -N.dot(T)).normalize();
  B.crossVectors(T, N);
};
function lineFrom(L) { return new Line(L.line.map(function (a) { return new THREE.Vector3(a[0], a[1], a[2]); }), L.s); }

function buildGut(host, model) {
  var kind = model.id;
  var S = new Stage(host, model);
  studioLight(S);
  S.pitch = S.pitch0 = 0; S.yaw = S.yaw0 = 0;
  S.dist = 9.6; S.resize();
  var gut = new THREE.Group();
  S.root.add(gut);
  var status = document.createElement("p");
  status.className = "a3-status";
  status.textContent = "Loading the bowel model…";
  S.wrap.appendChild(status);
  var credit = document.createElement("p");
  credit.className = "a3-credit";
  credit.innerHTML = 'Bowel model: <a href="' + new URL("./models/gut/ATTRIBUTION.md", import.meta.url).href +
    '">BodyParts3D</a>, © The Database Center for Life Science, ' +
    '<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Changed: bowel parts selected, re-encoded, and disease drawn on top.';
  S.host.appendChild(credit);

  var V = {}, ready = false, dirty = true, C = {}, M, sbLine, colLine;
  var tmp = new THREE.Vector3(), tT = new THREE.Vector3(), tN = new THREE.Vector3(), tB = new THREE.Vector3();
  var nT = new THREE.Vector3(), nN = new THREE.Vector3(), nB = new THREE.Vector3(), q0 = new THREE.Vector3(), col = new THREE.Color();
  function vec(a) { return new THREE.Vector3(a[0], a[1], a[2]); }
  function perf() { return V.perfusion == null ? 1 : V.perfusion; }

  // rotate point i of arrays P and Cc about the line through O along unit K by angle a
  function rot(P, i, O, K, a) {
    var x = P[i] - O.x, y = P[i + 1] - O.y, z = P[i + 2] - O.z, c = Math.cos(a), s = Math.sin(a);
    var d = (K.x * x + K.y * y + K.z * z) * (1 - c);
    P[i] = O.x + x * c + (K.y * z - K.z * y) * s + K.x * d;
    P[i + 1] = O.y + y * c + (K.z * x - K.x * z) * s + K.y * d;
    P[i + 2] = O.z + z * c + (K.x * y - K.y * x) * s + K.z * d;
  }

  loadGut().then(function (D) {
    if (!S.alive) return;
    M = D.M;
    var show = GUT_SHOW[kind], byClass = {};
    M.parts.forEach(function (p) { if (show.indexOf(p.group) >= 0) (byClass[p.group] = byClass[p.group] || []).push(p); });
    var lo = new THREE.Vector3(1e9, 1e9, 1e9), hi = new THREE.Vector3(-1e9, -1e9, -1e9);
    Object.keys(byClass).forEach(function (c) {
      var list = byClass[c], nv = 0, ni = 0;
      list.forEach(function (p) { nv += p.vn; ni += p.iN; });
      var P0 = new Float32Array(nv * 3), C0 = new Float32Array(nv * 3), Sa = new Float32Array(nv);
      var tw = new Float32Array(nv), isch = new Float32Array(nv), sig = new Float32Array(nv), ord = new Int16Array(nv);
      var idx = new Uint16Array(ni), vo = 0, io = 0;
      list.forEach(function (p) {
        P0.set(D.pos.subarray(p.v0 * 3, (p.v0 + p.vn) * 3), vo * 3);
        C0.set(D.ctr.subarray(p.v0 * 3, (p.v0 + p.vn) * 3), vo * 3);
        Sa.set(D.s.subarray(p.v0, p.v0 + p.vn), vo);
        for (var k = 0; k < p.vn; k++) {
          tw[vo + k] = D.tw[p.v0 + k] / 255; isch[vo + k] = D.isch[p.v0 + k] / 255; sig[vo + k] = D.sig[p.v0 + k] / 255;
          ord[vo + k] = p.order == null ? -1 : p.order;
        }
        for (var t = 0; t < p.iN; t++) idx[io + t] = D.idx[p.i0 + t] + vo;
        vo += p.vn; io += p.iN;
      });
      for (var i = 0; i < nv; i++) {
        if (c === "art" || c === "vein") continue;
        lo.min(tmp.set(P0[i * 3], P0[i * 3 + 1], P0[i * 3 + 2])); hi.max(tmp);
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(P0), 3));
      g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
      g.setIndex(new THREE.BufferAttribute(idx, 1));
      var look = GUT_LOOK[c];
      var m = tissue(0xffffff, { vc: true, r: look.r, bump: look.bump, sheen: look.sheen, mottle: look.mottle, freq: 9 });
      var mesh = new THREE.Mesh(g, m);
      gut.add(mesh);
      C[c] = { mesh: mesh, g: g, P0: P0, C0: C0, S: Sa, tw: tw, isch: isch, sig: sig, ord: ord, idx: idx,
        Pp: new Float32Array(P0), Cp: new Float32Array(C0), n: nv, base: look.c, w: new Float32Array(nv), cut: -1 };
    });
    // frame the parts in view
    var ctr = lo.clone().add(hi).multiplyScalar(0.5), size = hi.clone().sub(lo);
    var k = 5.4 / Math.max(size.y, size.x * 1.1);
    gut.scale.setScalar(k);
    gut.position.copy(ctr).multiplyScalar(-k);
    if (kind === "sigmoid") gut.position.y -= 0.35;
    sbLine = lineFrom(M.smallBowel); colLine = lineFrom(M.colon);
    if (kind === "midgut") setupMidgut();
    if (kind === "sigmoid") setupSigmoid();
    if (kind === "intussusception") setupIntus();
    status.remove();
    ready = true;
    apply();
    S.kick();
  }).catch(function () {
    if (!S.alive) return;
    status.textContent = "The bowel model could not be loaded. The drawing above still shows each change.";
  });

  // ---------- midgut volvulus: the small bowel turns on its narrow root, winding the mesentery and its
  // artery and vein into a whirl. One full turn, so the loops sit where they were and the whirl and the
  // colour tell the story.
  var mg = {};
  var MG_TURN = 2 * Math.PI;
  function setupMidgut() {
    mg.O = vec(M.midgut.origin); mg.K = vec(M.midgut.axis).normalize();
    // the transverse colon lies over the root; see through it
    var tm = C.trans.mesh.material; tm.transparent = true; tm.opacity = 0.45; tm.depthWrite = false;
    // which piece of small bowel each mesentery point belongs to, so a resection takes both
    var sb = C.sb, me = C.mes;
    me.near = new Int16Array(me.n);
    for (var i = 0; i < me.n; i++) {
      var best = 1e9, bo = -1;
      for (var j = 0; j < sb.n; j += 3) {
        var dx = me.P0[i * 3] - sb.P0[j * 3], dy = me.P0[i * 3 + 1] - sb.P0[j * 3 + 1], dz = me.P0[i * 3 + 2] - sb.P0[j * 3 + 2];
        var d = dx * dx + dy * dy + dz * dz;
        if (d < best) { best = d; bo = sb.ord[j]; }
      }
      me.near[i] = bo;
    }
    var back = false, backBtn = S.button("Turn to the back", function () {
      back = !back;
      S.yaw = S.yaw0 = back ? Math.PI : 0; S.pitch = S.pitch0 = 0;
      backBtn.textContent = back ? "Turn to the front" : "Turn to the back";
      backBtn.setAttribute("aria-pressed", back ? "true" : "false");
      S.kick();
    }, false);
    S.label("Stomach", gut, function () { return vec(M.labels.Stomach); });
    S.label("Duodenum", gut, function () { return vec(M.labels.Duodenum).add(tmp.set(-0.9, 0.55, 0.4)); });
    S.label("SMA", gut, function () { return mg.O.clone().addScaledVector(mg.K, 0.5).add(tmp.set(0.7, 0, 0.6)); }, function () { return (V.twist || 0) < 0.2; });
    S.label("Twist around the SMA and SMV", gut, function () { return mg.O.clone().addScaledVector(mg.K, 0.6).add(tmp.set(0.2, -0.45, 0.8)); }, function () { return (V.twist || 0) >= 0.2; });
    S.label("Small bowel", gut, function () { return vec(M.labels.SmallBowel).add(tmp.set(0, 0.4, 0.6)); });
    S.label("Colon", gut, function () { return vec(M.labels.DescColon).add(tmp.set(0.4, 0, 0.3)); });
  }
  function twistRoot(P, i, tw, w) {
    var O = mg.O, K = mg.K;
    var x = P[i] - O.x, y = P[i + 1] - O.y, z = P[i + 2] - O.z, h = x * K.x + y * K.y + z * K.z;
    // the twisted root draws in tight, and the packet below it bunches up a little
    var pinch = 1 - tw * w * (0.35 * ramp(h, -0.1, 0.4) * (1 - ramp(h, 1.2, 1.9)) + 0.08 * ramp(h, 1.2, 1.9));
    var rx = x - K.x * h, ry = y - K.y * h, rz = z - K.z * h;
    P[i] = O.x + K.x * h + rx * pinch; P[i + 1] = O.y + K.y * h + ry * pinch; P[i + 2] = O.z + K.z * h + rz * pinch;
    rot(P, i, O, K, MG_TURN * tw * w * ramp(h, 0.05, 1.7));
  }
  function deformMidgut() {
    var tw = clamp(V.twist || 0, 0, 1), pf = perf();
    var res = clamp(V.resected || 0, 0, 1), cutN = Math.round(res * 55), cut0 = Math.round(30 - cutN / 2);
    Object.keys(C).forEach(function (c) {
      var X = C[c], colon = c === "asc" || c === "trans" || c === "desc" || c === "rect";
      for (var i = 0; i < X.n; i++) {
        var w = colon ? 0 : X.tw[i];
        if (tw && w > 0) { twistRoot(X.Pp, i * 3, tw, w); twistRoot(X.Cp, i * 3, tw, w); }
        X.w[i] = c === "mes" ? 0.35 * X.isch[i] : X.isch[i];
      }
      if (c === "sb" || c === "mes") {
        var cutKey = cutN ? cut0 * 100 + cutN : 0;
        if (cutKey !== X.cut) {
          var o = c === "sb" ? X.ord : X.near;
          hideTris(X, cutN ? function (v) { return o[v] >= cut0 && o[v] < cut0 + cutN; } : null);
          X.cut = cutKey;
        }
      }
    });
    return pf;
  }
  // drop every triangle that touches a vertex the test picks
  function hideTris(X, gone) {
    var keep = [], src = X.idx;
    for (var t = 0; t < src.length; t += 3) {
      if (gone && (gone(src[t]) || gone(src[t + 1]) || gone(src[t + 2]))) continue;
      keep.push(src[t], src[t + 1], src[t + 2]);
    }
    X.g.setIndex(new THREE.BufferAttribute(new Uint16Array(keep), 1));
  }

  // ---------- sigmoid volvulus: the loop fills with gas, rises out of the pelvis as an upside-down U on a
  // narrow stalk, and the two limbs of the stalk wind around each other.
  var sg = {};
  function sigW(s) { return ramp(s, sg.s0, sg.s0 + 0.6) * (1 - ramp(s, sg.s1 - 0.6, sg.s1)); }
  function setupSigmoid() {
    sg.s0 = M.sigmoid.s0; sg.s1 = M.sigmoid.s1;
    var L = colLine;
    sg.i0 = L.find(sg.s0).i; sg.i1 = Math.min(L.n - 1, L.find(sg.s1).i + 1);
    sg.top = vec(M.sigmoid.middle); sg.neck = vec(M.sigmoid.middle);
    // vessels in the sigmoid mesentery follow the nearest point of the colon
    ["art", "vein"].forEach(function (c) {
      var X = C[c];
      for (var i = 0; i < X.n; i++) {
        if (!X.sig[i]) continue;
        var best = 1e9, bs = 0;
        for (var j = sg.i0; j <= sg.i1; j++) {
          var d = L.p[j].distanceToSquared(tmp.set(X.P0[i * 3], X.P0[i * 3 + 1], X.P0[i * 3 + 2]));
          if (d < best) { best = d; bs = L.S[j]; }
        }
        X.S[i] = bs;
      }
    });
    S.label("Sigmoid colon", gut, function () { return sg.top.clone().add(tmp.set(0.3, 0.2, 0.5)); }, function () { return !V.resected; });
    S.label("Twisted neck", gut, function () { return sg.neck.clone().add(tmp.set(-0.9, 0, 0.5)); },
      function () { return (V.twist || 0) > 0.2 && !V.resected; });
    S.label("Rectum", gut, function () { return vec(M.labels.Rectum).add(tmp.set(-0.6, -0.2, 0.5)); });
    S.label("Colon", gut, function () { return vec(M.labels.Colon).add(tmp.set(-0.3, 0, 0.3)); });
  }
  // the shape the sigmoid takes: base, stalk, loop, stalk, base; returned as points spaced by length
  function sigmoidPath(b0, b1, dist) {
    var up = new THREE.Vector3(-0.3, 1, 0.25).normalize();
    var lat = b0.clone().sub(b1); lat.addScaledVector(up, -lat.dot(up)).normalize();
    var gap = 0.2, Ls = lerp(0.35, 0.55, dist), W = lerp(0.75, 1.15, dist), Hh = lerp(0.95, 1.75, dist);
    var N0 = b1.clone().lerp(b0, 0.4).addScaledVector(up, 0.25), T = N0.clone().addScaledVector(up, Ls);
    var del = Math.asin(gap / W), Cc = T.clone().addScaledVector(up, Hh * Math.cos(del));
    var pts = [], marks = [];
    function seg(a, b, n) { for (var i = 0; i < n; i++) pts.push(a.clone().lerp(b, i / n)); }
    var nl = N0.clone().addScaledVector(lat, gap), nr = N0.clone().addScaledVector(lat, -gap);
    var tl = T.clone().addScaledVector(lat, gap), tr = T.clone().addScaledVector(lat, -gap);
    seg(b0, nl, 12); marks.push(pts.length); seg(nl, tl, 10); marks.push(pts.length);
    for (var k = 0; k < 80; k++) {
      var th = -Math.PI / 2 + del + (2 * Math.PI - 2 * del) * k / 80;
      pts.push(Cc.clone().addScaledVector(lat, W * Math.cos(th)).addScaledVector(up, Hh * Math.sin(th)));
    }
    marks.push(pts.length); seg(tr, nr, 10); marks.push(pts.length); seg(nr, b1, 12); pts.push(b1.clone());
    var len = [0];
    for (var i = 1; i < pts.length; i++) len.push(len[i - 1] + pts[i].distanceTo(pts[i - 1]));
    var tot = len[len.length - 1];
    return { pts: pts, len: len, tot: tot, up: up, neck: N0, top: Cc.clone().addScaledVector(up, Hh),
      f: marks.map(function (m) { return len[m] / tot; }) };
  }
  function pathAt(P, u, out) {
    var x = u * P.tot, len = P.len, lo = 0, hi = len.length - 1;
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (len[m] <= x) lo = m; else hi = m; }
    return out.copy(P.pts[lo]).lerp(P.pts[hi], (x - len[lo]) / Math.max(1e-9, len[hi] - len[lo]));
  }
  function deformSigmoid() {
    var dist = clamp(V.distension || 0, 0, 1), tw = clamp(V.twist || 0, 0, 1), L = colLine, i0 = sg.i0, i1 = sg.i1, i;
    var P = sigmoidPath(L.p[i0], L.p[i1], dist);
    var e = sm(clamp(dist * 1.6 + 0.45 * tw, 0, 1)), S0 = L.S[i0], S1 = L.S[i1];
    function uOf(s) { return clamp((s - S0) / (S1 - S0), 0, 1); }
    var pts = [], Sv = [];
    for (i = i0; i <= i1; i++) pts.push(L.p[i].clone().lerp(pathAt(P, uOf(L.S[i]), tmp), e)), Sv.push(L.S[i]);
    var NL = new Line(pts, Sv);
    NL.T[0].copy(L.T[i0]); NL.T[NL.n - 1].copy(L.T[i1]);
    NL.transport(L.N[i0].clone(), L.N[i1].clone());
    var f = P.f;
    function twW(u) { return ramp(u, f[0], f[1]) * (1 - ramp(u, f[2], f[3])); }
    sg.neck = L.p[i0].clone().lerp(L.p[i1], 0.5).lerp(P.neck.clone().addScaledVector(P.up, 0.2), e);
    sg.top = NL.at((S0 + S1) / 2, new THREE.Vector3());
    var Kx = P.up, Oo = P.neck, ang = tw * TAU * e, R = 1 + 0.8 * dist, pf = perf();
    Object.keys(C).forEach(function (c) {
      var X = C[c], tube = c !== "art" && c !== "vein";
      for (var j = 0; j < X.n; j++) {
        var w = tube ? sigW(X.S[j]) : X.sig[j];
        X.w[j] = tube ? w : 0;
        if (!(w > 0) || (tube && c !== "desc" && c !== "rect")) continue;
        var s = X.S[j];
        L.frame(s, tT, tN, tB); NL.frame(s, nT, nN, nB);
        L.at(s, q0); NL.at(s, tmp);
        var rr = tube ? lerp(1, R, w) : 1, ww = tube ? 1 : w;
        for (var which = 0; which < 2; which++) {
          var A = which ? X.C0 : X.P0, D = which ? X.Cp : X.Pp;
          var ox = A[j * 3] - q0.x, oy = A[j * 3 + 1] - q0.y, oz = A[j * 3 + 2] - q0.z;
          var a = ox * tN.x + oy * tN.y + oz * tN.z, b = ox * tB.x + oy * tB.y + oz * tB.z, t = ox * tT.x + oy * tT.y + oz * tT.z;
          D[j * 3] = lerp(A[j * 3], tmp.x + rr * (a * nN.x + b * nB.x) + t * nT.x, ww);
          D[j * 3 + 1] = lerp(A[j * 3 + 1], tmp.y + rr * (a * nN.y + b * nB.y) + t * nT.y, ww);
          D[j * 3 + 2] = lerp(A[j * 3 + 2], tmp.z + rr * (a * nN.z + b * nB.z) + t * nT.z, ww);
          if (ang) rot(D, j * 3, Oo, Kx, ang * w * twW(uOf(s)));
        }
      }
      // After the sigmoid is removed the ends are joined: hide the loop and its vessels. While the loop is
      // stretched and twisted, its vessels run inside the twisted mesentery, so they are hidden then too.
      var cutKey = V.resected ? 2 : (!tube && e > 0.3 ? 1 : 0);
      if ((c === "desc" || c === "rect" || !tube) && cutKey !== X.cut) {
        hideTris(X, cutKey ? function (v) { return tube ? (cutKey === 2 && sigW(X.S[v]) > 0.5) : X.sig[v] > 0.3; } : null);
        X.cut = cutKey;
      }
    });
    return pf;
  }

  // ---------- intussusception: the end of the ileum slides through the valve into the cecum and up the
  // colon, dragging its blood vessels in with it. Only the last stretch of small bowel is shown, so the
  // colon can be seen through.
  var it = {};
  var IT_FIRST = 38;
  function setupIntus() {
    it.Ls = M.smallBowel.length; it.valveS = M.colon.valveS;
    it.max = (M.colon.cecumEnd - it.valveS) + 1.2;
    it.Lm = 3.0; it.len = 0;
    hideTris(C.sb, function (v) { return C.sb.ord[v] < IT_FIRST; });
    ["asc", "trans"].forEach(function (c) {
      var m = C[c].mesh.material; m.transparent = true; m.opacity = 0.4; m.depthWrite = false;
    });
    it.lead = new THREE.Vector3();
    S.label("Small bowel", gut, function () { return sbPosed(it.Ls * 0.22); });
    S.label("Ileum", gut, function () { return sbPosed(it.len + 1.4).add(tmp.set(0.3, -0.3, 0.4)); });
    S.label("Telescoped ileum", gut, function () { return it.lead.clone().add(tmp.set(0.6, 0, 0.4)); }, function () { return it.len > 0.4; });
    S.label("Colon", gut, function () { return vec(M.labels.DescColon).add(tmp.set(0.3, 0, 0.3)); });
    S.label("Cecum", gut, function () { return vec(M.labels.Cecum).add(tmp.set(-0.5, -0.3, 0.4)); });
  }
  // where the small bowel a distance d from its end sits now
  function sbPosed(d) {
    var ell = it.len, Lm = it.Lm, out = new THREE.Vector3();
    if (d >= ell + Lm || ell <= 0) return sbLine.at(it.Ls - d, out);
    if (d >= ell) return sbLine.at(it.Ls - (d - ell) * (ell + Lm) / Lm, out);
    return colLine.at(it.valveS + (ell - d), out);
  }
  function deformIntus() {
    var tel = V.resected ? 0 : clamp(V.telescope || 0, 0, 1), ell = tel * it.max, Ls = it.Ls, Lm = it.Lm, pf = perf();
    it.len = ell;
    colLine.at(it.valveS + ell, it.lead);
    var sbEnd = sbLine.at(Ls, new THREE.Vector3());
    Object.keys(C).forEach(function (c) {
      var X = C[c], j;
      for (j = 0; j < X.n; j++) X.w[j] = 0;
      if (c === "sb" && ell > 0) {
        for (j = 0; j < X.n; j++) {
          var s = X.S[j], d = Ls - s;
          if (d >= ell + Lm) continue;
          X.w[j] = 1 - ramp(d, ell, ell + 1.5);
          sbLine.frame(s, tT, tN, tB); sbLine.at(s, q0);
          var inside = d < ell, rr = inside ? 0.92 : 1;
          if (inside) {
            var sc = it.valveS + (ell - d);
            colLine.frame(sc, nT, nN, nB); colLine.at(sc, tmp);
            tmp.lerp(sbEnd, 1 - sm((ell - d) / 0.8));
          } else {
            var d2 = (d - ell) * (ell + Lm) / Lm;
            sbLine.frame(Ls - d2, nT, nN, nB); sbLine.at(Ls - d2, tmp);
          }
          var Q = tmp.clone();
          [X.P0, X.C0].forEach(function (A, which) {
            var ox = A[j * 3] - q0.x, oy = A[j * 3 + 1] - q0.y, oz = A[j * 3 + 2] - q0.z;
            var a = ox * tN.x + oy * tN.y + oz * tN.z, b = ox * tB.x + oy * tB.y + oz * tB.z, t = ox * tT.x + oy * tT.y + oz * tT.z;
            var D = which ? X.Cp : X.Pp;
            D[j * 3] = Q.x + rr * (a * nN.x + b * nB.x) + t * nT.x;
            D[j * 3 + 1] = Q.y + rr * (a * nN.y + b * nB.y) + t * nT.y;
            D[j * 3 + 2] = Q.z + rr * (a * nN.z + b * nB.z) + t * nT.z;
          });
        }
      }
      if ((c === "asc" || c === "trans") && ell > 0) {
        // the colon swells around the bowel inside it
        var grow = 0.24 * sm(ell / 0.6);
        for (j = 0; j < X.n; j++) {
          var sv = X.S[j], wv = ramp(sv, it.valveS - 0.6, it.valveS) * (1 - ramp(sv, it.valveS + ell, it.valveS + ell + 0.6));
          if (!(wv > 0)) continue;
          var f = 1 + grow * wv;
          for (var k = 0; k < 3; k++) X.Pp[j * 3 + k] = X.Cp[j * 3 + k] + (X.Pp[j * 3 + k] - X.Cp[j * 3 + k]) * f;
        }
      }
    });
    return pf;
  }

  function apply() {
    if (!ready) return;
    Object.keys(C).forEach(function (c) { C[c].Pp.set(C[c].P0); C[c].Cp.set(C[c].C0); });
    var pf = kind === "midgut" ? deformMidgut() : kind === "sigmoid" ? deformSigmoid() : deformIntus();
    Object.keys(C).forEach(function (c) {
      var X = C[c], pa = X.g.attributes.position, ca = X.g.attributes.color;
      pa.array.set(X.Pp); pa.needsUpdate = true;
      for (var i = 0; i < X.n; i++) {
        starve(X.base, pf, X.w[i], col);
        ca.array[i * 3] = col.r; ca.array[i * 3 + 1] = col.g; ca.array[i * 3 + 2] = col.b;
      }
      ca.needsUpdate = true;
      smoothNormals(X.g);
      X.g.computeBoundingSphere();
    });
    dirty = true;
  }

  // Healthy bowel squeezes in rings that travel along it. Starved bowel goes still, and so does a loop
  // stretched tight with gas.
  S.step = function (time, dt, anim) {
    if (!ready || (!anim && !dirty)) return;
    var pf = perf(), still = 1 - ramp(pf, 0.3, 0.8);
    var tight = kind === "sigmoid" ? ramp(V.distension || 0, 0.25, 0.5) : 0;
    Object.keys(C).forEach(function (c) {
      var amp = GUT_MOVES[c];
      if (!amp) return;
      var X = C[c], pa = X.g.attributes.position, A = pa.array, P = X.Pp, Cc = X.Cp, slow = c === "sb" || c === "duo" ? 1 : 0.45;
      if (!anim) { A.set(P); pa.needsUpdate = true; return; }
      for (var i = 0; i < X.n; i++) {
        var w = kind === "sigmoid" ? (c === "desc" || c === "rect" ? sigW(X.S[i]) : 0) : X.w[i];
        var k = amp * (1 - w * Math.max(still, tight));
        var ph = Math.sin(X.S[i] * TAU / 1.8 - time * 2.2 * slow), f = ph > 0 ? -k * ph * ph * ph * ph : 0;
        for (var j = 0; j < 3; j++) A[i * 3 + j] = P[i * 3 + j] + (P[i * 3 + j] - Cc[i * 3 + j]) * f;
      }
      pa.needsUpdate = true;
    });
    dirty = false;
  };

  return {
    svg: S.canvas,
    update: function (v) { V = Object.assign({}, v); apply(); S.kick(); },
    dispose: function () { S.dispose(); }
  };
}

// ------------------------------------------------------------ whole body
// The library's conditions share one body: BodyParts3D organs (CC BY 4.0), merged by region and simplified,
// with the lungs, liver, spinal cord, sigmoid colon, thyroid, uterus and ovaries drawn by the simulator
// (models/body/ATTRIBUTION.md). The organs a condition strikes come forward in full colour and darken as the
// harm grows; the rest of the body stays behind them as a faint outline.
var BODY_JSON = new URL("./models/body/body.json", import.meta.url).href;
var BODY_BIN = new URL("./models/body/body.bin", import.meta.url).href;
var bodyData = null;
function loadBody() {
  if (!bodyData) {
    bodyData = Promise.all([
      fetch(BODY_JSON).then(function (r) { if (!r.ok) throw new Error("body.json " + r.status); return r.json(); }),
      fetch(BODY_BIN).then(function (r) { if (!r.ok) throw new Error("body.bin " + r.status); return r.arrayBuffer(); })
    ]).then(function (res) {
      var M = res[0], buf = res[1], lo = M.min, hi = M.max, out = {};
      M.meshes.forEach(function (me) {
        var q = new Uint16Array(buf, me.vo, me.verts * 3), pos = new Float32Array(me.verts * 3);
        for (var i = 0; i < pos.length; i += 3)
          for (var k = 0; k < 3; k++) pos[i + k] = lo[k] + q[i + k] / 65535 * (hi[k] - lo[k]);
        var idx = me.index === "uint32" ? new Uint32Array(buf, me.io, me.tris * 3) : new Uint16Array(buf, me.io, me.tris * 3);
        var g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        g.setIndex(new THREE.BufferAttribute(idx.slice(), 1));
        g.computeVertexNormals();
        out[me.key] = { geo: g, me: me };
      });
      return { M: M, parts: out };
    });
    bodyData.catch(function () { bodyData = null; });
  }
  return bodyData;
}
var REGION_NAMES = {
  brain: "Brain", spine: "Spinal cord", eyes: "Eyes", throat: "Throat", airway: "Airway", lungs: "Lungs", heart: "Heart",
  aorta: "Aorta", pulmonary: "Lung arteries", arteries: "Arteries", veins: "Veins", legs: "Legs", arms: "Arms", liver: "Liver",
  gallbladder: "Gallbladder", pancreas: "Pancreas", spleen: "Spleen", stomach: "Stomach", esophagus: "Esophagus",
  smallbowel: "Small bowel", colon: "Colon", appendix: "Appendix", kidneys: "Kidneys", adrenals: "Adrenal glands",
  bladder: "Bladder", thyroid: "Thyroid", pituitary: "Pituitary", uterus: "Uterus", ovaries: "Ovaries", testes: "Testes",
  muscles: "Muscles", skin: "Skin", blood: "Blood", bones: "Bones", whole: "Whole body", thymus: "Thymus"
};
var REGION_ALIAS = {
  blood: ["aorta", "arteries", "veins", "legart", "legvein", "pulmonary", "spleen"],
  whole: ["skin"], bones: ["skeleton"], skin: ["skin"]
};
var BODY_COLORS = {
  skin: [231, 195, 168], skeleton: [233, 226, 208], brain: [222, 170, 168], brainvessels: [181, 48, 47], eyes: [240, 236, 228],
  throat: [201, 138, 122], spinecord: [236, 220, 182], pituitary: [214, 160, 128], airway: [222, 204, 186], heart: [168, 52, 58],
  lungL: [222, 146, 146], lungR: [222, 146, 146], aorta: [190, 44, 44], pulmonary: [104, 124, 186], arteries: [190, 44, 44],
  legart: [190, 44, 44], veins: [64, 92, 158], legvein: [64, 92, 158], thymus: [216, 180, 154], esophagus: [196, 127, 110],
  stomach: [214, 140, 126], smallbowel: [218, 156, 134], colon: [202, 140, 116], sigmoid: [202, 140, 116], appendix: [210, 146, 120],
  pancreas: [226, 186, 138], spleen: [128, 46, 58], gallbladder: [96, 138, 74], liver: [128, 52, 42], kidneys: [140, 58, 50],
  adrenals: [218, 166, 74], bladder: [216, 186, 160], testes: [214, 178, 160], thyroid: [170, 66, 58], uterus: [196, 122, 120],
  ovaries: [220, 178, 160], legmus: [156, 59, 51], armmus: [156, 59, 51], trunkmus: [156, 59, 51]
};
var INJURED = srgb(62, 22, 34), DEADC = srgb(120, 116, 112), HOT = srgb(255, 70, 50), COOL = srgb(80, 200, 190);

function buildBody(host, model) {
  var S = new Stage(host, model);
  studioLight(S);
  S.hint = S.bar.querySelector(".a3-hint");
  S.camera.far = 400; S.camera.updateProjectionMatrix();
  var inner = new THREE.Group(); S.root.add(inner);
  var V = { harm: 0, active: false, treated: false, healing: 0, dead: false, hr: 80, rr: 16, regions: model.regions || [], sex: model.sex || null };
  var ready = false, parts = null, M = null, focus = [], whole = false, frameBox = null;
  var loading = document.createElement("div");
  loading.className = "a3-loading"; loading.textContent = "Loading the body model";
  S.wrap.appendChild(loading);
  var wholeBtn = S.button("Whole body", function () { whole = !whole; wholeBtn.setAttribute("aria-pressed", whole ? "true" : "false"); frame(); }, false);

  function keysFor(region) {
    if (REGION_ALIAS[region]) return REGION_ALIAS[region].slice();
    var ks = [];
    M.meshes.forEach(function (me) { if (me.regions.indexOf(region) >= 0 && me.key !== "skin" && me.key !== "skeleton") ks.push(me.key); });
    return ks;
  }
  function boxOf(keys) {
    var b = new THREE.Box3();
    keys.forEach(function (k) { var me = parts[k] && parts[k].me; if (me) { b.expandByPoint(new THREE.Vector3().fromArray(me.min)); b.expandByPoint(new THREE.Vector3().fromArray(me.max)); } });
    return b;
  }
  function frame() {
    if (!ready) return;
    var b = whole || !frameBox || frameBox.isEmpty() ? boxOf(["skin"]) : frameBox.clone();
    var c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3());
    // a focused organ keeps some of the body around it, so its place in the body is clear
    var span = whole ? sz.y : Math.max(sz.x, sz.y * 0.9, 5.5);
    inner.position.copy(c).multiplyScalar(-1);
    S.dist = clamp(span * 2.1, 10, 70);
    S.resize();
  }

  loadBody().then(function (D) {
    if (!S.alive) return;
    parts = {}; M = D.M;
    var female = V.sex === "f";
    var affected = {};
    V.regions.forEach(function (r) { keysFor(r).forEach(function (k) { affected[k] = true; }); });
    focus = Object.keys(affected);
    // a condition of the whole body or the skin is framed on the trunk
    var fb = focus.filter(function (k) { return k !== "skin" && k !== "skeleton"; });
    frameBox = boxOf(fb.length ? fb : ["lungL", "lungR", "liver", "heart"]);
    if (V.regions.indexOf("legs") >= 0 && V.regions.length === 1) frameBox = boxOf(["legmus"]);
    M.meshes.forEach(function (me) {
      if (me.sex === "f" && !female) return;
      if (me.sex === "m" && female) return;
      var key = me.key, hit = !!affected[key], base = BODY_COLORS[key] || [200, 160, 150];
      var isMuscle = me.role === "muscle";
      if (isMuscle && !hit) return;        // muscles cover everything: show them only when they are the story
      var mat;
      if (key === "skin") {
        mat = new THREE.MeshStandardMaterial({ color: srgb(base[0], base[1], base[2]), roughness: 0.6, transparent: true, opacity: hit ? 0.2 : 0.07, depthWrite: false, side: THREE.FrontSide });
      } else if (hit) {
        mat = tissue(srgb(base[0], base[1], base[2]), { r: 0.42, cc: 0.7, bump: 0.6, freq: 9, mottle: 0.1 });
        mat.emissive = new THREE.Color(0, 0, 0);
      } else {
        mat = new THREE.MeshStandardMaterial({ color: srgb(base[0], base[1], base[2]), roughness: 0.7, transparent: true, opacity: me.role === "bone" ? 0.13 : me.role === "vessel" ? 0.28 : 0.22, depthWrite: false });
      }
      var mesh = new THREE.Mesh(D.parts[key].geo.clone(), mat);
      mesh.renderOrder = hit ? 0 : key === "skin" ? 3 : 2;
      mesh.userData = { key: key, hit: hit, base: mat.color.clone(), me: me };
      var c = new THREE.Vector3().fromArray(me.min).add(new THREE.Vector3().fromArray(me.max)).multiplyScalar(0.5);
      mesh.userData.center = c;
      inner.add(mesh);
      parts[key] = { mesh: mesh, me: me };
    });
    // one label per affected region, on its first organ
    V.regions.forEach(function (r) {
      var k = keysFor(r).filter(function (x) { return parts[x]; })[0];
      if (!k || r === "blood" && V.regions.length > 1) return;
      var m = parts[k].mesh, at = m.userData.center.clone();
      if (k === "skin") at.set(0, 6, 3);
      S.label(REGION_NAMES[r] || r, m, function () { return at; });
    });
    loading.remove();
    ready = true;
    frame();
    apply(0);
  }).catch(function () {
    loading.textContent = "The body model could not load.";
  });

  function apply(time) {
    if (!ready) return;
    var harm = clamp(V.harm || 0, 0, 1), dead = !!V.dead;
    var pulse = V.active && !dead ? 0.5 + 0.5 * Math.sin(time * TAU * 0.9) : 0;
    var beat = 0, breath = 0;
    if (!dead && time) {
      var hz = (V.hr || 0) / 60; beat = hz > 0 ? Math.pow(Math.max(0, Math.sin(time * TAU * hz)), 6) : 0;
      var rz = (V.rr || 0) / 60; breath = rz > 0 ? 0.5 - 0.5 * Math.cos(time * TAU * rz) : 0;
    }
    inner.children.forEach(function (m) {
      var u = m.userData, mat = m.material;
      if (!u || !u.key) return;
      if (u.hit) {
        if (u.key === "skin") {
          mat.color.copy(u.base).lerp(INJURED, harm * 0.45);
          if (dead) mat.color.lerp(DEADC, 0.6);
          mat.opacity = 0.14 + 0.1 * harm;
        } else {
          mat.color.copy(u.base).lerp(INJURED, harm * 0.75);
          if (dead) mat.color.lerp(DEADC, 0.75);
          var glow = dead ? 0 : V.treated ? 0.18 * (1 - (V.healing || 0)) * harm : (0.08 + 0.32 * harm) * (0.45 + 0.55 * pulse);
          mat.emissive.copy(V.treated ? COOL : HOT).multiplyScalar(glow);
        }
      } else if (dead) {
        mat.color.copy(u.base).lerp(DEADC, 0.7);
      } else mat.color.copy(u.base);
      // the heart beats and the lungs breathe at the patient's own rates
      var s = 1;
      if (u.key === "heart") s = 1 + 0.035 * beat;
      if (u.key === "lungL" || u.key === "lungR") s = 1 + 0.025 * breath;
      if (s !== 1 || m.scale.x !== 1) {
        var c = u.center; m.scale.setScalar(s);
        m.position.set(c.x * (1 - s), c.y * (1 - s), c.z * (1 - s));
      }
    });
  }
  S.step = function (t) { apply(t); };
  S.yaw = S.yaw0 = -0.35; S.pitch = S.pitch0 = 0.05;
  S.kick();

  return {
    svg: S.canvas,
    update: function (v) {
      var sexChanged = v && v.sex !== undefined && v.sex !== V.sex;
      V = Object.assign(V, v || {});
      if (sexChanged && ready) { /* the body is built once per condition; sex comes with it */ }
      apply(S.time); S.kick();
    },
    dispose: function () { S.dispose(); }
  };
}

function build(host, model) {
  if (model.lab && model.lab.anatomy === "body") return buildBody(host, model);
  var k = model.id;
  if (k === "lad" || k === "mvp") return buildHeart(host, model);
  return buildGut(host, model);
}

window.SimAnatomy3D = {
  supports: function (model) { return !!(model && (SUPPORTED[model.id] || (model.lab && model.lab.anatomy === "body"))) && webglAvailable(); },
  build: build
};
document.dispatchEvent(new Event("sim3d:ready"));
