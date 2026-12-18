// engine/timeline.js
// Playback & state interpolation engine with startHidden, smooth sub-tile motion,
// and column-to-line pivot rotation.

import { UNITY_SQUARE, gridToSub } from "../venue/unity-square.js?v=8";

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

export function createTimeline({ plan, onFrame }) {
  const basePositions = {};
  if (plan.BAND) {
    basePositions[plan.BAND.id] = gridToSub(plan.BAND.r, plan.BAND.c, plan.BAND.sr, plan.BAND.sc);
  }
  for (const ct of plan.CONTINGENTS || []) {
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

  // Smooth ease-in-out for cleaner transitions
  function ease(p) {
    return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  }

  function computeState(t) {
    const startHidden = Boolean(currentModule.startHidden);
    const unitPositions = {};
    const unitVisible = {};
    const unitRotations = {}; // radians: 0 = horizontal line, Math.PI/2 = vertical column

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
        const startRot = act.marchAs === "column" ? Math.PI / 2 : (act.rotation ?? 0);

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
          }
        } else if (t >= elapsed) {
          const delay = act.delay || 0;
          if (t < elapsed + delay) {
            // Waiting for this unit's turn to step off
            continue;
          }

          unitVisible[act.unit] = true;
          const activeDur = Math.max(0.001, dur - delay);
          const rawP = Math.max(0, Math.min(1, (t - elapsed - delay) / activeDur));

          if (act.type === "march" && from && to) {
            const p = ease(rawP);
            unitPositions[act.unit] = {
              x: from.x + (to.x - from.x) * p,
              y: from.y + (to.y - from.y) * p,
            };
            unitRotations[act.unit] = startRot * (1 - p);
          } else if (act.type === "wheelMarch" && from && turnAt && to) {
            const split = act.split ?? 0.4; // fraction of time spent marching vertically to the corner
            if (rawP < split) {
              const p1 = rawP / split;
              unitPositions[act.unit] = {
                x: from.x + (turnAt.x - from.x) * p1,
                y: from.y + (turnAt.y - from.y) * p1,
              };
              unitRotations[act.unit] = startRot;
            } else {
              const p2 = (rawP - split) / (1 - split);
              unitPositions[act.unit] = {
                x: turnAt.x + (to.x - turnAt.x) * p2,
                y: turnAt.y + (to.y - turnAt.y) * p2,
              };
              // Pivot smoothly from column into horizontal line during the first 35% after the corner
              const pivotP = Math.min(1, p2 / 0.35);
              unitRotations[act.unit] = startRot * (1 - ease(pivotP));
            }
          } else if (from) {
            unitPositions[act.unit] = { ...from };
            unitRotations[act.unit] = startRot;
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
