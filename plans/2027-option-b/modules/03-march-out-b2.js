// plans/2027-option-b/modules/03-march-out-b2.js (v1.0)
// Part 1: March Past CC repositioning (Step 1) + CFP/PC/SC movement into March Past layout (Step 2).
// SC 1-6 move at uniform SPEED into R9 C8-C10 with target spacing:
//   - 1 empty grid apart horizontally (targetGapX = 2)
//   - 3 empty grids apart vertically  (targetGapY = 4)
// So each 9x3 SC spans 16 sub-tiles wide (9 cadets) and 8 sub-tiles tall (3 ranks).
// Adjacent contingents have 1 empty grid between them (18 sub-tile center-to-center step).
// Total block width: 4 * 16 + 3 * 2 = 70 sub-tiles, centered around C9 (c: 9, sc: 15).

const SPEED = 16; // consistent with 01-march-in.js
const CC_SPEED_SLOW = 10; // slower pace for SFP & GOH CCs during Drumroll
const R10_CC_Y = { r: 10, sr: 3 }; // 3 grids below horizontal dark-grey bar (updated CC spacing)

// SC final layout anchors (all centered around C9 sc: 15 -> x = 8*30 + 15 = 255)
// Contingent widths: 9 cols * gapX(2) -> 16 sub-tiles wide, 18 sub-tile center spacing:
//   Col 1 (SC 1 / SC 5): center = c: 8,  sc: 18
//   Col 2 (SC 2 / SC 6): center = c: 9,  sc: 6
//   Col 3 (SC 3 / SC 7): center = c: 9,  sc: 24
//   Col 4 (SC 4 / SC 8): center = c: 10, sc: 12
// Bottom row (SC 1-3): bottom cadet sits 1 grid above R9/R10 dark-grey bar (r: 9, sr: 29) -> center sr: 25
// Top row    (SC 4-6): sits 3 empty grids above bottom row's top cadet (sr: 21 - 4 = 17) -> center sr: 13
const SC_TARGET = {
  SC_1: { r: 9, c: 8,  sr: 25, sc: 27 },
  SC_2: { r: 9, c: 9,  sr: 25, sc: 15 },
  SC_3: { r: 9, c: 10, sr: 25, sc: 3  },
  SC_4: { r: 9, c: 8,  sr: 13, sc: 27 },
  SC_5: { r: 9, c: 9,  sr: 13, sc: 15 },
  SC_6: { r: 9, c: 10, sr: 13, sc: 3  },
};

// SC CC target X positions along R10 sr: 2 (evenly spaced across the 4 contingents, 1-8 left to right)
const SC_CC_POS = {
  SC_1: { ...R10_CC_Y, c: 8,  sc: 25 }, // x = 235
  SC_2: { ...R10_CC_Y, c: 9,  sc: 3  }, // x = 243
  SC_3: { ...R10_CC_Y, c: 9,  sc: 11 }, // x = 251
  SC_4: { ...R10_CC_Y, c: 9,  sc: 19 }, // x = 259
  SC_5: { ...R10_CC_Y, c: 9,  sc: 27 }, // x = 267
  SC_6: { ...R10_CC_Y, c: 10, sc: 5  }, // x = 275
};

// CFP math (4x2, gapX=3, gapY=3): halfW = 4.5, halfH = 1.5
// Rotated 90° CW: vertical midpoint (and P2IC's exact Y) = anchor.sr + 6
const CFP_WHEEL_SPOT = { r: 11, c: 9, sr: 7.5,  sc: 5.5 };
const CFP_R11_LEFT   = { r: 11, c: 7, sr: 7.5,  sc: 5.5 };
const CFP_FINAL_LEFT = { r: 10, c: 7, sr: 19.5, sc: 5.5 };

// PC waypoints: West along R11 to R11C6 (2 grids left of C6/C7 bar), then straight North to sr: 25.5
const PC_R11_LEFT    = { r: 11, c: 6, sr: 29,   sc: 27 };
const PC_FINAL_LEFT  = { r: 10, c: 6, sr: 25.5, sc: 27 };

