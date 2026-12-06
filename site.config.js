/* The one place to change names, dates, phase and rule numbers.
   Every page reads this file; nothing here is fetched from a network. */
window.SITE = {
  /* ---- naming ---------------------------------------------------------- */
  lab: "PQGrind Labs",         // the name the developers publish under; header, footer, docs
  name: "PQGrind",             // the experiment and its token; header, titles, body copy
  ticker: "PQSB",              // unit name; protocol is PQGrind, unit is PQSB (settled 12-05)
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
    /* Draft C (pending freeze), same numbers as 发行筹备/docs/reference/constants.md.
       Wave n asks for n-1 leading hex zeros in the txid and pays half as many units per mint. */
    unitsPerMint: 1000,        // wave 1; halves each wave (R = 1000 >> zeros)
    maxMints: 164850,          // R would be 0 from here on
    supply: 20899200,          // sum over all waves; just under 21,000,000, as in Bitcoin
    baseLevel: 80,
    topLevel: 88,              // accepted, no extra credit
    difficulty: {
      model: "zeros",
      /* [last mint of the wave, leading hex zeros required, units per mint] */
      zeroWaves: [ [3150, 0, 1000], [17850, 1, 500], [38850, 2, 250], [64050, 3, 125], [80850, 4, 62],
                   [97650, 5, 31], [114450, 6, 15], [131250, 7, 7], [148050, 8, 3], [164850, 9, 1] ],
      /* Draft A, kept only for the older prototype pages; not in force */
      waves: [ [12000, 1], [18000, 32], [21000, 1024] ],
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
