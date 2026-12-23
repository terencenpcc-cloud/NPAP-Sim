// plans/2027-option-a/modules/03-march-out.js (v2.33)
// Part 1: March Past CC repositioning (Step 1) + CFP/PC/SC movement into March Past layout (Step 2).
// SC 1-8 move at uniform SPEED into R9 C8-C10 with target spacing:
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
// Bottom row (SC 1-4): bottom cadet sits 1 grid above R9/R10 dark-grey bar (r: 9, sr: 29) -> center sr: 25
// Top row    (SC 5-8): sits 3 empty grids above bottom row's top cadet (sr: 21 - 4 = 17) -> center sr: 13
const SC_TARGET = {
  SC_1: { r: 9, c: 8,  sr: 25, sc: 18 },
  SC_2: { r: 9, c: 9,  sr: 25, sc: 6  },
  SC_3: { r: 9, c: 9,  sr: 25, sc: 24 },
  SC_4: { r: 9, c: 10, sr: 25, sc: 12 },
  SC_5: { r: 9, c: 8,  sr: 13, sc: 18 },
  SC_6: { r: 9, c: 9,  sr: 13, sc: 6  },
  SC_7: { r: 9, c: 9,  sr: 13, sc: 24 },
  SC_8: { r: 9, c: 10, sr: 13, sc: 12 },
};

