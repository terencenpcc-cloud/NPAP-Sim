// plans/2027-option-a/modules/02-ceremony.js (v2.34-cue)
// Clickable 2026 command list placeholder (static drill movements not animated).

const CEREMONY_COMMANDS = [
  ["GOH CC1", "Kawalan Kehormatan, Hormat Panji-Panji, Hormat Senjata", "—", "Salute to Colours"],
  ["PC",      "Baris, Turun Senjata", "—", "—"],
  ["PC",      "Baris, Senang Diri", "—", "—"],
  ["PC",      "Baris, Rehatkan Diri", "—", "—"],
  ["PC",      "Baris, Sedia", "—", "Arrival of CP"],
  ["PC",      "Baris, Rusok Senjata", "—", "—"],
  ["PC",      "Baris, Hormat Polis, Hormat Senjata", "Hormat Polis", "—"],
  ["PC",      "Baris, Turun Senjata", "—", "—"],
  ["PC",      "Baris, Senang Diri", "—", "—"],
  ["PC",      "Baris, Sedia", "—", "Arrival of GOH"],
  ["PC",      "Baris, Rusok Senjata", "—", "—"],
  ["PC",      "Baris, Hormat Tetamu Terhormat, Hormat Senjata", "Hormat GOH", "—"],
  ["PC",      "Baris, Turun Senjata", "—", "Parade inspection (after command executed)"],
  ["PC",      "Baris, Senang Diri", "—", "End of parade inspection (command is after end of inspection)"],
  ["PC",      "Baris, Rehatkan Diri", "—", "—"],
  ["PC",      "Baris, Sedia", "—", "—"],
  ["PC",      "Baris, Taat Setia", "—", "NPCC Pledge"],
  ["PC",      "Baris, Sedia → Rusok Senjata → Hormat Senjata → Turun Senjata", "—", "National Anthem"],
  ["PC",      "Baris, Rusuk Senjata", "—", "PC asks GOH for permission to march past"],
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
