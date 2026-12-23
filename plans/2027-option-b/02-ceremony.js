// plans/2027-option-a/modules/02-ceremony.js (v2.33-cue)
// Clickable 2026 command list placeholder while ceremony animations are paused.

const CEREMONY_COMMANDS = [
  ["GOH CC1", "Kawalan Kehormatan, Hormat Panji-Panji, Hormat Senjata", "—", "Salute to Colours"],
  ["PC",      "Baris, Turun Senjata", "—", "—"],
  ["PC",      "Baris, Senang Diri", "—", "—"],
  ["PC",      "Baris, Rehatkan Diri", "—", "—"],
  ["PC",      "Baris, Sedia", "—", "—"],
  ["PC",      "Baris, Rusok Senjata", "—", "—"],
  ["PC",      "Baris, Hormat Polis, Hormat Senjata", "Hormat Polis", "Arrival of DCP / Inspecting Officer"],
  ["PC",      "Baris, Turun Senjata", "—", "—"],
  ["PC",      "Baris, Senang Diri", "—", "Inspection / speeches placeholder"],
  ["PC",      "Baris, Sedia", "—", "—"],
  ["PC",      "Baris, Rusok Senjata", "—", "—"],
  ["PC",      "Baris, Hormat Tetamu Terhormat, Hormat Senjata", "Hormat GOH", "Arrival of Guest-of-Honour"],
  ["PC",      "Baris, Turun Senjata", "—", "—"],
  ["PC",      "Baris, Senang Diri", "—", "—"],
  ["PC",      "Baris, Rehatkan Diri", "—", "Band & PDS performance / Awards"],
  ["PC",      "Baris, Sedia", "—", "—"],
  ["PC",      "Baris, Taat Setia", "—", "NPCC Pledge"],
  ["PC",      "Baris, Sedia → Rusok Senjata → Hormat Senjata → Turun Senjata → Rusuk Senjata", "—", "Final salute before permission to march out"],
];

export default {
  title: "02 Ceremony (2026 Ref)",
  startHidden: false,
  steps: CEREMONY_COMMANDS.map(([who, cmd, band, emcee], idx) => ({
    label: `${idx + 1}. ${who}: ${cmd}`,
    cue: `Cmd ${idx + 1}`,
    cmd: `${who}: ${cmd}`,
    band,
    emcee,
    duration: 2,
    actions: [],
  })),
};
