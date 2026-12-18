// engine/timeline.js
// Playback engine with startHidden, smooth sub-tile motion,
// and per-rank inner-pivot wheeling ("fanning") math.

import { UNITY_SQUARE, gridToSub } from "../venue/unity-square.js?v=9";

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

/**
 * Compute position of a single point along an L-shaped path with a circular corner pivot.
 * - `from`: starting (x, y) of the inner pivot line
 * - `cornerY`: y-coordinate where the inner pivot begins its 90° wheel
 * - `toX`: final x-coordinate along the target row
 * - `dirX`: +1 for turning Right (East, from FUP 1), -1 for turning Left (West, from FUP 2)
 * - `distFromPivot`: radial distance `r` of this cadet from the innermost cadet
 * - `s`: arc-length distance traveled by the innermost cadet from `from`
 */
function samplePivotPoint(fromX, fromY, cornerY, toX, dirX, distFromPivot, s) {
  const leg1 = Math.max(0, fromY - cornerY); // marching North (decreasing y)
  const turnArc = Math.max(1.5, distFromPivot * (Math.PI / 2)); // quarter-circle arc length
  const effectiveS = Math.max(0, s);

  if (effectiveS <= leg1) {
    // Straight North column: inner cadet is on the turn side (front row of formed-up line)
    return {
      x: fromX - dirX * distFromPivot,
      y: fromY - effectiveS,
    };
  }

  const sAfterCorner = effectiveS - leg1;
  if (sAfterCorner <= turnArc) {
    // Fanning 90° around the innermost cadet at (fromX, cornerY)
    const theta = (sAfterCorner / turnArc) * (Math.PI / 2);
    return {
      x: fromX - dirX * distFromPivot * Math.cos(theta),
      y: cornerY - distFromPivot * Math.sin(theta),
    };
  }

  // Straight horizontal march toward formed-up line
  const sLeg2 = sAfterCorner - turnArc;
  return {
    x: fromX + dirX * sLeg2,
    y: cornerY - distFromPivot,
  };
}

function buildSnakeCadets(ct, anchorBase, from, turnAt, rawP, act) {
  const dirX = anchorBase.x >= turnAt.x ? 1 : -1;
  const cornerY = turnAt.y + (ct.rows - 1) * (ct.gapY ?? 2) / 2; // front-row y line
  const fromX = turnAt.x; // inner pivot column x
  const fromY = from.y;
  const halfW = ((ct.cols - 1) * ct.gapX) / 2;
  const halfH = ((ct.rows - 1) * ct.gapY) / 2;

  const leg1 = Math.max(0, fromY - cornerY);
  const leg2 = Math.abs(anchorBase.x - fromX) + halfW;
  const rankGap = act.rankGap ?? ct.gapX; // distance between consecutive ranks in column
  const totalRanks = ct.cols;
  const maxS = leg1 + leg2 + (totalRanks - 1) * rankGap + (ct.rows - 1) * ct.gapY * 1.2;

  const leadS = rawP * maxS;
  const cadets = [];

  // Rank order: East turn (dirX = +1) leads with rightmost column; West turn leads with leftmost
  for (let colIdx = 0; colIdx < ct.cols; colIdx++) {
    const rankFromLead = dirX === 1 ? (ct.cols - 1 - colIdx) : colIdx;
    const rankTargetX = anchorBase.x - halfW + colIdx * ct.gapX;
    const rankMaxS = leg1 + Math.abs(rankTargetX - fromX);
    const s = Math.min(rankMaxS, leadS - rankFromLead * rankGap);

    if (s < 0) continue; // rank hasn't stepped out of FUP yet

    for (let rowIdx = 0; rowIdx < ct.rows; rowIdx++) {
      // Front row (rowIdx = ct.rows - 1) is the innermost cadet (distFromPivot = 0)
      const distFromPivot = (ct.rows - 1 - rowIdx) * (ct.gapY ?? 2);
      const pt = samplePivotPoint(fromX, fromY, cornerY, rankTargetX, dirX, distFromPivot, s);
      cadets.push({ x: pt.x, y: pt.y, isMarker: false });
    }
  }

  // Also attach CC marker(s) riding with their rank
  const ccOffsetY = ct.markerOffsetY ?? 3;
  const markerColIndices = Array.isArray(ct.markers)
    ? ct.markers
    : ct.marker
      ? [Math.floor((ct.cols - 1) / 2)]
      : [];

  for (const colIdx of markerColIndices) {
    const rankFromLead = dirX === 1 ? (ct.cols - 1 - colIdx) : colIdx;
    const rankTargetX = anchorBase.x - halfW + colIdx * ct.gapX;
    const rankMaxS = leg1 + Math.abs(rankTargetX - fromX);
    const s = Math.min(rankMaxS, leadS - rankFromLead * rankGap);
    if (s < 0) continue;

    // CC sits in front of the innermost cadet (distFromPivot = -ccOffsetY)
    const pt = samplePivotPoint(fromX, fromY, cornerY, rankTargetX, dirX, -ccOffsetY, s);
    cadets.push({ x: pt.x, y: pt.y, isMarker: true });
  }

  return cadets;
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
    const unitCadets = {}; // unitId -> array of { x, y, isMarker } during snakeWheel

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
          if (act.hideOnComplete) {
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
              unitCadets[act.unit] = buildSnakeCadets(ct, to, from, turnAt, rawP, act);
            } else {
              // Single command dot (e.g. P2IC) fanning behind CFP
              const dirX = to.x >= turnAt.x ? 1 : -1;
              const distFromPivot = act.distFromPivot ?? 0;
              const leg1 = Math.max(0, from.y - turnAt.y);
              const leg2 = Math.abs(to.x - turnAt.x);
              const totalS = leg1 + leg2 + distFromPivot * (Math.PI / 2);
              const pt = samplePivotPoint(turnAt.x, from.y, turnAt.y, to.x, dirX, distFromPivot, rawP * totalS);
              unitPositions[act.unit] = { x: pt.x, y: pt.y };
            }
          } else if (act.type === "march" && from && to) {
            const p = ease(rawP);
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
