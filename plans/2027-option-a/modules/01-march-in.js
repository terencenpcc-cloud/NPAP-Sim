// plans/2027-option-a/modules/01-march-in.js
// 7-step March In sequence.
// Note: 6 grids below PC spot (R11C9, sr: 29) = R12C9, sr: 5 (since stride = 30).

export default {
  title: "01 March In",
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
      duration: 9,
      actions: [
        // From FUP 1: SFP 2 leads, SFP 1 follows
        { unit: "SFP_2", type: "wheelMarch", from: "FUP_1_ENTRY", turnAt: { r: 7, c: 4, sr: 27, sc: 15 },  to: "SFP_2", delay: 0 },
        { unit: "SFP_1", type: "wheelMarch", from: "FUP_1_ENTRY", turnAt: { r: 7, c: 4, sr: 27, sc: 15 },  to: "SFP_1", delay: 1.5 },
        // From FUP 2: SFP 3 leads, SFP 4 follows
        { unit: "SFP_3", type: "wheelMarch", from: "FUP_2_ENTRY", turnAt: { r: 7, c: 14, sr: 27, sc: 15 }, to: "SFP_3", delay: 0 },
        { unit: "SFP_4", type: "wheelMarch", from: "FUP_2_ENTRY", turnAt: { r: 7, c: 14, sr: 27, sc: 15 }, to: "SFP_4", delay: 1.5 },
      ],
    },
    {
      label: "4. SC march in (SC 4 & SC 5 leading)",
      cue: "SC Quick March",
      duration: 12,
      actions: [
        // From FUP 1, turn at R9C4: SC 4 -> SC 3 -> SC 2 -> SC 1
        { unit: "SC_4", type: "wheelMarch", from: "FUP_1_ENTRY", turnAt: { r: 9, c: 4, sr: 27, sc: 15 }, to: "SC_4", delay: 0 },
        { unit: "SC_3", type: "wheelMarch", from: "FUP_1_ENTRY", turnAt: { r: 9, c: 4, sr: 27, sc: 15 }, to: "SC_3", delay: 1.2 },
        { unit: "SC_2", type: "wheelMarch", from: "FUP_1_ENTRY", turnAt: { r: 9, c: 4, sr: 27, sc: 15 }, to: "SC_2", delay: 2.4 },
        { unit: "SC_1", type: "wheelMarch", from: "FUP_1_ENTRY", turnAt: { r: 9, c: 4, sr: 27, sc: 15 }, to: "SC_1", delay: 3.6 },
        // From FUP 2, turn at R8C14: SC 5 -> SC 6 -> SC 7 -> SC 8
        { unit: "SC_5", type: "wheelMarch", from: "FUP_2_ENTRY", turnAt: { r: 8, c: 14, sr: 27, sc: 15 }, to: "SC_5", delay: 0 },
        { unit: "SC_6", type: "wheelMarch", from: "FUP_2_ENTRY", turnAt: { r: 8, c: 14, sr: 27, sc: 15 }, to: "SC_6", delay: 1.2 },
        { unit: "SC_7", type: "wheelMarch", from: "FUP_2_ENTRY", turnAt: { r: 8, c: 14, sr: 27, sc: 15 }, to: "SC_7", delay: 2.4 },
        { unit: "SC_8", type: "wheelMarch", from: "FUP_2_ENTRY", turnAt: { r: 8, c: 14, sr: 27, sc: 15 }, to: "SC_8", delay: 3.6 },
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
      label: "6. Handover — PC takes R11C9, P2IC exits Left Tunnel",
      cue: "Parade Handover",
      duration: 5,
      actions: [
        { unit: "PC",   type: "march",      from: { r: 12, c: 9, sr: 5, sc: 15 }, to: "PC", delay: 0 },
        { unit: "P2IC", type: "wheelMarch", from: "PC", turnAt: { r: 11, c: 7, sr: 29, sc: 15 }, to: "LEFT_TUNNEL", delay: 0 },
      ],
    },
    {
      label: "7. GOH 2, CFP + P2IC, and GOH 1 march in from FUP 1",
      cue: "GOH & CFP Quick March",
      duration: 12,
      actions: [
        { unit: "GOH_2", type: "wheelMarch", from: "FUP_1_ENTRY", turnAt: { r: 10, c: 4, sr: 27, sc: 15 }, to: "GOH_2", delay: 0 },
        { unit: "CFP",   type: "wheelMarch", from: "FUP_1_ENTRY", turnAt: { r: 10, c: 4, sr: 28, sc: 15 }, to: "CFP",   delay: 1.8 },
        { unit: "P2IC",  type: "wheelMarch", from: "FUP_1_ENTRY", turnAt: { r: 10, c: 4, sr: 24, sc: 15 }, to: "P2IC",  delay: 1.8 },
        { unit: "GOH_1", type: "wheelMarch", from: "FUP_1_ENTRY", turnAt: { r: 10, c: 4, sr: 27, sc: 15 }, to: "GOH_1", delay: 3.6 },
      ],
    },
  ],
};
