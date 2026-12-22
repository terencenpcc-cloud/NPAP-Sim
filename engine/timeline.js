// engine/timeline.js (v2.29)
// Playback engine with synchronized per-rank inner-pivot wheeling (no stacking),
// stationary outer-lane CC pivot hold, linear constant-speed commander swaps,
// CFP inner-pivot fanning/exit wheel around cadet 1, and dynamic multiMarch CC repositioning.

import { UNITY_SQUARE, gridToSub } from "../venue/unity-square.js?v=12";

export function resolvePoint(ref, basePositions) {
  if (!ref) return null;
  if (typeof ref === "string") {
    if (UNITY_SQUARE.waypoints[ref]) {
      const wp = UNITY_SQUARE.waypoints[ref];
      return gridToSub(wp.r, wp.c, wp.sr, wp.sc);
    }
    if (basePositions[ref]) return { ...basePositions[ref] };
    return null;
  }
  if (typeof ref === "object" && ref.r !== undefined && ref.c !== undefined) {
    return gridToSub(ref.r, ref.c, ref.sr ?? 0, ref.sc ?? 0);
  }
  return null;
}

function samplePivotPoint(fromX, fromY, cornerY, dirX, distFromPivot, s, turnSpan) {
  const leg1 = Math.max(0, fromY - cornerY);
  const effectiveS = Math.max(0, s);

  if (effectiveS <= leg1) {
    return {
      x: fromX - dirX * distFromPivot,
      y: fromY - effectiveS,
    };
  }

  const sTurn = effectiveS - leg1;
  if (sTurn <= turnSpan) {
    const theta = (sTurn / turnSpan) * (Math.PI / 2);
    return {
      x: fromX - dirX * distFromPivot * Math.cos(theta),
      y: cornerY - distFromPivot * Math.sin(theta),
    };
  }

  const sLeg2 = sTurn - turnSpan;
  return {
    x: fromX + dirX * sLeg2,
    y: cornerY - distFromPivot,
  };
}

function buildSnakeCadets(ct, anchorBase, from, turnAt, rawP, act) {
  const dirX = anchorBase.x >= turnAt.x ? 1 : -1;
  const fromX = turnAt.x;
  const cornerY = turnAt.y;
  const fromY = from.y;
  const halfW = ((ct.cols - 1) * ct.gapX) / 2;
  const rankGap = act.rankGap ?? ct.gapX;
  const turnSpan = act.turnSpan ?? Math.min(2.4, rankGap * 0.8);

  const leg1 = Math.max(0, fromY - cornerY);
  const leg2 = Math.abs(anchorBase.x - fromX) + halfW;
  const maxS = leg1 + turnSpan + leg2 + (ct.cols - 1) * rankGap;

  const leadS = rawP * maxS;
  const cadets = [];

  for (let colIdx = 0; colIdx < ct.cols; colIdx++) {
    const rankFromLead = dirX === 1 ? (ct.cols - 1 - colIdx) : colIdx;
    const rankTargetX = anchorBase.x - halfW + colIdx * ct.gapX;
    const rankMaxS = leg1 + turnSpan + Math.abs(rankTargetX - fromX);
    const s = Math.min(rankMaxS, leadS - rankFromLead * rankGap);
    if (s < 0) continue;

    for (let rowIdx = 0; rowIdx < ct.rows; rowIdx++) {
      const distFromPivot = (ct.rows - 1 - rowIdx) * (ct.gapY ?? 2);
      const pt = samplePivotPoint(fromX, fromY, cornerY, dirX, distFromPivot, s, turnSpan);
      cadets.push({ x: pt.x, y: pt.y, isMarker: false });
    }
  }

  const ccOffsetY = ct.markerOffsetY ?? 3;
  const markerColIndices = Array.isArray(ct.markers)
    ? ct.markers
    : ct.marker
      ? [(ct.cols - 1) / 2]
      : [];

  for (const colIdx of markerColIndices) {
    const rankFromLead = dirX === 1 ? (ct.cols - 1 - colIdx) : colIdx;
    const rankTargetX = anchorBase.x - halfW + colIdx * ct.gapX;
    const rankMaxS = leg1 + turnSpan + Math.abs(rankTargetX - fromX);
    const s = Math.min(rankMaxS, leadS - rankFromLead * rankGap);
    if (s < 0) continue;

    const ccLineX = fromX + dirX * ccOffsetY;
    const ccLineY = cornerY + ccOffsetY;
    let mx, my;

    if (s <= leg1 - ccOffsetY) {
      mx = ccLineX;
      my = fromY - s;
    } else if (s <= leg1 + turnSpan + ccOffsetY) {
      mx = ccLineX;
      my = ccLineY;
    } else {
      const sLeg2 = s - leg1 - turnSpan;
      mx = fromX + dirX * sLeg2;
      my = ccLineY;
    }

    cadets.push({ x: mx, y: my, isMarker: true });
  }

  return cadets;
}

function rotateLocal(lx, ly, theta) {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  return { x: lx * c - ly * s, y: lx * s + ly * c };
}

function buildCFPPivotAroundFlag(ct, anchorBase, heading) {
  const halfW = ((ct.cols - 1) * ct.gapX) / 2;
  const halfH = ((ct.rows - 1) * ct.gapY) / 2;
  // Cadet 1 / State Flag = front row, viewer's left (col 0, row 1)
  const px = -halfW;
  const py = halfH;
  const flagWorldX = anchorBase.x + px;
  const flagWorldY = anchorBase.y + py;
  const cadets = [];

  for (let row = 0; row < ct.rows; row++) {
    for (let col = 0; col < ct.cols; col++) {
      const lx = -halfW + col * ct.gapX;
      const ly = -halfH + row * ct.gapY;
      const off = rotateLocal(lx - px, ly - py, heading);
      cadets.push({ x: flagWorldX + off.x, y: flagWorldY + off.y, isMarker: false });
    }
  }
  return cadets;
}

