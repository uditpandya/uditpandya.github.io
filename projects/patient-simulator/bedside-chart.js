/*
 * Synthetic Patient Simulator: the chart at the bedside.
 * Licensed under the Apache License, Version 2.0. Synthetic and educational. Not medical advice.
 * Opens beside the two beds and shares their time control. Everything in it comes from the same models and lists as the
 * data explorer (chart.html); the larger lists load only when the chart is first opened.
 */
(function (root) {
  "use strict";
  var FILES = ["drugs.js", "research-data.js", "research-more.js"], loading = null, Chem = root.Chem, ui = null;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function link(text, href) { var a = el("a", null, text); a.href = href; a.target = "_blank"; a.rel = "noopener"; return a; }
  function load() {
    return loading = loading || Promise.all(FILES.map(function (f) { return new Promise(function (ok) { var s = el("script"); s.src = f; s.async = false; s.onload = ok; s.onerror = function () { loading = null; ok(); }; document.head.appendChild(s); }); }));
  }
  function hours(h) { return h < 1 ? Math.round(h * 60) + " min" : h < 48 ? (h < 10 ? Math.round(h * 10) / 10 : Math.round(h)) + " h" : Math.round(h / 24) + " days"; }
  function section(id, title) { var s = el("section"); s.id = "ch-" + id; s.appendChild(el("h3", null, title)); return s; }

  function open(box, c) {
    box.textContent = ""; ui = { c: c, open: null }; var d = c.m.diff, head = el("header"), body = el("div", "pages"), nav = el("nav");
    head.appendChild(el("h2", null, c.m.label)); var x = el("button", "btn", "Close"); x.type = "button"; x.addEventListener("click", c.close); head.appendChild(x); box.appendChild(head);
    [["now", "Numbers"], ["why", "Why"], ["know", "Know this"], ["drugs", "Treatment"], ["read", "Reading"]].forEach(function (n) { var b = el("button", null, n[1]); b.type = "button"; b.addEventListener("click", function () { var t = document.getElementById("ch-" + n[0]); body.scrollTo({ top: t.offsetTop - body.offsetTop + 4, behavior: c.still ? "auto" : "smooth" }); }); nav.appendChild(b); });
    nav.setAttribute("aria-label", "Chart sections"); box.appendChild(nav); box.appendChild(body); body.tabIndex = 0;

    var now = section("now", ""); ui.when = now.firstChild; ui.stage = el("div", "stage"); ui.table = el("div", "vals"); now.appendChild(ui.stage); now.appendChild(ui.table); now.appendChild(el("p", "note", "Drag the time line to move the numbers and both beds. Tap a blood test for the reason behind it.")); body.appendChild(now);

    var why = section("why", "How it unfolds"); why.appendChild(el("p", null, c.m.mechanism));
    var G = c.m.lab.graph, by = {}, ol = el("ol", "chain"); G.nodes.forEach(function (n) { by[n.id] = n; });
    G.nodes.slice().sort(function (a, b) { return a.col - b.col; }).forEach(function (n) { var li = el("li"); G.links.forEach(function (l) { if (l[1] === n.id && l[2]) li.appendChild(el("span", null, l[2] + ".")); }); li.appendChild(el("b", null, n.label)); ol.appendChild(li); });
    why.appendChild(ol); body.appendChild(why);

    var know = section("know", "Know this"), dl = el("dl"); [["Who gets it", d.who], ["The clock", d.clock], ["If delayed", d.ifDelayed], ["Confirming test", d.test], ["What it shows", d.sign], ["Pitfall", d.mimics]].forEach(function (f) { if (f[1]) { dl.appendChild(el("dt", null, f[0])); dl.appendChild(el("dd", null, f[1])); } }); know.appendChild(dl); body.appendChild(know);

    var tr = section("drugs", "Treatment"), rd = section("read", "Reading"); tr.appendChild(el("p", null, d.treatment + ".")); body.appendChild(tr); body.appendChild(rd);
    var tool = el("p", "note"); tool.appendChild(document.createTextNode("Exporting synthetic patients and changing kidney or liver function happen in the ")); var a = el("a", null, "data explorer"); a.href = c.explorer; tool.appendChild(a); tool.appendChild(document.createTextNode(".")); body.appendChild(tool);
    moment(c.at()); var mine = ui;
    load().then(function () { if (ui !== mine) return; drugs(tr, c.m); reading(rd, c.m); });
  }

  // One moment, two patients.
  function moment(t) {
    if (!ui) return; var a = t.you, b = t.other; ui.when.textContent = t.label + " after it began"; ui.stage.textContent = "";
    [["you", "Your patient", a], ["other", "Left untreated", b]].forEach(function (r) { var p = el("p", r[0]); p.appendChild(el("b", null, r[1])); p.appendChild(el("span", null, r[2].dead ? "Died" : r[2].raw.s.stage)); ui.stage.appendChild(p); });
    var rows = [], pa = chem(a), pb = chem(b); function row(label, unit, x, y, wx, wy, key) { rows.push({ label: label, unit: unit, x: x, y: y, wx: wx, wy: wy, key: key }); }
    row("Pulse", "a minute", a.hr, b.hr, t.warn(a).hr, t.warn(b).hr); row("Pressure", "mmHg", a.sbp, b.sbp, t.warn(a).sbp, t.warn(b).sbp); row("Oxygen", "%", a.spo2, b.spo2, t.warn(a).spo2, t.warn(b).spo2); row("Breaths", "a minute", a.rr, b.rr, t.warn(a).rr, t.warn(b).rr); row("Temperature", "°C", a.temp, b.temp);
    pa.pan.forEach(function (q, i) { var z = pb.pan[i]; row(q.label, q.unit, q.value, z.value, q.flag, z.flag, q.key); });
    (a.raw.s.markers || []).forEach(function (q, i) { var z = (b.raw.s.markers || [])[i]; if (/lactate|glucose|potassium|bicarb|\bpH\b/i.test(q.label)) return; row(q.label, "", q.value, z ? z.value : ""); });
    ui.table.textContent = ""; var h = el("div", "val cols"); h.appendChild(el("span", null, "")); h.appendChild(el("span", "you", "Yours")); h.appendChild(el("span", "other", "Untreated")); ui.table.appendChild(h);
    rows.forEach(function (r) {
      var e = el(r.key ? "button" : "div", "val"); if (r.key) { e.type = "button"; e.setAttribute("aria-expanded", String(ui.open === r.key)); e.addEventListener("click", function () { ui.open = ui.open === r.key ? null : r.key; moment(ui.c.at()); }); }
      var l = el("span", null, r.label); if (r.unit) l.appendChild(el("small", null, " " + r.unit)); e.appendChild(l); e.appendChild(el("span", "num" + (r.wx ? " w" : ""), r.x)); e.appendChild(el("span", "num" + (r.wy ? " w" : ""), r.y)); ui.table.appendChild(e);
      if (r.key && ui.open === r.key) { var y = Chem.why(r.key, pa.ch), z = Chem.why(r.key, pb.ch), n = el("p", "because"); if (y === z) n.textContent = y; else { n.appendChild(el("b", null, "Yours: ")); n.appendChild(document.createTextNode(y + " ")); n.appendChild(el("b", null, "Untreated: ")); n.appendChild(document.createTextNode(z)); } ui.table.appendChild(n); }
    });
  }
  function chem(v) { var c = ui.c, ch = Chem.compute(c.profile, c.patient, v.raw.s, v.raw.p, { bad: v.bad }); return { ch: ch, pan: Chem.panel(ch) }; }

  function drugs(box, m) {
    var D = root.Drugs, reg = D ? D.regimen(m) : []; if (!D) { box.appendChild(el("p", "note", "The drug list did not load.")); return; }
    if (!reg.length) return;
    reg.forEach(function (d) {
      var a = el("article", "drug"), cv = D.curve(d, 0), pts = cv.pts, T = pts[pts.length - 1][0] || 1; a.appendChild(el("h4", null, d.name));
      a.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 300 56" preserveAspectRatio="none" aria-hidden="true"><path class="f" d="M0 54' + pts.map(function (p) { return "L" + (p[0] / T * 300).toFixed(1) + " " + (54 - p[1] * 48).toFixed(1); }).join("") + 'L300 54Z"/></svg>');
      a.appendChild(el("p", "ax", "Level in the body over " + hours(T) + (d.mode === "infusion" ? ", as a drip" : ", one dose"))); a.appendChild(el("p", null, d.acts + " " + (D.KIND_SAYS[d.kind] || "")));
      a.appendChild(el("p", "note", "Watch for: " + d.watch + " Cleared by " + d.by + "." + (d.note ? " " + d.note : ""))); box.appendChild(a);
    });
    box.appendChild(el("p", "note", "Typical adult values as a share of the peak. Not doses or dosing guidance."));
  }
  function reading(box, m) {
    var R = root.RESEARCH; if (!R) { box.appendChild(el("p", "note", "The reading list did not load.")); return; }
    var L = (R[m.id] || []).slice(0, 6), T = ((R._trials || {})[m.id] || []).slice(0, 4), ul;
    if (L.length) { ul = el("ul", "refs"); L.forEach(function (r) { var li = el("li"); li.appendChild(link(r.t, r.pmid ? "https://pubmed.ncbi.nlm.nih.gov/" + encodeURIComponent(r.pmid) + "/" : "https://doi.org/" + encodeURI(r.doi || ""))); li.appendChild(el("small", null, [r.kind, r.j, r.y].filter(Boolean).join(", "))); ul.appendChild(li); }); box.appendChild(ul); }
    else box.appendChild(el("p", null, "No reading list for this condition yet."));
    if (T.length) { box.appendChild(el("h4", null, "Studies recruiting when the list was built")); ul = el("ul", "refs"); T.forEach(function (r) { var li = el("li"); li.appendChild(link(r.t, "https://clinicaltrials.gov/study/" + encodeURIComponent(r.nct))); li.appendChild(el("small", null, r.nct)); ul.appendChild(li); }); box.appendChild(ul); }
    box.appendChild(el("p", "note", "Found by search and screened by title in December 2026. For further reading, not the source of the simulator's numbers."));
  }
  root.BedChart = { open: open, moment: moment, close: function () { ui = null; } };
})(window);