// SC CC target X positions along R10 sr: 2 (evenly spaced across the 4 contingents, 1-8 left to right)
const SC_CC_POS = {
  SC_1: { ...R10_CC_Y, c: 8,  sc: 17 }, // +2 inwards (right), keeps 8-grid gap to SC_2
  SC_2: { ...R10_CC_Y, c: 8,  sc: 25 }, // +2 inwards (right)
  SC_3: { ...R10_CC_Y, c: 9,  sc: 3  },
  SC_4: { ...R10_CC_Y, c: 9,  sc: 11 },
  SC_5: { ...R10_CC_Y, c: 9,  sc: 19 },
  SC_6: { ...R10_CC_Y, c: 9,  sc: 27 },
  SC_7: { ...R10_CC_Y, c: 10, sc: 5  }, // -1 inwards (left), keeps 8-grid gap to SC_8
  SC_8: { ...R10_CC_Y, c: 10, sc: 13 }, // -1 inwards (left)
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
const SC_BLUE_UMBRELLAS = {
  // Top row (forms top half of N, P, C, C)
  SC_5: [[0, 2], [0, 7], [1, 2], [1, 3], [1, 7], [2, 2], [2, 4], [2, 7]],
  SC_6: [[0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 2], [1, 6], [2, 2], [2, 3], [2, 4], [2, 5], [2, 6]],
  SC_7: [[0, 2], [0, 3], [0, 4], [0, 5], [1, 1], [1, 7], [2, 1]],
  SC_8: [[0, 2], [0, 3], [0, 4], [0, 5], [1, 1], [1, 7], [2, 1]],

  // Bottom row (forms bottom half of N, P, C, C)
  SC_1: [[0, 2], [0, 5], [0, 7], [1, 2], [1, 6], [1, 7], [2, 2], [2, 7]],
  SC_2: [[0, 2], [1, 2], [2, 2]],
  SC_3: [[0, 1], [1, 1], [1, 7], [2, 2], [2, 3], [2, 4], [2, 5]],
  SC_4: [[0, 1], [1, 1], [1, 7], [2, 2], [2, 3], [2, 4], [2, 5]],
};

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

// === SC MARCH OUT (OPTION 1 — WEST TO C4, THEN STRAIGHT SOUTH INTO FUP 1) ===
// All SCs are 9 cols x 3 ranks with morphed spacing (gapX = 2, gapY = 4).
// 5th guy (middle column, colIdx = 4) sits at +8 sub-tiles behind each contingent's lead (colIdx = 0).
// Track starts at SC_1's leading column (x = 228 - 8 = 220 -> c: 8, sc: 10), bottom rank at R9 sr: 29.
//
// Group 1 (SC 1-4): Move out simultaneously with their CCs.
//   CCs start at R10 sr: 2 (outerOffset: -3, i.e. 3 grids south of bottom rank when heading West):
//     - SC_1 CC starts 1 sub-tile ahead  of 5th guy -> slows slightly to align
//     - SC_2 CC starts 11 sub-tiles ahead of 5th guy -> slows more
//     - SC_3 CC starts 21 sub-tiles ahead of 5th guy -> slows even more
//     - SC_4 CC starts 31 sub-tiles ahead of 5th guy -> slows slowest
//   Once aligned at rampEndS (100), each CC locks to the 5th guy at exact SPEED.
const MP_CORNERS_SC_BTM = [
  { r: 9,  c: 8, sr: 29, sc: 10 }, // SC_1 lead column start (x = 220)
  { r: 9,  c: 4, sr: 29, sc: 29 }, // 1st Left Wheel at C4 (flush to dark-grey bar, same as GOH/SFP)
  { r: 13, c: 4, sr: 29, sc: 29 }, // straight South into FUP 1
];

// Group 2 (SC 5-8): Same C4 left-wheel path, starting at SC_5's row (R9 sr: 17).
//   Starts once SC_4's rightmost column reaches C7 (~5.0s delay), keeping ~1 big grid gap behind SC_4.
//   CCs start behind their contingents (reverse of SC 1-4):
//     - SC_5 CC starts 31 sub-tiles behind 5th guy -> speeds up most
//     - SC_6 CC starts 21 sub-tiles behind 5th guy -> speeds up less
//     - SC_7 CC starts 11 sub-tiles behind 5th guy -> speeds up slightly
//     - SC_8 CC starts 1 sub-tile behind   5th guy -> speeds up barely
const MP_CORNERS_SC_TOP = [
  { r: 9,  c: 8, sr: 17, sc: 10 }, // SC_5 lead column start (x = 220, top row bottom rank sr: 17)
  { r: 9,  c: 4, sr: 17, sc: 29 }, // 1st Left Wheel at C4
  { r: 13, c: 4, sr: 29, sc: 29 }, // straight South into FUP 1
];

const SC_RAMP_END = 90; // finishes aligning & rising North BEFORE reaching the C4 pivot (~101)

const MP_OFFSETS_SC_G1 = {
  SC_1: { leadOffset: 0,  ccStartLeadOffset: 7,  ccTargetLeadOffset: 8,  ccOuterOffset: -4, ccRampStartS: 0, ccRampEndS: SC_RAMP_END, rankGap: 2, fileGap: 4 },
  SC_2: { leadOffset: 18, ccStartLeadOffset: 15, ccTargetLeadOffset: 26, ccOuterOffset: -4, ccRampStartS: 0, ccRampEndS: SC_RAMP_END, rankGap: 2, fileGap: 4 },
  SC_3: { leadOffset: 36, ccStartLeadOffset: 23, ccTargetLeadOffset: 44, ccOuterOffset: -4, ccRampStartS: 0, ccRampEndS: SC_RAMP_END, rankGap: 2, fileGap: 4 },
  SC_4: { leadOffset: 54, ccStartLeadOffset: 31, ccTargetLeadOffset: 62, ccOuterOffset: -4, ccRampStartS: 0, ccRampEndS: SC_RAMP_END, rankGap: 2, fileGap: 4 },
};

const MP_OFFSETS_SC_G2 = {
  SC_5: { leadOffset: 0,  ccStartLeadOffset: 39, ccTargetLeadOffset: 8,  ccStartOuterOffset: -16, ccOuterOffset: -4, ccRampStartS: 0, ccRampEndS: SC_RAMP_END, rankGap: 2, fileGap: 4 },
  SC_6: { leadOffset: 18, ccStartLeadOffset: 47, ccTargetLeadOffset: 26, ccStartOuterOffset: -16, ccOuterOffset: -4, ccRampStartS: 0, ccRampEndS: SC_RAMP_END, rankGap: 2, fileGap: 4 },
  SC_7: { leadOffset: 36, ccStartLeadOffset: 55, ccTargetLeadOffset: 44, ccStartOuterOffset: -16, ccOuterOffset: -4, ccRampStartS: 0, ccRampEndS: SC_RAMP_END, rankGap: 2, fileGap: 4 },
  SC_8: { leadOffset: 54, ccStartLeadOffset: 63, ccTargetLeadOffset: 62, ccStartOuterOffset: -16, ccOuterOffset: -4, ccRampStartS: 0, ccRampEndS: SC_RAMP_END, rankGap: 2, fileGap: 4 },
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
  title: "03 March Out (Option A-1 — SC to FUP 1)",
  startHidden: false,
  blueCadets: SC_BLUE_UMBRELLAS,
  steps: [
    {
      label: "1. Drumroll — CCs reposition; CFP wheels while marching down to Blk 11",
      cue: "Drumroll",
      cmd: "PC: Baris, Akan Berjalan Lalu Dan Keluar, Berturut-Turut, Kawalan Kehormatan Dahulu, Bergerak Ke-Kanan, Ke-Kanan Pusing",
      band: "4-beat roll-off + 16 beats (TBC — up to 24 beats) + Bass drum halt",
      emcee: "Parade prepares to march past",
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

        // SC 1-4 CCs -> straight to R10 line below SC 1-4
        { unit: "SC_1", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", SC_CC_POS.SC_1] },
        { unit: "SC_2", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", SC_CC_POS.SC_2] },
        { unit: "SC_3", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", SC_CC_POS.SC_3] },
        { unit: "SC_4", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", SC_CC_POS.SC_4] },

        // SC 5 & 6 CCs -> cut down C9 (between SC 2 & 3), turn to R10 line
        { unit: "SC_5", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", { r: 9, c: 9, sr: 2, sc: 15 }, { ...R10_CC_Y, c: 9, sc: 15 }, SC_CC_POS.SC_5] },
        { unit: "SC_6", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", { r: 9, c: 9, sr: 2, sc: 15 }, { ...R10_CC_Y, c: 9, sc: 15 }, SC_CC_POS.SC_6] },

        // SC 7 CC -> cut down between SC 3 & 4, turn to R10 line
        { unit: "SC_7", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", { r: 9, c: 10, sr: 2, sc: 28 }, { ...R10_CC_Y, c: 10, sc: 28 }, SC_CC_POS.SC_7] },
        // SC 8 CC -> drop down once crossing into C12, turn to R10 line
        { unit: "SC_8", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", { r: 9, c: 12, sr: 2, sc: 5  }, { ...R10_CC_Y, c: 12, sc: 5  }, SC_CC_POS.SC_8] },

        // CFP + P2IC wheel 90° CW simultaneously while moving to pivot spot (PC holds until Step 2)
        { unit: "CFP",  type: "cfpExitWheel", from: "CFP", to: CFP_WHEEL_SPOT, delay: 0, duration: 3.2 },
        { unit: "P2IC", type: "cfpExitWheel", from: "CFP", to: CFP_WHEEL_SPOT, delay: 0, duration: 3.2, behindDist: 3 },
      ],
    },
    {
      label: "2. Double Beat — CFP + P2IC, PC, and SCs form up in R9/R10 C8-C10",
      cue: "Double Beat",
      cmd: "CFP + P2IC & PC move to final line; SC forms block",
      band: "Continue drum beat",
      emcee: "—",
      duration: 10,
      actions: [
        // SC 1-8 move together at uniform speed while morphing spacing (gapX: 2, gapY: 4)
        { unit: "SC_1", type: "scMorphMarch", from: "SC_1", to: SC_TARGET.SC_1, speed: SPEED, targetGapX: 2, targetGapY: 4 },
        { unit: "SC_2", type: "scMorphMarch", from: "SC_2", to: SC_TARGET.SC_2, speed: SPEED, targetGapX: 2, targetGapY: 4 },
        { unit: "SC_3", type: "scMorphMarch", from: "SC_3", to: SC_TARGET.SC_3, speed: SPEED, targetGapX: 2, targetGapY: 4 },
        { unit: "SC_4", type: "scMorphMarch", from: "SC_4", to: SC_TARGET.SC_4, speed: SPEED, targetGapX: 2, targetGapY: 4 },
        { unit: "SC_5", type: "scMorphMarch", from: "SC_5", to: SC_TARGET.SC_5, speed: SPEED, targetGapX: 2, targetGapY: 4 },
        { unit: "SC_6", type: "scMorphMarch", from: "SC_6", to: SC_TARGET.SC_6, speed: SPEED, targetGapX: 2, targetGapY: 4 },
        { unit: "SC_7", type: "scMorphMarch", from: "SC_7", to: SC_TARGET.SC_7, speed: SPEED, targetGapX: 2, targetGapY: 4 },
        { unit: "SC_8", type: "scMorphMarch", from: "SC_8", to: SC_TARGET.SC_8, speed: SPEED, targetGapX: 2, targetGapY: 4 },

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
      cmd: "PC: Kawalan Kehormatan, Dari Kiri Cepat Jalan",
      band: "4-beat roll-off + GOH March-off song (step off on command)",
      emcee: "March Past contingent introductions",
      duration: 12,
      actions: makeMarchPastActions(0, 190),
    },
    {
      label: "4. Saluting Base Pass — GOH East past Dais; SFP steps off as GOH 2 clears C5",
      cue: "Eyes Right / SFP Step Off",
      cmd: "SFP steps off as GOH 2 clears C5",
      band: "Bass drum halt + 4-beat roll-off + song (TBC)",
      emcee: "SFP contingent introductions",
      duration: 12,
      actions: [
        ...makeMarchPastActions(190, 380),
        ...makeSFPMarchPastActions(0, 190),
      ],
    },
    {
      label: "5. Final Wheel — GOH wheels South at R12 C13 to FUP 2 Entry; SFP follows onto R12",
      cue: "Eyes Front / FUP 2",
      duration: 16,
      actions: [
        ...makeMarchPastActions(380, 620),
        ...makeSFPMarchPastActions(190, 430),
      ],
    },
    {
      label: "6. SFP Finish / SC Step Off — SC 1-4 steps off as SFP 4 passes R12C7",
      cue: "SFP Finish / SC 1-4 Off",
      duration: 18,
      actions: [
        ...makeSFPMarchPastActions(430, 720),
        // Triggers 1 big grid earlier (~3.0s) when SFP_4's rear reaches R12C7; covers 240 sub-tiles in 15.0s
        ...makeSCG1Actions(0, 240, 3.0),
        // SC 5-8 follow 5.0s after SC 1-4 (at ~8.0s); covers 160 sub-tiles in 10.0s
        ...makeSCG2Actions(0, 160, 8.0),
      ],
    },
    {
      label: "7. SC March Out (Option 1) — SC 1-4 & 5-8 finish wheeling at C4 into FUP 1",
      cue: "SC Option 1 — To FUP 1",
      duration: 14,
      actions: [
        ...makeSCG1Actions(240, 390),
        ...makeSCG2Actions(160, 390),
      ],
    },
  ],
};
