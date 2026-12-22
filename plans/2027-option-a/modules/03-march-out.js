// plans/2027-option-a/modules/03-march-out.js (v2.3)
// Part 1: March Past CC repositioning using exact dynamic after-march-in start points,
// 3-grid SFP/GOH flanks, CFP pivoting around cadet 1 (snapped flush right of the C8/C9 bar
// and shifted 0.5 grid up onto exact integer sub-tiles),
// then CFP + P2IC moving North at R11C7 and PC moving North at R11C6
// (2 grids left of the dark-grey vertical bar between C6 and C7).

const SPEED = 16; // consistent with 01-march-in.js
const R10_CC_Y = { r: 10, sr: 2 }; // 2 grids below horizontal dark-grey bar

// CFP math (4x2, gapX=3, gapY=3): halfW = 4.5, halfH = 1.5
// Because cadet 1 sits at (anchor.x - 4.5, anchor.y + 1.5), adding .5 to sr/sc
// lands every CFP cadet squarely on integer grid tiles instead of straddling lines.
// sc: 5.5 -> cadet 1 sits at sc: 1 (immediately right of the dark-grey bar at sc: 0).
// sr: 7.5 -> cadet 1 sits at sr: 9 (0.5 grid higher than the old 9.5).
const CFP_WHEEL_SPOT = { r: 11, c: 9, sr: 7.5, sc: 5.5 };
// CFP waypoint in R11C7 (flush right of the vertical bar between C6 & C7) before heading North
const CFP_R11_LEFT   = { r: 11, c: 7, sr: 7.5, sc: 5.5 };
// Final CFP anchor left of GOH 1, straight North along R11C7
const CFP_FINAL_LEFT = { r: 10, c: 7, sr: 19.5, sc: 5.5 };

// PC waypoints: West along R11 to R11C6 (2 grids left of the dark-grey bar between C6 & C7), then straight North
const PC_R11_LEFT    = { r: 11, c: 6, sr: 29, sc: 27 };
const PC_FINAL_LEFT  = { r: 10, c: 6, sr: 24, sc: 27 };

export default {
  title: "03 March Out",
  startHidden: false,
  steps: [
    {
      label: "1. Drumroll — CCs reposition; CFP marches down & pivots on cadet 1 toward Blk 11",
      cue: "Drumroll",
      duration: 8,
      actions: [
        // SFP CCs: march left in own row to 3 grids past leftmost cadet, then North to middle row
        { unit: "SFP_1", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", "ccLeftRow", "ccLeftMid"] },
        { unit: "SFP_2", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", "ccLeftRow", "ccLeftMid"] },
        { unit: "SFP_3", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", "ccLeftRow", "ccLeftMid"] },
        { unit: "SFP_4", type: "multiMarch", ccIndex: 0, speed: SPEED, path: ["ccStart", "ccLeftRow", "ccLeftMid"] },

        // GOH CCs: march left/right in own row to 3 grids past outer column, then North to middle row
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
      label: "2. Double Beat — CFP + P2IC move North at R11C7; PC moves North at R11C6",
      cue: "Double Beat",
      duration: 10,
      actions: [
        // Stay locked in pivoted 4x2 West-facing formation while moving West then straight North at R11C7
        { unit: "CFP",  type: "cfpMultiMarch", speed: SPEED, path: [CFP_WHEEL_SPOT, CFP_R11_LEFT, CFP_FINAL_LEFT] },
        { unit: "P2IC", type: "cfpMultiMarch", speed: SPEED, path: [CFP_WHEEL_SPOT, CFP_R11_LEFT, CFP_FINAL_LEFT], behindDist: 3 },
        // PC goes left along R11 to R11C6 (2 grids left of C6/C7 bar), then straight North to final spot
        { unit: "PC",   type: "multiMarch",    speed: SPEED, path: ["PC", PC_R11_LEFT, PC_FINAL_LEFT] },
      ],
    },
  ],
};
