// venue/unity-square.js
// Permanent HTA Unity Square geometry (13 major rows x 17 major cols)
// Each major cell is 31x31 sub-tiles, overlapping adjacent cells by 1 border tile (stride = 30).

export const UNITY_SQUARE = {
  majorRows: 13,
  majorCols: 17,
  cellSize: 31,      // sub-tiles per cell including both border edges
  stride: 30,        // cellSize - 1 (overlap step)

  // Total sub-tile grid count: 511 x 391
  get totalSubCols() { return this.majorCols * this.stride + 1; },
  get totalSubRows() { return this.majorRows * this.stride + 1; },

  // Dark-grey bar pattern on each 31-tile edge: [5 gap][21 bar][5 gap]
  tileBar: {
    cornerGap: 5,
    length: 21,
  },

  // 4 Grass Patches: each 3x3 major grids along Rows 2 to 4
  // Walkways occupy Cols 1, 5, 9, 13, 17
  grassPatches: [
    { id: "GP1", label: "Grass 1", r1: 2, r2: 4, c1: 2,  c2: 4 },
    { id: "GP2", label: "Grass 2", r1: 2, r2: 4, c1: 6,  c2: 8 },
    { id: "GP3", label: "Grass 3", r1: 2, r2: 4, c1: 10, c2: 12 },
    { id: "GP4", label: "Grass 4", r1: 2, r2: 4, c1: 14, c2: 16 },
  ],

  // Exterior landmarks positioned in major grid units (1-based; decimals allowed)
  // depthSub controls vertical height in sub-tiles (scales cleanly with zoom)
  landmarks: [
    { id: "BLK_12",       label: "BLK 12 / TRAINING COMMAND", side: "top",    c1: 1,    c2: 17,   depthSub: 18 },
    { id: "BLK_11",       label: "BLK 11",                    side: "left",   r1: 1,    r2: 13,   depthSub: 18 },
    { id: "BLK_1",        label: "BLK 1",                     side: "right",  r1: 1,    r2: 13,   depthSub: 18 },
    { id: "MESS_HALL",    label: "MESS HALL",                 side: "bottom", c1: 1,    c2: 3.5,  depthSub: 100, extendLeftSub: 28 },
    { id: "FUP_1",        label: "FUP 1",                     side: "bottom", c1: 4.5,  c2: 5,    depthSub: 100, kind: "fup" },
    { id: "GRANDSTAND",   label: "GRANDSTAND (DRILL SHED)",   side: "bottom", c1: 6,    c2: 12,   depthSub: 100 },
    { id: "FUP_2",        label: "FUP 2",                     side: "bottom", c1: 13,   c2: 13.5, depthSub: 100, kind: "fup" },
    { id: "HARMONY_HALL", label: "HARMONY HALL",              side: "bottom", c1: 14.5, c2: 17,   depthSub: 100, extendRightSub: 28 },
  ],

  // Named waypoints for choreography modules (1-based major row/col, 0..30 sub-tile)
  waypoints: {
    LEFT_TUNNEL:   { r: 13, c: 7,  sr: 30, sc: 30, label: "L Tunnel" },
    RIGHT_TUNNEL:  { r: 13, c: 10, sr: 30, sc: 30, label: "R Tunnel" },
    FUP_1_ENTRY:   { r: 13, c: 4,  sr: 30, sc: 30, label: "FUP 1 Entry" },
    FUP_2_ENTRY:   { r: 13, c: 13, sr: 30, sc: 30, label: "FUP 2 Entry" },
  },
};

/**
 * Convert 1-based major (row, col) + optional (subRow, subCol)
 * into absolute sub-tile coordinates (x, y) in [0..510, 0..390].
 */
export function gridToSub(r, c, sr = 0, sc = 0) {
  return {
    x: (c - 1) * UNITY_SQUARE.stride + sc,
    y: (r - 1) * UNITY_SQUARE.stride + sr,
  };
}