// Blue umbrella cadets [row, col] (0-indexed: row 0=top..2=bottom, col 0=left..8=right)
// They appear blue from the start of March Out and move with their contingents to form "NPCC".
const SC_BLUE_UMBRELLAS = {};

// Shared March-Past Track (PC, CFP + P2IC, GOH 1, GOH 2)
// Corners:
//   1. Start (post-Step 2 line, facing West toward Blk 11)
//   2. R10 C4 (1st Left Wheel: West -> South; 1 grid west of C4 east dark-grey bar = sc: 28)
//   3. R12 C4 (2nd Left Wheel: South -> East; 1 grid north of R12 south dark-grey bar = sr: 28)
//   4. R12 C14 (3rd Wheel: East -> South into FUP 2)
//   5. FUP 2 exit below R12 C14
const MP_TURN_SPAN = 2.4;

// PC, CFP, and P2IC track — final pivot shifted left to C13, ending at FUP 2 Entry
const MP_CORNERS = [
  { r: 10, c: 6,  sr: 29, sc: 27 }, // start anchor (flat Westward from Step 2)
  { r: 10, c: 4,  sr: 29, sc: 29 }, // 1st wheel pivot: R10 C4 (+1 East, flush to dark-grey bar)
  { r: 12, c: 4,  sr: 20, sc: 29 }, // 2nd wheel pivot: R12 C4 (PC/CFP/P2IC spot on)
  { r: 12, c: 13, sr: 20, sc: 15 }, // 3rd wheel pivot: R12 C13 (Right Wheel South to FUP 2 Entry)
  { r: 13, c: 13, sr: 28, sc: 15 }, // FUP 2 Entry (C13)
];

// GOH 1 & GOH 2 track: 2nd wheel pivot at sr: 23 (flush above dark-grey tile),
// final pivot shifted left to C13, ending at FUP 2 Entry
const MP_CORNERS_GOH = [
  { r: 10, c: 6,  sr: 29, sc: 27 },
  { r: 10, c: 4,  sr: 29, sc: 29 },
  { r: 12, c: 4,  sr: 23, sc: 29 }, // flush above dark-grey bar
  { r: 12, c: 13, sr: 23, sc: 15 }, // matched East lane into C13 3rd wheel
  { r: 13, c: 13, sr: 28, sc: 15 }, // FUP 2 Entry (C13)
];

// Spacing (16 cols * gap 3 = 45 sub-tiles deep per GOH contingent):
//   - PC (0), CFP (4), P2IC (10) stay locked together on the middle path.
//   - GOH_1 starts at 18 and ramps smoothly to 40 (30 sub-tiles behind P2IC at 10).
//   - GOH_2 starts at 92 (matches its post-Step-2 position so it doesn't teleport West)
//     and ramps smoothly to 115 (115 - (40 + 45) = 30 sub-tiles = full 1 major grid behind GOH_1).
//   - After rampEndS (110), GOH_1 and GOH_2 march at PC's exact speed.
const MP_OFFSETS = {
  PC:    { leadOffset: 0,   outerOffset: 4.5, rightPivotOffset: 9 },
  CFP:   { leadOffset: 4,   outerOffset: 0,   colsAlong: 2, rowsAcross: 4, rankGap: 3, fileGap: 3, rightPivotOffset: 9 },
  P2IC:  { leadOffset: 10,  outerOffset: 4.5, rightPivotOffset: 9 },
  GOH_1: { startLeadOffset: 18, leadOffset: 40,  rampStartS: 0, rampEndS: 110, outerOffset: 0, rankGap: 3, fileGap: 3, rightPivotOffset: 6 },
  GOH_2: { startLeadOffset: 92, leadOffset: 115, rampStartS: 0, rampEndS: 110, outerOffset: 0, rankGap: 3, fileGap: 3, rightPivotOffset: 6 },
};

