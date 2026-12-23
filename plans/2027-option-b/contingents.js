// plans/2027-option-b/contingents.js (v1.1)
// NPAP 2027 — Option B (6 Supporting Contingents = 198 cadets)
// Positions use 1-based major (r, c) + sub-tile (sr, sc) in 0..30.
// Horizontal dark-grey bars sit at sr = 30, so front row flush above the bar is sr = 29.

export const PLAN_META = {
  id: "2027-option-b",
  title: "NPAP 2027 — Option B (6 SCs)",
  year: 2027,
};

// Command positions for this plan
export const COMMANDERS = [
  { id: "PC",   label: "PC",   color: "#dc2626", stroke: "#1e3a8a", r: 11, c: 9, sr: 29, sc: 15 },
  { id: "P2IC", label: "P2IC", color: "#f59e0b", stroke: "#991b1b", r: 10, c: 9, sr: 23, sc: 15 },
];

// Band block positioned below the 4 grass patches (Row 5, Col 9 center)
export const BAND = {
  id: "BAND",
  label: "NPCC BAND",
  color: "#7e22ce",
  stroke: "#581c87",
  r: 5, c: 9, sr: 20, sc: 15,
  widthSub: 50,
  heightSub: 18,
  musicianRows: 3,
  musicianCols: 14,
};

// Cadet formations (gapX: 3 = 2 empty sub-tiles between cadets; gapY: 3 = 2 empty row)
// For 3-row blocks (halfH = 3 at gapY = 3): sr = 26 puts rows on 23, 26, 29 (1st grid above dark-grey bar at 30).
// markerOffsetY: 4 gives 3 empty grids between the bottom rank and the CC marker (5 for GOH = 4 empty grids).
export const CONTINGENTS = [
  // --- SFP 1–4 (Row 7) | 15-grid gap centered on Col 9 ---
  { id: "SFP_1", group: "sfp", label: "SFP 1", rows: 3, cols: 11, gapX: 3, gapY: 3, r: 7, c: 7,  sr: 26, sc: 9,    color: "#2563eb", stroke: "#1e40af", markers: [5],         markerOffsetY: 4 },
  { id: "SFP_2", group: "sfp", label: "SFP 2", rows: 3, cols: 10, gapX: 3, gapY: 3, r: 7, c: 8,  sr: 26, sc: 23.5, color: "#2563eb", stroke: "#1e40af", markers: [4 + 1 / 3], markerOffsetY: 4 },
  { id: "SFP_3", group: "sfp", label: "SFP 3", rows: 3, cols: 10, gapX: 3, gapY: 3, r: 7, c: 10, sr: 26, sc: 6.5,  color: "#2563eb", stroke: "#1e40af", markers: [5 - 1 / 3], markerOffsetY: 4 },
  { id: "SFP_4", group: "sfp", label: "SFP 4", rows: 3, cols: 10, gapX: 3, gapY: 3, r: 7, c: 11, sr: 26, sc: 19.5, color: "#2563eb", stroke: "#1e40af", markers: [5 - 1 / 3], markerOffsetY: 4 },

  // --- Supporting Contingents Rear Tier: SC 4–6 (Row 8) | 11 cols (30 wide), 15 empty sub-tiles gap (step = 46) ---
  { id: "SC_4", group: "sc", label: "SC 4", rows: 3, cols: 11, gapX: 3, gapY: 3, r: 8, c: 7,  sr: 26, sc: 29, color: "#ea580c", stroke: "#9a3412", marker: true, markerOffsetY: 4 },
  { id: "SC_5", group: "sc", label: "SC 5", rows: 3, cols: 11, gapX: 3, gapY: 3, r: 8, c: 9,  sr: 26, sc: 15, color: "#ea580c", stroke: "#9a3412", marker: true, markerOffsetY: 4 },
  { id: "SC_6", group: "sc", label: "SC 6", rows: 3, cols: 11, gapX: 3, gapY: 3, r: 8, c: 11, sr: 26, sc: 1,  color: "#ea580c", stroke: "#9a3412", marker: true, markerOffsetY: 4 },

  // --- Supporting Contingents Front Tier: SC 1–3 (Row 9) | 11 cols (30 wide), 15 empty sub-tiles gap (step = 46) ---
  { id: "SC_1", group: "sc", label: "SC 1", rows: 3, cols: 11, gapX: 3, gapY: 3, r: 9, c: 7,  sr: 26, sc: 29, color: "#ea580c", stroke: "#9a3412", marker: true, markerOffsetY: 4 },
  { id: "SC_2", group: "sc", label: "SC 2", rows: 3, cols: 11, gapX: 3, gapY: 3, r: 9, c: 9,  sr: 26, sc: 15, color: "#ea580c", stroke: "#9a3412", marker: true, markerOffsetY: 4 },
  { id: "SC_3", group: "sc", label: "SC 3", rows: 3, cols: 11, gapX: 3, gapY: 3, r: 9, c: 11, sr: 26, sc: 1,  color: "#ea580c", stroke: "#9a3412", marker: true, markerOffsetY: 4 },

  // --- GOH 1, CFP, GOH 2 (Row 10) ---
  { id: "GOH_1", group: "goh", label: "GOH 1", rows: 3, cols: 15, gapX: 3, gapY: 3, r: 10, c: 8,  sr: 26, sc: 8,  color: "#db2777", stroke: "#9d174d", markers: [2, 12], markerOffsetY: 5 },
  { id: "CFP",   group: "goh", label: "CFP",   rows: 2, cols: 4,  gapX: 3, gapY: 3, r: 10, c: 9,  sr: 27.5, sc: 15, color: "#d946ef", stroke: "#86198f", marker: false },
  { id: "GOH_2", group: "goh", label: "GOH 2", rows: 3, cols: 15, gapX: 3, gapY: 3, r: 10, c: 10, sr: 26, sc: 22, color: "#db2777", stroke: "#9d174d", markers: [2, 12], markerOffsetY: 5 },
];
