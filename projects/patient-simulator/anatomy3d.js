/*
 * 3D anatomy for the patient simulator: a beating heart and the bowel.
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 * Uses three.js (MIT license, see vendor/three.LICENSE).
 *
 * The heart is a real anatomical model, BodyParts3D (CC BY 4.0, see models/heart/ATTRIBUTION.md).
 * The bowel models are still teaching schematics built from simple shapes.
 * build(host, model) returns { svg, update(view, extra), dispose() }, the same shape as the 2D renderers,
 * so the app can swap between them. When WebGL is missing, the app keeps the 2D drawings.
 */
import * as THREE from "./vendor/three.min.js";

var TAU = Math.PI * 2;
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function sm(x) { var u = clamp(x, 0, 1); return u * u * (3 - 2 * u); }
function ramp(x, a, b) { return sm((x - a) / (b - a)); }
function lerp(a, b, u) { return a + (b - a) * u; }
function v3(a) { return new THREE.Vector3(a[0], a[1], a[2]); }
function srgb(r, g, b) { return new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace); }

// Tissue color by blood flow, matching the 2D drawings: healthy pink, then dusky, then dark.
var PINK = srgb(226, 132, 138), DUSKY = srgb(146, 88, 128), DARK = srgb(66, 44, 58);
function perfColor(p, out) {
  var k = 1 - clamp(p, 0, 1);
  out = out || new THREE.Color();
  return k < 0.5 ? out.copy(PINK).lerp(DUSKY, k / 0.5) : out.copy(DUSKY).lerp(DARK, (k - 0.5) / 0.5);
}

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

function mat(color, extra) {
  var o = { color: color, roughness: 0.55, metalness: 0, side: THREE.DoubleSide };
  if (extra) for (var k in extra) o[k] = extra[k];
  return new THREE.MeshStandardMaterial(o);
}
function curveOf(pts) { return new THREE.CatmullRomCurve3(pts.map(v3), false, "centripetal"); }

