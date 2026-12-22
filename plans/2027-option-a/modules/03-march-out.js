// plans/2027-option-a/modules/03-march-out.js (v2.4)
// Part 1: March Past CC repositioning using exact dynamic after-march-in start points,
// 3-grid SFP/GOH flanks, CFP wheeling smoothly while moving to the pivot spot (flush right of C8/C9 bar),
// then CFP + P2IC moving North at R11C7 and PC aligned vertically with P2IC (sr: 25.5) at R11C6.

const SPEED = 16; // consistent with 01-march-in.js
const R10_CC_Y = { r: 10, sr: 2 }; // 2 grids below horizontal dark-grey bar

// CFP math (4x2, gapX=3, gapY=3): halfW = 4.5, halfH = 1.5
// Rotated 90° CW: vertical midpoint (and P2IC's exact Y) = anchor.sr + 6
const CFP_WHEEL_SPOT = { r: 11, c: 9, sr: 7.5,  sc: 5.5 };
const CFP_R11_LEFT   = { r: 11, c: 7, sr: 7.5,  sc: 5.5 };
const CFP_FINAL_LEFT = { r: 10, c: 7, sr: 19.5, sc: 5.5 };

// PC waypoints: West along R11 to R11C6 (2 grids left of C6/C7 bar), then straight North
// to sr: 25.5 (= CFP_FINAL_LEFT.sr + 6) so PC aligns horizontally with P2IC at the midpoint of the 2 grids
const PC_R11_LEFT    = { r: 11, c: 6, sr: 29,   sc: 27 };
const PC_FINAL_LEFT  = { r: 10, c: 6, sr: 25.5, sc: 27 };

export default {
  title: "03 March Out",
  startHidden: false,
  steps: [
    {
      label: "1. Drumroll — CCs reposition; CFP wheels while marching down to Blk 11",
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

        // CFP + P2IC wheel 90° CW simultaneously while moving to pivot spot (PC holds until Step 2)
        { unit: "CFP",  type: "cfpExitWheel", from: "CFP", to: CFP_WHEEL_SPOT, delay: 0, duration: 5 },
        { unit: "P2IC", type: "cfpExitWheel", from: "CFP", to: CFP_WHEEL_SPOT, delay: 0, duration: 5, behindDist: 3 },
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
        // PC goes left along R11 to R11C6 (2 grids left of C6/C7 bar), then straight North to sr: 25.5
        { unit: "PC",   type: "multiMarch",    speed: SPEED, path: ["PC", PC_R11_LEFT, PC_FINAL_LEFT] },
      ],
    },
  ],
};
