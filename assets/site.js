(function () {
  // Ctrl/Cmd + K opens search from any page.
  document.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      var q = document.getElementById("q");
      if (q) { q.focus(); } else { window.location.href = "/search/"; }
    }
  });

  var input = document.getElementById("q");
  var list = document.getElementById("results");
  if (!input || !list) return;

  var docs = [];
  fetch("/search.json?v=4")
    .then(function (r) { return r.json(); })
    .then(function (d) { docs = d; run(); })
    .catch(function () { list.innerHTML = '<li class="muted">Search is unavailable right now.</li>'; });

  function snippet(text, term) {
    var i = text.toLowerCase().indexOf(term);
    if (i < 0) return text.slice(0, 140) + "…";
    var start = Math.max(0, i - 60);
    return (start > 0 ? "…" : "") + text.slice(start, i + 100) + "…";
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function run() {
    var term = input.value.trim().toLowerCase();
    list.innerHTML = "";
    if (!term) return;
    var words = term.split(/\s+/);
    var hits = docs.filter(function (d) {
      var hay = (d.title + " " + d.text).toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) >= 0; });
    });
    if (!hits.length) {
      list.innerHTML = '<li class="muted">No results.</li>';
      return;
    }
    list.innerHTML = hits.map(function (d) {
      return '<li><span class="when">' + escapeHtml(d.url) + '</span><div><h3><a href="' + d.url + '">' +
        escapeHtml(d.title) + '</a></h3><span class="where">' + escapeHtml(snippet(d.text, words[0])) + "</span></div></li>";
    }).join("");
  }

  var params = new URLSearchParams(window.location.search);
  if (params.get("q")) input.value = params.get("q");
  input.addEventListener("input", run);
  input.focus();
})();

// The switch: off by default, one choice shared by every copy of it on the page, and forgotten on reload.
(function () {
  var asks = document.querySelectorAll(".ask");
  asks.forEach(function (b) {
    b.addEventListener("click", function (e) {
      var on = b.getAttribute("aria-checked") !== "true";
      asks.forEach(function (x) { x.setAttribute("aria-checked", on); });
      var r = b.getBoundingClientRect();
      document.dispatchEvent(new CustomEvent("consentchange", { detail: { on: on, x: e.clientX || r.left + 30, y: e.clientY || r.top + 16 } }));
    });
  });
  document.querySelectorAll(".index a").forEach(function (a, i) {
    function set(v) { return function () { window.__hot = v; document.dispatchEvent(new Event("hotchange")); }; }
    a.addEventListener("pointerenter", set(i)); a.addEventListener("focus", set(i));
    a.addEventListener("pointerleave", set(-9)); a.addEventListener("blur", set(-9));
  });
  var links = [].slice.call(document.querySelectorAll(".rail a"));
  if (links.length && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) links.forEach(function (l) {
          if (l.hash === "#" + e.target.id) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-49% 0px -50% 0px" });
    links.forEach(function (l) { var s = document.getElementById(l.hash.slice(1)); if (s) io.observe(s); });
  }
})();

// The search hint shows the shortcut this keyboard has. Touch screens get none.
(function () {
  var k = document.querySelector(".search-link kbd");
  if (!k || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  k.textContent = /Mac|iPhone|iPad/.test(navigator.platform || "") ? "\u2318K" : "Ctrl K";
  k.hidden = false;
})();

// More projects: under every project page, three others from the one list in projects/projects.json.
// Ones that share a topic come first. A new project needs no edit here or on any other page.
(function () {
  var foot = document.querySelector("footer.site");
  var here = location.pathname.replace(/index\.html$/, "");
  if (!foot || here.indexOf("/projects/") !== 0 || here === "/projects/") return;
  fetch("/projects/projects.json?v=1").then(function (r) { return r.json(); }).then(function (d) {
    var me = d.projects.filter(function (p) { return p.url === here; })[0];
    var near = function (p) { return me && p.topics.some(function (t) { return me.topics.indexOf(t) >= 0; }) ? 0 : 1; };
    var rest = d.projects.filter(function (p) { return p !== me; });
    var pick = rest.map(function (p, i) { return [near(p), i, p]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).slice(0, 3);
    if (!pick.length) return;
    var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
    var box = el("aside", "more"), inner = el("div", "more-in"), head = el("div", "more-head"), h = el("h2", "", "More projects"), all = el("a", "", "All projects"), ul = el("ul");
    h.id = "more-h"; box.setAttribute("aria-labelledby", "more-h"); all.href = "/projects/";
    pick.forEach(function (x) {
      var p = x[2], li = el("li"), a = el("a"), img = el("img"), txt = el("span");
      a.href = p.url; img.src = "/projects/thumbs/" + p.thumb; img.alt = ""; img.width = 800; img.height = 500; img.loading = "lazy";
      txt.appendChild(el("span", "tag", p.tag)); txt.appendChild(el("b", "", p.title));
      a.appendChild(img); a.appendChild(txt); li.appendChild(a); ul.appendChild(li);
    });
    head.appendChild(h); head.appendChild(all); inner.appendChild(head); inner.appendChild(ul); box.appendChild(inner);
    foot.parentNode.insertBefore(box, foot);
  }).catch(function () {});
})();
