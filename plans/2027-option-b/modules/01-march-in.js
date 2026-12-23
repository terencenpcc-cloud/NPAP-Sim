// plans/2027-option-b/modules/01-march-in.js (v1.1-cue)
// Constant-speed March In (16 sub-tiles/s) with FUP 1 (2-grid SC gap) & FUP 2 (1-grid SC gap),
// pivot rows aligned to sr: 29 (1st grid above bar), straight Band march-in, faster P2IC handover, and seamless CFP pivot.
// FUP pre-staging removed so the canvas stays clean before Step 1.

const FUP1_TURN = (r) => ({ r, c: 4,  sr: 29, sc: 29 });
const FUP2_TURN = (r) => ({ r, c: 14, sr: 29, sc: 1  });
const SPEED = 16; // sub-tiles per second

export default {
  title: "01 March In (Option B)",
  startHidden: true,
  steps: [
    {
      label: "1. Band marches in from Blk 11 along R5",
      cue: "Band Quick March",
      cmd: "P2IC: Baris, Sedia",
      band: "Band marches in (quick march)",
      emcee: "Welcome guests; parade about to march in",
      duration: 6,
      actions: [
        { unit: "BAND", type: "march", from: { r: 5, c: 1, sr: 20, sc: 0 }, to: "BAND", delay: 0 },
      ],
    },
    {
      label: "2. P2IC marches to PC spot (R11C9) from Left Tunnel",
      cue: "P2IC Take Post",
      cmd: "P2IC: Takes position at R11C9",
      band: "Standby",
      emcee: "Ladies & gentlemen, the parade will now march in",
      duration: 5,
      actions: [
        { unit: "P2IC", type: "wheelMarch", from: "LEFT_TUNNEL", turnAt: { r: 11, c: 9, sr: 29, sc: 15 }, to: "PC", delay: 0 },
      ],
    },
    {
      label: "3. SFP & SC march in (FUP 1: 2-grid gap, FUP 2: 1-grid gap)",
      cue: "SFP & SC Quick March",
      cmd: "P2IC: Baris, Dari Kiri Dan Kanan Cepat Jalan",
      band: "4-beat roll-off + SFP & SC March In song",
      emcee: "Contingent introductions (SFP & SC)",
      duration: 28,
      actions: [
        // FUP 1 queue: SFP 2 -> SFP 1 -> (2 major grid gap) -> SC 3 -> SC 2 -> SC 1
        { unit: "SFP_2", type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: FUP1_TURN(7), to: "SFP_2", speed: SPEED, delay: 0.00 },
        { unit: "SFP_1", type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: FUP1_TURN(7), to: "SFP_1", speed: SPEED, delay: 2.06 },
        { unit: "SC_3",  type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: FUP1_TURN(9), to: "SC_3",  speed: SPEED, delay: 7.50 },
        { unit: "SC_2",  type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: FUP1_TURN(9), to: "SC_2",  speed: SPEED, delay: 9.38 },
        { unit: "SC_1",  type: "snakeWheel", from: "FUP_1_ENTRY", turnAt: FUP1_TURN(9), to: "SC_1",  speed: SPEED, delay: 11.25 },

        // FUP 2 queue: SFP 3 -> SFP 4 -> (1 major grid gap) -> SC 4 -> SC 5 -> SC 6
        { unit: "SFP_3", type: "snakeWheel", from: "FUP_2_ENTRY", turnAt: FUP2_TURN(7), to: "SFP_3", speed: SPEED, delay: 0.00 },
        { unit: "SFP_4", type: "snakeWheel", from: "FUP_2_ENTRY", turnAt: FUP2_TURN(7), to: "SFP_4", speed: SPEED, delay: 2.06 },
        { unit: "SC_4",  type: "snakeWheel", from: "FUP_2_ENTRY", turnAt: FUP2_TURN(8), to: "SC_4",  speed: SPEED, delay: 5.63 },
        { unit: "SC_5",  type: "snakeWheel", from: "FUP_2_ENTRY", turnAt: FUP2_TURN(8), to: "SC_5",  speed: SPEED, delay: 7.50 },
        { unit: "SC_6",  type: "snakeWheel", from: "FUP_2_ENTRY", turnAt: FUP2_TURN(8), to: "SC_6",  speed: SPEED, delay: 9.38 },
      ],
    },
    {
      label: "4. PC marches in from Left Tunnel (6 grids below P2IC)",
      cue: "PC In",
      cmd: "P2IC: Baris, Ke-Kanan Lurus | Pandang Ke-Hadapan, Pandang",
      band: "Right Dressing music (after Lurus)",
      emcee: "Parade Commander takes command",
      duration: 5,
      actions: [
        { unit: "PC", type: "wheelMarch", from: "LEFT_TUNNEL", turnAt: { r: 12, c: 9, sr: 5, sc: 15 }, to: { r: 12, c: 9, sr: 5, sc: 15 }, delay: 0 },
      ],
    },
    {
      label: "5. Handover — PC takes R11C9 first, P2IC exits straight to Left Tunnel",
      cue: "Parade Handover",
      cmd: "PC: Kawalan Kehormatan, Masuk Baris | Baris, Hormat Panji-Panji, Ke-Hadapan Hormat",
      band: "Handover in silence",
      emcee: "—",
      duration: 3.2,
      actions: [
        { unit: "PC",   type: "march", from: { r: 12, c: 9, sr: 5, sc: 15 }, to: "PC",          delay: 0, duration: 1.8, linear: true },
        { unit: "P2IC", type: "march", from: "PC",                           to: "LEFT_TUNNEL", delay: 0, duration: 2.8, linear: true, hideOnComplete: true },
      ],
    },
    {
      label: "6. GOH 2, CFP + P2IC, and GOH 1 fan in from FUP 1",
      cue: "GOH & CFP Quick March",
      cmd: "GOH CC1: Kawalan Kehormatan, Dari Kanan Cepat Jalan",
      band: "4-beat roll-off + GOH March-off song",
      emcee: "Guard of Honour & State Flag march in",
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
      cue: "CFP Form Up (Audio Test)",
      cmd: "GOH CC1: Kawalan Kehormatan, Ke-Dalam Lurus → P2IC: Pandang Ke-Hadapan, Pandang",
      band: "4-beat roll-off (4.1s) → Drum Solo (16.1s) → Bass drum halt (4.0s)",
      emcee: "—",
      duration: 24.1,
      audioSeq: [
        { file: "4-beat-roll-off.wav", start: 0.00 },
        { file: "Drum Solo.mp3",       start: 4.05 },
        { file: "bass-drum-halt.wav",  start: 20.11 },
      ],
      actions: [
        { unit: "CFP",  type: "cfpPivot", to: "CFP",                  delay: 4.05, duration: 20.05 },
        { unit: "P2IC", type: "cfpPivot", to: "P2IC", pivotAt: "CFP", delay: 4.05, duration: 20.05, behindDist: 3 },
      ],
    },
  ],
};
