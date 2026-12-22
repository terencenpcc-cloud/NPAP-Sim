// plans/2027-option-a/modules/03-march-out.js (v2.1)
// Part 1: March Past CC repositioning using exact dynamic after-march-in start points,
// 6-grid SFP/GOH flanks, CFP pivoting around cadet 1 (not center),
// then CFP + P2IC + PC marching West to R11 C6/C7 before heading North to the left of GOH 1.

const SPEED = 16; // consistent with 01-march-in.js
const R10_CC_Y = { r: 10, sr: 2 }; // 2 grids below horizontal dark-grey bar

// CFP pivot anchor after clearing GOH line (just below R10 horizontal bar)
const CFP_WHEEL_SPOT = { r: 11, c: 9, sr: 8, sc: 15 };
// R11 waypoint near Blk 11 (just right of the C5/C6 or C6/C7 vertical bar) before heading North
const CFP_R11_LEFT   = { r: 11, c: 6, sr: 8, sc: 10 };
// Final CFP anchor left of GOH 1 near Blk 11
const CFP_FINAL_LEFT = { r: 10, c: 6, sr: 20, sc: 10 };

// PC waypoints: left along R11 to spot just left of the vertical bar, then straight North
const PC_R11_LEFT    = { r: 11, c: 5, sr: 29, sc: 26 };
const PC_FINAL_LEFT  = { r: 10, c: 5, sr: 24, sc: 26 };

export default {
  title: "03 March Out",
  startHidden: false,
  steps: [
    {
      label: "1. Drumroll — CCs reposition; CFP marches down & pivots on cadet 1 toward Blk 11",
      cue: "Drumroll",
      duration: 8,
      actions: [
        // SFP CCs: march left in own row to 6 grids past leftmost cadet, then North to middle row
        { unit: "SFP_1", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", "ccLeftRow", "ccLeftMid"] },
        { unit: "SFP_2", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", "ccLeftRow", "ccLeftMid"] },
        { unit: "SFP_3", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", "ccLeftRow", "ccLeftMid"] },
        { unit: "SFP_4", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", "ccLeftRow", "ccLeftMid"] },

        // GOH CCs: march left/right in own row to 6 grids past outer column, then North to middle row
        { unit: "GOH_1", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", "ccLeftRow",  "ccLeftMid"] },
        { unit: "GOH_1", type: "multiMarch", ccIndex: 1, speed: SPEED, path: ["ccStart", "ccRightRow", "ccRightMid"] },
        { unit: "GOH_2", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", "ccLeftRow",  "ccLeftMid"] },
        { unit: "GOH_2", type: "multiMarch", ccIndex: 1, speed: SPEED, path: ["ccStart", "ccRightRow", "ccRightMid"] },

        // SC 1 CC -> start from exact post-march-in spot, move towards Blk 1 (right)
        { unit: "SC_1", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", { ...R10_CC_Y, c: 8, sc: 12 }] },
        // SC 2, 3, 4 CCs -> move towards Blk 11 (left)
        { unit: "SC_2", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", { ...R10_CC_Y, c: 8, sc: 24 }] },
        { unit: "SC_3", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", { ...R10_CC_Y, c: 9, sc: 6  }] },
        { unit: "SC_4", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", { ...R10_CC_Y, c: 9, sc: 18 }] },

        // SC 5 & 6 CCs -> Blk 1 (right), cut down C9 (between SC 2 & 3), turn to Blk 1 (right)
        { unit: "SC_5", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", { r: 9, c: 9, sr: 2, sc: 15 }, { ...R10_CC_Y, c: 9, sc: 15 }, { ...R10_CC_Y, c: 10, sc: 0  }] },
        { unit: "SC_6", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", { r: 9, c: 9, sr: 2, sc: 15 }, { ...R10_CC_Y, c: 9, sc: 15 }, { ...R10_CC_Y, c: 10, sc: 12 }] },

        // SC 7 CC -> Blk 1 (right), cut down between SC 3 & 4, turn to Blk 11 (left)
        { unit: "SC_7", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", { r: 9, c: 10, sr: 2, sc: 28 }, { ...R10_CC_Y, c: 10, sc: 28 }, { ...R10_CC_Y, c: 10, sc: 24 }] },
        // SC 8 CC -> Blk 1 (right), drop down once crossing into C12, turn to Blk 11 (left)
        { unit: "SC_8", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", { r: 9, c: 12, sr: 2, sc: 5  }, { ...R10_CC_Y, c: 12, sc: 5  }, { ...R10_CC_Y, c: 11, sc: 6  }] },

        // CFP + P2IC march down past GOH line, then pivot 90° clockwise ON CADET 1 (PC holds until Step 2)
        { unit: "CFP",  type: "cfpExitWheel", from: "CFP", to: CFP_WHEEL_SPOT, delay: 0, duration: 5, split: 0.45 },
        { unit: "P2IC", type: "cfpExitWheel", from: "CFP", to: CFP_WHEEL_SPOT, delay: 0, duration: 5, split: 0.45, behindDist: 3 },
      ],
    },
    {
      label: "2. Double Beat — CFP + P2IC and PC move West along R11, then North to left of GOH 1",
      cue: "Double Beat",
      duration: 8,
      actions: [
        // Stay locked in pivoted 4x2 West-facing formation while moving West then straight North
        { unit: "CFP",  type: "cfpMultiMarch", speed: SPEED, path: [CFP_WHEEL_SPOT, CFP_R11_LEFT, CFP_FINAL_LEFT] },
        { unit: "P2IC", type: "cfpMultiMarch", speed: SPEED, path: [CFP_WHEEL_SPOT, CFP_R11_LEFT, CFP_FINAL_LEFT], behindDist: 3 },
        // PC goes left along R11 to his spot left of the vertical bar, then straight North
        { unit: "PC",   type: "multiMarch",    speed: SPEED, path: ["PC", PC_R11_LEFT, PC_FINAL_LEFT] },
      ],
    },
  ],
};