function makeMarchPastActions(startS, endS) {
  return [
    { unit: "PC",    type: "marchPastTrack", corners: MP_CORNERS,     turnSpan: MP_TURN_SPAN, startS, endS, speed: SPEED, ...MP_OFFSETS.PC },
    { unit: "CFP",   type: "marchPastTrack", corners: MP_CORNERS,     turnSpan: MP_TURN_SPAN, startS, endS, speed: SPEED, ...MP_OFFSETS.CFP },
    { unit: "P2IC",  type: "marchPastTrack", corners: MP_CORNERS,     turnSpan: MP_TURN_SPAN, startS, endS, speed: SPEED, ...MP_OFFSETS.P2IC },
    { unit: "GOH_1", type: "marchPastTrack", corners: MP_CORNERS_GOH, turnSpan: MP_TURN_SPAN, startS, endS, speed: SPEED, ...MP_OFFSETS.GOH_1 },
    { unit: "GOH_2", type: "marchPastTrack", corners: MP_CORNERS_GOH, turnSpan: MP_TURN_SPAN, startS, endS, speed: SPEED, ...MP_OFFSETS.GOH_2 },
  ];
}

// SFP 1-4 March Past track: first wheel at R7 C4, then South down C4 -> R12 C4 -> R12 C13 -> FUP 2 Entry
const MP_CORNERS_SFP = [
  { r: 7,  c: 6,  sr: 29, sc: 27 }, // start anchor (flat Westward along R7)
  { r: 7,  c: 4,  sr: 29, sc: 29 }, // 1st wheel pivot: R7 C4 (flush to dark-grey bar)
  { r: 12, c: 4,  sr: 23, sc: 29 }, // 2nd wheel pivot: R12 C4 (same lane as GOH)
  { r: 12, c: 13, sr: 23, sc: 15 }, // 3rd wheel pivot: R12 C13 (Right Wheel South to FUP 2 Entry)
  { r: 13, c: 13, sr: 28, sc: 15 }, // FUP 2 Entry (C13)
];

const MP_OFFSETS_SFP = {
  SFP_1: { leadOffset: 0,   outerOffset: 0, rankGap: 3, fileGap: 3, rightPivotOffset: 6, hasLeadingCC: true, ccLeadGap: 4 },
  SFP_2: { leadOffset: 54,  outerOffset: 0, rankGap: 3, fileGap: 3, rightPivotOffset: 6, hasLeadingCC: true, ccLeadGap: 4 },
  SFP_3: { leadOffset: 108, outerOffset: 0, rankGap: 3, fileGap: 3, rightPivotOffset: 6, hasLeadingCC: true, ccLeadGap: 4 },
  SFP_4: { leadOffset: 162, outerOffset: 0, rankGap: 3, fileGap: 3, rightPivotOffset: 6, hasLeadingCC: true, ccLeadGap: 4 },
};

function makeSFPMarchPastActions(startS, endS) {
  return [
    { unit: "SFP_1", type: "marchPastTrack", corners: MP_CORNERS_SFP, turnSpan: MP_TURN_SPAN, startS, endS, speed: SPEED, ...MP_OFFSETS_SFP.SFP_1 },
    { unit: "SFP_2", type: "marchPastTrack", corners: MP_CORNERS_SFP, turnSpan: MP_TURN_SPAN, startS, endS, speed: SPEED, ...MP_OFFSETS_SFP.SFP_2 },
    { unit: "SFP_3", type: "marchPastTrack", corners: MP_CORNERS_SFP, turnSpan: MP_TURN_SPAN, startS, endS, speed: SPEED, ...MP_OFFSETS_SFP.SFP_3 },
    { unit: "SFP_4", type: "marchPastTrack", corners: MP_CORNERS_SFP, turnSpan: MP_TURN_SPAN, startS, endS, speed: SPEED, ...MP_OFFSETS_SFP.SFP_4 },
  ];
}