function buildSCMorphedCadets(ct, anchor, gapX, gapY, blueCoords = null) {
  const halfW = ((ct.cols - 1) * gapX) / 2;
  const halfH = ((ct.rows - 1) * gapY) / 2;
  const blueSet = new Set((blueCoords || []).map(([r, c]) => `${r},${c}`));
  const cadets = [];
  for (let row = 0; row < ct.rows; row++) {
    for (let col = 0; col < ct.cols; col++) {
      cadets.push({
        x: anchor.x - halfW + col * gapX,
        y: anchor.y - halfH + row * gapY,
        isMarker: false,
        isBlue: blueSet.has(`${row},${col}`),
      });
    }
  }
  return cadets;
}

function buildFUPColumnCadets(ct, anchor, gapX = 2, gapY = 2.5) {
  // Renders a contingent rotated 90° into a 3-wide North-facing column inside an FUP.
  // depth = ct.cols (10 for SC, 11/12 for SFP), width = ct.rows (3).
  const depth = ct.cols;
  const width = ct.rows;
  const halfW = ((width - 1) * gapX) / 2;
  const halfH = ((depth - 1) * gapY) / 2;
  const cadets = [];
  for (let row = 0; row < depth; row++) {
    for (let col = 0; col < width; col++) {
      cadets.push({
        x: anchor.x - halfW + col * gapX,
        y: anchor.y - halfH + row * gapY,
        isMarker: false,
      });
    }
  }
  const ccs = [{ x: anchor.x, y: anchor.y - halfH - 2.5 }];
  return { cadets, ccs };
}

function samplePolyline(points, dist) {
  let remaining = Math.max(0, dist);
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const segLen = Math.hypot(b.x - a.x, b.y - a.y);
    if (remaining <= segLen || i === points.length - 2) {
      const p = segLen > 0 ? Math.min(1, remaining / segLen) : 1;
      return { x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p };
    }
    remaining -= segLen;
  }
  return points[points.length - 1];
}

function polylineLength(points) {
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    total += Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
  }
  return total;
}

function sampleMarchPastPoint(corners, s, outerOffset, turnSpan, rightPivotOffset = null) {
  // Corners: array of world points [P0, P1, ..., Pn].
  // Supports negative `s` by extrapolating straight backward along leg 0
  // so trailing units (GOH 1, GOH 2, etc.) NEVER stack at a spawn portal at P0.
  //
  // Left-hand normal in screen/grid coords (+X East, +Y South):
  //   Heading West  (-1,  0) -> ( 0, -1) North
  //   Heading South ( 0,  1) -> (-1,  0) West
  //   Heading East  ( 1,  0) -> ( 0,  1) South
  //
  // RIGHT WHEEL (East -> South, cross > 0):
  //   Pivots clockwise around the South-East (inner) file at
  //     pivot = seg.b + seg.n * rightPivotOffset.
  //   After the wheel finishes, the outgoing segment's `localS` MUST start from
  //   the exact end of that wheel arc (`pivot + next.n * (outerOffset - rightPivotOffset)`)
  //   so no cadet ever teleports backward/north when transitioning onto the South leg.
  if (!corners || corners.length < 2) return { x: 0, y: 0 };

  const segs = [];
  for (let i = 0; i < corners.length - 1; i++) {
    const a = corners[i];
    const b = corners[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len < 1e-6) continue;
    const ux = dx / len;
    const uy = dy / len;
    segs.push({ a, b, len, ux, uy, nx: -uy, ny: ux });
  }
  if (!segs.length) return { ...corners[0] };

  if (s < 0) {
    const seg0 = segs[0];
    return {
      x: seg0.a.x + seg0.ux * s + seg0.nx * outerOffset,
      y: seg0.a.y + seg0.uy * s + seg0.ny * outerOffset,
    };
  }

  let cursor = 0;
  // Track offset added to seg.a when the previous turn was a RIGHT WHEEL
  let carryX = 0;
  let carryY = 0;

  for (let i = 0; i < segs.length; i++) {
    const seg = segs[i];
    if (s <= cursor + seg.len || i === segs.length - 1) {
      const localS = Math.min(seg.len, Math.max(0, s - cursor));
      return {
        x: seg.a.x + carryX + seg.ux * localS + seg.nx * outerOffset,
        y: seg.a.y + carryY + seg.uy * localS + seg.ny * outerOffset,
      };
    }
    cursor += seg.len;

    const next = segs[i + 1];
    const cross = seg.ux * next.uy - seg.uy * next.ux;
    const isRightWheel = cross > 0.01 && rightPivotOffset !== null;

    if (isRightWheel) {
      const pivotX = seg.b.x + carryX + seg.nx * rightPivotOffset;
      const pivotY = seg.b.y + carryY + seg.ny * rightPivotOffset;
      const rel = outerOffset - rightPivotOffset; // 0 for inner pivot guy

      if (s <= cursor + turnSpan) {
        const p = turnSpan > 0 ? (s - cursor) / turnSpan : 1;
        const a0 = Math.atan2(seg.ny, seg.nx);
        const a1 = Math.atan2(next.ny, next.nx);
        let dA = a1 - a0;
        while (dA > Math.PI) dA -= Math.PI * 2;
        while (dA < -Math.PI) dA += Math.PI * 2;
        const ang = a0 + dA * p;
        return {
          x: pivotX + Math.cos(ang) * rel,
          y: pivotY + Math.sin(ang) * rel,
        };
      }

      // Carry the exact end-of-turn displacement into the next straight leg
      // End of arc is: pivot + next.n * (outerOffset - rightPivotOffset)
      // Straight formula uses: next.a + carry + next.n * outerOffset
      // So carry = (pivot - next.a) - next.n * rightPivotOffset
      carryX = (pivotX - next.a.x) - next.nx * rightPivotOffset;
      carryY = (pivotY - next.a.y) - next.ny * rightPivotOffset;
    } else {
      if (s <= cursor + turnSpan) {
        const p = turnSpan > 0 ? (s - cursor) / turnSpan : 1;
        const a0 = Math.atan2(seg.ny, seg.nx);
        const a1 = Math.atan2(next.ny, next.nx);
        let dA = a1 - a0;
        while (dA > Math.PI) dA -= Math.PI * 2;
        while (dA < -Math.PI) dA += Math.PI * 2;
        const ang = a0 + dA * p;
        return {
          x: seg.b.x + carryX + Math.cos(ang) * outerOffset,
          y: seg.b.y + carryY + Math.sin(ang) * outerOffset,
        };
      }
      // Left wheel ends exactly at next.a + next.n * outerOffset
      carryX = 0;
      carryY = 0;
    }
    cursor += turnSpan;
  }

  const last = segs[segs.length - 1];
  return {
    x: last.b.x + carryX + last.nx * outerOffset,
    y: last.b.y + carryY + last.ny * outerOffset,
  };
}