// ------------------------------------------------------------ tubes
// A tube whose centerline can be bent by a transform (a twist) and whose radius can ripple (peristalsis).
function Tube(curve, nAlong, nAround, rFn, material) {
  var frames = curve.computeFrenetFrames(nAlong, false);
  var nV = (nAlong + 1) * (nAround + 1);
  var C = new Float32Array(nV * 3), R = new Float32Array(nV * 3), B = new Float32Array(nV), A = new Float32Array(nV);
  var p = new THREE.Vector3(), k = 0;
  for (var i = 0; i <= nAlong; i++) {
    var u = i / nAlong;
    curve.getPointAt(u, p);
    var N = frames.normals[i], Bn = frames.binormals[i], r = rFn(u);
    for (var j = 0; j <= nAround; j++) {
      var a = j / nAround * TAU, c = Math.cos(a), s = Math.sin(a);
      C[k * 3] = p.x; C[k * 3 + 1] = p.y; C[k * 3 + 2] = p.z;
      R[k * 3] = c * N.x + s * Bn.x; R[k * 3 + 1] = c * N.y + s * Bn.y; R[k * 3 + 2] = c * N.z + s * Bn.z;
      B[k] = r; A[k] = u; k++;
    }
  }
  var idx = [];
  for (i = 0; i < nAlong; i++) for (j = 0; j < nAround; j++) {
    var q = i * (nAround + 1) + j, b = q + nAround + 1;
    idx.push(q, b, q + 1, b, b + 1, q + 1);
  }
  var geo = new THREE.BufferGeometry();
  geo.setIndex(idx);
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(nV * 3), 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(nV * 3), 3));
  this.mesh = new THREE.Mesh(geo, material);
  this.C = C; this.R = R; this.B = B; this.A = A; this.nV = nV;
  this.TC = C.slice(); this.TR = R.slice();
  this.amp = 0; this.waves = 6; this.speed = 0.35;
  this.curve = curve;
  this.write(0);
}
// Bend the centerline with fn(x, y, z, outVector). Radial directions follow the same map.
Tube.prototype.xform = function (fn) {
  var C = this.C, R = this.R, TC = this.TC, TR = this.TR, o = new THREE.Vector3(), o2 = new THREE.Vector3(), q = new THREE.Quaternion(), e = 0.02;
  for (var k = 0; k < this.nV; k++) {
    var x = C[k * 3], y = C[k * 3 + 1], z = C[k * 3 + 2];
    if (fn && fn.rot) {
      // twists are rotations: turn each ring rigidly with its center so it stays round
      fn(x, y, z, o);
      fn.rot(x, y, z, q);
      o2.set(R[k * 3], R[k * 3 + 1], R[k * 3 + 2]).applyQuaternion(q);
    } else if (fn) {
      fn(x, y, z, o);
      fn(x + R[k * 3] * e, y + R[k * 3 + 1] * e, z + R[k * 3 + 2] * e, o2);
      o2.sub(o).normalize();
    } else { o.set(x, y, z); o2.set(R[k * 3], R[k * 3 + 1], R[k * 3 + 2]); }
    TC[k * 3] = o.x; TC[k * 3 + 1] = o.y; TC[k * 3 + 2] = o.z;
    TR[k * 3] = o2.x; TR[k * 3 + 1] = o2.y; TR[k * 3 + 2] = o2.z;
  }
};
Tube.prototype.write = function (time) {
  var pos = this.mesh.geometry.attributes.position, nor = this.mesh.geometry.attributes.normal;
  var P = pos.array, Nn = nor.array, TC = this.TC, TR = this.TR, B = this.B, A = this.A;
  var amp = this.amp, w = this.waves * TAU, sp = this.speed * TAU;
  for (var k = 0; k < this.nV; k++) {
    var r = B[k] * (amp ? 1 + amp * Math.sin(A[k] * w - time * sp) : 1);
    for (var d = 0; d < 3; d++) { P[k * 3 + d] = TC[k * 3 + d] + TR[k * 3 + d] * r; Nn[k * 3 + d] = TR[k * 3 + d]; }
  }
  pos.needsUpdate = true; nor.needsUpdate = true;
  this.mesh.geometry.computeBoundingSphere();
};
Tube.prototype.pointAt = function (u, fn) {
  var p = this.curve.getPointAt(clamp(u, 0, 1)), o = new THREE.Vector3();
  if (fn) { fn(p.x, p.y, p.z, o); return o; }
  return p;
};
Tube.prototype.dispose = function () { this.mesh.geometry.dispose(); };

function haustra(r, n, depth) { return function (u) { return r * (1 + (depth || 0.1) * Math.sin(u * n * TAU)); }; }
function flat(r) { return function () { return r; }; }
function taper(r0, r1) { return function (u) { return lerp(r0, r1, u); }; }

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
  hint.textContent = "Drag, or focus it and use the arrow keys, to turn the model.";
  this.bar.appendChild(hint);
  this.resetBtn = this.button("Reset view", function () { self.yaw = self.yaw0; self.pitch = self.pitch0; self.kick(); });
  host.appendChild(this.bar);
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
  var h = Math.round(clamp(w * 0.9, 260, 340));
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
  var ISCH = srgb(84, 36, 58), DEADG = srgb(184, 150, 128), SCAR = srgb(222, 208, 196);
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

function sampleCurve(c, u0, u1, n) {
  var out = [];
  for (var i = 0; i <= n; i++) out.push(c.getPointAt(lerp(u0, u1, i / n)));
  return out;
}

// ------------------------------------------------------------ bowel
var BOWEL = srgb(226, 150, 146), COLON = srgb(214, 160, 140), STOMACH = srgb(222, 144, 140);
var SMA_C = srgb(212, 46, 46), SMV_C = srgb(64, 92, 200);

