// engine/ui.js
// Wires module tabs, playback bar, speed selector, and Cell Focus sidebar.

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

  let activeModuleKey = "march-in";
  let focusedUnit = null;

  function renderCueSheet(unitId) {
    if (!unitId) {
      cueSheet.innerHTML = `<p class="muted">Select any contingent above to isolate it and view its cues across all modules.</p>`;
      return;
    }

    const mod = timeline.getModule();
    const relevant = (mod.steps || []).filter((s) =>
      (s.actions || []).some((a) => a.unit === unitId)
    );

    if (relevant.length === 0) {
      cueSheet.innerHTML = `<p class="muted">No choreography steps assigned to <strong>${unitId.replace("_", " ")}</strong> in this module yet.</p>`;
      return;
    }

    cueSheet.innerHTML = relevant
      .map(
        (s) => `
        <div class="cue-item">
          <div class="cue-title">${s.label}</div>
          <div class="cue-meta">Cue: ${s.cue || "—"} · ${s.duration}s</div>
        </div>`
      )
      .join("");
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
    tabButtons.forEach((b) => b.classList.toggle("active", b.dataset.module === key));
    timeline.loadModule(modules[key]);
    renderCueSheet(focusedUnit);
  }

  function formatSec(s) {
    const mm = Math.floor(s / 60);
    const ss = Math.floor(s % 60).toString().padStart(2, "0");
    return `${mm}:${ss}`;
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
