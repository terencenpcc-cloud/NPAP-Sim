// plans/2027-option-a/contingents.js
// NPAP 2027 — Option A (8 Supporting Contingents = 216 cadets)
// Positions use 1-based major (r, c) + optional sub-tile (sr, sc) in 0..30.
// Anchor points represent the CENTER of each contingent's block.

export const PLAN_META = {
  id: "2027-option-a",
  title: "NPAP 2027 — Option A (8 SCs)",
  year: 2027,
};

// Command positions for this plan (lives in the plan, not the venue template)
export const COMMANDERS = [
  { id: "PC",   label: "PC",   color: "#dc2626", stroke: "#1e3a8a", r: 11, c: 9, sr: 0,  sc: 15 },
  { id: "P2IC", label: "P2IC", color: "#f59e0b", stroke: "#991b1b", r: 10, c: 9, sr: 12, sc: 15 },
];

// Band block positioned below the 4 grass patches (Row 5, Col 9 center)
export const BAND = {
  id: "BAND",
  label: "NPCC BAND",
  color: "#7e22ce",
  stroke: "#581c87",
  r: 5, c: 9, sr: 15, sc: 15,
  widthSub: 82,
  heightSub: 18,
  musicianRows: 3,
  musicianCols: 14,
};

// Cadet formations (gapX / gapY in sub-tiles between cadets)
// Edit rows, cols, or (r, c, sr, sc) anytime to nudge a contingent.
export const CONTINGENTS = [
  // --- SFP 1–4 (Row 7, aligned flush above Row 7 bottom dark-grey bar) ---
  { id: "SFP_1", group: "sfp", label: "SFP 1", rows: 3, cols: 9, gapX: 4, gapY: 4, r: 7, c: 6,  sr: 22, sc: 15, color: "#2563eb", stroke: "#1e40af", marker: true },
  { id: "SFP_2", group: "sfp", label: "SFP 2", rows: 3, cols: 9, gapX: 4, gapY: 4, r: 7, c: 8,  sr: 22, sc: 15, color: "#2563eb", stroke: "#1e40af", marker: true },
  { id: "SFP_3", group: "sfp", label: "SFP 3", rows: 3, cols: 9, gapX: 4, gapY: 4, r: 7, c: 10, sr: 22, sc: 15, color: "#2563eb", stroke: "#1e40af", marker: true },
  { id: "SFP_4", group: "sfp", label: "SFP 4", rows: 3, cols: 9, gapX: 4, gapY: 4, r: 7, c: 12, sr: 22, sc: 15, color: "#2563eb", stroke: "#1e40af", marker: true },

  // --- Supporting Contingents Rear Tier: SC 5–8 (Row 8) ---
  { id: "SC_5", group: "sc", label: "SC 5", rows: 3, cols: 9, gapX: 4, gapY: 4, r: 8, c: 6,  sr: 22, sc: 15, color: "#ea580c", stroke: "#9a3412", marker: true },
  { id: "SC_6", group: "sc", label: "SC 6", rows: 3, cols: 9, gapX: 4, gapY: 4, r: 8, c: 8,  sr: 22, sc: 15, color: "#ea580c", stroke: "#9a3412", marker: true },
  { id: "SC_7", group: "sc", label: "SC 7", rows: 3, cols: 9, gapX: 4, gapY: 4, r: 8, c: 10, sr: 22, sc: 15, color: "#ea580c", stroke: "#9a3412", marker: true },
  { id: "SC_8", group: "sc", label: "SC 8", rows: 3, cols: 9, gapX: 4, gapY: 4, r: 8, c: 12, sr: 22, sc: 15, color: "#ea580c", stroke: "#9a3412", marker: true },

  // --- Supporting Contingents Front Tier: SC 1–4 (Row 9) ---
  { id: "SC_1", group: "sc", label: "SC 1", rows: 3, cols: 9, gapX: 4, gapY: 4, r: 9, c: 6,  sr: 22, sc: 15, color: "#ea580c", stroke: "#9a3412", marker: true },
  { id: "SC_2", group: "sc", label: "SC 2", rows: 3, cols: 9, gapX: 4, gapY: 4, r: 9, c: 8,  sr: 22, sc: 15, color: "#ea580c", stroke: "#9a3412", marker: true },
  { id: "SC_3", group: "sc", label: "SC 3", rows: 3, cols: 9, gapX: 4, gapY: 4, r: 9, c: 10, sr: 22, sc: 15, color: "#ea580c", stroke: "#9a3412", marker: true },
  { id: "SC_4", group: "sc", label: "SC 4", rows: 3, cols: 9, gapX: 4, gapY: 4, r: 9, c: 12, sr: 22, sc: 15, color: "#ea580c", stroke: "#9a3412", marker: true },

  // --- GOH 1, CFP, GOH 2 (Row 10) ---
  // GOH 1 sits immediately left of C9's left divider; GOH 2 sits immediately right of C9's right divider
  { id: "GOH_1", group: "goh", label: "GOH 1", rows: 3, cols: 15, gapX: 3.5, gapY: 4, r: 10, c: 7,  sr: 22, sc: 27, color: "#db2777", stroke: "#9d174d", marker: true },
  { id: "CFP",   group: "goh", label: "CFP",   rows: 2, cols: 4,  gapX: 4.5, gapY: 4, r: 10, c: 9,  sr: 24, sc: 15, color: "#d946ef", stroke: "#86198f", marker: false },
  { id: "GOH_2", group: "goh", label: "GOH 2", rows: 3, cols: 15, gapX: 3.5, gapY: 4, r: 10, c: 11, sr: 22, sc: 3,  color: "#db2777", stroke: "#9d174d", marker: true },
];