// The colon in its usual place: right side, across the top, left side, then the sigmoid.
function colonFrame() {
  return curveOf([[-1.72, -1.55, 0.1], [-1.8, -0.4, 0.05], [-1.8, 1.1, 0.0], [-1.45, 1.72, 0.1], [-0.5, 1.35, 0.35], [0.5, 1.4, 0.35],
    [1.55, 1.85, 0.0], [1.9, 0.9, -0.05], [1.92, -0.6, 0.0], [1.55, -1.45, 0.1]]);
}

function gutStage(host, model) {
  var S = new Stage(host, model);
  S.dist = 9.6; S.resize();
  var gut = new THREE.Group();
  gut.position.set(0, 0.15, 0);
  S.root.add(gut);
  return { S: S, gut: gut };
}
function peri(T, perf, motion) {
  // Healthy bowel squeezes in waves. Starved bowel goes still.
  T.amp = motion ? 0.075 * ramp(perf, 0.3, 0.8) : 0;
}

function buildMidgut(host, model) {
  var o = gutStage(host, model), S = o.S, gut = o.gut, V = {};
  var bowelMat = mat(BOWEL.clone(), { roughness: 0.45 });
  var stomach = new Tube(curveOf([[1.35, 2.45, -0.1], [1.5, 1.9, 0.0], [1.2, 1.35, 0.12], [0.7, 1.35, 0.18], [0.38, 1.6, 0.18]]), 40, 20,
    function (u) { return lerp(0.46, 0.17, sm(u * 1.1)); }, mat(STOMACH, { roughness: 0.45 }));
  var colon = new Tube(curveOf([[0.72, 0.62, 0.3], [1.3, 0.9, 0.2], [1.85, 0.5, 0.0], [1.98, -0.6, -0.1], [1.85, -1.7, -0.1], [1.25, -2.45, 0.0], [0.4, -2.55, 0.1], [0.1, -3.0, 0.0]]),
    120, 16, haustra(0.29, 22), mat(COLON, { roughness: 0.5 }));
  var cecum = new THREE.Mesh(new THREE.SphereGeometry(0.4, 24, 18), mat(COLON, { roughness: 0.5 }));
  cecum.position.set(0.62, 0.55, 0.32);
  gut.add(stomach.mesh, colon.mesh, cecum);

  // twist: everything below the narrow mesenteric stalk turns around the superior mesenteric vessels
  var tw = 0;
  function twistFn(x, y, z, out) {
    var a = -tw * 3 * Math.PI * sm((0.55 - y) / 1.05), c = Math.cos(a), s = Math.sin(a);
    out.set(x * c - z * s, y, x * s + z * c);
  }
  var UP = new THREE.Vector3(0, 1, 0);
  twistFn.rot = function (x, y, z, q) { q.setFromAxisAngle(UP, tw * 3 * Math.PI * sm((0.55 - y) / 1.05)); };
  var duod = new Tube(curveOf([[0.38, 1.6, 0.18], [0.0, 1.78, 0.22], [-0.38, 1.42, 0.25], [-0.42, 0.9, 0.25], [-0.3, 0.55, 0.2], [-0.28, 0.15, 0.18], [-0.3, -0.25, 0.18], [-0.45, -0.62, 0.2]]),
    260, 14, flat(0.17), bowelMat);
  var sma = new Tube(curveOf([[0.0, 1.45, -0.65], [0.08, 0.95, -0.2], [0.11, 0.55, 0.0], [0.11, 0.1, 0.0], [0.1, -0.35, 0.0], [0.05, -0.7, 0.0]]), 50, 10, flat(0.075), mat(SMA_C, { roughness: 0.35 }));
  var smv = new Tube(curveOf([[-0.05, -0.7, 0.08], [-0.12, -0.35, 0.08], [-0.13, 0.1, 0.08], [-0.13, 0.55, 0.08], [-0.1, 1.0, -0.2], [0.2, 1.35, -0.45]]), 50, 10, flat(0.085), mat(SMV_C, { roughness: 0.35 }));
  gut.add(duod.mesh, sma.mesh, smv.mesh);

  // small bowel loops; a resection removes length, so the bowel is rebuilt shorter
  var bundle = null, ileum = null, branches = [], builtRes = -1;
  function buildBowel(res) {
    if (bundle) { gut.remove(bundle.mesh); bundle.dispose(); }
    if (ileum) { gut.remove(ileum.mesh); ileum.dispose(); }
    branches.forEach(function (b) { gut.remove(b.mesh); b.dispose(); });
    branches = [];
    var rows = Math.max(2, Math.round(6 * (1 - res)));
    var pts = [[-0.45, -0.62, 0.2], [-0.9, -0.85, 0.3]];
    for (var r = 0; r < rows; r++) {
      var yy = -0.95 - r * 0.3, dir = r % 2 ? -1 : 1;
      for (var s = 0; s <= 4; s++) {
        var x = dir * lerp(-1.35, 1.2, s / 4);
        pts.push([x, yy - (s % 2 ? 0.12 : 0), (s + r) % 2 ? 0.38 : -0.1]);
      }
    }
    var last = pts[pts.length - 1];
    pts.push([last[0] * 0.6, last[1] + 0.25, -0.55], [0.32, -0.75, -0.35], [0.3, -0.3, -0.2], [0.3, 0.25, -0.18], [0.32, 0.58, -0.05]);
    bundle = new Tube(curveOf(pts), 240 * rows + 400, 14, flat(0.17), bowelMat);
    ileum = new Tube(curveOf([[0.32, 0.58, -0.05], [0.45, 0.62, 0.15], [0.55, 0.6, 0.3]]), 12, 14, flat(0.17), bowelMat);
    bundle.waves = 9 * rows / 6 + 3;
    // arteries fanning from the stalk to the loops
    [0.2, 0.38, 0.56, 0.74].forEach(function (u) {
      var p = bundle.pointAt(u * (pts.length - 6) / (pts.length - 1));
      var b = new Tube(curveOf([[0.05, -0.68, 0.0], [p.x * 0.5, lerp(-0.68, p.y, 0.6), p.z * 0.3 - 0.15], [p.x, p.y, p.z]]), 16, 6, flat(0.03), sma.mesh.material);
      branches.push(b);
      gut.add(b.mesh);
    });
    gut.add(bundle.mesh, ileum.mesh);
    builtRes = res;
  }
  function apply() {
    var res = V.resected || 0;
    if (res !== builtRes) buildBowel(res);
    tw = V.twist || 0;
    [duod, sma, smv, bundle].concat(branches).forEach(function (T) { T.xform(twistFn); });
    perfColor(V.perfusion == null ? 1 : V.perfusion, bowelMat.color);
  }
  S.step = function (time, dt, anim) {
    var perf = V.perfusion == null ? 1 : V.perfusion;
    [duod, bundle, ileum].forEach(function (T) { peri(T, perf, anim); T.write(time); });
    peri(colon, 1, anim); colon.amp *= 0.5; colon.write(time);
    stomach.amp = anim ? 0.03 : 0; stomach.write(time);
    [sma, smv].concat(branches).forEach(function (T) { T.write(0); });
  };
  buildBowel(0);
  S.label("Stomach", gut, function () { return new THREE.Vector3(1.55, 2.5, 0.2); });
  S.label("Duodenum", gut, function () { return new THREE.Vector3(-0.85, 1.3, 0.3); });
  S.label("SMA", gut, function () { var o2 = new THREE.Vector3(); twistFn(0.4, 0.95, 0.1, o2); return o2; }, function () { return tw < 0.2; });
  S.label("Twist around the SMA and SMV", gut, function () { return new THREE.Vector3(0.75, 0.05, 0.3); }, function () { return tw >= 0.2; });
  S.label("Small bowel", gut, function () { return new THREE.Vector3(-1.55, -2.05, 0.3); });
  S.label("Colon", gut, function () { return new THREE.Vector3(2.35, -0.6, 0.0); });
  return {
    svg: S.canvas,
    update: function (v) { V = Object.assign({}, v); apply(); S.kick(); },
    dispose: function () { S.dispose(); }
  };
}

