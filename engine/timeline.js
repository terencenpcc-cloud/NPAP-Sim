// engine/timeline.js
// Playback engine with startHidden, smooth sub-tile motion,
// and synchronized per-rank inner-pivot wheeling (inner cadet pivots on the spot,
// middle & outer cadets accelerate around the arc so ranks stay straight).

import { UNITY_SQUARE, gridToSub } from "../venue/unity-square.js?v=10";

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
 * Synchronized per-rank pivot:
 * - Inner cadet (distFromPivot = 0) stays anchored at (fromX, cornerY) during the 90° turn.
 * - All cadets in the same rank share the EXACT same `theta`, so outer cadets move faster
 *   around the arc and finish the wheel at the exact same instant with zero lag.
 */
function samplePivotPoint(fromX, fromY, cornerY, dirX, distFromPivot, s, turnSpan) {
  const leg1 = Math.max(0, fromY - cornerY);
  const effectiveS = Math.max(0, s);

  // Leg 1: Straight North column (inner cadet on turn side)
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

  // Leg 2: Straight horizontal march — all cadets in the rank share the exact same X
  const sLeg2 = sTurn - turnSpan;
  return {
    x: fromX + dirX * sLeg2,
    y: cornerY - distFromPivot,
  };
}

function buildSnakeCadets(ct, anchorBase, from, turnAt, rawP, act) {
  const dirX = anchorBase.x >= turnAt.x ? 1 : -1;
  const fromX = turnAt.x;       // exact inner column (e.g. C4 sc:29 or C14 sc:1)
  const cornerY = turnAt.y;     // exact pivot row (1 grid above dark-grey bar: sr:29)
  const fromY = from.y;
  const halfW = ((ct.cols - 1) * ct.gapX) / 2;
  const turnSpan = act.turnSpan ?? 5; // distance-equivalent spent pivoting on the spot

  const leg1 = Math.max(0, fromY - cornerY);
  const leg2 = Math.abs(anchorBase.x - fromX) + halfW;
  const rankGap = act.rankGap ?? ct.gapX;
  const maxS = leg1 + turnSpan + leg2 + (ct.cols - 1) * rankGap;

  const leadS = rawP * maxS;
  const cadets = [];

  // East turn (dirX = +1) leads with rightmost column; West turn leads with leftmost
  for (let colIdx = 0; colIdx < ct.cols; colIdx++) {
    const rankFromLead = dirX === 1 ? (ct.cols - 1 - colIdx) : colIdx;
    const rankTargetX = anchorBase.x - halfW + colIdx * ct.gapX;
    const rankMaxS = leg1 + turnSpan + Math.abs(rankTargetX - fromX);
    const s = Math.min(rankMaxS, leadS - rankFromLead * rankGap);

    if (s < 0) continue;

    for (let rowIdx = 0; rowIdx < ct.rows; rowIdx++) {
      // Front row (rowIdx = ct.rows - 1) is the innermost pivot cadet (distFromPivot = 0)
      const distFromPivot = (ct.rows - 1 - rowIdx) * (ct.gapY ?? 2);
      const pt = samplePivotPoint(fromX, fromY, cornerY, dirX, distFromPivot, s, turnSpan);
      cadets.push({ x: pt.x, y: pt.y, isMarker: false });
    }
  }

  // Attach CC marker(s) synced to their rank (distFromPivot = -ccOffsetY)
  const ccOffsetY = ct.markerOffsetY ?? 3;
  const markerColIndices = Array.isArray(ct.markers)
    ? ct.markers
    : ct.marker
      ? [Math.floor((ct.cols - 1) / 2)]
      : [];

  for (const colIdx of markerColIndices) {
    const rankFromLead = dirX === 1 ? (ct.cols - 1 - colIdx) : colIdx;
    const rankTargetX = anchorBase.x - halfW + colIdx * ct.gapX;
    const rankMaxS = leg1 + turnSpan + Math.abs(rankTargetX - fromX);
    const s = Math.min(rankMaxS, leadS - rankFromLead * rankGap);
    if (s < 0) continue;

    const pt = samplePivotPoint(fromX, fromY, cornerY, dirX, -ccOffsetY, s, turnSpan);
    cadets.push({ x: pt.x, y: pt.y, isMarker: true });
  }

  return cadets;
}
/**
 * Rigid block helper for CFP (+ optional P2IC centered behind it).
 * `heading` in radians:
 *   0           = facing South (formed up: 2 rows of 4)
 *  -Math.PI / 2 = facing East  (marching along R10: 4 rows of 2)
 *   Math.PI     = facing North (marching out of FUP 1: 2 rows of 4)
 */