// === SC MARCH OUT (OPTION A-2 — v2.23 HOME RUN) ===
// All SCs start at morphed spacing (gapX: 2, gapY: 4) and immediately morph back to
// 2 empty grids between cadets (gapX: 3, gapY: 3) over the first 40 sub-tiles (~2.5s).
//   - At gapX: 3 (9 cols), contingent depth = 8 * 3 = 24 sub-tiles.
//   - 1 major grid spacing (30 sub-tiles) between consecutive contingents => 54 sub-tile step (24 + 30).
//   - Target middle row outerOffset at gapY: 3 => (3 - 1) / 2 * 3 = 3.
//   - Target leading CC: 3 empty grids ahead of front column => leadOffset - 4.
//   - Gap opening finishes by SC_RAMP_END = 170 (after wheeling South at C4, before 2nd wheel at R12).
//   - 2nd wheel pivot set to sr: 23 (bottom row 1 grid above R12 south dark-grey bar).
const MP_CORNERS_SC_BTM = [
  { r: 9,  c: 8,  sr: 29, sc: 19 }, // SC_1 lead column start (x = 220)
  { r: 9,  c: 4,  sr: 29, sc: 29 }, // 1st Left Wheel at C4 (flush to dark-grey bar)
  { r: 12, c: 4,  sr: 23, sc: 29 }, // 2nd Left Wheel at R12 C4 (bottom row 1 grid above dark-grey tile)
  { r: 12, c: 13, sr: 23, sc: 15 }, // 3rd Right Wheel at R12 C13 into FUP 2
  { r: 13, c: 13, sr: 28, sc: 15 }, // FUP 2 Entry (C13)
];

const MP_CORNERS_SC_TOP = [
  { r: 9,  c: 8,  sr: 17, sc: 19 }, // SC_5 lead column start (x = 220, top row bottom rank sr: 17)
  { r: 9,  c: 4,  sr: 17, sc: 29 }, // 1st Left Wheel at C4
  { r: 12, c: 4,  sr: 23, sc: 29 }, // 2nd Left Wheel at R12 C4 (bottom row 1 grid above dark-grey tile)
  { r: 12, c: 13, sr: 23, sc: 15 }, // 3rd Right Wheel at R12 C13 into FUP 2
  { r: 13, c: 13, sr: 28, sc: 15 }, // FUP 2 Entry (C13)
];

const SC_RAMP_END = 170; // finishes spacing & CC lead alignment after C4 wheel, before 2nd wheel at R12
const SC_GAP_MORPH = { startRankGap: 2, rankGap: 3, startFileGap: 4, fileGap: 3, gapRampStartS: 0, gapRampEndS: 40 };

const MP_OFFSETS_SC_G1 = {
  SC_1: { startLeadOffset: 0,  leadOffset: 0,   rampStartS: 0, rampEndS: SC_RAMP_END, ccStartLeadOffset: -6,  ccTargetLeadOffset: -4,  ccStartOuterOffset: -4, ccOuterOffset: 3, ccRampStartS: 0, ccRampEndS: 75,          ccOuterRampStartS: 20, ccOuterRampEndS: 75,          ...SC_GAP_MORPH },
  SC_2: { startLeadOffset: 18, leadOffset: 54,  rampStartS: 0, rampEndS: SC_RAMP_END, ccStartLeadOffset: -14, ccTargetLeadOffset: 50,  ccStartOuterOffset: -4, ccOuterOffset: 3, ccRampStartS: 0, ccRampEndS: SC_RAMP_END, ccOuterRampStartS: 30, ccOuterRampEndS: 120,         ...SC_GAP_MORPH },
  SC_3: { startLeadOffset: 36, leadOffset: 108, rampStartS: 0, rampEndS: SC_RAMP_END, ccStartLeadOffset: -22, ccTargetLeadOffset: 104, ccStartOuterOffset: -4, ccOuterOffset: 3, ccRampStartS: 0, ccRampEndS: SC_RAMP_END, ccOuterRampStartS: 50, ccOuterRampEndS: 150,         ...SC_GAP_MORPH },
};