function getEffectiveLeadOffset(act, leadS) {
  let off = act.leadOffset ?? 0;
  if (act.startLeadOffset !== undefined && act.rampEndS !== undefined) {
    const startS = act.rampStartS ?? 0;
    const rp = Math.max(0, Math.min(1, (leadS - startS) / Math.max(0.001, act.rampEndS - startS)));
    off = act.startLeadOffset + (off - act.startLeadOffset) * rp;
  }
  return off;
}

function sampleAlignedCCPoint(corners, s, outerOffset, turnSpan) {
  // Samples an aligned CC position (with negative outerOffset, e.g. -4 = 3 empty grids
  // outside/right of the bottom rank). During a corner wheel, the CC holds cleanly at the
  // corner point on the incoming CC lane until the aligned 5th guy finishes wheeling,
  // then steps off South together alongside the 5th guy.
  if (!corners || corners.length < 2) return { x: 0, y: 0 };

  const segs = [];
  for (let i = 0; i < corners.length - 1; i++) {
    const a = corners[i];
    const b = corners[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len < 1e-6) continue;
    const ux = dx / len;
    const uy = dy / len;
    segs.push({ a, b, len, ux, uy, nx: -uy, ny: ux });
  }
  if (!segs.length) return { ...corners[0] };

  if (s < 0) {
    const seg0 = segs[0];
    return {
      x: seg0.a.x + seg0.ux * s + seg0.nx * outerOffset,
      y: seg0.a.y + seg0.uy * s + seg0.ny * outerOffset,
    };
  }

  let cursor = 0;
  for (let i = 0; i < segs.length; i++) {
    const seg = segs[i];
    const next = segs[i + 1];
    const holdMargin = next && outerOffset < 0 ? Math.abs(outerOffset) : 0;

    if (s <= cursor + seg.len - holdMargin || i === segs.length - 1) {
      const localS = Math.min(seg.len, Math.max(0, s - cursor));
      return {
        x: seg.a.x + seg.ux * localS + seg.nx * outerOffset,
        y: seg.a.y + seg.uy * localS + seg.ny * outerOffset,
      };
    }

    if (s <= cursor + seg.len + turnSpan + holdMargin) {
      // Hold cleanly at the exact intersection of the incoming and outgoing CC lanes
      // (mirrors buildSnakeCadets in March In) until the aligned 5th guy finishes wheeling.
      return {
        x: seg.b.x + next.nx * outerOffset,
        y: seg.b.y + seg.ny * outerOffset,
      };
    }

    cursor += seg.len + turnSpan;
  }

  const last = segs[segs.length - 1];
  return {
    x: last.b.x + last.nx * outerOffset,
    y: last.b.y + last.ny * outerOffset,
  };
}

