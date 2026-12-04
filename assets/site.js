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
  fetch("/search.json?v=2")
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