// Sigmoid loop: an inverted U on a narrow base. Distension swells it; the twist winds its neck.
var SIG_A = new THREE.Vector3(1.35, -1.55, 0.1), SIG_B = new THREE.Vector3(0.55, -1.7, 0.1);
var SIG_M = SIG_A.clone().add(SIG_B).multiplyScalar(0.5);
var SIG_AX = new THREE.Vector3(-0.42, 1, 0).normalize();
var SIG_LAT = new THREE.Vector3(1, 0.42, 0).normalize();
function sigmoidCurve(dist) {
  var Lp = 1.25 + 1.7 * dist, Wd = 0.42 + 0.75 * dist, pts = [SIG_A.clone()];
  function at(s, l, z) { return SIG_M.clone().addScaledVector(SIG_AX, s).addScaledVector(SIG_LAT, l).setZ(SIG_M.z + z); }
  pts.push(at(0.38, 0.24, 0.05));
  for (var i = 0; i <= 10; i++) {
    var th = lerp(0.12, Math.PI - 0.12, i / 10);
    pts.push(at(0.4 + (Lp - 0.4) * Math.sin(th), Wd * Math.cos(th), 0.25 * Math.sin(th)));
  }
  pts.push(at(0.38, -0.24, 0.05), SIG_B.clone());
  return new THREE.CatmullRomCurve3(pts, false, "centripetal");
}
function sigmoidTwist(tw) {
  var q = new THREE.Quaternion(), p = new THREE.Vector3();
  var fn = function (x, y, z, out) {
    p.set(x, y, z).sub(SIG_M);
    var s = p.dot(SIG_AX);
    q.setFromAxisAngle(SIG_AX, tw * TAU * sm((s - 0.05) / 0.45));
    out.copy(p.applyQuaternion(q)).add(SIG_M);
  };
  fn.rot = function (x, y, z, qo) {
    var s = (x - SIG_M.x) * SIG_AX.x + (y - SIG_M.y) * SIG_AX.y + (z - SIG_M.z) * SIG_AX.z;
    qo.setFromAxisAngle(SIG_AX, tw * TAU * sm((s - 0.05) / 0.45));
  };
  return fn;
}