const SC_CC_MID = {
  SC_4: { ...R10_CC_Y, c: 9, sc: 5  }, // x = 245 (259 - 14)
  SC_5: { ...R10_CC_Y, c: 9, sc: 13 }, // x = 253 (267 - 14)
  SC_6: { ...R10_CC_Y, c: 9, sc: 21 }, // x = 261 (275 - 14)
};
const SC_CC_PRESLIDE = {
  SC_4: { ...R10_CC_Y, c: 8, sc: 19 }, // x = 229 (ccStartLeadOffset = 0)
  SC_5: { ...R10_CC_Y, c: 8, sc: 27 }, // x = 237 (ccStartLeadOffset = 8)
  SC_6: { ...R10_CC_Y, c: 9, sc: 5  }, // x = 245 (ccStartLeadOffset = 16)
};
const CC_PRESLIDE_SPEED = 2.07;

const MP_OFFSETS_SC_G2 = {
  SC_4: { startLeadOffset: 0,  leadOffset: 0,   rampStartS: 0, rampEndS: SC_RAMP_END, ccStartLeadOffset: 0,  ccTargetLeadOffset: -4,  ccStartOuterOffset: -16, ccOuterOffset: 3, ccRampStartS: 0, ccRampEndS: 32,          ccOuterRampStartS: 0, ccOuterRampEndS: 56,  ...SC_GAP_MORPH },
  SC_5: { startLeadOffset: 18, leadOffset: 54,  rampStartS: 0, rampEndS: SC_RAMP_END, ccStartLeadOffset: 8,  ccTargetLeadOffset: 50,  ccStartOuterOffset: -16, ccOuterOffset: 3, ccRampStartS: 0, ccRampEndS: SC_RAMP_END, ccOuterRampStartS: 0, ccOuterRampEndS: 115, ...SC_GAP_MORPH },
  SC_6: { startLeadOffset: 36, leadOffset: 108, rampStartS: 0, rampEndS: SC_RAMP_END, ccStartLeadOffset: 16, ccTargetLeadOffset: 104, ccStartOuterOffset: -16, ccOuterOffset: 3, ccRampStartS: 0, ccRampEndS: SC_RAMP_END, ccOuterRampStartS: 0, ccOuterRampEndS: 115, ...SC_GAP_MORPH },
};

function makeSCG1Actions(startS, endS, delay = 0) {
  return Object.entries(MP_OFFSETS_SC_G1).map(([unit, cfg]) => ({
    unit, type: "marchPastTrack", corners: MP_CORNERS_SC_BTM, turnSpan: MP_TURN_SPAN, startS, endS, speed: SPEED, delay, ...cfg,
  }));
}

function makeSCG2Actions(startS, endS, delay = 0) {
  return Object.entries(MP_OFFSETS_SC_G2).map(([unit, cfg]) => ({
    unit, type: "marchPastTrack", corners: MP_CORNERS_SC_TOP, turnSpan: MP_TURN_SPAN, startS, endS, speed: SPEED, delay, ...cfg,
  }));
}

