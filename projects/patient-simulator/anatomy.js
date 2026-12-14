/*
 * Anatomy, ECG and chart renderers for the patient simulator.
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 *
 * Every drawing is a schematic for teaching, not an anatomical illustration.
 * Each renderer builds its SVG once, then update(view) changes colors and shapes as the clock moves.
 * Motion uses CSS animation only, and stops when the reader prefers reduced motion.
 */
(function (root) {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function txt(parent, x, y, s, cls, anchor) {
    var t = el("text", { x: x, y: y, "class": cls || "a-label", "text-anchor": anchor || "middle" }, parent);
    t.textContent = s;
    return t;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ramp(x, a, b) { var u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }
  function mix(c1, c2, u) {
    return "rgb(" + [0, 1, 2].map(function (i) { return Math.round(c1[i] + (c2[i] - c1[i]) * u); }).join(",") + ")";
  }
  // Tissue color by blood flow: healthy pink, then dusky, then dark.
  var PINK = [226, 132, 138], DUSKY = [146, 88, 128], DARK = [66, 44, 58];
  function perfColor(p) {
    var k = 1 - clamp(p, 0, 1);
    return k < 0.5 ? mix(PINK, DUSKY, k / 0.5) : mix(DUSKY, DARK, (k - 0.5) / 0.5);
  }
  function svgRoot(host, label, vb) {
    host.innerHTML = "";
    var s = el("svg", { viewBox: vb || "0 0 300 300", role: "img", "class": "anat" }, host);
    var title = el("title", null, s);
    title.textContent = label;
    return s;
  }

  // ---------------------------------------------------------------- gut
  var COLON_NORMAL = "M108,246 C84,246 78,232 78,216 L78,112 C78,94 90,86 106,86 L194,86 C210,86 222,94 222,112 L222,196 C222,226 206,236 194,242 C172,252 160,262 154,276 L150,292";
  var COLON_MALROT = "M168,132 C170,110 186,100 204,100 C218,100 222,110 222,122 L222,196 C222,226 206,236 194,242 C172,252 160,262 154,276 L150,292";
  var COLON_SIGMOID_FRAME = "M108,246 C84,246 78,232 78,216 L78,112 C78,94 90,86 106,86 L194,86 C210,86 222,94 222,112 L222,214";

  function serpentine(x0, x1, y0, step, rows) {
    var d = "M" + x0 + "," + y0, dir = 1, y = y0;
    var segs = [];
    for (var i = 0; i < rows; i++) {
      var xa = dir > 0 ? x0 : x1, xb = dir > 0 ? x1 : x0;
      var seg = "M" + xa + "," + y + " L" + xb + "," + y;
      if (i < rows - 1) seg += " C" + (xb + dir * 14) + "," + y + " " + (xb + dir * 14) + "," + (y + step) + " " + xb + "," + (y + step);
      segs.push(seg);
      d += (i === 0 ? "" : "") + " L" + xb + "," + y;
      if (i < rows - 1) d += " C" + (xb + dir * 14) + "," + y + " " + (xb + dir * 14) + "," + (y + step) + " " + xb + "," + (y + step);
      y += step; dir = -dir;
    }
    return { d: d, segs: segs, endX: dir > 0 ? x0 : x1, endY: y - step };
  }

  function torso(s) {
    el("path", { d: "M72,22 Q150,6 228,22 Q262,62 262,150 Q262,252 214,282 Q150,298 86,282 Q38,252 38,150 Q38,62 72,22Z", "class": "a-body" }, s);
    txt(s, 52, 296, "patient's right", "a-small", "start");
    txt(s, 248, 296, "left", "a-small", "end");
  }

  function inset(s, x, y, caption) {
    var g = el("g", { "class": "a-inset" }, s);
    el("circle", { cx: x, cy: y, r: 31, "class": "a-inset-bg" }, g);
    var inner = el("g", null, g);
    txt(g, x, y + 44, caption, "a-small");
    return { g: g, inner: inner };
  }

  function buildGut(host, model) {
    var kind = model.id;
    var s = svgRoot(host, model.label + " schematic", "0 0 300 306");
    torso(s);
    var tint = el("path", { d: "M72,22 Q150,6 228,22 Q262,62 262,150 Q262,252 214,282 Q150,298 86,282 Q38,252 38,150 Q38,62 72,22Z", "class": "a-peritonitis", opacity: 0 }, s);
    var h = { svg: s, kind: kind };

    if (kind === "midgut") {
      el("path", { d: COLON_MALROT, "class": "a-colon" }, s);
      el("path", { d: COLON_MALROT, "class": "a-haustra" }, s);
      // Small bowel crowded on the patient's right.
      var sb = serpentine(66, 134, 112, 22, 6);
      h.loops = sb.segs.map(function (d) { return el("path", { d: d, "class": "a-small-bowel" }, s); });
      h.peri = el("path", { d: sb.d, "class": "a-peri" }, s);
      // Mesenteric vessels into the twist.
      el("path", { d: "M150,70 C150,110 152,140 150,172", "class": "a-artery" }, s);
      el("path", { d: "M158,70 C158,110 160,140 156,172", "class": "a-vein" }, s);
      txt(s, 166, 66, "mesenteric vessels", "a-small", "start");
      var wg = el("g", { "class": "a-whirl-pos", transform: "translate(150,182)" }, s);
      h.whirl = el("g", { "class": "a-whirl" }, wg);
      el("path", { d: spiral(0, 0, 3, 19, 2.6), "class": "a-whirl-line" }, h.whirl);
      h.whirlLabel = txt(s, 150, 220, "twist around the vessels", "a-small");
      var ins = inset(s, 244, 52, "ultrasound: whirlpool");
      el("path", { d: spiral(244, 52, 2, 22, 2.4), "class": "a-us-red" }, ins.inner);
      el("path", { d: spiral(246, 54, 2, 18, 2.2), "class": "a-us-blue" }, ins.inner);
      h.inset = ins.g;
      h.staples = el("path", { d: "M60,150 l8,-6 M70,150 l8,-6 M80,150 l8,-6", "class": "a-staple", opacity: 0 }, s);
    } else {
      var frame = kind === "sigmoid" ? COLON_SIGMOID_FRAME : COLON_NORMAL;
      h.colon = el("path", { d: frame, "class": "a-colon" }, s);
      el("path", { d: frame, "class": "a-haustra" }, s);
      var sb2 = serpentine(110, 190, 118, 20, 6);
      h.loops = sb2.segs.map(function (d) { return el("path", { d: d, "class": "a-small-bowel" }, s); });
      h.peri = el("path", { d: sb2.d, "class": "a-peri" }, s);
      // Terminal ileum to the cecum.
      el("path", { d: "M" + sb2.endX + "," + sb2.endY + " C" + (sb2.endX - 10) + ",232 120,240 110,242", "class": "a-small-bowel" }, s);

      if (kind === "intussusception") {
        // The swollen outer colon and the telescoped inner bowel follow the colon from the cecum.
        h.swell = el("path", { d: COLON_NORMAL, pathLength: 100, "class": "a-swell" }, s);
        h.inner = el("path", { d: COLON_NORMAL, pathLength: 100, "class": "a-inner" }, s);
        h.massLabel = txt(s, 58, 120, "mass", "a-small", "middle");
        var ti = inset(s, 244, 52, "ultrasound: target sign");
        [[24, "a-us-mid"], [19, "a-us-dark"], [14, "a-us-light"], [9, "a-us-dark"], [5, "a-us-light"]].forEach(function (r) {
          el("circle", { cx: 244, cy: 52, r: r[0], "class": r[1] }, ti.inner);
        });
        h.inset = ti.g;
        h.staples = el("path", { d: "M70,200 l16,0 M70,206 l16,0 M70,212 l16,0", "class": "a-staple", opacity: 0 }, s);
      } else {
        // Sigmoid: an inverted U loop on the patient's left, twisted at its base.
        h.rectum = el("path", { d: "M204,250 C190,262 160,264 154,278 L150,292", "class": "a-colon" }, s);
        h.loopPos = el("g", { transform: "translate(208,246)" }, s);
        h.loopScale = el("g", null, h.loopPos);
        var LOOP = "M-8,0 C-46,-24 -62,-92 -30,-112 C-2,-128 26,-98 12,-40 C9,-22 8,-8 6,0";
        h.loop = el("path", { d: LOOP, "class": "a-sig-loop" }, h.loopScale);
        h.gas = el("path", { d: LOOP, "class": "a-sig-gas" }, h.loopScale);
        h.twistMark = el("path", { d: "M-10,-6 L10,6 M-10,6 L10,-6", "class": "a-twist" }, h.loopPos);
        el("path", { d: "M222,214 C222,232 214,240 206,244", "class": "a-colon" }, s);
        var ci = inset(s, 244, 52, "x-ray: coffee bean");
        var bean = el("g", { transform: "rotate(-30 244 52)" }, ci.inner);
        el("ellipse", { cx: 244, cy: 52, rx: 15, ry: 22, "class": "a-xr-gas" }, bean);
        el("path", { d: "M244,32 L244,72", "class": "a-xr-wall" }, bean);
        h.inset = ci.g;
        h.staples = el("path", { d: "M196,244 l10,10 M204,240 l10,10", "class": "a-staple", opacity: 0 }, s);
      }
    }

    h.update = function (v) {
      var col = perfColor(v.perfusion);
      if (kind === "intussusception") {
        var tele = v.telescope || 0;
        var len = tele * 44;
        h.inner.setAttribute("stroke-dasharray", len.toFixed(1) + " 200");
        h.swell.setAttribute("stroke-dasharray", (len + 3).toFixed(1) + " 200");
        h.inner.style.stroke = col;
        h.inner.style.opacity = tele > 0.02 ? 1 : 0;
        h.swell.style.opacity = tele > 0.02 ? clamp(0.25 + 0.75 * (1 - v.perfusion), 0.25, 1) : 0;
        h.massLabel.style.opacity = tele > 0.3 ? 1 : 0;
        h.inset.style.opacity = tele > 0.15 ? 1 : 0.15;
        h.loops.forEach(function (p) { p.style.stroke = mix(PINK, DUSKY, ramp(1 - v.perfusion, 0.4, 1) * 0.5); });
      } else if (kind === "midgut") {
        var removed = Math.round((v.resected || 0) * h.loops.length);
        h.loops.forEach(function (p, i) {
          p.style.stroke = col;
          p.classList.toggle("a-removed", i < removed);
        });
        var tw = v.twist || 0;
        h.whirl.style.setProperty("--twist", (tw * 540).toFixed(0) + "deg");
        h.whirl.classList.toggle("is-spinning", tw > 0.3);
        h.whirl.style.opacity = tw > 0.02 ? 1 : 0.15;
        h.whirlLabel.style.opacity = tw > 0.3 ? 1 : 0;
        h.inset.style.opacity = tw > 0.3 ? 1 : 0.15;
        h.staples.setAttribute("opacity", removed ? 1 : 0);
      } else {
        var d = v.distension || 0, gone = !!v.resected;
        h.loopScale.setAttribute("transform", "scale(" + (0.55 + 0.75 * d).toFixed(3) + ")");
        h.loop.style.stroke = col;
        h.loopPos.style.opacity = gone ? 0 : 1;
        h.twistMark.style.opacity = v.twist > 0.3 ? 1 : 0;
        h.inset.style.opacity = !gone && d > 0.35 && v.twist > 0.3 ? 1 : 0.15;
        h.loops.forEach(function (p) { p.style.stroke = mix(PINK, DUSKY, 0.25 * d); });
      }
      h.peri.classList.toggle("is-still", v.perfusion < 0.45);
      h.staples.setAttribute("opacity", v.resected ? 1 : 0);
      h.svg.querySelector(".a-peritonitis").setAttribute("opacity", v.peritonitis ? 0.18 : 0);
    };
    tint.setAttribute("opacity", 0);
    return h;
  }

  function spiral(cx, cy, r0, r1, turns) {
    var pts = [], n = 60;
    for (var i = 0; i <= n; i++) {
      var u = i / n, a = u * turns * 2 * Math.PI, r = r0 + (r1 - r0) * u;
      pts.push((cx + r * Math.cos(a)).toFixed(1) + "," + (cy + r * Math.sin(a)).toFixed(1));
    }
    return "M" + pts.join(" L");
  }

  // ---------------------------------------------------------------- heart
  function buildHeart(host, model) {
    var kind = model.id;
    var s = svgRoot(host, model.label + " schematic", "0 0 300 306");
    s.classList.add("a-heart");
    var h = { svg: s, kind: kind };
    el("ellipse", { cx: 150, cy: 168, rx: 128, ry: 126, "class": "a-body" }, s);

    // Great vessels.
    el("path", { d: "M172,128 C172,92 176,58 200,46 C222,36 244,48 246,70", "class": "a-aorta" }, s);
    el("path", { d: "M136,132 C130,100 118,76 92,62", "class": "a-pa" }, s);
    txt(s, 252, 84, "aorta", "a-small", "middle");

    // Atria.
    el("ellipse", { cx: 92, cy: 112, rx: 40, ry: 34, "class": "a-atrium" }, s);
    txt(s, 92, 116, "RA", "a-label a-dark");
    h.laOuter = el("g", { "class": "a-la-outer" }, s);
    h.la = el("g", { "class": "a-la" }, h.laOuter);
    el("ellipse", { cx: 206, cy: 100, rx: 38, ry: 30, "class": "a-atrium" }, h.la);
    txt(h.la, 220, 92, "LA", "a-label a-dark");

    // Right ventricle.
    var rv = el("g", { "class": "a-beat a-rv" }, s);
    el("path", { d: "M58,146 C54,196 96,238 152,252 C140,212 134,174 142,142 Z", "class": "a-muscle" }, rv);
    el("path", { d: "M72,154 C70,192 102,224 138,234 C130,206 126,178 132,152 Z", "class": "a-cavity-r" }, rv);
    txt(s, 100, 192, "RV", "a-label");

    // Left ventricle, with the LAD territory (septum and apex) as its own layer so it can stop moving.
    h.lvOuter = el("g", { "class": "a-lv-outer" }, s);
    var lv = el("g", { "class": "a-beat a-lv" }, h.lvOuter);
    el("path", { d: "M142,140 C130,194 146,248 180,272 C218,248 252,194 242,140 Z", "class": "a-muscle" }, lv);
    el("path", { d: "M162,146 C154,194 164,236 182,252 C204,236 226,194 222,146 Z", "class": "a-cavity" }, lv);
    txt(lv, 200, 206, "LV", "a-label");
    h.seg = el("g", { "class": "a-beat a-seg" }, h.lvOuter);
    h.segPath = el("path", { d: "M142,140 C130,194 146,248 180,272 C188,266 194,258 196,250 C170,232 156,196 162,146 Z", "class": "a-seg-fill" }, h.seg);

    // Mitral valve.
    var valve = el("g", { "class": "a-valve" }, s);
    h.ring = el("ellipse", { cx: 202, cy: 136, rx: 23, ry: 4, "class": "a-ring", opacity: 0 }, valve);
    h.jet = el("path", { d: "M202,134 C190,118 180,98 186,80 C196,72 210,72 218,80 C224,98 214,118 202,134 Z", "class": "a-jet" }, valve);
    h.leafA = el("path", { d: "M180,136 Q190,130 201,136", "class": "a-leaflet a-leaf-a" }, valve);
    h.leafP = el("path", { d: "M224,136 Q214,130 203,136", "class": "a-leaflet a-leaf-p" }, valve);

    // Coronary artery: the LAD runs down the front of the septum to the apex.
    h.ladProx = el("path", { d: "M170,120 C162,134 158,146 156,156", "class": "a-coronary" }, s);
    h.ladDist = el("path", { d: "M156,156 C152,192 158,236 180,266", "class": "a-coronary" }, s);
    txt(s, 128, 166, "LAD", "a-small", "middle");
    h.clot = el("ellipse", { cx: 157, cy: 152, rx: 6, ry: 5, "class": "a-clot", opacity: 0 }, s);
    h.stent = el("path", { d: "M152,146 l9,3 M151,150 l10,3 M151,154 l10,3 M152,146 l-1,11 M161,149 l0,11", "class": "a-stent", opacity: 0 }, s);

    h.update = function (v, extra) {
      var hr = (extra && extra.hr) || 72;
      s.style.setProperty("--beat", (60 / hr).toFixed(2) + "s");
      if (kind === "lad") {
        var dead = v.dead || 0;
        var isch = v.ischemic ? 1 : 0;
        var color;
        if (isch) color = mix([108, 92, 214], [120, 116, 128], ramp(dead, 0.05, 0.8));
        else color = dead > 0.04 ? mix([226, 132, 138], [150, 146, 152], ramp(dead, 0.04, 0.5)) : "transparent";
        h.segPath.style.fill = color;
        h.segPath.style.opacity = isch || dead > 0.04 ? 0.85 : 0;
        // Wall motion: 1 squeezes normally, 0 does not move.
        var sq = 1 - 0.07 * clamp(v.motion, 0, 1);
        h.seg.style.setProperty("--sq", sq.toFixed(3));
        h.clot.setAttribute("opacity", v.occluded ? 1 : 0);
        h.stent.setAttribute("opacity", v.reperfused ? 1 : 0);
        h.ladDist.classList.toggle("is-starved", !!v.occluded);
        var lvDil = 1 + 0.06 * ramp(dead, 0.3, 0.9) * (v.motion < 0.5 ? 1 : 0.5);
        h.lvOuter.setAttribute("transform", "translate(190 200) scale(" + lvDil.toFixed(3) + ") translate(-190 -200)");
        h.jet.style.setProperty("--jet", 0);
        h.laOuter.removeAttribute("transform");
      } else {
        h.segPath.style.opacity = 0;
        h.seg.style.setProperty("--sq", "0.93");
        h.clot.setAttribute("opacity", 0);
        h.stent.setAttribute("opacity", 0);
        h.ladDist.classList.remove("is-starved");
        var la = 1 + (v.la || 0), lvS = 1 + (v.lv || 0);
        h.laOuter.setAttribute("transform", "translate(206 100) scale(" + la.toFixed(3) + ") translate(-206 -100)");
        h.lvOuter.setAttribute("transform", "translate(190 200) scale(" + lvS.toFixed(3) + ") translate(-190 -200)");
        h.la.classList.toggle("is-af", !!v.af);
        var jet = clamp((v.mr || 0) / 4, 0, 1);
        h.jet.style.setProperty("--jet", (jet < 0.1 ? 0 : 0.15 + 0.75 * jet).toFixed(2));
        h.ring.setAttribute("opacity", v.repaired ? 1 : 0);
        s.classList.toggle("is-prolapse", !v.repaired);
      }
      if (kind === "lad") s.classList.remove("is-prolapse");
    };
    return h;
  }

  // ---------------------------------------------------------------- whole body, flat
  // Used for library conditions when 3D is off or WebGL is missing: a body outline with the
  // affected regions lit by how much harm has been done.
  var SPOTS = {
    brain: [[100, 30, 15, 12]], pituitary: [[100, 36, 3, 3]], eyes: [[94, 38, 3, 2], [106, 38, 3, 2]],
    throat: [[100, 66, 5, 6]], thyroid: [[100, 72, 7, 4]], airway: [[100, 84, 4, 14]], esophagus: [[100, 104, 3, 18]],
    lungs: [[83, 122, 14, 24], [117, 122, 14, 24]], heart: [[106, 132, 11, 12]], pulmonary: [[100, 116, 9, 5]],
    aorta: [[100, 160, 4, 34]], spine: [[100, 178, 3, 80]], liver: [[86, 162, 17, 10]], gallbladder: [[93, 170, 4, 4]],
    stomach: [[115, 162, 10, 8]], spleen: [[127, 160, 5, 8]], pancreas: [[103, 176, 13, 4]],
    adrenals: [[89, 178, 4, 3], [111, 178, 4, 3]], kidneys: [[88, 188, 6, 9], [112, 188, 6, 9]],
    smallbowel: [[100, 204, 15, 13]], colon: [[100, 202, 24, 20]], appendix: [[84, 218, 4, 5]],
    bladder: [[100, 236, 8, 6]], uterus: [[100, 228, 8, 7]], ovaries: [[88, 230, 4, 3], [112, 230, 4, 3]], testes: [[100, 262, 7, 5]],
    legs: [[89, 330, 8, 62], [111, 330, 8, 62]], arms: [[54, 190, 5, 52], [146, 190, 5, 52]]
  };
  var WHOLE = { blood: 1, arteries: 1, veins: 1, muscles: 1, skin: 1, bones: 1, whole: 1 };
  var REGION_WORDS = {
    smallbowel: "small bowel", pulmonary: "lung arteries", whole: "whole body", spine: "spinal cord", airway: "airway",
    blood: "blood", bones: "bones", muscles: "muscles", skin: "skin", arteries: "arteries", veins: "veins"
  };
  // Right half of the body outline from the crown of the head down to the inner thigh, mirrored for the left.
  var HALF = [
    [112, 10, 118, 20, 118, 32], [118, 46, 112, 54, 108, 57], [107, 66], [122, 70, 136, 72, 141, 80],
    [146, 88, 147, 110, 148, 130], [150, 170, 154, 210, 155, 250], [156, 262, 150, 266, 147, 262],
    [144, 230, 140, 180, 137, 140], [136, 125, 134, 112, 132, 104], [132, 150, 128, 180, 126, 210],
    [128, 230, 128, 245, 126, 258], [124, 300, 122, 360, 120, 408], [104, 410], [104, 360, 103, 300, 101, 256], [100, 254]
  ];
  function bodyOutline() {
    var pts = [[100, 10]], d = "M100,10";
    HALF.forEach(function (seg) {
      d += seg.length === 2 ? " L" + seg[0] + "," + seg[1] : " C" + seg.join(",");
      pts.push(seg.slice(-2));
    });
    var mx = function (x) { return 200 - x; };
    for (var k = HALF.length - 1; k >= 0; k--) {
      var seg = HALF[k], to = pts[k];
      d += seg.length === 2 ? " L" + mx(to[0]) + "," + to[1]
        : " C" + mx(seg[2]) + "," + seg[3] + "," + mx(seg[0]) + "," + seg[1] + "," + mx(to[0]) + "," + to[1];
    }
    return d + " Z";
  }
  function buildBodyFlat(host, model) {
    var regions = model.regions || [];
    var s = svgRoot(host, model.label, "0 0 200 420");
    s.classList.add("a-bodyflat");
    var outline = bodyOutline();
    var body = el("path", { d: outline, "class": "a-silhouette" }, s);
    var lit = [], whole = false;
    regions.forEach(function (r) {
      if (WHOLE[r]) { whole = true; return; }
      (SPOTS[r] || []).forEach(function (e) {
        lit.push(el("ellipse", { cx: e[0], cy: e[1], rx: e[2], ry: e[3], "class": "a-spot" }, s));
      });
    });
    var first = regions.filter(function (r) { return SPOTS[r]; })[0];
    if (first) {
      var e0 = SPOTS[first][0], right = e0[0] >= 100;
      var lx = right ? 168 : 32;
      el("path", { d: "M" + (e0[0] + (right ? e0[2] : -e0[2])) + "," + e0[1] + " L" + lx + "," + e0[1], "class": "a-leader" }, s);
      txt(s, lx + (right ? 3 : -3), e0[1] + 4, REGION_WORDS[first] || first, "a-small", right ? "start" : "end");
    } else if (whole) txt(s, 100, 414, REGION_WORDS[regions[0]] || regions[0], "a-small", "middle");
    var h = { svg: s };
    h.update = function (v) {
      var hot = v.dead ? "rgb(120,120,124)" : mix([255, 214, 170], [255, 59, 48], clamp(v.harm * 1.4, 0, 1));
      if (v.treated && !v.dead) hot = mix([255, 59, 48], [90, 200, 250], clamp(v.healing, 0, 1));
      var op = v.t > 0 ? 0.45 + 0.55 * clamp(v.harm * 1.6 + 0.15, 0, 1) : 0.25;
      lit.forEach(function (n) { n.style.fill = hot; n.style.opacity = op; n.classList.toggle("is-pulsing", !!v.active); });
      body.style.stroke = whole ? hot : "";
      body.style.fill = whole ? hot.replace("rgb", "rgba").replace(")", "," + (0.08 + 0.22 * op).toFixed(2) + ")") : "";
    };
    return h;
  }

  function build(host, model) {
    if (model.lab.anatomy === "body") return buildBodyFlat(host, model);
    return model.lab.anatomy === "heart" ? buildHeart(host, model) : buildGut(host, model);
  }

  // ---------------------------------------------------------------- ECG
  // Each pattern sets wave heights; rate is beats across the strip relative to normal (4.2 beats),
  // qw widens the QRS, amp scales the whole trace. vt, vf, flat and chb are drawn by their own rules.
  var ECG = {
    normal:     { p: 0.12, q: 0.04, r: 1, s: 0.2, st: 0, t: 0.28, tw: 0.06 },
    tachy:      { p: 0.11, q: 0.04, r: 1, s: 0.2, st: 0, t: 0.24, tw: 0.05, rate: 1.65 },
    brady:      { p: 0.12, q: 0.04, r: 1, s: 0.2, st: 0, t: 0.28, tw: 0.06, rate: 0.55 },
    svt:        { p: 0, q: 0.03, r: 0.95, s: 0.22, st: 0, t: 0.2, tw: 0.045, rate: 2.3 },
    wide:       { p: 0.12, q: 0.02, r: 0.85, s: 0.5, st: -0.05, t: -0.22, tw: 0.07, qw: 2.6 },
    peaked:     { p: 0.03, q: 0.04, r: 0.8, s: 0.3, st: 0, t: 0.85, tw: 0.035, qw: 1.6 },
    std:        { p: 0.12, q: 0.04, r: 1, s: 0.2, st: -0.2, t: 0.12, tw: 0.06, rate: 1.4 },
    low:        { p: 0.12, q: 0.04, r: 1, s: 0.2, st: 0, t: 0.28, tw: 0.06, rate: 1.5, amp: 0.32 },
    hyperacute: { p: 0.12, q: 0.04, r: 1, s: 0.15, st: 0.06, t: 0.62, tw: 0.08 },
    ste:        { p: 0.12, q: 0.05, r: 0.85, s: 0.05, st: 0.36, t: 0.42, tw: 0.08 },
    "ste-q":    { p: 0.12, q: 0.38, r: 0.45, s: 0.05, st: 0.3, t: 0.36, tw: 0.08 },
    "q-tinv":   { p: 0.12, q: 0.38, r: 0.45, s: 0.12, st: 0, t: -0.3, tw: 0.07 },
    tinv:       { p: 0.12, q: 0.05, r: 0.9, s: 0.18, st: 0, t: -0.28, tw: 0.07 },
    af:         { p: 0, q: 0.04, r: 1, s: 0.2, st: 0, t: 0.24, tw: 0.06, irregular: true, rate: 1.3 }
  };
  var ECG_TEXT = {
    normal: "normal rhythm",
    tachy: "fast regular rhythm",
    brady: "slow rhythm",
    svt: "very fast narrow rhythm with no P waves",
    vt: "ventricular tachycardia: fast, wide complexes",
    vf: "ventricular fibrillation: chaotic, no pulse",
    flat: "flat line: no electrical activity",
    chb: "complete heart block: P waves and beats out of step",
    wide: "wide QRS complexes",
    peaked: "tall peaked T waves, flat P waves, wide QRS",
    std: "ST depression",
    low: "low voltage complexes",
    hyperacute: "tall, peaked T waves",
    ste: "ST elevation",
    "ste-q": "ST elevation with new Q waves",
    "q-tinv": "Q waves and inverted T waves",
    tinv: "inverted T waves",
    af: "atrial fibrillation: irregular, no P waves"
  };
  function g(x, c, w) { return Math.exp(-((x - c) * (x - c)) / (2 * w * w)); }
  function ecgPath(pattern, w, hgt) {
    var base = hgt * 0.62, amp = hgt * 0.5, pts = [], x;
    function push(xx, v) { pts.push(xx.toFixed(1) + "," + (base - v * amp).toFixed(1)); }
    if (pattern === "flat") {
      for (x = 0; x <= w; x += 3) push(x, 0.012 * Math.sin(x * 0.7) + 0.008 * Math.sin(x * 2.3));
      return "M" + pts.join(" L");
    }
    if (pattern === "vf") {
      for (x = 0; x <= w; x += 1.5) push(x, 0.32 * Math.sin(x * 0.21) * (0.6 + 0.4 * Math.sin(x * 0.037)) + 0.14 * Math.sin(x * 0.53 + 1.3) + 0.06 * Math.sin(x * 1.1));
      return "M" + pts.join(" L");
    }
    if (pattern === "vt") {
      var bw = w / 9.5;
      for (x = 0; x <= w; x += 1.5) {
        var ph = (x / bw) % 1;
        push(x, 0.78 * Math.sin(ph * Math.PI * 2) * (ph < 0.5 ? 1 : 0.55) - 0.05);
      }
      return "M" + pts.join(" L");
    }
    var P = ECG[pattern] || ECG.normal;
    var rate = P.rate || 1, qw = P.qw || 1, a = P.amp || 1;
    var beatW = w / (4.2 * rate);
    var gaps = P.irregular ? [0.74, 1.22, 0.9, 1.08, 0.68, 1.3, 0.95] : [1, 1, 1, 1, 1, 1, 1];
    var starts = [], start = 0, i = 0;
    if (pattern === "chb") beatW = w / 2.2;
    while (start < w + beatW) { starts.push(start); start += beatW * gaps[i % gaps.length]; i++; }
    var pW = w / 5.6;
    for (x = 0; x <= w; x += 1.5) {
      var v = 0;
      for (var b = 0; b < starts.length; b++) {
        var u = (x - starts[b]) / beatW, tw = P.tw;
        if (pattern === "chb") {
          // QRS and T only; P waves come on their own faster clock below.
          u = (x - starts[b]) / (w / 4.2);
          if (u < -0.2 || u > 1.2) continue;
          v += -0.06 * g(u, 0.34, 0.03) + 0.9 * g(u, 0.38, 0.03) - 0.35 * g(u, 0.44, 0.03) + 0.3 * g(u, 0.66, 0.08);
          continue;
        }
        if (u < -0.2 || u > 1.2) continue;
        if (rate > 1) tw = tw / Math.sqrt(rate);
        var sc = rate > 1 ? 1 / Math.sqrt(rate) : 1;
        v += P.p * g(u, 0.16 * sc + (1 - sc) * 0.3, 0.035 * sc);
        v += -P.q * g(u, 0.34, 0.012 * qw) + P.r * g(u, 0.38, 0.014 * qw) - P.s * g(u, 0.38 + 0.04 * qw, 0.014 * qw);
        v += P.st * (1 / (1 + Math.exp(-(u - 0.43) * 90))) * (1 / (1 + Math.exp((u - 0.62) * 40)));
        v += P.t * g(u, 0.38 + 0.24 * (rate > 1 ? sc : 1), tw);
      }
      if (pattern === "chb") v += 0.13 * Math.pow(Math.max(0, Math.cos(((x % pW) / pW - 0.5) * Math.PI)), 12);
      if (P.irregular) v += 0.035 * Math.sin(x * 0.9) + 0.025 * Math.sin(x * 1.7 + 1);
      push(x, v * a);
    }
    return "M" + pts.join(" L");
  }
  function buildEcg(host) {
    host.innerHTML = "";
    var s = el("svg", { viewBox: "0 0 300 64", role: "img", "class": "ecg" }, host);
    var title = el("title", null, s);
    for (var gx = 0; gx <= 300; gx += 15) el("path", { d: "M" + gx + ",0 L" + gx + ",64", "class": "ecg-grid" }, s);
    for (var gy = 0; gy <= 64; gy += 16) el("path", { d: "M0," + gy + " L300," + gy, "class": "ecg-grid" }, s);
    var line = el("path", { "class": "ecg-line" }, s);
    el("rect", { x: 0, y: 0, width: 16, height: 64, "class": "ecg-sweep" }, s);
    var last = null;
    return {
      update: function (pattern) {
        if (pattern === last) return;
        last = pattern;
        line.setAttribute("d", ecgPath(pattern, 300, 64));
        title.textContent = "ECG: " + (ECG_TEXT[pattern] || pattern);
      }
    };
  }

  // ---------------------------------------------------------------- metric chart
  function buildChart(host, model, scenario, clock, ghost) {
    host.innerHTML = "";
    var W = 300, H = 92, L = 30, R = 8, T = 8, B = 20;
    var s = el("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "class": "chart" }, host);
    var title = el("title", null, s);
    var max = model.lab.metric.max;
    function xy(pos, val) { return [L + pos * (W - L - R), T + (1 - val / max) * (H - T - B)]; }
    function line(sc) {
      var pts = [];
      for (var i = 0; i <= 120; i++) {
        var pos = i / 120, st = model.lab.state(clock.toTime(pos), sc);
        var p = xy(pos, st.metric);
        pts.push(p[0].toFixed(1) + "," + p[1].toFixed(1));
      }
      return "M" + pts.join(" L");
    }
    el("path", { d: "M" + L + "," + T + " L" + L + "," + (H - B) + " L" + (W - R) + "," + (H - B), "class": "c-axis" }, s);
    txt(s, L - 4, T + 8, String(max), "c-tick", "end");
    txt(s, L - 4, H - B, "0", "c-tick", "end");
    txt(s, L, H - 5, root.SimCore.formatTime(clock.toTime(0)), "c-tick", "start");
    txt(s, W - R, H - 5, root.SimCore.formatTime(clock.toTime(1)), "c-tick", "end");
    if (ghost) el("path", { d: line(ghost), "class": "c-ghost" }, s);
    el("path", { d: line(scenario), "class": "c-line" }, s);
    if (scenario.treatAt != null && scenario.treatAt >= clock.toTime(0) && scenario.treatAt <= clock.toTime(1)) {
      var tx = xy(clock.toPos(scenario.treatAt), 0)[0];
      el("path", { d: "M" + tx + "," + T + " L" + tx + "," + (H - B), "class": "c-treat" }, s);
      var nearEnd = tx > W - 60;
      txt(s, nearEnd ? tx - 3 : tx + 3, T + 8, "treated", "c-tick c-treat-label", nearEnd ? "end" : "start");
    }
    var cursor = el("path", { "class": "c-cursor" }, s);
    title.textContent = model.lab.metric.label + " over time" + (ghost ? ", with the untreated course dashed" : "");
    return {
      update: function (pos) {
        var x = xy(pos, 0)[0];
        cursor.setAttribute("d", "M" + x.toFixed(1) + "," + T + " L" + x.toFixed(1) + "," + (H - B));
      }
    };
  }

  // ---------------------------------------------------------------- cause graph
  function wrap(label, n) {
    var words = label.split(" "), lines = [], cur = "";
    words.forEach(function (w) {
      if ((cur + " " + w).trim().length > n && cur) { lines.push(cur); cur = w; }
      else cur = (cur + " " + w).trim();
    });
    if (cur) lines.push(cur);
    return lines;
  }
  function buildGraph(host, model) {
    host.innerHTML = "";
    var G = model.lab.graph, W = 340, gap = 8, rowGap = 22;
    var cols = {};
    G.nodes.forEach(function (n) { (cols[n.col] = cols[n.col] || []).push(n); });
    var rows = Object.keys(cols).map(Number).sort(function (a, b) { return a - b; });
    var pos = {}, y = 4;
    rows.forEach(function (r) {
      var list = cols[r], nw = (W - gap * (list.length + 1)) / list.length;
      var chars = Math.max(10, Math.floor(nw / 6.4));
      var lines = list.map(function (n) { return wrap(n.label, chars); });
      var hgt = 12 + 13 * Math.max.apply(null, lines.map(function (l) { return l.length; })) + 6;
      list.forEach(function (n, i) {
        pos[n.id] = { x: gap + i * (nw + gap), y: y, w: nw, h: hgt, lines: lines[i] };
      });
      y += hgt + rowGap;
    });
    var H = y - rowGap + 6;
    var s = el("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "class": "cgraph" }, host);
    el("title", null, s).textContent = model.label + ": cause graph";
    var defs = el("defs", null, s);
    var mk = el("marker", { id: "arr-" + model.id + "-" + Math.random().toString(36).slice(2, 7), viewBox: "0 0 8 8", refX: 7, refY: 4, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
    el("path", { d: "M0,0 L8,4 L0,8 Z", "class": "g-head" }, mk);
    var linkEls = G.links.map(function (l) {
      var a = pos[l[0]], b = pos[l[1]];
      var x1 = a.x + a.w / 2, y1 = a.y + a.h, x2 = b.x + b.w / 2, y2 = b.y;
      if (b.y <= a.y) { y1 = a.y + a.h / 2; y2 = b.y + b.h / 2; x1 = a.x + (b.x > a.x ? a.w : 0); x2 = b.x + (b.x > a.x ? 0 : b.w); }
      var my = (y1 + y2) / 2;
      return el("path", { d: "M" + x1 + "," + y1 + " C" + x1 + "," + my + " " + x2 + "," + my + " " + x2 + "," + (y2 - 2), "class": "g-link", "marker-end": "url(#" + mk.id + ")" }, s);
    });
    var nodeEls = {};
    G.nodes.forEach(function (n) {
      var p = pos[n.id], gEl = el("g", { "class": "g-node" }, s);
      el("rect", { x: p.x, y: p.y, width: p.w, height: p.h, rx: 7, "class": "g-box" }, gEl);
      p.lines.forEach(function (ln, i) { txt(gEl, p.x + p.w / 2, p.y + 15 + i * 13, ln, "g-text"); });
      var bar = el("rect", { x: p.x + 6, y: p.y + p.h - 7, width: 0, height: 3, rx: 1.5, "class": "g-bar" }, gEl);
      nodeEls[n.id] = { g: gEl, bar: bar, p: p };
    });
    return {
      update: function (state, t) {
        var lv = {};
        G.nodes.forEach(function (n) {
          var v = clamp(+n.lvl(state, t) || 0, 0, 1);
          lv[n.id] = v;
          var e = nodeEls[n.id];
          e.g.classList.toggle("is-on", v > 0.35);
          e.bar.setAttribute("width", ((e.p.w - 12) * v).toFixed(1));
        });
        var active = [];
        G.links.forEach(function (l, i) {
          var on = lv[l[0]] > 0.35 && lv[l[1]] > 0.35;
          linkEls[i].classList.toggle("is-on", on);
          if (on) active.push({ from: labelOf(l[0]), to: labelOf(l[1]), why: l[2] });
        });
        return active;
      }
    };
    function labelOf(id) { for (var i = 0; i < G.nodes.length; i++) if (G.nodes[i].id === id) return G.nodes[i].label; return id; }
  }

  root.Anatomy = { build: build, buildEcg: buildEcg, buildChart: buildChart, buildGraph: buildGraph, ECG_TEXT: ECG_TEXT };
})(window);