function buildMarchPastUnits(act, ct, corners, leadS, turnSpan) {
  let rankGap = act.rankGap ?? ct?.gapX ?? 3;
  let fileGap = act.fileGap ?? ct?.gapY ?? 3;
  if (act.startRankGap !== undefined || act.startFileGap !== undefined) {
    const gStart = act.gapRampStartS ?? 0;
    const gEnd = act.gapRampEndS ?? 40;
    const gp = Math.max(0, Math.min(1, (leadS - gStart) / Math.max(0.001, gEnd - gStart)));
    if (act.startRankGap !== undefined) rankGap = act.startRankGap + (rankGap - act.startRankGap) * gp;
    if (act.startFileGap !== undefined) fileGap = act.startFileGap + (fileGap - act.startFileGap) * gp;
  }
  const baseOffset = getEffectiveLeadOffset(act, leadS);
  const rightPivotOffset = act.rightPivotOffset ?? null;

  if (act.unit === "PC" || act.unit === "P2IC") {
    const pt = sampleMarchPastPoint(corners, leadS - baseOffset, act.outerOffset ?? 0, turnSpan, rightPivotOffset);
    return { pos: pt };
  }

  // CFP in 4x2 rotated column: 2 ranks along travel (gap 3), 4 abreast across travel (gap 3)
  if (act.unit === "CFP" && ct) {
    const cadets = [];
    const colsAlong = act.colsAlong ?? 2;
    const rowsAcross = act.rowsAcross ?? 4;
    const cfpPivot = rightPivotOffset ?? ((act.outerOffset ?? 0) + (rowsAcross - 1) * fileGap);
    for (let c = 0; c < colsAlong; c++) {
      const s = leadS - baseOffset - c * rankGap;
      for (let r = 0; r < rowsAcross; r++) {
        const pt = sampleMarchPastPoint(corners, s, (act.outerOffset ?? 0) + r * fileGap, turnSpan, cfpPivot);
        cadets.push({ x: pt.x, y: pt.y, isMarker: false });
      }
    }
    return { cadets };
  }

  // GOH / SFP / SC contingents (3 ranks deep, preserving fixed internal spacing + moving CCs together!)
  if (ct) {
    const cadets = [];
    const gohPivot = rightPivotOffset ?? ((act.outerOffset ?? 0) + (ct.rows - 1) * fileGap);
    const blueCoords = act.blueCoords || null;
    const blueSet = blueCoords ? new Set(blueCoords.map(([r, c]) => `${r},${c}`)) : null;

    for (let colIdx = 0; colIdx < ct.cols; colIdx++) {
      const s = leadS - baseOffset - colIdx * rankGap;
      for (let rowIdx = 0; rowIdx < ct.rows; rowIdx++) {
        const outerOff = (act.outerOffset ?? 0) + (ct.rows - 1 - rowIdx) * fileGap;
        const pt = sampleMarchPastPoint(corners, s, outerOff, turnSpan, gohPivot);
        cadets.push({
          x: pt.x,
          y: pt.y,
          isMarker: false,
          isBlue: blueSet ? blueSet.has(`${rowIdx},${colIdx}`) : false,
        });
      }
    }

    // Move contingent CC(s) right along with the contingent
    const ccs = [];
    const midOuter = (act.outerOffset ?? 0) + ((ct.rows - 1) / 2) * fileGap;
    if (act.ccStartLeadOffset !== undefined || act.ccTargetLeadOffset !== undefined) {
      // Aligned CC mode (used for SC 1-8): ramps smoothly from start offset to target (e.g. 5th guy)
      // so SC 1-4 CCs slow down at varying speeds and SC 5-8 CCs speed up at varying speeds.
      const startOff = act.ccStartLeadOffset ?? act.ccTargetLeadOffset ?? baseOffset;
      const targetOff = act.ccTargetLeadOffset ?? startOff;
      const rStart = act.ccRampStartS ?? 0;
      const rEnd = act.ccRampEndS ?? 120;
      const rp = Math.max(0, Math.min(1, (leadS - rStart) / Math.max(0.001, rEnd - rStart)));
      const ccOff = startOff + (targetOff - startOff) * rp;
      const startOuter = act.ccStartOuterOffset ?? act.ccOuterOffset ?? midOuter;
      const targetOuter = act.ccOuterOffset ?? startOuter;
      const oStart = act.ccOuterRampStartS ?? rStart;
      const oEnd = act.ccOuterRampEndS ?? rEnd;
      const op = Math.max(0, Math.min(1, (leadS - oStart) / Math.max(0.001, oEnd - oStart)));
      const ccOuter = startOuter + (targetOuter - startOuter) * op;
      const ccPt = ccOuter >= 0
        ? sampleMarchPastPoint(corners, leadS - ccOff, ccOuter, turnSpan, gohPivot)
        : sampleAlignedCCPoint(corners, leadS - ccOff, ccOuter, turnSpan);
      ccs.push(ccPt);
    } else if (Array.isArray(ct.markers) && ct.markers.length >= 2) {
      const leadCC = sampleMarchPastPoint(corners, leadS - baseOffset + 3, midOuter, turnSpan, gohPivot);
      const trailCC = sampleMarchPastPoint(corners, leadS - baseOffset - (ct.cols - 1) * rankGap - 3, midOuter, turnSpan, gohPivot);
      ccs.push(leadCC, trailCC);
    } else if (ct.marker || (Array.isArray(ct.markers) && ct.markers.length === 1) || act.hasLeadingCC) {
      const leadGap = act.ccLeadGap ?? 4; // 3 empty grids ahead of contingent
      const leadCC = sampleMarchPastPoint(corners, leadS - baseOffset + leadGap, midOuter, turnSpan, gohPivot);
      ccs.push(leadCC);
    }

    return { cadets, ccs };
  }

  return null;
}

function resolveCCPoint(p, ct, base, ccIndex, basePositions) {
  if (typeof p === "string" && ct && base) {
    const halfW = ((ct.cols - 1) * ct.gapX) / 2;
    const halfH = ((ct.rows - 1) * ct.gapY) / 2;
    const ccOffsetY = ct.markerOffsetY ?? 3;
    const startX = Array.isArray(ct.markers)
      ? base.x - halfW + ct.markers[ccIndex ?? 0] * ct.gapX
      : base.x;
    const startY = base.y + halfH + ccOffsetY;
    const leftX = base.x - halfW;
    const rightX = base.x + halfW;

    if (p === "ccStart") return { x: startX, y: startY };
    if (p === "ccLeftRow") return { x: leftX - 3, y: startY };
    if (p === "ccLeftMid") return { x: leftX - 3, y: base.y };
    if (p === "ccRightRow") return { x: rightX + 3, y: startY };
    if (p === "ccRightMid") return { x: rightX + 3, y: base.y };
  }
  return resolvePoint(p, basePositions);
}

