/* The one place to change names, dates, phase and rule numbers.
   Every page reads this file; nothing here is fetched from a network. */
window.SITE = {
  /* ---- naming ---------------------------------------------------------- */
  lab: "PQGrind Labs",         // the name the developers publish under; header, footer, docs
  name: "PQGrind",             // the experiment and its token; header, titles, body copy
  ticker: "PQG",               // unit name in tables and the explorer (availability not checked)
  // true while the project name is the same as the method name published by
  // Espresso Systems. Switches the non-affiliation notice to the longer form.
  nameSharesMethodName: false,

  /* ---- site phase ------------------------------------------------------
     "teaser"  : rules not yet public, nothing to download
     "testnet" : draft rules, indexer and reference miner are public; testnet only
     "frozen"  : rules frozen, start height announced, waiting for the height
     "live"    : start height reached, minting open
     "post"    : all mints done (or the project has been wound down)          */
  phase: "teaser",

  /* ---- launch schedule -------------------------------------------------
     track: null  -> every date shows as "TBD"
     track: "A"   -> the slower schedule     track: "B" -> the faster schedule */
  launch: {
    track: null,
    tracks: {
      A: { publish: "2026-12-14", freeze: "2026-12-21", start: "2027-01-01", startNote: "" },
      B: { publish: "2026-12-09", freeze: "2026-12-15", start: "2026-12-21", startNote: "week of" }
    },
    startHeight: null,         // integer, set on freeze day. Never show an estimate as if it were final.
    countdownTo: null,           // ISO time for the home-page countdown, e.g. "2027-01-01T00:00:00Z"; an estimate, the start is a block height
    rulesHash: null,           // SHA-256 of the frozen rules document
    rulesVersion: null         // e.g. "v1.0"
  },

  /* ---- rule numbers (draft until frozen) ------------------------------- */
  rules: {
    unitsPerMint: 1000,
    maxMints: 21000,
    baseLevel: 80,
    topLevel: 88,
    /* "waves"    : fixed table keyed on the mint count (what the prototype indexer runs today)
       "retarget" : Bitcoin-style adjustment every `interval` mints
       The two are mutually exclusive. Pick one before the rules are published. */
    difficulty: {
      model: "waves",
      waves: [ [12000, 1], [18000, 32], [21000, 1024] ],   // [mint count below which it applies, multiplier]
      retarget: { interval: 2016, targetBlocks: null, maxStep: 4 }
    }
  },

  /* ---- downloads and documents: null = "not yet available" ------------- */
  links: { rules: null, indexer: null, miner: null, vectors: null, checksums: null },

  /* ---- local indexer used by Explorer / Market / Wallet ----------------
     When the pages are served by the indexer itself this stays "".
     When opened straight from disk they ask before connecting to `localApi`. */
  apiBase: "",
  localApi: "http://127.0.0.1:8801"
};