function buildSigmoid(host, model, opts) {
  var o = gutStage(host, model), S = o.S, gut = o.gut, V = {};
  var intus = opts && opts.intus;
  var colonMat = mat(COLON.clone(), { roughness: 0.5 });
  if (intus) { colonMat.transparent = true; colonMat.opacity = 0.42; colonMat.depthWrite = false; }
  var frameCurve = colonFrame();
  var frame = null, telBuilt = -1;
  var cecum = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), colonMat);
  cecum.position.set(-1.68, -1.65, 0.1);
  var rectum = new Tube(curveOf([[0.55, -1.7, 0.1], [0.35, -2.3, 0.0], [0.25, -2.95, -0.05]]), 24, 16, flat(0.27), colonMat);
  gut.add(cecum, rectum.mesh);
  var loopMat = mat(COLON.clone(), { roughness: 0.42 });
  var loop = null, vessel = null, distBuilt = -1, twistNow = 0;

  function buildFrame(tel) {
    if (frame) { gut.remove(frame.mesh); frame.dispose(); }
    // In intussusception the colon swells around the telescoped bowel inside it.
    var span = tel * 0.45, base = haustra(0.27, 24);
    frame = new Tube(frameCurve, 160, 18, function (u) {
      var r = base(u);
      if (span > 0.01) r += 0.1 * sm(u / 0.03) * (1 - sm((u - 0.06 - span) / 0.05));
      return r;
    }, colonMat);
    gut.add(frame.mesh);
    telBuilt = tel;
  }
  function buildLoop(dist) {
    if (loop) { gut.remove(loop.mesh); loop.dispose(); }
    if (vessel) { gut.remove(vessel.mesh); vessel.dispose(); }
    var c = sigmoidCurve(dist), r0 = 0.24 * (1 + 1.7 * dist), hd = 0.1 * (1 - dist);
    loop = new Tube(c, 120, 20, function (u) {
      var neck = Math.min(sm(u / 0.14), sm((1 - u) / 0.14));
      return lerp(0.25, r0, neck) * (1 + hd * Math.sin(u * 16 * TAU));
    }, loopMat);
    var vPts = [new THREE.Vector3(0.95, -2.3, -0.3), SIG_M.clone().setZ(-0.1)];
    for (var i = 1; i <= 4; i++) vPts.push(SIG_M.clone().addScaledVector(SIG_AX, i * 0.22 * (1.25 + 1.7 * dist)).addScaledVector(SIG_LAT, 0.09).setZ(-0.08));
    vessel = new Tube(new THREE.CatmullRomCurve3(vPts, false, "centripetal"), 40, 8, flat(0.055), mat(SMA_C, { roughness: 0.35 }));
    gut.add(loop.mesh, vessel.mesh);
    distBuilt = dist;
  }

  // intussusception: the ileum slides into the cecum and up the colon
  var ileumMat = mat(BOWEL.clone(), { roughness: 0.45 }), inner = null, innerTip = null, innerV = [];
  var VALVE = new THREE.Vector3(-1.45, -1.3, 0.15);
  var ileum = null, small = null;
  if (intus) {
    ileum = new Tube(curveOf([[0.35, -0.95, 0.35], [-0.35, -1.35, 0.35], [-1.05, -1.4, 0.25], [-1.45, -1.3, 0.15]]), 40, 14, flat(0.16), ileumMat);
    var spts = [[0.35, -0.95, 0.35]];
    for (var r = 0; r < 3; r++) for (var s = 0; s <= 3; s++) spts.push([(r % 2 ? 1 : -1) * lerp(0.95, -0.95, s / 3), -0.7 + r * 0.42, (s + r) % 2 ? 0.3 : -0.15]);
    small = new Tube(curveOf(spts.reverse()), 160, 12, flat(0.15), mat(BOWEL.clone(), { roughness: 0.45 }));
    gut.add(ileum.mesh, small.mesh);
  }
  function buildInner(tel) {
    if (inner) { gut.remove(inner.mesh); inner.dispose(); }
    if (innerTip) { gut.remove(innerTip); innerTip.geometry.dispose(); }
    innerV.forEach(function (t) { gut.remove(t.mesh); t.dispose(); });
    inner = null; innerTip = null; innerV = [];
    if (tel < 0.02) return;
    var span = tel * 0.45, pts = [VALVE.clone()];
    for (var i = 1; i <= 14; i++) pts.push(frameCurve.getPointAt(0.06 + span * i / 14));
    var c = new THREE.CatmullRomCurve3(pts, false, "centripetal");
    inner = new Tube(c, 80, 14, flat(0.17), ileumMat);
    innerTip = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), ileumMat);
    innerTip.position.copy(pts[pts.length - 1]);
    // its blood vessels are dragged in with it and squeezed
    [[0.07, SMA_C], [-0.07, SMV_C]].forEach(function (d) {
      var vp = sampleCurve(c, 0, 0.96, 20).map(function (p) { return p.clone().add(new THREE.Vector3(0, 0, 0.19 + d[0])); });
      var t = new Tube(new THREE.CatmullRomCurve3(vp, false, "centripetal"), 40, 6, flat(0.028), mat(d[1], { roughness: 0.35 }));
      innerV.push(t); gut.add(t.mesh);
    });
    gut.add(inner.mesh, innerTip);
  }

  function apply() {
    var resected = !!V.resected;
    if (intus) {
      var tel = Math.round(clamp(V.telescope || 0, 0, 1) * 40) / 40;
      if (resected) tel = 0;
      if (tel !== telBuilt) { buildFrame(tel); buildInner(tel); }
      perfColor(V.perfusion == null ? 1 : V.perfusion, ileumMat.color);
      if (distBuilt < 0) buildLoop(0.05);
      loop.xform(null); vessel.xform(null);
    } else {
      if (telBuilt < 0) buildFrame(0);
      var dist = Math.round(clamp(V.distension || 0, 0, 1) * 20) / 20;
      if (dist !== distBuilt) buildLoop(dist);
      twistNow = V.twist || 0;
      var fn = sigmoidTwist(twistNow);
      loop.xform(fn); vessel.xform(fn);
      perfColor(V.perfusion == null ? 1 : V.perfusion, loopMat.color);
      loop.mesh.visible = vessel.mesh.visible = !resected;
    }
  }
  S.step = function (time, dt, anim) {
    if (!loop) return;
    var perf = V.perfusion == null ? 1 : V.perfusion;
    peri(frame, 1, anim); frame.amp *= 0.5; frame.write(time);
    peri(loop, intus ? 1 : perf, anim); loop.amp *= intus ? 0.5 : 1;
    if (!intus && (V.distension || 0) > 0.4) loop.amp = 0; // a closed, stretched loop cannot squeeze
    loop.write(time); vessel.write(0); rectum.write(0);
    if (intus) {
      peri(small, 1, anim); small.write(time);
      peri(ileum, perf, anim); ileum.write(time);
      if (inner) { inner.write(0); innerV.forEach(function (t) { t.write(0); }); }
    }
  };
  buildFrame(0);
  if (intus) {
    S.label("Small bowel", gut, function () { return new THREE.Vector3(0.0, 0.35, 0.4); });
    S.label("Ileum", gut, function () { return new THREE.Vector3(-0.55, -1.75, 0.35); });
    S.label("Telescoped ileum", gut, function () { return innerTip.position.clone().add(new THREE.Vector3(0.55, 0.15, 0.3)); }, function () { return !!innerTip; });
    S.label("Colon", gut, function () { return new THREE.Vector3(2.3, 0.2, 0.0); });
    S.label("Cecum", gut, function () { return new THREE.Vector3(-2.2, -2.0, 0.1); });
  } else {
    S.label("Sigmoid colon", gut, function () { return SIG_M.clone().addScaledVector(SIG_AX, 1.3 + 1.7 * Math.max(0, distBuilt)).setZ(0.4); }, function () { return loop && loop.mesh.visible; });
    S.label("Twisted neck", gut, function () { return SIG_M.clone().addScaledVector(SIG_LAT, 0.75).addScaledVector(SIG_AX, 0.2); }, function () { return twistNow > 0.2 && loop.mesh.visible; });
    S.label("Rectum", gut, function () { return new THREE.Vector3(0.85, -2.75, 0.1); });
    S.label("Colon", gut, function () { return new THREE.Vector3(-2.3, 0.3, 0.0); });
  }
  return {
    svg: S.canvas,
    update: function (v) { V = Object.assign({}, v); apply(); S.kick(); },
    dispose: function () { S.dispose(); }
  };
}

function build(host, model) {
  var k = model.id;
  if (k === "lad" || k === "mvp") return buildHeart(host, model);
  if (k === "midgut") return buildMidgut(host, model);
  if (k === "sigmoid") return buildSigmoid(host, model);
  return buildSigmoid(host, model, { intus: true });
}

window.SimAnatomy3D = {
  supports: function (model) { return !!(model && SUPPORTED[model.id]) && webglAvailable(); },
  build: build
};
document.dispatchEvent(new Event("sim3d:ready"));