function rotateLocal(lx, ly, theta) {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  return { x: lx * c - ly * s, y: lx * s + ly * c };
}

function buildCFPBlock(ct, centerX, centerY, heading) {
  const halfW = ((ct.cols - 1) * ct.gapX) / 2;
  const halfH = ((ct.rows - 1) * ct.gapY) / 2;
  const cadets = [];

  for (let row = 0; row < ct.rows; row++) {
    for (let col = 0; col < ct.cols; col++) {
      const lx = -halfW + col * ct.gapX;
      const ly = -halfH + row * ct.gapY;
      const off = rotateLocal(lx, ly, heading);
      cadets.push({ x: centerX + off.x, y: centerY + off.y, isMarker: false });
    }
  }
  return cadets;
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
              // Single command dot (e.g. P2IC) fanning in sync behind CFP
              const dirX = to.x >= turnAt.x ? 1 : -1;
              const distFromPivot = act.distFromPivot ?? 0;
              const turnSpan = act.turnSpan ?? 5;
              const leg1 = Math.max(0, from.y - turnAt.y);
              const leg2 = Math.abs(to.x - turnAt.x);
              const totalS = leg1 + turnSpan + leg2;
              const pt = samplePivotPoint(turnAt.x, from.y, turnAt.y, dirX, distFromPivot, rawP * totalS, turnSpan);
              unitPositions[act.unit] = { x: pt.x, y: pt.y };
            }
                      } else if (act.type === "cfpMarch" && from && turnAt && to) {
            // Moves CFP as 2x4 (North) -> turns 90° -> 4x2 (East), or P2IC centered behind
            const leg1 = Math.max(0, from.y - turnAt.y);
            const leg2 = Math.abs(to.x - turnAt.x);
            const turnSpan = act.turnSpan ?? 5;
            const totalS = leg1 + turnSpan + leg2;
            const s = rawP * totalS;
            const dirX = to.x >= turnAt.x ? 1 : -1;

            let cx, cy, heading;
            if (s <= leg1) {
              cx = turnAt.x;
              cy = from.y - s;
              heading = Math.PI; // Facing North: 2 rows of 4
            } else if (s <= leg1 + turnSpan) {
              const p = (s - leg1) / turnSpan;
              cx = turnAt.x;
              cy = turnAt.y;
              heading = Math.PI - p * (Math.PI / 2) * (dirX === 1 ? -1 : 1);
            } else {
              const s2 = s - leg1 - turnSpan;
              cx = turnAt.x + dirX * s2;
              cy = turnAt.y;
              heading = dirX === 1 ? -Math.PI / 2 : Math.PI / 2; // Facing East: 4 rows of 2
            }

            const ct = contingentMap[act.unit];
            if (ct) {
              unitCadets[act.unit] = buildCFPBlock(ct, cx, cy, heading);
            } else {
              // P2IC centered behind CFP (local y = -(halfH + 4) = -5)
              const off = rotateLocal(0, -(act.behindDist ?? 5), heading);
              unitPositions[act.unit] = { x: cx + off.x, y: cy + off.y };
            }
          } else if (act.type === "cfpPivot" && to) {
            // Pivots 90° around the State Flag from East (4x2) into South (2x4 formed up)
            const heading = -Math.PI / 2 * (1 - ease(rawP));
            const ct = contingentMap[act.unit];
            if (ct) {
              unitCadets[act.unit] = buildCFPPivotAroundFlag(ct, to, heading);
            } else {
              // P2IC swings in sync around the same State Flag pivot
              const refCt = contingentMap["CFP"];
              const halfW = ((refCt.cols - 1) * refCt.gapX) / 2;
              const halfH = ((refCt.rows - 1) * refCt.gapY) / 2;
              const px = -halfW;
              const py = halfH;
              const flagWorldX = to.x + px;
              const flagWorldY = to.y + py;
              const behind = act.behindDist ?? 5;
              const off = rotateLocal(0 - px, (-halfH - behind) - py, heading);
              unitPositions[act.unit] = { x: flagWorldX + off.x, y: flagWorldY + off.y };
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
