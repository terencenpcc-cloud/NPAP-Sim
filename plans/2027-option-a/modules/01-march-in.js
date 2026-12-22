// plans/2027-option-a/modules/01-march-in.js (v2.13)
// Constant-speed March In (16 sub-tiles/s) with Step 0 showing contingents formed up
// at FUP 1 and FUP 2 in exact entry queue order, plus sr: 28 pivot rows and seamless CFP pivot.

const FUP1_TURN = (r) => ({ r, c: 4,  sr: 28, sc: 29 });
const FUP2_TURN = (r) => ({ r, c: 14, sr: 28, sc: 1  });
const SPEED = 16; // sub-tiles per second

// FUP 1 staging positions (West column below R13 C4) — matches entry queue order
const FUP1_HOLD = {
  SFP_2: { r: 14, c: 4, sr: 10, sc: 24 },
  SFP_1: { r: 14, c: 4, sr: 26, sc: 24 },
  SC_4:  { r: 15, c: 4, sr: 18, sc: 24 },
  SC_3:  { r: 16, c: 4, sr: 4,  sc: 24 },
  SC_2:  { r: 16, c: 4, sr: 20, sc: 24 },
  SC_1:  { r: 17, c: 4, sr: 6,  sc: 24 },
  GOH_2: { r: 14, c: 3, sr: 12, sc: 20 },
  CFP:   { r: 15, c: 3, sr: 6,  sc: 20 },
  GOH_1: { r: 15, c: 3, sr: 24, sc: 20 },
};

// FUP 2 staging positions (East column below R13 C14) — matches entry queue order
const FUP2_HOLD = {
  SFP_3: { r: 14, c: 14, sr: 10, sc: 6 },
  SFP_4: { r: 14, c: 14, sr: 26, sc: 6 },
  SC_5:  { r: 15, c: 14, sr: 12, sc: 6 },
  SC_6:  { r: 15, c: 14, sr: 28, sc: 6 },
  SC_7:  { r: 16, c: 14, sr: 14, sc: 6 },
  SC_8:  { r: 16, c: 14, sr: 30, sc: 6 },
};

const holdActions = [
  ...Object.entries(FUP1_HOLD).map(([unit, pos]) => ({ unit, type: "march", from: pos, to: pos, delay: 0 })),
  ...Object.entries(FUP2_HOLD).map(([unit, pos]) => ({ unit, type: "march", from: pos, to: pos, delay: 0 })),
];

