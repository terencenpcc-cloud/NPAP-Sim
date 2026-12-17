// plans/2027-option-a/modules/03-march-out.js
// Starter March Out sequence returning contingents toward FUP 1 / FUP 2 and Tunnels.

export default {
  title: "03 March Out",
  steps: [
    {
      label: "Commanders Step Off",
      cue: "March Out",
      duration: 4,
      actions: [
        { unit: "PC",   type: "march", from: "PC",   to: "RIGHT_TUNNEL" },
        { unit: "P2IC", type: "march", from: "P2IC", to: "LEFT_TUNNEL" },
      ],
    },
    {
      label: "March Out — GOH 1, GOH 2 & CFP",
      cue: "GOH Exit",
      duration: 6,
      actions: [
        { unit: "GOH_1", type: "wheelMarch", from: "GOH_1", turnAt: { r: 10, c: 7, sr: 27, sc: 15 },  to: "LEFT_TUNNEL" },
        { unit: "GOH_2", type: "wheelMarch", from: "GOH_2", turnAt: { r: 10, c: 11, sr: 27, sc: 15 }, to: "RIGHT_TUNNEL" },
        { unit: "CFP",   type: "wheelMarch", from: "CFP",   turnAt: { r: 10, c: 9, sr: 28, sc: 15 },  to: "LEFT_TUNNEL", delay: 0.8 },
      ],
    },
    {
      label: "March Out — SC 1–8",
      cue: "SC Exit",
      duration: 8,
      actions: [
        { unit: "SC_1", type: "wheelMarch", from: "SC_1", turnAt: { r: 9, c: 4, sr: 27, sc: 15 },  to: "FUP_1_ENTRY", delay: 0 },
        { unit: "SC_2", type: "wheelMarch", from: "SC_2", turnAt: { r: 9, c: 4, sr: 27, sc: 15 },  to: "FUP_1_ENTRY", delay: 0.6 },
        { unit: "SC_3", type: "wheelMarch", from: "SC_3", turnAt: { r: 9, c: 14, sr: 27, sc: 15 }, to: "FUP_2_ENTRY", delay: 0.6 },
        { unit: "SC_4", type: "wheelMarch", from: "SC_4", turnAt: { r: 9, c: 14, sr: 27, sc: 15 }, to: "FUP_2_ENTRY", delay: 0 },
        { unit: "SC_5", type: "wheelMarch", from: "SC_5", turnAt: { r: 8, c: 4, sr: 27, sc: 15 },  to: "FUP_1_ENTRY", delay: 1.2 },
        { unit: "SC_6", type: "wheelMarch", from: "SC_6", turnAt: { r: 8, c: 4, sr: 27, sc: 15 },  to: "FUP_1_ENTRY", delay: 1.8 },
        { unit: "SC_7", type: "wheelMarch", from: "SC_7", turnAt: { r: 8, c: 14, sr: 27, sc: 15 }, to: "FUP_2_ENTRY", delay: 1.8 },
        { unit: "SC_8", type: "wheelMarch", from: "SC_8", turnAt: { r: 8, c: 14, sr: 27, sc: 15 }, to: "FUP_2_ENTRY", delay: 1.2 },
      ],
    },
    {
      label: "March Out — SFP 1–4",
      cue: "SFP Exit",
      duration: 8,
      actions: [
        { unit: "SFP_1", type: "wheelMarch", from: "SFP_1", turnAt: { r: 7, c: 4, sr: 27, sc: 15 },  to: "FUP_1_ENTRY", delay: 0 },
        { unit: "SFP_2", type: "wheelMarch", from: "SFP_2", turnAt: { r: 7, c: 4, sr: 27, sc: 15 },  to: "FUP_1_ENTRY", delay: 0.8 },
        { unit: "SFP_3", type: "wheelMarch", from: "SFP_3", turnAt: { r: 7, c: 14, sr: 27, sc: 15 }, to: "FUP_2_ENTRY", delay: 0.8 },
        { unit: "SFP_4", type: "wheelMarch", from: "SFP_4", turnAt: { r: 7, c: 14, sr: 27, sc: 15 }, to: "FUP_2_ENTRY", delay: 0 },
      ],
    },
  ],
};
