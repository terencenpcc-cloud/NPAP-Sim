// engine/ui.js (v2.32)
// Wires module tabs, playback bar, speed selector, Cell Focus sidebar,
// and clickable 3-tier Cue Sheet (CMD / BAND / EMCEE) with (2026 ref) header.

export function initUI({ plan, modules, timeline, renderer, options }) {
  const tabButtons = document.querySelectorAll("[data-module]");
  const btnPlay = document.getElementById("btnPlay");
  const btnResetTime = document.getElementById("btnResetTime");
  const scrubber = document.getElementById("scrubber");
  const timeReadout = document.getElementById("timeReadout");
  const speedSelect = document.getElementById("speedSelect");
  const cueBanner = document.getElementById("cueBanner");
  const stepBanner = document.getElementById("stepBanner");
  const focusList = document.getElementById("focusList");
  const focusClear = document.getElementById("btnClearFocus");
  const cueSheet = document.getElementById("cueSheet");
  const sidebar = document.getElementById("sidebar");
  const btnToggleSidebar = document.getElementById("btnToggleSidebar");

  // Update sidebar Cue Sheet heading to include (2026 ref)
  if (sidebar) {
    sidebar.querySelectorAll("h2").forEach((h) => {
      if (h.textContent.trim() === "Cue Sheet") {
        h.textContent = "Cue Sheet (2026 ref)";
      }
    });
  }

  let activeModuleKey = "march-in";
  let focusedUnit = null;
  let lastActiveStepIdx = -1;

  function formatSec(s) {
    const mm = Math.floor(s / 60);
    const ss = Math.floor(s % 60).toString().padStart(2, "0");
    return `${mm}:${ss}`;
  }

  function renderCueBadge(type, label, value) {
    if (!value || value === "—") return "";
    return `
      <div class="cue-row">
        <span class="cue-tag ${type}">${label}</span>
        <span>${value}</span>
      </div>`;
  }

  function renderCueSheet(unitId) {
    const mod = timeline.getModule();
    const steps = (mod && mod.steps) || [];

    if (steps.length === 0) {
      cueSheet.innerHTML = `<p class="muted">No cues defined for this module yet.</p>`;
      return;
    }

    // Build step entries with exact cumulative start times
    let offset = 0;
    const allEntries = steps.map((s, idx) => {
      const entry = { step: s, idx, start: offset };
      offset += s.duration || 0;
      return entry;
    });

    // If a unit is focused, filter to steps involving that unit (unless it has no actions, e.g. Ceremony)
    const filtered = unitId
      ? allEntries.filter((e) => (e.step.actions || []).some((a) => a.unit === unitId))
      : allEntries;

    if (filtered.length === 0) {
      cueSheet.innerHTML = `<p class="muted">No choreography steps assigned to <strong>${unitId.replace("_", " ")}</strong> in this module yet.</p>`;
      return;
    }

    cueSheet.innerHTML = filtered
      .map(({ step: s, idx, start }) => {
        const hasAudio = Array.isArray(s.audioSeq) && s.audioSeq.length > 0;
        const badges = [
          renderCueBadge("cmd", "CMD", s.cmd),
          renderCueBadge("band", "BAND", s.band),
          renderCueBadge("emcee", "EMCEE", s.emcee),
        ]
          .filter(Boolean)
          .join("");

        const metaHtml = badges
          ? `<div class="cue-meta">${badges}</div>`
          : `<div class="cue-meta"><span class="muted">${s.cue || "—"}</span></div>`;

        return `
          <div class="cue-item${idx === lastActiveStepIdx ? " active" : ""}" data-step-idx="${idx}" data-start="${start}" style="cursor:pointer;" title="Click to jump to ${formatSec(start)}">
            <div class="cue-title">${s.label}</div>
            <div class="muted" style="font-size:10px; margin-top:2px;">${formatSec(start)} · ${s.duration}s${hasAudio ? " · 🔊 Audio" : ""}</div>
            ${metaHtml}
          </div>`;
      })
      .join("");

    cueSheet.querySelectorAll(".cue-item[data-start]").forEach((el) => {
      el.addEventListener("click", () => {
        const t = parseFloat(el.dataset.start);
        if (!Number.isNaN(t)) timeline.seek(t);
      });
    });
  }

  function highlightActiveCue(stepIdx) {
    if (stepIdx === lastActiveStepIdx) return;
    lastActiveStepIdx = stepIdx;
    cueSheet.querySelectorAll(".cue-item[data-step-idx]").forEach((el) => {
      const isActive = Number(el.dataset.stepIdx) === stepIdx;
      el.classList.toggle("active", isActive);
    });
  }

  function buildFocusList() {
    const items = [];
    if (plan.BAND) items.push({ id: plan.BAND.id, label: plan.BAND.label, color: plan.BAND.color });
    for (const cmd of plan.COMMANDERS || []) {
      items.push({ id: cmd.id, label: cmd.label, color: cmd.color });
    }
    for (const ct of plan.CONTINGENTS || []) {
      items.push({ id: ct.id, label: ct.label, color: ct.color });
    }

    focusList.innerHTML = items
      .map(
        (it) => `
        <button class="focus-chip" data-unit="${it.id}">
          <span class="swatch" style="background:${it.color}"></span>${it.label}
        </button>`
      )
      .join("");

    focusList.querySelectorAll("[data-unit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.unit;
        focusedUnit = focusedUnit === id ? null : id;
        options.focusedUnit = focusedUnit;
        updateFocusUI();
        renderer.render();
      });
    });
  }

  function updateFocusUI() {
    focusList.querySelectorAll("[data-unit]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.unit === focusedUnit);
    });
    renderCueSheet(focusedUnit);
  }

  function selectModule(key) {
    activeModuleKey = key;
    lastActiveStepIdx = -1;
    tabButtons.forEach((b) => b.classList.toggle("active", b.dataset.module === key));
    timeline.loadModule(modules[key]);
    renderCueSheet(focusedUnit);
  }

  // Expose UI sync callback for timeline.onFrame
  function syncPlaybackUI(state) {
    btnPlay.textContent = state.playing ? "Pause" : "Play";
    btnPlay.disabled = state.totalDuration <= 0;
    scrubber.max = state.totalDuration > 0 ? state.totalDuration : 1;
    scrubber.value = state.time;
    scrubber.disabled = state.totalDuration <= 0;
    timeReadout.textContent = `${formatSec(state.time)} / ${formatSec(state.totalDuration)}`;
    cueBanner.textContent = state.cue || "—";
    stepBanner.textContent =
      state.stepCount > 0
        ? `Step ${state.stepIndex + 1}/${state.stepCount}: ${state.stepLabel}`
        : state.stepLabel;
    highlightActiveCue(state.stepIndex);
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => selectModule(btn.dataset.module));
  });

  btnPlay.addEventListener("click", () => timeline.togglePlay());
  btnResetTime.addEventListener("click", () => timeline.reset());
  scrubber.addEventListener("input", (e) => timeline.seek(parseFloat(e.target.value)));
  speedSelect.addEventListener("change", (e) => timeline.setSpeed(parseFloat(e.target.value)));

  focusClear.addEventListener("click", () => {
    focusedUnit = null;
    options.focusedUnit = null;
    updateFocusUI();
    renderer.render();
  });

  btnToggleSidebar.addEventListener("click", () => {
    sidebar.classList.toggle("collapsed");
    setTimeout(() => renderer.resize(), 180);
  });

  buildFocusList();
  selectModule(activeModuleKey);

  return { syncPlaybackUI };
}
