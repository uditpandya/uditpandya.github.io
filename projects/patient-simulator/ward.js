/*
 * Synthetic Patient Simulator: finding someone to see.
 * Licensed under the Apache License, Version 2.0. Synthetic and educational. Not medical advice.
 *
 * Three kinds of people, about four thousand in all. The list never shows a diagnosis unless you searched for it by name. Filters narrow
 * a pool, and the gold button brings in someone from it without saying who. Rare diseases are never listed by name until asked for.
 */
(function (root) {
  "use strict";
  var K, kind = "now", part = "", age = "", more = 0, PAGE = 40;
  var AGES = [["", "Any age"], ["baby", "Babies"], ["child", "Children"], ["teen", "Teenagers"], ["adult", "Adults"], ["old", "Over 65"]];
  function band(y) { return y == null ? "adult" : y < 2 ? "baby" : y < 13 ? "child" : y < 18 ? "teen" : y <= 65 ? "adult" : "old"; }
  var SYS = { heart: "Heart and vessels", lungs: "Lungs and airway", brain: "Brain, eyes and nerves", gut: "Belly", infection: "Infection and immune", metabolic: "Hormones, kidneys and metabolism", toxic: "Poisoning and environment", women: "Pregnancy, women's and men's health", children: "Children and newborns", blood: "Blood and cancer" };
  var years = {};
  function setup(k) {
    K = k; var $ = K.$; $("patients").addEventListener("click", function () { K.close(); $("q").value = ""; more = 0; draw(); $("ward").showModal(); }); $("wardX").addEventListener("click", function () { $("ward").close(); });
    var t; $("q").addEventListener("input", function () { clearTimeout(t); t = setTimeout(function () { more = 0; draw(); }, 90); });
    $("ward").addEventListener("click", function (e) { if (e.target === $("ward")) $("ward").close(); });
    K.playable.forEach(function (i) { var p = K.S.MODELS[i].lab.patient, a = K.G.age(p); if (a == null) { var x = /newborn/i.test(p) ? 0 : (/(\d+) years/.exec(p) || [])[1]; a = x == null ? 40 : +x; } years[i] = a; });
  }
  function seg() {
    var box = K.$("kinds"); box.textContent = ""; [["now", "Emergency", K.playable.length], ["long", "Long-term", 164], ["rare", "Rare disease", 3463]].forEach(function (x) { var n = x[0] === "long" && root.Long && root.Long.ORDER.length ? root.Long.ORDER.length : x[2], b = K.btn(null, null, function () { kind = x[0]; part = ""; more = 0; draw(); }); b.appendChild(K.el("b", null, x[1])); b.appendChild(K.el("span", "num", n.toLocaleString("en-US"))); b.setAttribute("aria-pressed", String(kind === x[0])); box.appendChild(b); });
  }
  function pick(id, opts, now, fn, label) { var s = K.$(id); s.textContent = ""; opts.forEach(function (o) { var e = K.el("option", null, o[1]); e.value = o[0]; if (o[0] === now) e.selected = true; s.appendChild(e); }); s.setAttribute("aria-label", label); s.onchange = function () { fn(s.value); more = 0; draw(); }; }
  function lead(text, note, fn, off) { var b = K.btn("pickrow lead", text, fn); if (note) b.appendChild(K.el("small", null, note)); b.disabled = !!off; K.$("list").appendChild(b); return b; }
  function has(t, q) { return t.toLowerCase().indexOf(q) >= 0; }
  function mark(b, id) { var a = K.C.mine.all()[id]; if (a) b.appendChild(K.el("small", "seen", K.C.mine.weak(a) ? "Seen, worth another look" : "Seen")); }
  function rest(n) { if (n > 0) { var b = K.btn("pickrow", "Show " + Math.min(n, PAGE) + " more", function () { more++; draw(true); }); K.$("list").appendChild(b); } }
  function none(q) { K.$("list").appendChild(K.el("p", "note", q ? "No one matches. Try an everyday word, such as chest, rash or tired." : "No one matches both filters.")); }
  function some(a) { return a[Math.floor(Math.random() * a.length)]; }

  function draw(keep) {
    var $ = K.$, q = $("q").value.trim().toLowerCase(), box = $("list"), y = box.scrollTop; seg(); box.textContent = "";
    pick("fPart", [["", "Whole body"]].concat(kind === "now" ? Object.keys(SYS).map(function (k) { return [k, SYS[k]]; }) : kind === "long" ? Object.keys(root.Long.SYSTEMS).map(function (k) { return [k, root.Long.SYSTEMS[k]]; }) : ["Brain and nerves", "Eyes", "Skin, hair and nails", "Bones and joints", "Muscles", "Heart and vessels", "Lungs and airway", "Belly", "Kidneys and bladder", "Blood and immune", "Hormones and metabolism"].map(function (n, i) { return [String(i), n]; })), part, function (v) { part = v; }, "Part of the body");
    pick("fAge", AGES, age, function (v) { age = v; }, "Age"); (kind === "now" ? now : kind === "long" ? long : rare)(q); box.scrollTop = keep ? y : 0; if (kind === "now" && !q && !part && !age) options();
  }
  function now(q) {
    var S = K.S, all = K.playable, C = K.C, hits = all.filter(function (id) { var x = S.MODELS[id]; return (!part || x.system === part) && (!age || band(years[id]) === age) && (!q || has(x.lab.patient + " " + x.label + " " + x.diff.symptoms + " " + x.keywords.map(String).join(" "), q)); }), free = !q && !part && !age;
    if (free) { lead("Patient of the day", "Number " + C.today() + ". The same person for everyone today.", function () { K.admitDay(C.today()); }); lead("Whoever comes next", null, function () { K.admit(K.another()); }); }
    else if (hits.length > 1) lead("Bring in one of these " + hits.length, "Without saying who", function () { K.admit(C.next(hits, null)); });
    if (!hits.length) return none(q);
    hits.slice(0, PAGE * (more + 1)).forEach(function (id) { var x = S.MODELS[id], named = q && has(x.label + " " + x.keywords.map(String).join(" "), q), b = K.btn("pickrow", K.cap(x.lab.patient) + (K.bare(x) ? ". " + x.diff.symptoms.split(/[;,]/)[0] : ""), function () { K.admit(id, { known: named }); }); if (named) b.appendChild(K.el("small", null, x.label)); mark(b, id); K.$("list").appendChild(b); }); rest(hits.length - PAGE * (more + 1));
  }
  function wait(p) { var n = K.el("p", "note", "Loading"); n.setAttribute("role", "status"); K.$("list").appendChild(n); var k = kind; p.then(function () { if (kind === k) draw(); }, function () { n.textContent = "The list could not be loaded. Check your connection and try again."; }); }
  function long(q) {
    var L = root.Long; if (!L.ORDER.length) return wait(root.Clinic.long());
    var hits = L.ORDER.filter(function (id) { var x = L.BY[id]; return (!part || x.system === part) && (!age || band(K.G.age(x.patient)) === age) && (!q || has(x.patient + " " + x.label + " " + x.symptoms + " " + x.keywords.join(" "), q)); });
    if (hits.length > 1) lead(q || part || age ? "Bring in one of these " + hits.length : "Whoever comes next", "Months or years, one visit at a time", function () { K.admit(null, { kind: "long", pool: hits }); }); if (!hits.length) return none(q);
    hits.slice(0, PAGE * (more + 1)).forEach(function (id) { var x = L.BY[id], named = q && has(x.label + " " + x.keywords.join(" "), q), b = K.btn("pickrow", K.cap(x.patient), function () { K.admit(null, { kind: "long", name: id, known: !!named }); }); if (named) b.appendChild(K.el("small", null, x.label)); mark(b, root.Clinic.longCode(id)); K.$("list").appendChild(b); }); rest(hits.length - PAGE * (more + 1));
  }
  var RB = { baby: [0, 1], child: [0, 1, 2], teen: [3], adult: [4], old: [5] }, R = null;
  function rare(q) {
    if (!R) return wait(root.Clinic.rare().then(function (r) { R = r; }));
    var pool = [], named = [], terms = {}; if (q) R.T.forEach(function (t, i) { if (has(t[0], q)) terms[i] = 1; });
    R.R.forEach(function (r, i) { if (part !== "" && r[6] !== +part) return; if (age && !r[3].some(function (b) { return RB[age].indexOf(b) >= 0; })) return; if (!q) return pool.push(i); if (has(r[1] + " " + r[2].join(" "), q)) named.push(i); for (var k = 0; k < r[9].length; k += 2) if (terms[r[9][k]] && r[9][k + 1] < 3) { pool.push(i); break; } });
    if (pool.length) lead(q ? "Bring in someone who often has this" : "Bring someone in", (q ? "One of " + pool.length.toLocaleString("en-US") + " diseases where \u201c" + q + "\u201d is common" : "One of " + pool.length.toLocaleString("en-US") + " rare diseases") + ". You work out which.", function () { K.admit(null, { kind: "rare", pool: pool }); });
    if (named.length) { K.$("list").appendChild(K.el("p", "note", named.length === 1 ? "One disease by that name" : named.length.toLocaleString("en-US") + " diseases by that name")); named.slice(0, PAGE * (more + 1)).forEach(function (i) { var r = R.R[i], b = K.btn("pickrow", r[1], function () { K.admit(null, { kind: "rare", row: i, known: true }); }); if (r[2][0]) b.appendChild(K.el("small", null, "Also called " + r[2][0])); mark(b, R.code(i)); K.$("list").appendChild(b); }); rest(named.length - PAGE * (more + 1)); }
    if (!pool.length && !named.length) return none(q);
    if (!q) { K.$("list").appendChild(K.el("p", "note", "Search for a sign, such as hearing loss or blue sclerae, or for a disease by name. Every person is drawn fresh from Orphanet's figures, so no two are quite alike.")); if (part === "") { var by = {}; pool.forEach(function (i) { by[R.R[i][6]] = (by[R.R[i][6]] || 0) + 1; }); R.d.systems.forEach(function (n, s) { if (!by[s]) return; var b = K.btn("pickrow", n, function () { part = String(s); draw(); }); b.appendChild(K.el("small", null, by[s].toLocaleString("en-US") + " diseases")); K.$("list").appendChild(b); }); } }
  }
  function toggle(label, note, on, fn) { var b = K.btn("switch", null, function () { var to = b.getAttribute("aria-checked") !== "true"; if (fn(to) === false) { b.lastChild.lastChild.textContent = "This browser does not allow it."; return; } b.setAttribute("aria-checked", String(to)); }), t = K.el("span", null, label); b.setAttribute("role", "switch"); b.setAttribute("aria-checked", String(on)); b.appendChild(K.el("i")); t.appendChild(K.el("small", null, note)); b.appendChild(t); return b; }
  function tally() { var a = K.C.mine.all(), k = Object.keys(a), w = k.filter(function (i) { return K.C.mine.weak(a[i]); }).length; return k.length ? k.length + " seen" + (w ? ", " + w + " worth another look" : "") + "." : "Your record starts with the next case."; }
  function options() {
    var C = K.C, box = K.$("list"), at = box.children[2] || null, t = toggle("Remember my cases on this device", C.mine.on() ? tally() + " Nothing is sent. Switching off deletes it." : "Brings back the ones that caught you out. Nothing is sent. Switching off deletes it.", C.mine.on(), function (on) { var ok = C.mine.set(on); draw(true); return ok; }); box.insertBefore(t, at);
    if (C.commons.here) box.insertBefore(toggle("Add how I play to the open record", "Your steps and result only, with the date. No name, account or device detail.", C.commons.on(), function (on) { return C.commons.set(on); }), at);
  }
  root.Ward = { setup: setup };
})(window);
