/* Home-page demo: change the nonce, re-hash, check nine lengths and the txid target.
   SIMULATION. The txid is a real double SHA-256 of a made-up 100-byte "transaction".
   The nine signature lengths are NOT computed from signatures: they are drawn from the hash with
   made-up odds so that a result appears within seconds. Nothing here touches a network or a wallet. */
(function () {
  var el = document.getElementById("demo");
  if (!el) return;

  /* ---- SHA-256 (synchronous, bytes in / bytes out) ---- */
  var K = [];
  (function () {
    function frac(x) { return ((x - Math.floor(x)) * 4294967296) | 0; }
    var n = 2, c = 0;
    while (c < 64) { var p = true; for (var i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break; } if (p) K[c++] = frac(Math.pow(n, 1 / 3)); n++; }
  })();
  var H0 = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  function sha256(bytes) {
    var l = bytes.length, n = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(n), w = new Int32Array(64), h = H0.slice(), i, j;
    m.set(bytes); m[l] = 0x80;
    var bits = l * 8; m[n - 4] = bits >>> 24; m[n - 3] = bits >>> 16; m[n - 2] = bits >>> 8; m[n - 1] = bits;
    function r(x, s) { return (x >>> s) | (x << (32 - s)); }
    for (i = 0; i < n; i += 64) {
      for (j = 0; j < 16; j++) w[j] = (m[i + 4 * j] << 24) | (m[i + 4 * j + 1] << 16) | (m[i + 4 * j + 2] << 8) | m[i + 4 * j + 3];
      for (j = 16; j < 64; j++) {
        var s0 = r(w[j - 15], 7) ^ r(w[j - 15], 18) ^ (w[j - 15] >>> 3), s1 = r(w[j - 2], 17) ^ r(w[j - 2], 19) ^ (w[j - 2] >>> 10);
        w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0;
      }
      var a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], k = h[7];
      for (j = 0; j < 64; j++) {
        var t1 = (k + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[j] + w[j]) | 0;
        var t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        k = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      h[0] = (h[0] + a) | 0; h[1] = (h[1] + b) | 0; h[2] = (h[2] + c) | 0; h[3] = (h[3] + d) | 0;
      h[4] = (h[4] + e) | 0; h[5] = (h[5] + f) | 0; h[6] = (h[6] + g) | 0; h[7] = (h[7] + k) | 0;
    }
    var out = new Uint8Array(32);
    for (i = 0; i < 8; i++) { out[4 * i] = h[i] >>> 24; out[4 * i + 1] = h[i] >>> 16; out[4 * i + 2] = h[i] >>> 8; out[4 * i + 3] = h[i]; }
    return out;
  }
  function hex(b) { var s = ""; for (var i = 0; i < b.length; i++) s += (b[i] < 16 ? "0" : "") + b[i].toString(16); return s; }

  /* ---- toy transaction: 92 fixed bytes + nSequence + nLockTime ---- */
  var body = new Uint8Array(100);
  for (var i = 0; i < 92; i++) body[i] = (i * 73 + 41) & 255;
  function le32(v, off) { body[off] = v & 255; body[off + 1] = (v >>> 8) & 255; body[off + 2] = (v >>> 16) & 255; body[off + 3] = (v >>> 24) & 255; }

  var REQ = [56, 59, 59, 59, 59, 59, 59, 59, 59];          // required lengths at the 80-bit level (bytes)
  var ODDS = [118, 222, 222, 222, 222, 222, 222, 222, 222]; // made-up pass thresholds out of 256
  var CELLS = 62;
  var S = { lock: 500000000, seq: 0x80000000, tries: 0, diff: 16, timer: null, found: false };

  function attempt() {
    S.lock++; S.tries++;
    le32(S.seq, 92); le32(S.lock, 96);
    var h = sha256(sha256(body)), txid = hex(Array.prototype.slice.call(h).reverse());
    var h2 = sha256(h), lens = [], okLen = 0;
    for (var i = 0; i < 9; i++) {
      var pass = h2[i] < ODDS[i];
      lens.push(pass ? REQ[i] : REQ[i] + 1 + (h2[i + 9] % 3));
      if (pass) okLen++;
    }
    var top = parseInt(txid.slice(0, 8), 16), limit = Math.floor(4294967296 / S.diff);
    var okTx = top < limit;
    return { txid: txid, lens: lens, okLen: okLen, okTx: okTx, frac: top / 4294967296 };
  }

  /* ---- view ---- */
  el.innerHTML =
    '<div class="demo-head"><span class="title">Nonce search</span><span class="tag warn">Simulation</span><span class="spacer"></span>' +
    '<span class="mono dim" style="font-size:var(--text-xs)">attempt <b id="d-n" class="num" style="color:var(--fg)">0</b></span></div>' +
    '<div class="demo-body">' +
    '<dl class="kv" aria-live="off"><dt>nLockTime</dt><dd id="d-lock" class="num"></dd><dt>nSequence</dt><dd id="d-seq" class="num"></dd>' +
    '<dt>txid</dt><dd id="d-txid" class="hex" style="font-size:inherit"></dd></dl>' +
    '<div><div class="meter-label"><span>txid against target</span><span id="d-tl"></span></div>' +
    '<div class="target" aria-hidden="true"><div class="accept" id="d-acc"></div><div class="pin" id="d-pin"></div></div>' +
    '<div class="target-scale"><span>0</span><span>2<sup>256</sup></span></div></div>' +
    '<div><div class="meter-label"><span>nine openings · signature length in bytes</span><span id="d-ll"></span></div><div class="rulers" id="d-rulers"></div></div>' +
    '<div class="verdict" id="d-verdict" role="status"></div></div>' +
    '<div class="demo-foot"><button class="btn sm primary" id="d-run">Run</button><button class="btn sm" id="d-step">Step once</button>' +
    '<span class="spacer"></span><label class="mono dim" style="font-size:var(--text-xs)" for="d-diff">target</label>' +
    '<select class="select" id="d-diff" style="width:auto;height:32px;font-size:var(--text-xs)"><option value="1">wave 1 · any txid</option><option value="16" selected>wave 2 · starts with 0</option><option value="256">wave 3 · starts with 00</option></select></div>';

  var $ = function (id) { return document.getElementById(id); };
  var rulers = $("d-rulers"), rows = [];
  for (var p = 0; p < 9; p++) {
    var row = document.createElement("div"); row.className = "ruler";
    var cells = ""; for (var c = 0; c < CELLS; c++) cells += "<i></i>";
    row.innerHTML = '<span class="pos">' + (p + 1) + (p < 4 ? "•" : "") + '</span><span class="cells">' + cells + '</span><span class="len"></span>';
    rulers.appendChild(row); rows.push(row);
  }

  function render(r) {
    $("d-n").textContent = S.tries.toLocaleString("en-US");
    var ls = String(S.lock);
    $("d-lock").innerHTML = ls.slice(0, -3) + '<span class="chg">' + ls.slice(-3) + "</span>";
    $("d-seq").textContent = "0x" + S.seq.toString(16);
    $("d-acc").style.width = (100 / S.diff) + "%";
    if (!r) {
      $("d-txid").textContent = "—"; $("d-tl").textContent = ""; $("d-ll").textContent = ""; $("d-pin").style.left = "-10px";
      rows.forEach(function (row, i) { row.className = "ruler"; row.lastChild.textContent = "= " + REQ[i]; });
      $("d-verdict").className = "verdict"; $("d-verdict").innerHTML = "Not started.<small>Each attempt changes nLockTime by one and hashes again.</small>";
      return;
    }
    $("d-txid").innerHTML = (r.okTx ? "<b>" : '<span class="z">') + r.txid.slice(0, 8) + (r.okTx ? "</b>" : "</span>") + r.txid.slice(8);
    $("d-pin").style.left = (r.frac * 100) + "%"; $("d-pin").className = "pin " + (r.okTx ? "ok" : "bad");
    $("d-tl").innerHTML = r.okTx ? '<span class="ok">below target</span>' : '<span class="bad">above target</span>';
    $("d-ll").innerHTML = '<span class="' + (r.okLen === 9 ? "ok" : "") + '">' + r.okLen + " of 9 match</span>";
    rows.forEach(function (row, i) {
      var len = r.lens[i], req = REQ[i], pass = len === req, cs = row.children[1].children;
      row.className = "ruler " + (pass ? "pass" : "miss");
      for (var c = 0; c < CELLS; c++) cs[c].className = c < req ? "" : c < len ? "over" : "cut";
      row.lastChild.textContent = len + (pass ? " ✓" : " ✗");
    });
    var v = $("d-verdict");
    if (r.okLen === 9 && r.okTx) {
      v.className = "verdict valid";
      v.innerHTML = "Valid mint (simulated) after " + S.tries.toLocaleString("en-US") + " attempts.<small>All nine lengths match and the txid is below the target. An indexer following the rules would credit " +
        ({1: "1,000", 16: "500", 256: "250"}[S.diff] || "1,000") + " units to output 0 (draft numbers).</small>";
    } else {
      v.className = "verdict";
      v.innerHTML = "Not valid. Next nonce." + "<small>" + (r.okLen < 9 ? (9 - r.okLen) + " opening" + (9 - r.okLen > 1 ? "s have" : " has") + " the wrong length" : "lengths match") +
        (r.okTx ? "" : (r.okLen < 9 ? "; " : ", but ") + "txid is above the target") + ".</small>";
    }
  }

  function stop() { if (S.timer) { clearInterval(S.timer); S.timer = null; } $("d-run").textContent = S.found ? "Run again" : "Run"; }
  function tick() {
    var r = attempt(); render(r);
    if (r.okLen === 9 && r.okTx) { S.found = true; stop(); }
    return r;
  }
  function run() {
    if (S.timer) { stop(); return; }
    S.found = false; $("d-run").textContent = "Pause";
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {            // no animation: jump straight to the result
      for (var g = 0; g < 100000; g++) { var r = attempt(); if (r.okLen === 9 && r.okTx) { render(r); S.found = true; break; } }
      stop(); return;
    }
    S.timer = setInterval(tick, 140);
  }
  $("d-run").addEventListener("click", run);
  $("d-step").addEventListener("click", function () { stop(); S.found = false; tick(); stop(); });
  $("d-diff").addEventListener("change", function () { S.diff = Number(this.value); stop(); S.tries = 0; S.found = false; render(null); });
  render(null);

  /* start on its own once visible, unless the visitor prefers reduced motion */
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window && !/[?&]demo=off/.test(location.search)) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); if (!S.timer && !S.tries) run(); } }, { threshold: 0.5 });
    io.observe(el);
  }
  window.DEMO = { run: run, step: function () { return tick(); }, state: S };
})();
