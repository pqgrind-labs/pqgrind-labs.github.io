/* Shared chrome: theme, header, footer, config bindings. No dependencies, no network. */
(function () {
  var C = window.SITE || {};
  var root = document.documentElement;

  /* ---- theme: ?theme=light|dark overrides, then the saved choice, then the OS ---- */
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
                set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var q = new URLSearchParams(location.search);
  var forced = q.get("theme");
  var saved = forced || store.get("theme");
  if (saved === "light" || saved === "dark") root.setAttribute("data-theme", saved);
  function currentTheme() {
    return root.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  }
  function toggleTheme() {
    var next = currentTheme() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next); store.set("theme", next);
  }

  /* ---- helpers ---- */
  function fmtDate(iso) {
    if (!iso) return null;
    var p = iso.split("-"), m = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return Number(p[2]) + " " + m[Number(p[1]) - 1] + " " + p[0];
  }
  function num(x) { return Number(x).toLocaleString("en-US"); }
  var L = C.launch || {}, T = L.track && L.tracks ? L.tracks[L.track] : null;
  var R = C.rules || {}, D = R.difficulty || {};
  var values = {
    name: C.name, ticker: C.ticker, lab: C.lab,
    unitsPerMint: num(R.unitsPerMint), maxMints: num(R.maxMints), supply: num(R.supply || R.unitsPerMint * R.maxMints),
    baseLevel: R.baseLevel, topLevel: R.topLevel,
    startHeight: L.startHeight ? num(L.startHeight) : "TBD",
    rulesHash: L.rulesHash || "TBD", rulesVersion: L.rulesVersion || "draft",
    publishDate: T ? fmtDate(T.publish) : "TBD", freezeDate: T ? fmtDate(T.freeze) : "TBD",
    startDate: T ? ((T.startNote ? T.startNote + " " : "") + fmtDate(T.start)) : "TBD",
    retargetInterval: D.retarget ? num(D.retarget.interval) : "TBD"
  };
  window.SITE_VALUES = values;

  var PAGES = [
    ["index.html#manual", "Manual"], ["spec.html", "Spec"], ["faq.html", "FAQ"], ["risks.html", "Risks"]
  ];
  var TOOLS = [];
  var MORE = [["about.html", "What it is, and is not"], ["glossary.html", "Glossary"], ["https://docs.pqgrind.com/", "Manual (docs)"]];
  var here = (location.pathname.split("/").pop() || "index.html");
  function link(p) { return '<a href="' + p[0] + '"' + (p[0] === here ? ' aria-current="page"' : "") + ">" + p[1] + "</a>"; }

  var notice = C.nameSharesMethodName
    ? '<b>Unofficial, independent experiment.</b> “PQSB” is the name of a method published by Espresso Systems. They and the authors of the PQSB paper have no relationship with this token: they did not take part in, review or endorse it.'
    : 'Built with Espresso’s PQSB method. Not affiliated.';

  /* PQGrind Labs mark: one solid cell (the nonce you grind) beside a 3x3 grid of
     outlined cells (the nine positions). Same geometry as brand/*.svg. */
  function labMark(cls) {
    var r = '<rect class="pre" x="0" y="8" width="6" height="6"/>';
    for (var i = 0; i < 9; i++) r += '<rect class="cell" x="' + (10.5 + (i % 3) * 8) + '" y="' + (0.5 + Math.floor(i / 3) * 8) + '" width="5" height="5"/>';
    return '<svg class="lab-mark' + (cls ? " " + cls : "") + '" viewBox="0 0 32 22" aria-hidden="true">' + r + "</svg>";
  }
  function labWord() {
    var parts = String(C.lab || "").split(" ");
    var last = parts.length > 1 ? parts.pop() : "";
    return parts.join(" ") + (last ? ' <i>' + last + "</i>" : "");
  }
  window.SITE_LABMARK = labMark;

  function header() {
    return '' +
      '<header class="site-header"><div class="wrap">' +
      '<a class="brand" href="index.html" aria-label="' + C.lab + ' — overview">' + labMark() +
      '<span class="lab">' + labWord() + '</span></a>' +
      '<button class="icon-btn nav-toggle" aria-label="Menu" aria-expanded="false" aria-controls="nav">≡</button>' +
      '<nav class="nav" id="nav" aria-label="Main">' + PAGES.map(link).join("") + '' + TOOLS.map(link).join("") +
      '<button class="icon-btn" id="theme-btn" aria-label="Switch between light and dark" title="Light / dark">◐</button></nav>' +
      "</div></header>";
  }
  function footer() {
    return '<footer class="site-footer"><div class="wrap"><div class="cols">' +
      "<div><h4 class=\"foot-brand\">" + labMark() + '<span class="lab">' + labWord() + "</span></h4>" +
      "<p>" + C.lab + " is the name this experiment is published under. It is not a company, and it makes no promise of further projects.</p>" +
      "<p>" + C.name + ": a public experiment on Bitcoin that anyone can join. No company. Started by anonymous developers, run with anonymous contributors. No premine, no presale, no team allocation.</p>" +
      '<p>No audit. No guarantee of any value. Minting costs Bitcoin miner fees. Nothing on this site is financial, legal or tax advice.</p></div>' +
      "<div><h4>Site</h4>" + PAGES.concat(MORE).map(link).join("") + "</div>" +
      
      "</div>" +
      '<div class="legal"><p>' + notice.replace(/<\/?b>/g, "") + "</p>" +
      "<p>Names of other projects, wallets and companies appear on this site only to describe facts. None of them is involved in this token, and no logo, artwork or text of theirs is used.</p>" +
      "<p>The rules, the indexer and the reference miner are published before minting starts. The developers, the contributors and people they know may mint from the start under the same rules as everyone else, and may sell what they mint.</p></div></div></footer>";
  }

  function bind(scope) {
    (scope || document).querySelectorAll("[data-cfg]").forEach(function (el) {
      var v = values[el.getAttribute("data-cfg")];
      if (v !== undefined && v !== null) el.textContent = v;
      if (v === "TBD") el.classList.add("dim");
    });
    (scope || document).querySelectorAll("[data-phase]").forEach(function (el) {
      el.hidden = el.getAttribute("data-phase").split(/\s+/).indexOf(C.phase) < 0;
    });
    (scope || document).querySelectorAll("[data-diff]").forEach(function (el) {
      el.hidden = el.getAttribute("data-diff") !== D.model;
    });
    (scope || document).querySelectorAll("[data-link]").forEach(function (el) {
      var u = (C.links || {})[el.getAttribute("data-link")];
      if (u) { el.setAttribute("href", u); el.removeAttribute("aria-disabled"); }
    });
  }
  window.SITE_BIND = bind;

  function mount() {
    var h = document.getElementById("site-header"), f = document.getElementById("site-footer");
    if (h) h.outerHTML = header();
    if (f) f.outerHTML = footer();
    bind();
    var tb = document.getElementById("theme-btn");
    if (tb) tb.addEventListener("click", toggleTheme);
    var nt = document.querySelector(".nav-toggle"), nav = document.getElementById("nav");
    if (nt && nav) nt.addEventListener("click", function () {
      var open = nav.classList.toggle("open"); nt.setAttribute("aria-expanded", String(open));
    });
    if (document.title.indexOf("{name}") >= 0) document.title = document.title.replace("{name}", C.name);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
