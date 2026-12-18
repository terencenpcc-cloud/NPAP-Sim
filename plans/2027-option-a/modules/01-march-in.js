// plans/2027-option-a/modules/01-march-in.js
// Tightened march-in gaps (~0.5 grid), smooth linear PC handover, and CFP inner-pivot fanning.

const FUP1_TURN = (r) => ({ r, c: 4,  sr: 29, sc: 29 });
const FUP2_TURN = (r) => ({ r, c: 14, sr: 29, sc: 1  });

export default {
  title: "01 March In",
  startHidden: true,
  steps: [
    {
      label: "1. Band marches in from Blk 11 along R5",
      cue: "Band Quick March",
      duration: 6,
      actions: [
        { unit: "BAND", type: "march", from: { r: 5, c: 1, sr: 15, sc: 0 }, to: "BAND", delay: 0 },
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
      label: "3. SFP & SC march in continuously (~0.5 grid spacing)",
      cue: "SFP & SC Quick March",
      duration: 18,
      actions: [
        // FUP 1 -> Row 7
        { unit: "SFP_2", type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: FUP1_TURN(7), to: "SFP_2", delay: 0,   duration: 10 },
        { unit: "SFP_1", type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: FUP1_TURN(7), to: "SFP_1", delay: 1.7, duration: 10 },
        // FUP 1 -> Row 9
        { unit: "SC_4",  type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: FUP1_TURN(9), to: "SC_4",  delay: 3.4, duration: 10 },
        { unit: "SC_3",  type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: FUP1_TURN(9), to: "SC_3",  delay: 4.9, duration: 10 },
        { unit: "SC_2",  type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: FUP1_TURN(9), to: "SC_2",  delay: 6.4, duration: 10 },
        { unit: "SC_1",  type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: FUP1_TURN(9), to: "SC_1",  delay: 7.9, duration: 10 },

        // FUP 2 -> Row 7
        { unit: "SFP_3", type: "snakeWheel", from: "FUP_2_ENTRY", turnAt: FUP2_TURN(7), to: "SFP_3", delay: 0,   duration: 10 },
        { unit: "SFP_4", type: "snakeWheel", from: "FUP_2_ENTRY", turnAt: FUP2_TURN(7), to: "SFP_4", delay: 1.7, duration: 10 },
        // FUP 2 -> Row 8
        { unit: "SC_5",  type: "snakeWheel", from: "FUP_2_ENTRY", turnAt: FUP2_TURN(8), to: "SC_5",  delay: 3.4, duration: 10 },
        { unit: "SC_6",  type: "snakeWheel", from: "FUP_2_ENTRY", turnAt: FUP2_TURN(8), to: "SC_6",  delay: 4.9, duration: 10 },
        { unit: "SC_7",  type: "snakeWheel", from: "FUP_2_ENTRY", turnAt: FUP2_TURN(8), to: "SC_7",  delay: 6.4, duration: 10 },
        { unit: "SC_8",  type: "snakeWheel", from: "FUP_2_ENTRY", turnAt: FUP2_TURN(8), to: "SC_8",  delay: 7.9, duration: 10 },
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
      duration: 5,
      actions: [
        { unit: "PC",   type: "march", from: { r: 12, c: 9, sr: 5, sc: 15 }, to: "PC",          delay: 0, duration: 1.8, linear: true },
        { unit: "P2IC", type: "march", from: "PC",                           to: "LEFT_TUNNEL", delay: 0, duration: 5.0, linear: true, hideOnComplete: true },
      ],
    },
    {
      label: "6. GOH 2, CFP + P2IC, and GOH 1 fan in from FUP 1",
      cue: "GOH & CFP Quick March",
      duration: 14,
      actions: [
        { unit: "GOH_2", type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: FUP1_TURN(10), to: "GOH_2", delay: 0,   duration: 10 },
        { unit: "CFP",   type: "cfpFan",     from: "FUP_1_ENTRY", turnAt: FUP1_TURN(10), to: { r: 10, c: 9, sr: 28, sc: 15 }, delay: 2.5, duration: 8 },
        { unit: "P2IC",  type: "cfpFan",     from: "FUP_1_ENTRY", turnAt: FUP1_TURN(10), to: { r: 10, c: 9, sr: 28, sc: 15 }, delay: 2.5, duration: 8, behindDist: 3 },
        { unit: "GOH_1", type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: FUP1_TURN(10), to: "GOH_1", delay: 3.9, duration: 9 },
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
