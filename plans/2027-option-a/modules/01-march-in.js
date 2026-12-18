// plans/2027-option-a/modules/01-march-in.js
// Continuous March In using per-rank inner-pivot wheeling ("snakeWheel").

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
      label: "3. SFP & SC march in continuously (no waiting)",
      cue: "SFP & SC Quick March",
      duration: 20,
      actions: [
        // FUP 1 -> Row 7 (SFP 2 leading, SFP 1 behind)
        { unit: "SFP_2", type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: { r: 7, c: 4, sr: 29, sc: 15 }, to: "SFP_2", delay: 0,   duration: 10 },
        { unit: "SFP_1", type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: { r: 7, c: 4, sr: 29, sc: 15 }, to: "SFP_1", delay: 2.2, duration: 10 },
        // FUP 1 -> Row 9 (SC 4 -> 3 -> 2 -> 1 immediately behind SFP)
        { unit: "SC_4",  type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: { r: 9, c: 4, sr: 29, sc: 15 }, to: "SC_4",  delay: 4.5, duration: 10 },
        { unit: "SC_3",  type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: { r: 9, c: 4, sr: 29, sc: 15 }, to: "SC_3",  delay: 6.2, duration: 10 },
        { unit: "SC_2",  type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: { r: 9, c: 4, sr: 29, sc: 15 }, to: "SC_2",  delay: 7.9, duration: 10 },
        { unit: "SC_1",  type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: { r: 9, c: 4, sr: 29, sc: 15 }, to: "SC_1",  delay: 9.6, duration: 10 },

        // FUP 2 -> Row 7 (SFP 3 leading, SFP 4 behind)
        { unit: "SFP_3", type: "snakeWheel", from: "FUP_2_ENTRY", turnAt: { r: 7, c: 14, sr: 29, sc: 15 }, to: "SFP_3", delay: 0,   duration: 10 },
        { unit: "SFP_4", type: "snakeWheel", from: "FUP_2_ENTRY", turnAt: { r: 7, c: 14, sr: 29, sc: 15 }, to: "SFP_4", delay: 2.2, duration: 10 },
        // FUP 2 -> Row 8 (SC 5 -> 6 -> 7 -> 8 immediately behind SFP)
        { unit: "SC_5",  type: "snakeWheel", from: "FUP_2_ENTRY", turnAt: { r: 8, c: 14, sr: 29, sc: 15 }, to: "SC_5",  delay: 4.5, duration: 10 },
        { unit: "SC_6",  type: "snakeWheel", from: "FUP_2_ENTRY", turnAt: { r: 8, c: 14, sr: 29, sc: 15 }, to: "SC_6",  delay: 6.2, duration: 10 },
        { unit: "SC_7",  type: "snakeWheel", from: "FUP_2_ENTRY", turnAt: { r: 8, c: 14, sr: 29, sc: 15 }, to: "SC_7",  delay: 7.9, duration: 10 },
        { unit: "SC_8",  type: "snakeWheel", from: "FUP_2_ENTRY", turnAt: { r: 8, c: 14, sr: 29, sc: 15 }, to: "SC_8",  delay: 9.6, duration: 10 },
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
      label: "5. Handover — PC takes R11C9, P2IC exits straight to Left Tunnel",
      cue: "Parade Handover",
      duration: 5,
      actions: [
        { unit: "PC",   type: "march", from: { r: 12, c: 9, sr: 5, sc: 15 }, to: "PC",          delay: 0 },
        { unit: "P2IC", type: "march", from: "PC",                           to: "LEFT_TUNNEL", delay: 0, hideOnComplete: true },
      ],
    },
    {
      label: "6. GOH 2, CFP + P2IC, and GOH 1 wheel in from FUP 1",
      cue: "GOH & CFP Quick March",
      duration: 16,
      actions: [
        { unit: "GOH_2", type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: { r: 10, c: 4, sr: 29, sc: 15 }, to: "GOH_2", delay: 0,   duration: 10 },
        { unit: "CFP",   type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: { r: 10, c: 4, sr: 29, sc: 15 }, to: "CFP",   delay: 3.6, duration: 8 },
        { unit: "P2IC",  type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: { r: 10, c: 4, sr: 29, sc: 15 }, to: "P2IC",  delay: 3.8, duration: 8, distFromPivot: 5 },
        { unit: "GOH_1", type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: { r: 10, c: 4, sr: 29, sc: 15 }, to: "GOH_1", delay: 5.5, duration: 9 },
      ],
    },
  ],
};
