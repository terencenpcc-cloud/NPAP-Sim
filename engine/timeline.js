// engine/timeline.js
// Playback engine with synchronized per-rank inner-pivot wheeling (no stacking),
// stationary outer-lane CC pivot hold, linear constant-speed commander swaps,
// CFP inner-pivot fanning/exit wheel, and dynamic multiMarch CC repositioning.

import { UNITY_SQUARE, gridToSub } from "../venue/unity-square.js?v=2.0";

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

  // Leg 1: Straight North column
  if (effectiveS <= leg1) {
    return {
      x: fromX - dirX * distFromPivot,
      y: fromY - effectiveS,
    };
  }

  // Wheel: Inner cadet pivots on the spot while outer cadets sweep 90° in sync
  const sTurn = effectiveS - leg1;
  if (sTurn <= turnSpan) {
    const theta = (sTurn / turnSpan) * (Math.PI / 2);
    return {
      x: fromX - dirX * distFromPivot * Math.cos(theta),
      y: cornerY - distFromPivot * Math.sin(theta),
    };
  }

  // Leg 2: Straight horizontal march — all cadets in rank share the exact same X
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
  // turnSpan < rankGap ensures only 1 rank occupies the pivot corner at a time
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

  // Attach CC marker(s): march straight up the outer lane, HOLD in place at the
  // outer pivot corner until the aligned cadet finishes wheeling and draws abreast,
  // then step off horizontally in exact alignment (zero jump, zero dip).
  const ccOffsetY = ct.markerOffsetY ?? 3;
  const markerColIndices = Array.isArray(ct.markers)
    ? ct.markers
    : ct.marker
      ? [(ct.cols - 1) / 2] // exact center for even or odd column counts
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
      // Leg 1: Straight North on the outer lane
      mx = ccLineX;
      my = fromY - s;
    } else if (s <= leg1 + turnSpan + ccOffsetY) {
      // Hold completely still at the outer pivot spot until the aligned cadet
      // finishes wheeling and walks up abreast of the CC
      mx = ccLineX;
      my = ccLineY;
    } else {
      // Leg 2: Step off horizontally in exact alignment with the cadet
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
  // State Flag = front row, viewer's left (col 0, row 1)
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
    if (p === "ccLeftRow") return { x: leftX - 6, y: startY };
    if (p === "ccLeftMid") return { x: leftX - 6, y: base.y };
    if (p === "ccRightRow") return { x: rightX + 6, y: startY };
    if (p === "ccRightMid") return { x: rightX + 6, y: base.y };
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
              // Constant speed mode keeps spacing uniform across all contingents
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
            // Marches North as 2 rows of 4 and fans into 4 rows of 2 facing East,
            // finishing at the EXACT start coordinates of Step 7's cfpPivot.
            const ct = contingentMap[act.unit] || contingentMap["CFP"];
            const dirX = to.x >= turnAt.x ? 1 : -1;
            const rankGap = act.rankGap ?? ct.gapY ?? 2;
            const turnSpan = act.turnSpan ?? 2.4;
            const halfW = ((ct.cols - 1) * ct.gapX) / 2;
            const halfH = ((ct.rows - 1) * ct.gapY) / 2;
            const pivotBase = resolvePoint(act.pivotAt, basePositions) || to;
            // Exact Step 7 start X positions (heading = -Math.PI / 2 around State Flag)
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
                // rowIdx 1 (front row / State Flag) stops at flagWorldX; rowIdx 0 stops 2 grids behind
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
              // P2IC centered between the 2nd & 3rd cadet, trailing behind back rank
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
          } else if (act.type === "cfpExitWheel" && from && to) {
            // Phase 1 (0 -> split): march straight down to clear the GOH line
            // Phase 2 (split -> 1): pivot 90° clockwise to face Blk 11 (West)
            const split = act.split ?? 0.45;
            const refCt = contingentMap["CFP"];
            const halfW = ((refCt.cols - 1) * refCt.gapX) / 2;
            const halfH = ((refCt.rows - 1) * refCt.gapY) / 2;
            const pivotBase = to;
            const behind = act.behindDist ?? 3;

            let center = pivotBase;
            let heading = 0; // facing South (Grandstand)

            if (rawP < split) {
              const p1 = rawP / split;
              center = {
                x: from.x + (to.x - from.x) * p1,
                y: from.y + (to.y - from.y) * p1,
              };
            } else {
              const p2 = ease((rawP - split) / (1 - split));
              heading = (Math.PI / 2) * p2; // rotate 90° to face West (Blk 11)
            }

            if (contingentMap[act.unit]) {
              const cadets = [];
              for (let row = 0; row < refCt.rows; row++) {
                for (let col = 0; col < refCt.cols; col++) {
                  const lx = -halfW + col * refCt.gapX;
                  const ly = -halfH + row * refCt.gapY;
                  const off = rotateLocal(lx, ly, heading);
                  cadets.push({ x: center.x + off.x, y: center.y + off.y, isMarker: false });
                }
              }
              unitCadets[act.unit] = cadets;
            } else {
              // P2IC stays behind CFP (rotates to the right/East of CFP)
              const off = rotateLocal(0, -halfH - behind, heading);
              unitPositions[act.unit] = { x: center.x + off.x, y: center.y + off.y };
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
