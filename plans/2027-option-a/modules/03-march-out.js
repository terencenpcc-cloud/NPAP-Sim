// plans/2027-option-a/modules/03-march-out.js
// Part 1: March Past CC repositioning, CFP down + fan toward Blk 11,
// hold cue, and CFP + P2IC + PC moving to the left of GOH 1 near Blk 11.

const SPEED = 16; // consistent with 01-march-in.js
const R10_CC_Y = { r: 10, sr: 2 }; // 2 grids below horizontal dark-grey bar

export default {
  title: "03 March Out",
  startHidden: false,
  steps: [
    {
      label: "1. Drumroll — CCs reposition; CFP marches down & fans toward Blk 11",
      cue: "Drumroll",
      duration: 8,
      actions: [
        // SFP CCs: left of contingent, 6 grids from leftmost cadet, middle row
        { unit: "SFP_1", type: "multiMarch", ccIndex: 0, speed: SPEED, path: [ { r: 7, c: 7,  sr: 29, sc: 15 }, { r: 7, c: 6,  sr: 29, sc: 15 }, { r: 7, c: 6,  sr: 23, sc: 12 } ] },
        { unit: "SFP_2", type: "multiMarch", ccIndex: 0, speed: SPEED, path: [ { r: 7, c: 8,  sr: 29, sc: 15 }, { r: 7, c: 7,  sr: 29, sc: 15 }, { r: 7, c: 7,  sr: 23, sc: 12 } ] },
        { unit: "SFP_3", type: "multiMarch", ccIndex: 0, speed: SPEED, path: [ { r: 7, c: 10, sr: 29, sc: 15 }, { r: 7, c: 9,  sr: 29, sc: 15 }, { r: 7, c: 9,  sr: 23, sc: 12 } ] },
        { unit: "SFP_4", type: "multiMarch", ccIndex: 0, speed: SPEED, path: [ { r: 7, c: 11, sr: 29, sc: 15 }, { r: 7, c: 10, sr: 29, sc: 15 }, { r: 7, c: 10, sr: 23, sc: 12 } ] },

        // GOH CCs: nearest left/right side, 6 grids out, aligned to middle row
        { unit: "GOH_1", type: "multiMarch", ccIndex: 0, speed: SPEED, path: [ { r: 10, c: 7,  sr: 29, sc: 15 }, { r: 10, c: 6,  sr: 23, sc: 20 } ] },
        { unit: "GOH_1", type: "multiMarch", ccIndex: 1, speed: SPEED, path: [ { r: 10, c: 8,  sr: 29, sc: 15 }, { r: 10, c: 9,  sr: 23, sc: 10 } ] },
        { unit: "GOH_2", type: "multiMarch", ccIndex: 0, speed: SPEED, path: [ { r: 10, c: 10, sr: 29, sc: 15 }, { r: 10, c: 9,  sr: 23, sc: 20 } ] },
        { unit: "GOH_2", type: "multiMarch", ccIndex: 1, speed: SPEED, path: [ { r: 10, c: 11, sr: 29, sc: 15 }, { r: 10, c: 12, sr: 23, sc: 10 } ] },

        // SC 1 CC -> towards Blk 1 (right)
        { unit: "SC_1", type: "multiMarch", ccIndex: 0, speed: SPEED, path: [ { r: 9, c: 7, sr: 29, sc: 15 }, { ...R10_CC_Y, c: 8, sc: 12 } ] },
        // SC 2, 3, 4 CCs -> towards Blk 11 (left)
        { unit: "SC_2", type: "multiMarch", ccIndex: 0, speed: SPEED, path: [ { r: 9, c: 8,  sr: 29, sc: 15 }, { ...R10_CC_Y, c: 8, sc: 24 } ] },
        { unit: "SC_3", type: "multiMarch", ccIndex: 0, speed: SPEED, path: [ { r: 9, c: 10, sr: 29, sc: 15 }, { ...R10_CC_Y, c: 9, sc: 6  } ] },
        { unit: "SC_4", type: "multiMarch", ccIndex: 0, speed: SPEED, path: [ { r: 9, c: 11, sr: 29, sc: 15 }, { ...R10_CC_Y, c: 9, sc: 18 } ] },

        // SC 5 & 6 CCs -> Blk 1 (right), cut down C9 (between SC 2 & 3), turn to Blk 1 (right)
        { unit: "SC_5", type: "multiMarch", ccIndex: 0, speed: SPEED, path: [ { r: 8, c: 7, sr: 29, sc: 15 }, { r: 8, c: 9, sr: 29, sc: 15 }, { ...R10_CC_Y, c: 9, sc: 15 }, { ...R10_CC_Y, c: 10, sc: 0  } ] },
        { unit: "SC_6", type: "multiMarch", ccIndex: 0, speed: SPEED, path: [ { r: 8, c: 8, sr: 29, sc: 15 }, { r: 8, c: 9, sr: 29, sc: 15 }, { ...R10_CC_Y, c: 9, sc: 15 }, { ...R10_CC_Y, c: 10, sc: 12 } ] },

        // SC 7 CC -> Blk 1 (right), cut down between SC 3 & 4, turn to Blk 11 (left)
        { unit: "SC_7", type: "multiMarch", ccIndex: 0, speed: SPEED, path: [ { r: 8, c: 10, sr: 29, sc: 15 }, { r: 8, c: 10, sr: 29, sc: 28 }, { ...R10_CC_Y, c: 10, sc: 28 }, { ...R10_CC_Y, c: 10, sc: 24 } ] },
        // SC 8 CC -> Blk 1 (right), drop down once crossing into C12, turn to Blk 11 (left)
        { unit: "SC_8", type: "multiMarch", ccIndex: 0, speed: SPEED, path: [ { r: 8, c: 11, sr: 29, sc: 15 }, { r: 8, c: 12, sr: 29, sc: 5  }, { ...R10_CC_Y, c: 12, sc: 5  }, { ...R10_CC_Y, c: 11, sc: 6  } ] },

        // CFP + P2IC march down slightly to clear GOH line (PC holds until Step 2)
        { unit: "CFP",  type: "march", from: "CFP",  to: { r: 11, c: 9, sr: 12, sc: 15 }, delay: 0, duration: 4, linear: true },
        { unit: "P2IC", type: "march", from: "P2IC", to: { r: 11, c: 9, sr: 8,  sc: 15 }, delay: 0, duration: 4, linear: true },
      ],
    },
    {
      label: "2. Double Beat — CFP + P2IC and PC move to left of GOH 1 near Blk 11",
      cue: "Double Beat",
      duration: 6,
      actions: [
        { unit: "CFP",  type: "multiMarch", speed: SPEED, path: [ { r: 11, c: 9, sr: 12, sc: 15 }, { r: 11, c: 6, sr: 12, sc: 15 }, { r: 10, c: 6, sr: 23, sc: 0 } ] },
        { unit: "P2IC", type: "multiMarch", speed: SPEED, path: [ { r: 11, c: 9, sr: 8,  sc: 15 }, { r: 11, c: 6, sr: 8,  sc: 15 }, { r: 10, c: 6, sr: 23, sc: 6 } ] },
        { unit: "PC",   type: "multiMarch", speed: SPEED, path: [ "PC", { r: 11, c: 5, sr: 29, sc: 15 }, { r: 10, c: 5, sr: 23, sc: 15 } ] },
      ],
    },
  ],
};