export function createTimeline({ plan, onFrame }) {
  const contingentMap = {};
  const basePositions = {};

  if (plan.BAND) {
    basePositions[plan.BAND.id] = gridToSub(plan.BAND.r, plan.BAND.c, plan.BAND.sr, plan.BAND.sc);
  }
  for (const ct of plan.CONTINGENTS || []) {
    contingentMap[ct.id] = ct;
    basePositions[ct.id] = gridToSub(ct.r, ct.c, ct.sr, ct.sc);
  }
  for (const cmd of plan.COMMANDERS || []) {
    basePositions[cmd.id] = gridToSub(cmd.r, cmd.c, cmd.sr, cmd.sc);
  }

  let currentModule = { title: "Static Formation", steps: [] };
  let totalDuration = 0;
  let currentTime = 0;
  let speed = 1;
  let playing = false;
  let rafId = null;
  let lastTs = null;

  function computeDuration() {
    totalDuration = currentModule.steps.reduce((sum, s) => sum + (s.duration || 0), 0);
  }

  function ease(p) {
    return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  }

  function computeState(t) {
    const startHidden = Boolean(currentModule.startHidden);
    const unitPositions = {};
    const unitVisible = {};
    const unitRotations = {};
    const unitCadets = {};
    const unitCCPositions = {};

    for (const [id, pos] of Object.entries(basePositions)) {
      unitPositions[id] = { ...pos };
      unitVisible[id] = !startHidden;
      unitRotations[id] = 0;
    }

    const focusPaths = {};
    let cue = currentModule.steps.length ? "Standby" : "Static Ceremonial Formation";
    let stepLabel = currentModule.steps.length ? "Ready to play" : "All contingents in position";
    let stepIndex = -1;

    let elapsed = 0;
    for (let i = 0; i < currentModule.steps.length; i++) {
      const step = currentModule.steps[i];
      const dur = step.duration || 0;
      const stepEnd = elapsed + dur;
      const actions = step.actions || [];

      for (const act of actions) {
        const from = resolvePoint(act.from, basePositions);
        const to = resolvePoint(act.to, basePositions);
        const turnAt = act.turnAt ? resolvePoint(act.turnAt, basePositions) : null;

        if (from && to) {
          if (!focusPaths[act.unit]) focusPaths[act.unit] = [];
          focusPaths[act.unit].push(turnAt ? [from, turnAt, to] : [from, to]);
        }

        if (t >= stepEnd) {
          if (act.ccIndex !== undefined && Array.isArray(act.path) && act.path.length > 0) {
            if (!unitCCPositions[act.unit]) unitCCPositions[act.unit] = [];
            const last = act.path[act.path.length - 1];
            unitCCPositions[act.unit][act.ccIndex] = resolveCCPoint(
              last,
              contingentMap[act.unit],
              basePositions[act.unit],
              act.ccIndex,
              basePositions
            );
          } else if (act.type === "multiMarch" && Array.isArray(act.path) && act.path.length > 0) {
            const ct = contingentMap[act.unit];
            const base = basePositions[act.unit];
            const last = act.path[act.path.length - 1];
            const endPos = resolveCCPoint(last, ct, base, act.ccIndex, basePositions);
            if (endPos) {
              unitVisible[act.unit] = true;
              unitPositions[act.unit] = endPos;
            }
          } else if (act.type === "fupColumnHold" && from) {
            const ct = contingentMap[act.unit];
            if (ct) {
              const res = buildFUPColumnCadets(ct, from, act.colGap ?? 2, act.rowGap ?? 2.2);
              unitVisible[act.unit] = true;
              unitPositions[act.unit] = { ...from };
              unitCadets[act.unit] = res.cadets;
              unitCCPositions[act.unit] = res.ccs;
            }
          } else if (act.type === "marchPastTrack" && Array.isArray(act.corners) && act.corners.length >= 2) {
            const corners = act.corners.map((p) => resolvePoint(p, basePositions)).filter(Boolean);
            const turnSpan = act.turnSpan ?? 2.4;
            const totalLen = polylineLength(corners) + Math.max(0, corners.length - 2) * turnSpan;
            const leadS = act.endS ?? totalLen;
            const res = buildMarchPastUnits({ ...act, blueCoords: currentModule.blueCadets?.[act.unit] || null }, contingentMap[act.unit], corners, leadS, turnSpan);
            if (res?.cadets) {
              unitVisible[act.unit] = true;
              unitCadets[act.unit] = res.cadets;
              if (res.ccs?.length) unitCCPositions[act.unit] = res.ccs;
            } else if (res?.pos) {
              unitVisible[act.unit] = true;
              unitPositions[act.unit] = res.pos;
            }
          } else if (act.type === "scMorphMarch" && to) {
            const ct = contingentMap[act.unit];
            if (ct) {
              const targetGapX = act.targetGapX ?? ct.gapX;
              const targetGapY = act.targetGapY ?? ct.gapY;
              const blueCoords = currentModule.blueCadets?.[act.unit] || null;
              unitVisible[act.unit] = true;
              unitPositions[act.unit] = { ...to };
              unitCadets[act.unit] = buildSCMorphedCadets(ct, to, targetGapX, targetGapY, blueCoords);
            }
          } else if (act.type === "cfpExitWheel" && to) {
            const refCt = contingentMap["CFP"];
            const halfW = ((refCt.cols - 1) * refCt.gapX) / 2;
            const halfH = ((refCt.rows - 1) * refCt.gapY) / 2;
            const heading = Math.PI / 2;
            if (contingentMap[act.unit]) {
              unitCadets[act.unit] = buildCFPPivotAroundFlag(refCt, to, heading);
            } else {
              const px = -halfW;
              const py = halfH;
              const behind = act.behindDist ?? 3;
              const off = rotateLocal(0 - px, (-halfH - behind) - py, heading);
              unitPositions[act.unit] = { x: to.x + px + off.x, y: to.y + py + off.y };
            }
          } else if (act.type === "cfpMultiMarch" && Array.isArray(act.path) && act.path.length > 0) {
            const refCt = contingentMap["CFP"];
            const halfW = ((refCt.cols - 1) * refCt.gapX) / 2;
            const halfH = ((refCt.rows - 1) * refCt.gapY) / 2;
            const heading = act.heading ?? Math.PI / 2;
            const last = resolvePoint(act.path[act.path.length - 1], basePositions);
            if (last) {
              if (contingentMap[act.unit]) {
                unitCadets[act.unit] = buildCFPPivotAroundFlag(refCt, last, heading);
              } else {
                const px = -halfW;
                const py = halfH;
                const behind = act.behindDist ?? 3;
                const off = rotateLocal(0 - px, (-halfH - behind) - py, heading);
                unitPositions[act.unit] = { x: last.x + px + off.x, y: last.y + py + off.y };
              }
            }
          } else if (act.hideOnComplete) {
            unitVisible[act.unit] = false;
          } else {
            unitVisible[act.unit] = true;
            if (to) unitPositions[act.unit] = { ...to };
            unitRotations[act.unit] = 0;
            delete unitCadets[act.unit];
          }
        } else if (t >= elapsed) {
          const delay = act.delay || 0;
          if (t < elapsed + delay) continue;

          unitVisible[act.unit] = true;
          const activeDur = Math.max(0.001, (act.duration ?? (dur - delay)));
          const rawP = Math.max(0, Math.min(1, (t - elapsed - delay) / activeDur));

          if (act.type === "snakeWheel" && from && turnAt && to) {
            const ct = contingentMap[act.unit];
            if (ct) {
              let p = rawP;
              if (act.speed) {
                const halfW = ((ct.cols - 1) * ct.gapX) / 2;
                const rankGap = act.rankGap ?? ct.gapX;
                const turnSpan = act.turnSpan ?? Math.min(2.4, rankGap * 0.8);
                const leg1 = Math.max(0, from.y - turnAt.y);
                const leg2 = Math.abs(to.x - turnAt.x) + halfW;
                const maxS = leg1 + turnSpan + leg2 + (ct.cols - 1) * rankGap;
                const dist = (t - elapsed - delay) * act.speed;
                p = Math.max(0, Math.min(1, dist / maxS));
              }
              unitCadets[act.unit] = buildSnakeCadets(ct, to, from, turnAt, p, act);
            } else {
              const dirX = to.x >= turnAt.x ? 1 : -1;
              const distFromPivot = act.distFromPivot ?? 0;
              const turnSpan = act.turnSpan ?? 2.4;
              const leg1 = Math.max(0, from.y - turnAt.y);
              const leg2 = Math.abs(to.x - turnAt.x);
              const totalS = leg1 + turnSpan + leg2;
              const s = act.speed ? Math.min(totalS, (t - elapsed - delay) * act.speed) : rawP * totalS;
              const pt = samplePivotPoint(turnAt.x, from.y, turnAt.y, dirX, distFromPivot, s, turnSpan);
              unitPositions[act.unit] = { x: pt.x, y: pt.y };
            }
          } else if (act.type === "cfpFan" && from && turnAt && to) {
            const ct = contingentMap[act.unit] || contingentMap["CFP"];
            const dirX = to.x >= turnAt.x ? 1 : -1;
            const rankGap = act.rankGap ?? ct.gapY ?? 2;
            const turnSpan = act.turnSpan ?? 2.4;
            const halfW = ((ct.cols - 1) * ct.gapX) / 2;
            const halfH = ((ct.rows - 1) * ct.gapY) / 2;
            const pivotBase = resolvePoint(act.pivotAt, basePositions) || to;
            const flagWorldX = pivotBase.x - halfW;
            const flagWorldY = pivotBase.y + halfH;
            const leg1 = Math.max(0, from.y - flagWorldY);
            const leg2 = Math.abs(flagWorldX - turnAt.x);
            const maxS = leg1 + turnSpan + leg2 + (ct.rows - 1) * rankGap;
            const leadS = act.speed
              ? Math.min(maxS, (t - elapsed - delay) * act.speed)
              : rawP * maxS;

            if (contingentMap[act.unit]) {
              const cadets = [];
              for (let rowIdx = 0; rowIdx < ct.rows; rowIdx++) {
                const rankTargetX = flagWorldX - (ct.rows - 1 - rowIdx) * rankGap;
                const rankMaxS = leg1 + turnSpan + Math.abs(rankTargetX - turnAt.x);
                const s = Math.min(rankMaxS, leadS - (ct.rows - 1 - rowIdx) * rankGap);
                if (s < 0) continue;

                for (let colIdx = 0; colIdx < ct.cols; colIdx++) {
                  const distFromPivot = (dirX === 1 ? (ct.cols - 1 - colIdx) : colIdx) * ct.gapX;
                  const pt = samplePivotPoint(turnAt.x, from.y, flagWorldY, dirX, distFromPivot, s, turnSpan);
                  cadets.push({ x: pt.x, y: pt.y, isMarker: false });
                }
              }
              unitCadets[act.unit] = cadets;
            } else {
              const behindDist = act.behindDist ?? 3;
              const backRankS = leadS - (ct.rows - 1) * rankGap;
              const maxP2icS = leg1 + turnSpan + Math.abs(flagWorldX - turnAt.x) - (ct.rows - 1) * rankGap - behindDist;
              const s = Math.min(maxP2icS, backRankS - behindDist);
              const pt = samplePivotPoint(turnAt.x, from.y, flagWorldY, dirX, halfW, Math.max(0, s), turnSpan);
              unitPositions[act.unit] = { x: pt.x, y: pt.y };
            }
          } else if (act.type === "cfpPivot" && to) {
            const pivotBase = resolvePoint(act.pivotAt, basePositions) || to;
            const heading = -Math.PI / 2 * (1 - ease(rawP));
            const ct = contingentMap[act.unit];
            if (ct) {
              unitCadets[act.unit] = buildCFPPivotAroundFlag(ct, pivotBase, heading);
            } else {
              const refCt = contingentMap["CFP"];
              const halfW = ((refCt.cols - 1) * refCt.gapX) / 2;
              const halfH = ((refCt.rows - 1) * refCt.gapY) / 2;
              const px = -halfW;
              const py = halfH;
              const flagWorldX = pivotBase.x + px;
              const flagWorldY = pivotBase.y + py;
              const behind = act.behindDist ?? 3;
              const off = rotateLocal(0 - px, (-halfH - behind) - py, heading);
              unitPositions[act.unit] = { x: flagWorldX + off.x, y: flagWorldY + off.y };
            }
          } else if (act.type === "fupColumnHold" && from) {
            const ct = contingentMap[act.unit];
            if (ct) {
              const res = buildFUPColumnCadets(ct, from, act.colGap ?? 2, act.rowGap ?? 2.2);
              unitVisible[act.unit] = true;
              unitPositions[act.unit] = { ...from };
              unitCadets[act.unit] = res.cadets;
              unitCCPositions[act.unit] = res.ccs;
            }
          } else if (act.type === "marchPastTrack" && Array.isArray(act.corners) && act.corners.length >= 2) {
            const corners = act.corners.map((p) => resolvePoint(p, basePositions)).filter(Boolean);
            const turnSpan = act.turnSpan ?? 2.4;
            const startS = act.startS ?? 0;
            const totalLen = polylineLength(corners) + Math.max(0, corners.length - 2) * turnSpan;
            const targetS = act.endS ?? totalLen;
            const leadS = act.speed
              ? Math.min(targetS, startS + (t - elapsed - delay) * act.speed)
              : startS + (targetS - startS) * rawP;
            const res = buildMarchPastUnits({ ...act, blueCoords: currentModule.blueCadets?.[act.unit] || null }, contingentMap[act.unit], corners, leadS, turnSpan);
            if (res?.cadets) {
              unitVisible[act.unit] = true;
              unitCadets[act.unit] = res.cadets;
              if (res.ccs?.length) unitCCPositions[act.unit] = res.ccs;
            } else if (res?.pos) {
              unitVisible[act.unit] = true;
              unitPositions[act.unit] = res.pos;
            }
          } else if (act.type === "scMorphMarch" && from && to) {
            // Move contingent from `from` to `to` while smoothly morphing cadet spacing
            // from (ct.gapX, ct.gapY) to (targetGapX, targetGapY).
            // With bottom row anchored, middle and top rows rise diagonally as gapY widens.
            const ct = contingentMap[act.unit];
            if (ct) {
              const dist = Math.hypot(to.x - from.x, to.y - from.y);
              const p = act.speed
                ? Math.min(1, Math.max(0, (t - elapsed - delay) * act.speed) / Math.max(0.001, dist))
                : rawP;
              const sGapX = ct.gapX;
              const sGapY = ct.gapY;
              const eGapX = act.targetGapX ?? sGapX;
              const eGapY = act.targetGapY ?? sGapY;

              const curGapX = sGapX + (eGapX - sGapX) * p;
              const curGapY = sGapY + (eGapY - sGapY) * p;

              const curAnchor = {
                x: from.x + (to.x - from.x) * p,
                y: from.y + (to.y - from.y) * p,
              };
              const blueCoords = currentModule.blueCadets?.[act.unit] || null;
              unitPositions[act.unit] = curAnchor;
              unitCadets[act.unit] = buildSCMorphedCadets(ct, curAnchor, curGapX, curGapY, blueCoords);
            }
          } else if (act.type === "cfpExitWheel" && from && to) {
            // Move cadet 1 (pivot point) straight to target while smoothly wheeling
            // 90° clockwise at the same time, finishing the wheel as cadet 1 lands.
            const refCt = contingentMap["CFP"];
            const halfW = ((refCt.cols - 1) * refCt.gapX) / 2;
            const halfH = ((refCt.rows - 1) * refCt.gapY) / 2;
            const px = -halfW;
            const py = halfH;
            const behind = act.behindDist ?? 3;

            const moveP = ease(rawP);
            const anchor = {
              x: from.x + (to.x - from.x) * moveP,
              y: from.y + (to.y - from.y) * moveP,
            };
            const heading = (Math.PI / 2) * ease(rawP);

            if (contingentMap[act.unit]) {
              unitCadets[act.unit] = buildCFPPivotAroundFlag(refCt, anchor, heading);
            } else {
              const off = rotateLocal(0 - px, (-halfH - behind) - py, heading);
              unitPositions[act.unit] = { x: anchor.x + px + off.x, y: anchor.y + py + off.y };
            }
          } else if (act.type === "cfpMultiMarch" && Array.isArray(act.path) && act.path.length >= 2) {
            const refCt = contingentMap["CFP"];
            const halfW = ((refCt.cols - 1) * refCt.gapX) / 2;
            const halfH = ((refCt.rows - 1) * refCt.gapY) / 2;
            const heading = act.heading ?? Math.PI / 2;
            const pts = act.path.map((p) => resolvePoint(p, basePositions)).filter(Boolean);
            if (pts.length >= 2) {
              const totalLen = polylineLength(pts);
              const d = act.speed
                ? Math.min(totalLen, (t - elapsed - delay) * act.speed)
                : rawP * totalLen;
              const anchor = samplePolyline(pts, d);
              if (contingentMap[act.unit]) {
                unitCadets[act.unit] = buildCFPPivotAroundFlag(refCt, anchor, heading);
              } else {
                const px = -halfW;
                const py = halfH;
                const behind = act.behindDist ?? 3;
                const off = rotateLocal(0 - px, (-halfH - behind) - py, heading);
                unitPositions[act.unit] = { x: anchor.x + px + off.x, y: anchor.y + py + off.y };
              }
            }
          } else if (act.type === "multiMarch" && Array.isArray(act.path) && act.path.length >= 2) {
            const ct = contingentMap[act.unit];
            const base = basePositions[act.unit];
            const pts = act.path
              .map((p) => resolveCCPoint(p, ct, base, act.ccIndex, basePositions))
              .filter(Boolean);
            if (pts.length >= 2) {
              const totalLen = polylineLength(pts);
              const d = act.speed
                ? Math.min(totalLen, (t - elapsed - delay) * act.speed)
                : rawP * totalLen;
              const pos = samplePolyline(pts, d);
              if (act.ccIndex !== undefined) {
                if (!unitCCPositions[act.unit]) unitCCPositions[act.unit] = [];
                unitCCPositions[act.unit][act.ccIndex] = pos;
              } else {
                unitPositions[act.unit] = pos;
              }
            }
          } else if (act.type === "march" && from && to) {
            const p = act.linear ? rawP : ease(rawP);
            unitPositions[act.unit] = {
              x: from.x + (to.x - from.x) * p,
              y: from.y + (to.y - from.y) * p,
            };
          } else if (act.type === "wheelMarch" && from && turnAt && to) {
            const split = act.split ?? 0.4;
            if (rawP < split) {
              const p1 = rawP / split;
              unitPositions[act.unit] = {
                x: from.x + (turnAt.x - from.x) * p1,
                y: from.y + (turnAt.y - from.y) * p1,
              };
            } else {
              const p2 = (rawP - split) / (1 - split);
              unitPositions[act.unit] = {
                x: turnAt.x + (to.x - turnAt.x) * p2,
                y: turnAt.y + (to.y - turnAt.y) * p2,
              };
            }
          } else if (from) {
            unitPositions[act.unit] = { ...from };
          }
        }
      }

      if (t >= elapsed && (t < stepEnd || i === currentModule.steps.length - 1)) {
        cue = step.cue || "";
        stepLabel = step.label || "";
        stepIndex = i;
      }

      elapsed = stepEnd;
    }

    return {
      time: t,
      totalDuration,
      playing,
      speed,
      stepIndex,
      stepCount: currentModule.steps.length,
      stepLabel,
      cue,
      unitPositions,
      unitVisible,
      unitRotations,
      unitCadets,
      unitCCPositions,
      blueCadets: currentModule.blueCadets || null,
      focusPaths,
    };
  }

  function emit() {
    onFrame(computeState(currentTime));
  }

  function tick(ts) {
    if (!playing) return;
    if (lastTs === null) lastTs = ts;
    const dt = (ts - lastTs) / 1000;
    lastTs = ts;

    currentTime += dt * speed;
    if (currentTime >= totalDuration) {
      currentTime = totalDuration;
      playing = false;
      lastTs = null;
      emit();
      return;
    }
    emit();
    rafId = requestAnimationFrame(tick);
  }

  return {
    loadModule(mod) {
      playing = false;
      if (rafId) cancelAnimationFrame(rafId);
      lastTs = null;
      currentModule = mod || { title: "Static Formation", steps: [] };
      computeDuration();
      currentTime = 0;
      emit();
    },
    play() {
      if (totalDuration <= 0) return;
      if (currentTime >= totalDuration) currentTime = 0;
      playing = true;
      lastTs = null;
      rafId = requestAnimationFrame(tick);
      emit();
    },
    pause() {
      playing = false;
      if (rafId) cancelAnimationFrame(rafId);
      lastTs = null;
      emit();
    },
    togglePlay() {
      if (playing) this.pause();
      else this.play();
    },
    seek(t) {
      currentTime = Math.max(0, Math.min(totalDuration, t));
      emit();
    },
    reset() {
      this.pause();
      currentTime = 0;
      emit();
    },
    setSpeed(s) {
      speed = s;
      emit();
    },
    getModule() {
      return currentModule;
    },
    getState() {
      return computeState(currentTime);
    },
  };
}
