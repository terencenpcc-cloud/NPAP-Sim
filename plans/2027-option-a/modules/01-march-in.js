// plans/2027-option-a/modules/01-march-in.js
// Starter March In sequence from FUP 1 / FUP 2 and Tunnels into static formation.
// Note: omitting `to` or using a unit ID (e.g. "SC_1") targets that unit's static slot in contingents.js.

export default {
  title: "01 March In",
  steps: [
    {
      label: "March In — SFP 1–4 (from FUP 1 & FUP 2)",
      cue: "SFP Quick March",
      duration: 8,
      actions: [
        { unit: "SFP_1", type: "wheelMarch", from: "FUP_1_ENTRY", turnAt: { r: 7, c: 4, sr: 27, sc: 15 },  to: "SFP_1", delay: 0 },
        { unit: "SFP_2", type: "wheelMarch", from: "FUP_1_ENTRY", turnAt: { r: 7, c: 4, sr: 27, sc: 15 },  to: "SFP_2", delay: 1.0 },
        { unit: "SFP_3", type: "wheelMarch", from: "FUP_2_ENTRY", turnAt: { r: 7, c: 14, sr: 27, sc: 15 }, to: "SFP_3", delay: 1.0 },
        { unit: "SFP_4", type: "wheelMarch", from: "FUP_2_ENTRY", turnAt: { r: 7, c: 14, sr: 27, sc: 15 }, to: "SFP_4", delay: 0 },
      ],
    },
    {
      label: "March In — SC 5–8 (Rear Tier)",
      cue: "SC Rear Quick March",
      duration: 8,
      actions: [
        { unit: "SC_5", type: "wheelMarch", from: "FUP_1_ENTRY", turnAt: { r: 8, c: 4, sr: 27, sc: 15 },  to: "SC_5", delay: 0 },
        { unit: "SC_6", type: "wheelMarch", from: "FUP_1_ENTRY", turnAt: { r: 8, c: 4, sr: 27, sc: 15 },  to: "SC_6", delay: 1.0 },
        { unit: "SC_7", type: "wheelMarch", from: "FUP_2_ENTRY", turnAt: { r: 8, c: 14, sr: 27, sc: 15 }, to: "SC_7", delay: 1.0 },
        { unit: "SC_8", type: "wheelMarch", from: "FUP_2_ENTRY", turnAt: { r: 8, c: 14, sr: 27, sc: 15 }, to: "SC_8", delay: 0 },
      ],
    },
    {
      label: "March In — SC 1–4 (Front Tier)",
      cue: "SC Front Quick March",
      duration: 8,
      actions: [
        { unit: "SC_1", type: "wheelMarch", from: "FUP_1_ENTRY", turnAt: { r: 9, c: 4, sr: 27, sc: 15 },  to: "SC_1", delay: 0 },
        { unit: "SC_2", type: "wheelMarch", from: "FUP_1_ENTRY", turnAt: { r: 9, c: 4, sr: 27, sc: 15 },  to: "SC_2", delay: 1.0 },
        { unit: "SC_3", type: "wheelMarch", from: "FUP_2_ENTRY", turnAt: { r: 9, c: 14, sr: 27, sc: 15 }, to: "SC_3", delay: 1.0 },
        { unit: "SC_4", type: "wheelMarch", from: "FUP_2_ENTRY", turnAt: { r: 9, c: 14, sr: 27, sc: 15 }, to: "SC_4", delay: 0 },
      ],
    },
    {
      label: "March In — GOH 1, GOH 2 & CFP (Tunnels)",
      cue: "GOH & CFP Quick March",
      duration: 7,
      actions: [
        { unit: "GOH_1", type: "wheelMarch", from: "LEFT_TUNNEL",  turnAt: { r: 10, c: 7, sr: 27, sc: 15 },  to: "GOH_1", delay: 0 },
        { unit: "GOH_2", type: "wheelMarch", from: "RIGHT_TUNNEL", turnAt: { r: 10, c: 11, sr: 27, sc: 15 }, to: "GOH_2", delay: 0 },
        { unit: "CFP",   type: "wheelMarch", from: "LEFT_TUNNEL",  turnAt: { r: 10, c: 9, sr: 28, sc: 15 },  to: "CFP",   delay: 1.0 },
      ],
    },
    {
      label: "Commanders Take Post — PC & P2IC",
      cue: "Parade Ready",
      duration: 4,
      actions: [
        { unit: "P2IC", type: "march", from: "LEFT_TUNNEL",  to: "P2IC", delay: 0 },
        { unit: "PC",   type: "march", from: "RIGHT_TUNNEL", to: "PC",   delay: 0.5 },
      ],
    },
  ],
};