export default {
  title: "01 March In",
  startHidden: true,
  steps: [
    {
      label: "0. Standby — Contingents formed up at FUP 1 & FUP 2",
      cue: "Fall In at FUP",
      duration: 3,
      actions: holdActions,
    },
    {
      label: "1. Band marches in from Blk 11 along R5",
      cue: "Band Quick March",
      duration: 6,
      actions: [
        { unit: "BAND", type: "march", from: { r: 5, c: 1, sr: 20, sc: 0 }, to: "BAND", delay: 0 },
      ],
    },
    {
      label: "2. P2IC marches to PC spot (R11C9) from Left Tunnel",
      cue: "P2IC Take Post",
      duration: 5,
      actions: [
        { unit: "P2IC", type: "wheelMarch", from: "LEFT_TUNNEL", turnAt: { r: 11, c: 9, sr: 29, sc: 15 }, to: "PC", delay: 0 },
      ],
    },
    {
      label: "3. SFP & SC march in (FUP 1: 2-grid gap, FUP 2: 1-grid gap)",
      cue: "SFP & SC Quick March",
      duration: 28,
      actions: [
        // FUP 1 queue: SFP 2 -> SFP 1 -> (2 major grid gap) -> SC 4 -> SC 3 -> SC 2 -> SC 1
        { unit: "SFP_2", type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: FUP1_TURN(7), to: "SFP_2", speed: SPEED, delay: 0.00 },
        { unit: "SFP_1", type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: FUP1_TURN(7), to: "SFP_1", speed: SPEED, delay: 2.06 },
        { unit: "SC_4",  type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: FUP1_TURN(9), to: "SC_4",  speed: SPEED, delay: 7.50 },
        { unit: "SC_3",  type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: FUP1_TURN(9), to: "SC_3",  speed: SPEED, delay: 9.38 },
        { unit: "SC_2",  type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: FUP1_TURN(9), to: "SC_2",  speed: SPEED, delay: 11.25 },
        { unit: "SC_1",  type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: FUP1_TURN(9), to: "SC_1",  speed: SPEED, delay: 13.13 },

        // FUP 2 queue: SFP 3 -> SFP 4 -> (1 major grid gap) -> SC 5 -> SC 6 -> SC 7 -> SC 8
        { unit: "SFP_3", type: "snakeWheel", from: "FUP_2_ENTRY", turnAt: FUP2_TURN(7), to: "SFP_3", speed: SPEED, delay: 0.00 },
        { unit: "SFP_4", type: "snakeWheel", from: "FUP_2_ENTRY", turnAt: FUP2_TURN(7), to: "SFP_4", speed: SPEED, delay: 2.06 },
        { unit: "SC_5",  type: "snakeWheel", from: "FUP_2_ENTRY", turnAt: FUP2_TURN(8), to: "SC_5",  speed: SPEED, delay: 5.63 },
        { unit: "SC_6",  type: "snakeWheel", from: "FUP_2_ENTRY", turnAt: FUP2_TURN(8), to: "SC_6",  speed: SPEED, delay: 7.50 },
        { unit: "SC_7",  type: "snakeWheel", from: "FUP_2_ENTRY", turnAt: FUP2_TURN(8), to: "SC_7",  speed: SPEED, delay: 9.38 },
        { unit: "SC_8",  type: "snakeWheel", from: "FUP_2_ENTRY", turnAt: FUP2_TURN(8), to: "SC_8",  speed: SPEED, delay: 11.25 },
      ],
    },
    {
      label: "4. PC marches in from Left Tunnel (6 grids below P2IC)",
      cue: "PC In",
      duration: 5,
      actions: [
        { unit: "PC", type: "wheelMarch", from: "LEFT_TUNNEL", turnAt: { r: 12, c: 9, sr: 5, sc: 15 }, to: { r: 12, c: 9, sr: 5, sc: 15 }, delay: 0 },
      ],
    },
    {
      label: "5. Handover — PC takes R11C9 first, P2IC exits straight to Left Tunnel",
      cue: "Parade Handover",
      duration: 3.2,
      actions: [
        { unit: "PC",   type: "march", from: { r: 12, c: 9, sr: 5, sc: 15 }, to: "PC",          delay: 0, duration: 1.8, linear: true },
        { unit: "P2IC", type: "march", from: "PC",                           to: "LEFT_TUNNEL", delay: 0, duration: 2.8, linear: true, hideOnComplete: true },
      ],
    },
    {
      label: "6. GOH 2, CFP + P2IC, and GOH 1 fan in from FUP 1",
      cue: "GOH & CFP Quick March",
      duration: 18,
      actions: [
        { unit: "GOH_2", type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: FUP1_TURN(10), to: "GOH_2", speed: SPEED, delay: 0.0 },
        { unit: "CFP",   type: "cfpFan",     from: "FUP_1_ENTRY", turnAt: FUP1_TURN(10), to: "CFP",   pivotAt: "CFP", speed: SPEED, delay: 3.0 },
        { unit: "P2IC",  type: "cfpFan",     from: "FUP_1_ENTRY", turnAt: FUP1_TURN(10), to: "P2IC",  pivotAt: "CFP", speed: SPEED, delay: 3.0, behindDist: 3 },
        { unit: "GOH_1", type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: FUP1_TURN(10), to: "GOH_1", speed: SPEED, delay: 3.7 },
      ],
    },
    {
      label: "7. CFP + P2IC pivot around State Flag into formed-up position",
      cue: "CFP Form Up",
      duration: 4,
      actions: [
        { unit: "CFP",  type: "cfpPivot", to: "CFP",                  delay: 0 },
        { unit: "P2IC", type: "cfpPivot", to: "P2IC", pivotAt: "CFP", delay: 0, behindDist: 3 },
      ],
    },
  ],
};
