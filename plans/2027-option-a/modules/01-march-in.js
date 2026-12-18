// plans/2027-option-a/modules/01-march-in.js
// 7-step March In sequence starting from a blank square.
// Contingents march in as vertical columns and pivot into horizontal lines at their row corners.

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
      label: "3. SFP march in (SFP 2 & SFP 3 leading)",
      cue: "SFP Quick March",
      duration: 10,
      actions: [
        // From FUP 1: SFP 2 leads, SFP 1 follows
        { unit: "SFP_2", type: "wheelMarch", marchAs: "column", from: "FUP_1_ENTRY", turnAt: { r: 7, c: 4, sr: 27, sc: 15 },  to: "SFP_2", delay: 0 },
        { unit: "SFP_1", type: "wheelMarch", marchAs: "column", from: "FUP_1_ENTRY", turnAt: { r: 7, c: 4, sr: 27, sc: 15 },  to: "SFP_1", delay: 2.2 },
        // From FUP 2: SFP 3 leads, SFP 4 follows
        { unit: "SFP_3", type: "wheelMarch", marchAs: "column", from: "FUP_2_ENTRY", turnAt: { r: 7, c: 14, sr: 27, sc: 15 }, to: "SFP_3", delay: 0 },
        { unit: "SFP_4", type: "wheelMarch", marchAs: "column", from: "FUP_2_ENTRY", turnAt: { r: 7, c: 14, sr: 27, sc: 15 }, to: "SFP_4", delay: 2.2 },
      ],
    },
    {
      label: "4. SC march in (SC 4 & SC 5 leading)",
      cue: "SC Quick March",
      duration: 15,
      actions: [
        // From FUP 1, turn at R9C4: SC 4 -> SC 3 -> SC 2 -> SC 1
        { unit: "SC_4", type: "wheelMarch", marchAs: "column", from: "FUP_1_ENTRY", turnAt: { r: 9, c: 4, sr: 27, sc: 15 }, to: "SC_4", delay: 0 },
        { unit: "SC_3", type: "wheelMarch", marchAs: "column", from: "FUP_1_ENTRY", turnAt: { r: 9, c: 4, sr: 27, sc: 15 }, to: "SC_3", delay: 2.0 },
        { unit: "SC_2", type: "wheelMarch", marchAs: "column", from: "FUP_1_ENTRY", turnAt: { r: 9, c: 4, sr: 27, sc: 15 }, to: "SC_2", delay: 4.0 },
        { unit: "SC_1", type: "wheelMarch", marchAs: "column", from: "FUP_1_ENTRY", turnAt: { r: 9, c: 4, sr: 27, sc: 15 }, to: "SC_1", delay: 6.0 },
        // From FUP 2, turn at R8C14: SC 5 -> SC 6 -> SC 7 -> SC 8
        { unit: "SC_5", type: "wheelMarch", marchAs: "column", from: "FUP_2_ENTRY", turnAt: { r: 8, c: 14, sr: 27, sc: 15 }, to: "SC_5", delay: 0 },
        { unit: "SC_6", type: "wheelMarch", marchAs: "column", from: "FUP_2_ENTRY", turnAt: { r: 8, c: 14, sr: 27, sc: 15 }, to: "SC_6", delay: 2.0 },
        { unit: "SC_7", type: "wheelMarch", marchAs: "column", from: "FUP_2_ENTRY", turnAt: { r: 8, c: 14, sr: 27, sc: 15 }, to: "SC_7", delay: 4.0 },
        { unit: "SC_8", type: "wheelMarch", marchAs: "column", from: "FUP_2_ENTRY", turnAt: { r: 8, c: 14, sr: 27, sc: 15 }, to: "SC_8", delay: 6.0 },
      ],
    },
    {
      label: "5. PC marches in from Left Tunnel (6 grids below P2IC)",
      cue: "PC In",
      duration: 5,
      actions: [
        { unit: "PC", type: "wheelMarch", from: "LEFT_TUNNEL", turnAt: { r: 12, c: 9, sr: 5, sc: 15 }, to: { r: 12, c: 9, sr: 5, sc: 15 }, delay: 0 },
      ],
    },
    {
      label: "6. Handover — PC takes R11C9, P2IC exits straight to Left Tunnel",
      cue: "Parade Handover",
      duration: 5,
      actions: [
        { unit: "PC",   type: "march", from: { r: 12, c: 9, sr: 5, sc: 15 }, to: "PC",          delay: 0 },
        { unit: "P2IC", type: "march", from: "PC",                           to: "LEFT_TUNNEL", delay: 0, hideOnComplete: true },
      ],
    },
    {
      label: "7. GOH 2, CFP + P2IC, and GOH 1 march in from FUP 1",
      cue: "GOH & CFP Quick March",
      duration: 14,
      actions: [
        { unit: "GOH_2", type: "wheelMarch", marchAs: "column", from: "FUP_1_ENTRY", turnAt: { r: 10, c: 4, sr: 27, sc: 15 }, to: "GOH_2", delay: 0 },
        { unit: "CFP",   type: "wheelMarch", marchAs: "column", from: "FUP_1_ENTRY", turnAt: { r: 10, c: 4, sr: 28, sc: 15 }, to: "CFP",   delay: 3.0 },
        { unit: "P2IC",  type: "wheelMarch",                    from: "FUP_1_ENTRY", turnAt: { r: 10, c: 4, sr: 24, sc: 15 }, to: "P2IC",  delay: 3.0 },
        { unit: "GOH_1", type: "wheelMarch", marchAs: "column", from: "FUP_1_ENTRY", turnAt: { r: 10, c: 4, sr: 27, sc: 15 }, to: "GOH_1", delay: 5.0 },
      ],
    },
  ],
};