export default {
  title: "03 March Out (Option B-2 — 6 SCs to FUP 2)",
  startHidden: false,
  blueCadets: SC_BLUE_UMBRELLAS,
  steps: [
    {
      label: "1. Drumroll — CCs reposition; CFP wheels while marching down to Blk 11",
      cue: "Drumroll",
      duration: 8,
      actions: [
        // SFP CCs: march left in own row to 3 grids past leftmost cadet, then North to middle row
        { unit: "SFP_1", type: "multiMarch", ccIndex: 0, speed: CC_SPEED_SLOW, path: ["ccStart", "ccLeftRow", "ccLeftMid"] },
        { unit: "SFP_2", type: "multiMarch", ccIndex: 0, speed: CC_SPEED_SLOW, path: ["ccStart", "ccLeftRow", "ccLeftMid"] },
        { unit: "SFP_3", type: "multiMarch", ccIndex: 0, speed: CC_SPEED_SLOW, path: ["ccStart", "ccLeftRow", "ccLeftMid"] },
        { unit: "SFP_4", type: "multiMarch", ccIndex: 0, speed: CC_SPEED_SLOW, path: ["ccStart", "ccLeftRow", "ccLeftMid"] },

        // GOH CCs: march left/right in own row to 3 grids past outer column, then North to middle row
        { unit: "GOH_1", type: "multiMarch", ccIndex: 0, speed: CC_SPEED_SLOW, path: ["ccStart", "ccLeftRow",  "ccLeftMid"] },
        { unit: "GOH_1", type: "multiMarch", ccIndex: 1, speed: CC_SPEED_SLOW, path: ["ccStart", "ccRightRow", "ccRightMid"] },
        { unit: "GOH_2", type: "multiMarch", ccIndex: 0, speed: CC_SPEED_SLOW, path: ["ccStart", "ccLeftRow",  "ccLeftMid"] },
        { unit: "GOH_2", type: "multiMarch", ccIndex: 1, speed: CC_SPEED_SLOW, path: ["ccStart", "ccRightRow", "ccRightMid"] },

        // SC 1-3 CCs -> straight to R10 line below SC 1-3
        { unit: "SC_1", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", SC_CC_POS.SC_1] },
        { unit: "SC_2", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", SC_CC_POS.SC_2] },
        { unit: "SC_3", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", SC_CC_POS.SC_3] },

        // SC 4-6 CCs -> cut down between SC 1-3 to R10 line
        { unit: "SC_4", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", { r: 9, c: 8,  sr: 2, sc: 25 }, { ...R10_CC_Y, c: 8,  sc: 25 }, SC_CC_POS.SC_4] },
        { unit: "SC_5", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", { r: 9, c: 9,  sr: 2, sc: 27 }, { ...R10_CC_Y, c: 9,  sc: 27 }, SC_CC_POS.SC_5] },
        { unit: "SC_6", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", { r: 9, c: 11, sr: 2, sc: 10 }, { ...R10_CC_Y, c: 11, sc: 10 }, SC_CC_POS.SC_6] },

        // CFP + P2IC wheel 90° CW simultaneously while moving to pivot spot (PC holds until Step 2)
        { unit: "CFP",  type: "cfpExitWheel", from: "CFP", to: CFP_WHEEL_SPOT, delay: 0, duration: 3.2 },
        { unit: "P2IC", type: "cfpExitWheel", from: "CFP", to: CFP_WHEEL_SPOT, delay: 0, duration: 3.2, behindDist: 3 },
      ],
    },
    {
      label: "2. Double Beat — CFP + P2IC, PC, and SCs form up in R9/R10 C8-C10",
      cue: "Double Beat",
      duration: 10,
      actions: [
        // SC 1-6 move together at uniform speed while morphing spacing (gapX: 2, gapY: 4)
        { unit: "SC_1", type: "scMorphMarch", from: "SC_1", to: SC_TARGET.SC_1, speed: SPEED, targetGapX: 2, targetGapY: 4 },
        { unit: "SC_2", type: "scMorphMarch", from: "SC_2", to: SC_TARGET.SC_2, speed: SPEED, targetGapX: 2, targetGapY: 4 },
        { unit: "SC_3", type: "scMorphMarch", from: "SC_3", to: SC_TARGET.SC_3, speed: SPEED, targetGapX: 2, targetGapY: 4 },
        { unit: "SC_4", type: "scMorphMarch", from: "SC_4", to: SC_TARGET.SC_4, speed: SPEED, targetGapX: 2, targetGapY: 4 },
        { unit: "SC_5", type: "scMorphMarch", from: "SC_5", to: SC_TARGET.SC_5, speed: SPEED, targetGapX: 2, targetGapY: 4 },
        { unit: "SC_6", type: "scMorphMarch", from: "SC_6", to: SC_TARGET.SC_6, speed: SPEED, targetGapX: 2, targetGapY: 4 },

        // CFP + P2IC locked in pivoted 4x2 West-facing formation -> West then North at R11C7
        { unit: "CFP",  type: "cfpMultiMarch", speed: SPEED, path: [CFP_WHEEL_SPOT, CFP_R11_LEFT, CFP_FINAL_LEFT] },
        { unit: "P2IC", type: "cfpMultiMarch", speed: SPEED, path: [CFP_WHEEL_SPOT, CFP_R11_LEFT, CFP_FINAL_LEFT], behindDist: 3 },

        // PC goes left along R11 to R11C6 (2 grids left of C6/C7 bar), then straight North to sr: 25.5
        { unit: "PC",   type: "multiMarch",    speed: SPEED, path: ["PC", PC_R11_LEFT, PC_FINAL_LEFT] },
      ],
    },
    {
      label: "3. March Past — West to R10 C4, Left Wheel South along C4, Left Wheel East onto R12",
      cue: "Slow/Quick March",
      duration: 12,
      actions: makeMarchPastActions(0, 190),
    },
    {
      label: "4. Saluting Base Pass — GOH East past Dais; SFP steps off as GOH 2 clears C5",
      cue: "Eyes Right / SFP Step Off",
      duration: 12,
      actions: [
        ...makeMarchPastActions(190, 380),
        ...makeSFPMarchPastActions(0, 190),
      ],
    },
    {
      label: "5. Final Wheel / SC Step Off (B-2) — SC 1-3 steps off as SFP 4 reaches R10C4",
      cue: "Eyes Front / SC 1-3 Off",
      duration: 16,
      actions: [
        ...makeMarchPastActions(380, 620),
        ...makeSFPMarchPastActions(190, 430),
        // SFP_4 last row hits R10C4 (sr: 29) at ~9.3s into Step 5 -> ~107 sub-tiles in remaining 6.7s
        ...makeSCG1Actions(0, 107, 9.3),
        // SC 4-6 CCs step off Westward TOGETHER with SC 1-3 CCs at 9.3s (slow slide to SC_CC_MID)
        { unit: "SC_4", type: "multiMarch", ccIndex: 0, speed: CC_PRESLIDE_SPEED, delay: 9.3, path: [SC_CC_POS.SC_4, SC_CC_MID.SC_4] },
        { unit: "SC_5", type: "multiMarch", ccIndex: 0, speed: CC_PRESLIDE_SPEED, delay: 9.3, path: [SC_CC_POS.SC_5, SC_CC_MID.SC_5] },
        { unit: "SC_6", type: "multiMarch", ccIndex: 0, speed: CC_PRESLIDE_SPEED, delay: 9.3, path: [SC_CC_POS.SC_6, SC_CC_MID.SC_6] },
      ],
    },
    {
      label: "6. SFP Finish / SC Pass (B-2) — SC 4-6 CCs pre-slide West, then SC 4-6 steps off",
      cue: "SFP Finish / SC 4-6 Off",
      duration: 18,
      actions: [
        ...makeSFPMarchPastActions(430, 720),
        // SC 1-3 continues 107 -> 395 (18s * 16 = 288 sub-tiles)
        ...makeSCG1Actions(107, 395),
        // SC 4-6 CCs slowly slide 1 major grid West along R10 sr: 3 while SC 4 clears ahead (0 -> 7.8s)
        { unit: "SC_4", type: "multiMarch", ccIndex: 0, speed: CC_PRESLIDE_SPEED, path: [SC_CC_MID.SC_4, SC_CC_PRESLIDE.SC_4] },
        { unit: "SC_5", type: "multiMarch", ccIndex: 0, speed: CC_PRESLIDE_SPEED, path: [SC_CC_MID.SC_5, SC_CC_PRESLIDE.SC_5] },
        { unit: "SC_6", type: "multiMarch", ccIndex: 0, speed: CC_PRESLIDE_SPEED, path: [SC_CC_MID.SC_6, SC_CC_PRESLIDE.SC_6] },
        // SC 4-6 step off at 7.8s and hand off seamlessly from SC_CC_PRESLIDE -> leading middle row before C4
        ...makeSCG2Actions(0, 163, 7.8),
      ],
    },
    {
      label: "7. SC March Out (Option B-2) — SC 1-6 finish R12 pass and wheel South at C13 into FUP 2",
      cue: "SC Option B-2 — To FUP 2",
      duration: 42,
      actions: [
        ...makeSCG1Actions(395, 820),
        ...makeSCG2Actions(163, 820),
      ],
    },
  ],
};
