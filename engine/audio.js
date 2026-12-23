// engine/audio.js (v1.0)
// Lightweight cue-synced audio player for NPAP Parade Simulator.
// Currently loads ONLY the 3 test clips requested:
//   - ./audio/4-beat-roll-off.wav (4.05s)
//   - ./audio/Drum Solo.mp3       (16.06s)
//   - ./audio/bass-drum-halt.wav  (4.00s)

const AUDIO_BASE = "./audio/";

export function createAudioEngine() {
  const pool = new Map();
  let muted = false;
  let activeKey = null;
  let currentAudio = null;

  function getClip(filename) {
    if (!pool.has(filename)) {
      const a = new Audio(AUDIO_BASE + encodeURIComponent(filename));
      a.preload = "auto";
      pool.set(filename, a);
    }
    return pool.get(filename);
  }

  function stopAll() {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio = null;
    }
    activeKey = null;
  }

  function setMuted(val) {
    muted = Boolean(val);
    if (muted) stopAll();
  }

  function isMuted() {
    return muted;
  }

  function getStepLocalTime(activeModule, stepIdx, globalT) {
    let offset = 0;
    for (let i = 0; i < stepIdx && i < activeModule.steps.length; i++) {
      offset += activeModule.steps[i].duration || 0;
    }
    return Math.max(0, globalT - offset);
  }

  function sync(state, activeModuleId, activeModule) {
    if (muted || !state || !state.playing || !activeModule || !activeModule.steps) {
      if (currentAudio && !currentAudio.paused) currentAudio.pause();
      return;
    }

    const stepIdx = state.stepIndex ?? -1;
    const step = activeModule.steps[stepIdx];
    if (!step || !Array.isArray(step.audioSeq) || step.audioSeq.length === 0) {
      stopAll();
      return;
    }

    const stepLocalT = getStepLocalTime(activeModule, stepIdx, state.time || 0);

    let targetClip = null;
    let targetIdx = -1;
    let targetOffset = 0;

    for (let i = 0; i < step.audioSeq.length; i++) {
      const c = step.audioSeq[i];
      const nextStart = i + 1 < step.audioSeq.length ? step.audioSeq[i + 1].start : step.duration;
      if (stepLocalT >= c.start && stepLocalT < nextStart) {
        targetClip = c;
        targetIdx = i;
        targetOffset = stepLocalT - c.start;
        break;
      }
    }

    if (!targetClip) {
      stopAll();
      return;
    }

    const key = `${activeModuleId}:${stepIdx}:${targetIdx}`;
    const audioEl = getClip(targetClip.file);

    if (activeKey !== key) {
      stopAll();
      activeKey = key;
      currentAudio = audioEl;
      audioEl.playbackRate = Math.min(4, Math.max(0.5, state.speed || 1));
      try { audioEl.currentTime = Math.max(0, targetOffset); } catch (_) {}
      audioEl.play().catch(() => {});
    } else {
      audioEl.playbackRate = Math.min(4, Math.max(0.5, state.speed || 1));
      if (audioEl.paused) {
        try { audioEl.currentTime = Math.max(0, targetOffset); } catch (_) {}
        audioEl.play().catch(() => {});
      } else if (Math.abs(audioEl.currentTime - targetOffset) > 0.35) {
        try { audioEl.currentTime = Math.max(0, targetOffset); } catch (_) {}
      }
    }
  }

  return { sync, stopAll, setMuted, isMuted };
}
