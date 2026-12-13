/*
 * 3D anatomy for the patient simulator: a beating heart and the bowel.
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 * Uses three.js (MIT license, see vendor/three.LICENSE).
 *
 * Every model is a teaching schematic built from simple shapes, not an anatomical scan.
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
  this.scene.add(new THREE.HemisphereLight(0xfff4ee, 0x40303a, 1.4));
  var key = new THREE.DirectionalLight(0xffffff, 2.0); key.position.set(3, 4, 6); this.scene.add(key);
  var rim = new THREE.DirectionalLight(0xbfd4ff, 0.9); rim.position.set(-4, 1, -5); this.scene.add(rim);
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
  this.renderer.dispose();
  if (this.renderer.forceContextLoss) this.renderer.forceContextLoss();
  this.host.innerHTML = "";
};

// ------------------------------------------------------------ heart
// Left ventricle profile: a thick-walled bullet, base at y = 0.9, apex at y = -2.3.
var BASE_Y = 0.9;
function rOut(y) {
  var t = (y + 2.3) / 3.2;
  var r = 1.2 * Math.pow(Math.sin(Math.min(1, t * 1.55) * Math.PI / 2), 0.75);
  if (t > 0.82) r *= 1 - (t - 0.82) * 0.7;
  return Math.max(0.001, r);
}
function rIn(y) { return Math.max(0.001, (rOut(y) - 0.3) * sm((y + 1.95) / 0.55)); }
// The LAD runs down the front groove between the ventricles. Its territory: front wall, front septum, apex.
var GX = -0.55, GZ = 0.835;
function terrW(x, y, z) {
  var r = Math.hypot(x, z);
  var ang = r < 1e-4 ? 0 : Math.acos(clamp((x * GX + z * GZ) / r, -1, 1));
  var wa = sm(1 - ang / 1.35), wy = 1 - 0.5 * sm((y - 0.3) / 0.6), wap = sm((-1.35 - y) / 0.6);
  return Math.max(wa * wy, wap);
}
function lvDeform(x, y, z, w, inner, st, out, o) {
  var m = 1 + (st.mT - 1) * w;
  var sq = st.sys * 0.12 * m * (inner ? 1.7 : 1);
  var bulge = st.sys * 0.07 * w * st.bulge;
  var sc = st.dil * (1 - sq + bulge);
  out[o] = x * sc;
  out[o + 1] = BASE_Y - (BASE_Y - y) * st.dil * (1 - st.sys * 0.08 * (0.4 + 0.6 * m));
  out[o + 2] = z * sc;
}

function buildHeart(host, model) {
  var S = new Stage(host, model);
  var kind = model.id;
  S.dist = 9.2; S.resize();
  var heart = new THREE.Group();
  heart.rotation.z = 0.55;
  heart.position.set(-0.2, -0.35, 0);
  heart.scale.setScalar(0.88);
  S.root.add(heart);

  var cutPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 1e6);
  var cutLocal = new THREE.Plane(new THREE.Vector3(0, 0, -1), -0.2);
  var clip = [cutPlane];
  var cut = kind === "mvp";

  var MUSCLE = srgb(178, 58, 62), MUSCLE_IN = srgb(128, 36, 44), ATRIUM = srgb(190, 84, 86);
  var ISCH = srgb(108, 92, 214), DEADG = srgb(118, 114, 126), SCAR = srgb(158, 152, 158);

  // left ventricle
  var prof = [], nOut = 44, nIn = 36;
  for (var i = 0; i < nOut; i++) { var y = lerp(-2.3, BASE_Y, i / (nOut - 1)); prof.push(new THREE.Vector2(rOut(y), y)); }
  for (i = 0; i < nIn; i++) { y = lerp(BASE_Y, -1.95, i / (nIn - 1)); prof.push(new THREE.Vector2(rIn(y), y)); }
  var nP = prof.length;
  var lvGeo = new THREE.LatheGeometry(prof, 64);
  var rest = lvGeo.attributes.position.array.slice();
  var nV = rest.length / 3;
  var W = new Float32Array(nV), INNER = new Uint8Array(nV);
  for (var k = 0; k < nV; k++) {
    INNER[k] = (k % nP) >= nOut ? 1 : 0;
    W[k] = terrW(rest[k * 3], rest[k * 3 + 1], rest[k * 3 + 2]);
  }
  lvGeo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(nV * 3), 3));
  var lvMat = mat(0xffffff, { vertexColors: true, clippingPlanes: clip, roughness: 0.5 });
  var lv = new THREE.Mesh(lvGeo, lvMat);
  var lvG = new THREE.Group();
  lvG.position.set(0.35, 0, -0.25);
  lvG.add(lv);
  heart.add(lvG);

  // right ventricle, atria and great vessels
  var rv = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), mat(MUSCLE, { clippingPlanes: clip }));
  rv.position.set(-0.75, -0.3, 0.35); rv.scale.set(1.0, 1.45, 0.72);
  var rvBase = rv.scale.clone();
  heart.add(rv);
  var laMat = mat(ATRIUM, { clippingPlanes: clip });
  var la = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), laMat);
  la.position.set(0.6, 1.5, -0.8); var laBase = new THREE.Vector3(0.72, 0.58, 0.6);
  heart.add(la);
  var ra = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), mat(ATRIUM, { clippingPlanes: clip }));
  ra.position.set(-1.05, 1.25, 0.0); var raBase = new THREE.Vector3(0.66, 0.72, 0.62);
  ra.scale.copy(raBase);
  heart.add(ra);
  var aorta = new Tube(curveOf([[0.15, 0.8, -0.1], [0.05, 1.8, 0.0], [0.1, 2.55, -0.15], [0.6, 2.95, -0.55], [1.05, 2.6, -1.0], [1.1, 1.5, -1.15]]), 60, 18, flat(0.27), mat(srgb(196, 78, 76), { clippingPlanes: clip }));
  var pa = new Tube(curveOf([[-0.45, 0.85, 0.6], [-0.25, 1.7, 0.6], [0.25, 2.2, 0.35], [0.7, 2.25, 0.0]]), 40, 16, flat(0.24), mat(srgb(110, 104, 176), { clippingPlanes: clip }));
  var svc = new Tube(curveOf([[-1.1, 1.7, -0.05], [-1.12, 2.4, -0.1], [-1.1, 3.0, -0.15]]), 20, 14, flat(0.19), mat(srgb(96, 100, 168), { clippingPlanes: clip }));
  heart.add(aorta.mesh, pa.mesh, svc.mesh);

  // the LAD, in the left ventricle's frame so it rides on the beating wall
  function grooveCurve(lift) {
    var pts = [[-0.62, 1.05, 0.62]];
    [0.75, 0.35, -0.1, -0.6, -1.1, -1.55, -1.9, -2.15].forEach(function (yy) {
      var r = rOut(yy) + lift; pts.push([GX * r, yy, GZ * r]);
    });
    pts.push([0.05, -2.36, 0.12], [-GX * 0.35, -2.25, -GZ * 0.35]);
    return curveOf(pts);
  }
  var ladCurve = grooveCurve(0.1);
  // the artery sits in a strip of pale fat in the groove, which also makes it easy to pick out
  var fat = new Tube(grooveCurve(0.0), 80, 12, taper(0.17, 0.08), mat(srgb(226, 196, 128), { roughness: 0.7, clippingPlanes: clip }));
  lvG.add(fat.mesh);
  var CLOT_U = 0.2;
  var ladProxCurve = new THREE.CatmullRomCurve3(sampleCurve(ladCurve, 0, CLOT_U, 12), false, "centripetal");
  var ladDistCurve = new THREE.CatmullRomCurve3(sampleCurve(ladCurve, CLOT_U, 1, 40), false, "centripetal");
  var ARTERY = srgb(214, 52, 52), STARVED = srgb(120, 96, 120);
  var ladProx = new Tube(ladProxCurve, 16, 10, flat(0.085), mat(ARTERY, { clippingPlanes: clip }));
  var ladDistMat = mat(ARTERY.clone(), { clippingPlanes: clip });
  var ladDist = new Tube(ladDistCurve, 70, 10, taper(0.085, 0.04), ladDistMat);
  lvG.add(ladProx.mesh, ladDist.mesh);
  var clotRest = ladCurve.getPointAt(CLOT_U);
  var clot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14), mat(srgb(70, 16, 22), { roughness: 0.8 }));
  clot.scale.set(1, 1.4, 1);
  var stent = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.42, 12, 5, true), new THREE.MeshStandardMaterial({ color: 0xd8dde3, metalness: 0.8, roughness: 0.3, wireframe: true }));
  var tan = ladCurve.getTangentAt(CLOT_U);
  stent.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
  lvG.add(clot, stent);

  // mitral valve: two leaflets, chordae to two papillary muscles, the leak jet, and the repair ring
  var valve = new THREE.Group();
  valve.position.set(0, BASE_Y, 0);
  lvG.add(valve);
  var VR = 0.62, PHI_A = Math.atan2(0.954, -0.3), SPAN_A = 1.15;
  var NU = 14, NVv = 7;
  function leafGeo() {
    var g = new THREE.BufferGeometry();
    var idx = [];
    for (var a = 0; a < NU; a++) for (var b = 0; b < NVv; b++) {
      var q = a * (NVv + 1) + b, r2 = q + NVv + 1;
      idx.push(q, r2, q + 1, r2, r2 + 1, q + 1);
    }
    g.setIndex(idx);
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array((NU + 1) * (NVv + 1) * 3), 3));
    return g;
  }
  var leafMat = mat(srgb(240, 222, 196), { roughness: 0.45 });
  var antLeaf = new THREE.Mesh(leafGeo(), leafMat), postLeaf = new THREE.Mesh(leafGeo(), leafMat);
  valve.add(antLeaf, postLeaf);
  var latDir = new THREE.Vector3(Math.cos(PHI_A - Math.PI / 2), 0, Math.sin(PHI_A - Math.PI / 2));
  var pap = [latDir.clone().multiplyScalar(0.5 * VR).setY(-1.4), latDir.clone().multiplyScalar(-0.5 * VR).setY(-1.4)];
  pap.forEach(function (tip) {
    var c = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 14), mat(MUSCLE_IN));
    c.position.copy(tip).setY(tip.y - 0.27);
    valve.add(c);
  });
  var CH = [0.15, 0.38, 0.62, 0.85];
  var chordGeo = new THREE.BufferGeometry();
  chordGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(CH.length * 2 * 2 * 3), 3));
  var chords = new THREE.LineSegments(chordGeo, new THREE.LineBasicMaterial({ color: 0xf2e6d2 }));
  valve.add(chords);
  var jetDir = new THREE.Vector3(0.2, 0.55, -0.5).normalize();
  var jetGeo = new THREE.ConeGeometry(1, 1, 28, 1, true);
  jetGeo.rotateX(Math.PI); jetGeo.translate(0, 0.5, 0);
  var jetMat = new THREE.MeshStandardMaterial({ color: srgb(70, 140, 255), emissive: srgb(30, 70, 170), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  var jet = new THREE.Mesh(jetGeo, jetMat);
  jet.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), jetDir);
  valve.add(jet);
  var ring = new THREE.Mesh(new THREE.TorusGeometry(VR * 1.03, 0.05, 10, 48), new THREE.MeshStandardMaterial({ color: 0xe6e9ee, metalness: 0.6, roughness: 0.3 }));
  ring.rotation.x = Math.PI / 2;
  valve.add(ring);

  var V = {}, hr = 72, phase = 0, rate = 1;
  var st = { sys: 0, dil: 1, mT: 1, bulge: 0 };
  var leaf = { o: 1, sev: 0, gap: 0 };
  var tmp = new Float32Array(3);

  function leafPoint(phi, u, v, post, out, o) {
    var rc = 0.1 * VR + (post ? leaf.gap * VR * 0.5 : 0), yc = -0.32;
    var ro = 0.82 * VR, yo = post ? -0.72 : -0.98;
    var rE = lerp(rc, ro, leaf.o), yE = lerp(yc, yo, leaf.o);
    var r = VR + (rE - VR) * v, yy = yE * v - 0.07 * Math.sin(Math.PI * v) * (1 - leaf.o);
    if (post) {
      var bil = (1 - leaf.o) * leaf.sev * Math.sin(Math.PI * u);
      yy += bil * (0.62 * Math.sin(Math.PI * v) + 0.42 * v);
      r -= bil * 0.12 * VR * v;
    }
    out[o] = r * Math.cos(phi); out[o + 1] = yy; out[o + 2] = r * Math.sin(phi);
  }
  function writeLeaf(mesh, phi0, phi1, post) {
    var P = mesh.geometry.attributes.position.array, q = 0;
    for (var a = 0; a <= NU; a++) for (var b = 0; b <= NVv; b++) {
      leafPoint(lerp(phi0, phi1, a / NU), a / NU, b / NVv, post, P, q); q += 3;
    }
    mesh.geometry.attributes.position.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
    mesh.geometry.computeBoundingSphere();
  }
  function writeValve() {
    var a0 = PHI_A - SPAN_A, a1 = PHI_A + SPAN_A, p0 = a1, p1 = a0 + TAU;
    writeLeaf(antLeaf, a0, a1, false);
    writeLeaf(postLeaf, p0, p1, true);
    var C = chordGeo.attributes.position.array, q = 0, pt = new Float32Array(3);
    [[a0, a1, false], [p0, p1, true]].forEach(function (L) {
      CH.forEach(function (u) {
        leafPoint(lerp(L[0], L[1], u), u, 1, L[2], pt, 0);
        var tip = (pt[0] * latDir.x + pt[2] * latDir.z) >= 0 ? pap[0] : pap[1];
        C[q++] = pt[0]; C[q++] = pt[1]; C[q++] = pt[2];
        C[q++] = tip.x; C[q++] = tip.y; C[q++] = tip.z;
      });
    });
    chordGeo.attributes.position.needsUpdate = true;
    chordGeo.computeBoundingSphere();
  }

  function paintLV() {
    var col = lvGeo.attributes.color.array, c = new THREE.Color(), tgt = new THREE.Color();
    var dead = V.dead || 0, isch = kind === "lad" && V.ischemic;
    for (var k2 = 0; k2 < nV; k2++) {
      var inner = INNER[k2], base = inner ? MUSCLE_IN : MUSCLE, w = kind === "lad" ? W[k2] : 0, amt = 0;
      c.copy(base);
      if (w > 0.001) {
        // Cell death starts at the inner wall and spreads outward.
        var dl = inner ? clamp(dead * 1.7, 0, 1) : clamp((dead - 0.25) / 0.65, 0, 1);
        if (isch) { tgt.copy(ISCH).lerp(DEADG, sm(dl)); amt = 0.92; }
        else if (dead > 0.04) { tgt.copy(base).lerp(SCAR, sm(dl * 1.4)); amt = 0.92; }
        if (amt) c.lerp(tgt, w * amt);
      }
      col[k2 * 3] = c.r; col[k2 * 3 + 1] = c.g; col[k2 * 3 + 2] = c.b;
    }
    lvGeo.attributes.color.needsUpdate = true;
  }

  function apply() {
    if (kind === "lad") {
      var dead = V.dead || 0, motion = clamp(V.motion || 0, 0, 1);
      st.mT = motion;
      st.bulge = motion < 0.3 ? ramp(dead, 0.3, 0.8) : 0;
      st.dil = 1 + 0.08 * ramp(dead, 0.3, 0.9) * (motion < 0.5 ? 1 : 0.5);
      clot.visible = !!V.occluded;
      stent.visible = !!V.reperfused;
      ladDistMat.color.copy(V.occluded ? STARVED : ARTERY);
      leaf.sev = 0; leaf.gap = 0; ring.visible = false;
      la.userData.s = 1; la.userData.af = false;
      V.mrN = 0;
    } else {
      st.mT = 1; st.bulge = 0; st.dil = 1 + (V.lv || 0);
      clot.visible = false; stent.visible = false;
      ladDistMat.color.copy(ARTERY);
      var mrN = clamp((V.mr || 0) / 3.4, 0, 1);
      V.mrN = mrN;
      leaf.sev = V.repaired ? 0 : 0.35 + 0.65 * mrN;
      leaf.gap = V.repaired ? 0 : sm(((V.mr || 0) - 1.2) / 2);
      ring.visible = !!V.repaired;
      la.userData.s = 1 + (V.la || 0); la.userData.af = !!V.af;
    }
    paintLV();
  }

  function beat(dt, anim) {
    if (anim) {
      phase += dt * hr / 60 * rate;
      if (phase >= 1) { phase -= 1; rate = la.userData.af ? 0.65 + Math.random() * 0.8 : 1; }
    }
    var sys = 0, atr = 0;
    if (!anim) sys = 1; // a still frame shows peak squeeze, when the valve and the wall tell the most
    else {
      if (phase > 0.12 && phase < 0.47) sys = Math.sin(Math.PI * (phase - 0.12) / 0.35);
      if (la.userData.af) atr = 0.1 * (0.5 + 0.5 * Math.sin(S.time * 41));
      else if (phase < 0.12) atr = Math.sin(Math.PI * phase / 0.12);
    }
    return { sys: sys, atr: atr };
  }

  S.step = function (time, dt, anim) {
    var b = beat(dt, anim);
    st.sys = b.sys;
    // left ventricle
    var P = lvGeo.attributes.position.array;
    for (var k2 = 0; k2 < nV; k2++) lvDeform(rest[k2 * 3], rest[k2 * 3 + 1], rest[k2 * 3 + 2], W[k2], INNER[k2], st, P, k2 * 3);
    lvGeo.attributes.position.needsUpdate = true;
    lvGeo.computeBoundingSphere();
    // the LAD rides on the wall
    [fat, ladProx, ladDist].forEach(function (T) {
      var TC = T.TC, C = T.C;
      for (var q = 0; q < T.nV; q++) {
        lvDeform(C[q * 3], C[q * 3 + 1], C[q * 3 + 2], terrW(C[q * 3], C[q * 3 + 1], C[q * 3 + 2]), 0, st, TC, q * 3);
      }
      T.write(0);
    });
    lvDeform(clotRest.x, clotRest.y, clotRest.z, terrW(clotRest.x, clotRest.y, clotRest.z), 0, st, tmp, 0);
    clot.position.set(tmp[0], tmp[1], tmp[2]);
    stent.position.copy(clot.position);
    // other chambers
    rv.scale.copy(rvBase).multiplyScalar(1 - 0.07 * st.sys);
    var ls = la.userData.s || 1;
    la.scale.copy(laBase).multiplyScalar(ls * (1 - 0.09 * b.atr));
    ra.scale.copy(raBase).multiplyScalar(1 - 0.09 * b.atr);
    // valve: shut in systole, open in diastole
    valve.scale.setScalar(st.dil);
    leaf.o = 1 - clamp(st.sys * 5, 0, 1);
    writeValve();
    var mrN = V.mrN || 0;
    jet.visible = mrN > 0.06 && st.sys > 0.02;
    jetMat.opacity = 0.62 * sm(st.sys * 3);
    jet.scale.set(0.1 + 0.42 * mrN, 0.35 + 1.15 * mrN, 0.1 + 0.42 * mrN);
    // cutaway follows the model as it turns
    laMat.transparent = cut; laMat.opacity = cut ? 0.4 : 1; laMat.depthWrite = !cut;
    if (cut) { S.root.updateMatrixWorld(); cutPlane.copy(cutLocal).applyMatrix4(heart.matrixWorld); }
    else cutPlane.set(new THREE.Vector3(0, 0, -1), 1e6);
  };

  var cutBtn = S.button(cut ? "Close the cutaway" : "Cut away the front", function () {
    cut = !cut;
    cutBtn.textContent = cut ? "Close the cutaway" : "Cut away the front";
    cutBtn.setAttribute("aria-pressed", cut ? "true" : "false");
    S.kick();
  }, cut);

  S.label("LV", lvG, function () { return new THREE.Vector3(1.05, -0.7, -0.75); });
  S.label("RV", heart, function () { return new THREE.Vector3(-1.45, -0.8, 0.55); });
  S.label("LA", heart, function () { return new THREE.Vector3(0.6 + 0.75 * (la.userData.s || 1), 1.85, -0.8); });
  S.label("Aorta", heart, function () { return new THREE.Vector3(0.0, 2.95, 0.0); });
  S.label("LAD", lvG, function () { var r = rOut(-0.35) + 0.32; return new THREE.Vector3(GX * r, -0.35, GZ * r); });
  if (kind === "lad") {
    S.label("Clot", clot, function () { return new THREE.Vector3(-0.32, 0.12, 0.2); }, function () { return clot.visible; });
    S.label("Stent", stent, function () { return new THREE.Vector3(-0.3, 0, 0.2); }, function () { return stent.visible; });
    var terrLab = S.label("", lvG, function () { var r = rOut(-1.0) + 0.1; return new THREE.Vector3(GX * r * 0.2 + 0.25, -1.45, GZ * r); },
      function () { return !!terrLab.el.textContent; });
  } else {
    S.label("Mitral valve", valve, function () { return new THREE.Vector3(0.55, 0.32, 0.55); }, function () { return cut; });
    S.label("Leak", valve, function () { return jetDir.clone().multiplyScalar(0.5 + 1.1 * (V.mrN || 0)).add(new THREE.Vector3(0.25, 0, 0)); },
      function () { return jet.visible && (V.mrN || 0) > 0.25; });
  }

  return {
    svg: S.canvas,
    update: function (v, extra) {
      V = Object.assign({}, v);
      hr = (extra && extra.hr) || 72;
      apply();
      if (terrLab) {
        var d = V.dead || 0;
        terrLab.el.textContent = V.ischemic ? (d < 0.15 ? "Starved muscle" : "Dying muscle") : (d > 0.04 ? "Scar" : "");
      }
      S.kick();
    },
    dispose: function () { S.dispose(); }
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
