// engine/renderer.js (v2.15)
import { UNITY_SQUARE, gridToSub } from "../venue/unity-square.js?v=6";

export function createSquareRenderer(canvas, options, plan = null) {
  const ctx = canvas.getContext("2d");

  const WORLD_PAD = { top: 26, bottom: 112, left: 26, right: 26 };
  const WORLD_W = UNITY_SQUARE.totalSubCols + WORLD_PAD.left + WORLD_PAD.right;
  const WORLD_H = UNITY_SQUARE.totalSubRows + WORLD_PAD.top + WORLD_PAD.bottom;
  const WORLD_CENTER_X = (UNITY_SQUARE.totalSubCols - WORLD_PAD.left + WORLD_PAD.right) / 2;
  const WORLD_CENTER_Y = (UNITY_SQUARE.totalSubRows - WORLD_PAD.top + WORLD_PAD.bottom) / 2;

  const cam = {
    x: WORLD_CENTER_X,
    y: WORLD_CENTER_Y,
    scale: 1.5,
    minScale: 0.6,
    maxScale: 24,
  };

  let frameState = null; // updated by timeline.js
  let dragging = false;
  let lastMouse = { x: 0, y: 0 };

  function setFrameState(state) {
    frameState = state;
    render();
  }

  function fitToScreen() {
    const viewW = canvas.width / devicePixelRatio;
    const viewH = canvas.height / devicePixelRatio;
    const margin = 24;
    const sx = (viewW - margin * 2) / WORLD_W;
    const sy = (viewH - margin * 2) / WORLD_H;
    cam.scale = Math.max(cam.minScale, Math.min(sx, sy));
    cam.x = WORLD_CENTER_X;
    cam.y = WORLD_CENTER_Y;
  }

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    canvas.width = Math.floor(w * devicePixelRatio);
    canvas.height = Math.floor(h * devicePixelRatio);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    render();
  }

  function worldToScreen(wx, wy) {
    const w = canvas.width / devicePixelRatio;
    const h = canvas.height / devicePixelRatio;
    return {
      x: (wx - cam.x) * cam.scale + w / 2,
      y: (wy - cam.y) * cam.scale + h / 2,
    };
  }

  function fillSubTile(subX, subY, fill, stroke = null, snap = true) {
    const x = snap ? Math.round(subX) : subX;
    const y = snap ? Math.round(subY) : subY;
    const p = worldToScreen(x, y);
    ctx.fillStyle = fill;
    ctx.fillRect(p.x, p.y, cam.scale, cam.scale);
    if (stroke && cam.scale >= 2.5) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 0.6;
      ctx.strokeRect(p.x, p.y, cam.scale, cam.scale);
    }
  }

  function unitAnchor(entity) {
    if (frameState?.unitPositions?.[entity.id]) {
      return frameState.unitPositions[entity.id];
    }
    return gridToSub(entity.r, entity.c, entity.sr, entity.sc);
  }

  function drawSubGrid() {
    if (!options.showSubGrid || cam.scale < 1.35) return;
    const { totalSubCols, totalSubRows } = UNITY_SQUARE;
    const tl = worldToScreen(0, 0);
    const br = worldToScreen(totalSubCols, totalSubRows);

    ctx.save();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    for (let c = 0; c <= totalSubCols; c++) {
      const x = tl.x + c * cam.scale;
      ctx.moveTo(x, tl.y); ctx.lineTo(x, br.y);
    }
    for (let r = 0; r <= totalSubRows; r++) {
      const y = tl.y + r * cam.scale;
      ctx.moveTo(tl.x, y); ctx.lineTo(br.x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawGrassPatches() {
    if (!options.showGrass) return;
    ctx.save();
    for (const gp of UNITY_SQUARE.grassPatches) {
      const tl = gridToSub(gp.r1, gp.c1, 0, 0);
      const br = gridToSub(gp.r2, gp.c2, UNITY_SQUARE.stride + 1, UNITY_SQUARE.stride + 1);
      const sTL = worldToScreen(tl.x, tl.y);
      const w = (br.x - tl.x) * cam.scale;
      const h = (br.y - tl.y) * cam.scale;

      ctx.fillStyle = "rgba(45, 90, 39, 0.85)";
      ctx.fillRect(sTL.x, sTL.y, w, h);
      ctx.strokeStyle = "rgba(25, 58, 22, 0.9)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(sTL.x, sTL.y, w, h);

      ctx.fillStyle = "rgba(236, 253, 245, 0.92)";
      ctx.font = `700 ${Math.max(10, Math.min(18, cam.scale * 5.5))}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(gp.label, sTL.x + w / 2, sTL.y + h / 2);
    }
    ctx.restore();
  }

  function drawDarkGreyBars() {
    const { majorRows, majorCols, stride, tileBar } = UNITY_SQUARE;
    const { cornerGap, length } = tileBar;

    ctx.save();
    for (let r = 0; r <= majorRows; r++) {
      const wy = r * stride;
      for (let c = 0; c < majorCols; c++) {
        const p = worldToScreen(c * stride + cornerGap, wy);
        ctx.fillStyle = "#8a8f98";
        ctx.fillRect(p.x, p.y, length * cam.scale, cam.scale);

        if (cam.scale >= 3) {
          ctx.strokeStyle = "rgba(55, 65, 81, 0.45)";
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          for (let i = 0; i <= length; i++) {
            const tx = p.x + i * cam.scale;
            ctx.moveTo(tx, p.y); ctx.lineTo(tx, p.y + cam.scale);
          }
          ctx.strokeRect(p.x, p.y, length * cam.scale, cam.scale);
          ctx.stroke();
        }
      }
    }
    for (let c = 0; c <= majorCols; c++) {
      const wx = c * stride;
      for (let r = 0; r < majorRows; r++) {
        const p = worldToScreen(wx, r * stride + cornerGap);
        ctx.fillStyle = "#8a8f98";
        ctx.fillRect(p.x, p.y, cam.scale, length * cam.scale);

        if (cam.scale >= 3) {
          ctx.strokeStyle = "rgba(55, 65, 81, 0.45)";
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          for (let i = 0; i <= length; i++) {
            const ty = p.y + i * cam.scale;
            ctx.moveTo(p.x, ty); ctx.lineTo(p.x + cam.scale, ty);
          }
          ctx.strokeRect(p.x, p.y, cam.scale, length * cam.scale);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  function drawMajorLabels() {
    if (!options.showMajorLabels) return;
    const { majorRows, majorCols, stride } = UNITY_SQUARE;

    ctx.save();
    ctx.font = `600 ${Math.max(7, Math.min(13, cam.scale * 4.2))}px ui-monospace, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(71, 85, 105, 0.45)";

    for (let r = 1; r <= majorRows; r++) {
      for (let c = 1; c <= majorCols; c++) {
        const center = worldToScreen((c - 0.5) * stride + 0.5, (r - 0.5) * stride + 0.5);
        ctx.fillText(`R${r}C${c}`, center.x, center.y);
      }
    }
    ctx.restore();
  }

  function drawLandmarks() {
    const { totalSubCols, totalSubRows, stride } = UNITY_SQUARE;
    const gapSub = 4;

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (const lm of UNITY_SQUARE.landmarks) {
      const depth = (lm.depthSub || 18) * cam.scale;
      const gap = gapSub * cam.scale;
      let x, y, w, h;

      const extL = (lm.extendLeftSub || 0) * cam.scale;
      const extR = (lm.extendRightSub || 0) * cam.scale;

      if (lm.side === "top") {
        const p1 = worldToScreen((lm.c1 - 1) * stride, 0);
        const p2 = worldToScreen(lm.c2 * stride + 1, 0);
        x = p1.x - extL; w = (p2.x - p1.x) + extL + extR; h = depth; y = p1.y - h - gap;
      } else if (lm.side === "bottom") {
        const p1 = worldToScreen((lm.c1 - 1) * stride, totalSubRows);
        const p2 = worldToScreen(lm.c2 * stride + 1, totalSubRows);
        x = p1.x - extL; w = (p2.x - p1.x) + extL + extR; h = depth; y = p1.y + gap;
      } else if (lm.side === "left") {
        const p1 = worldToScreen(0, (lm.r1 - 1) * stride);
        const p2 = worldToScreen(0, lm.r2 * stride + 1);
        w = depth; x = p1.x - w - gap; y = p1.y; h = p2.y - p1.y;
      } else {
        const p1 = worldToScreen(totalSubCols, (lm.r1 - 1) * stride);
        const p2 = worldToScreen(totalSubCols, lm.r2 * stride + 1);
        w = depth; x = p1.x + gap; y = p1.y; h = p2.y - p1.y;
      }

      ctx.fillStyle = lm.kind === "fup" ? "#fef3c7" : "#e2e8f0";
      ctx.strokeStyle = lm.kind === "fup" ? "#d97706" : "#94a3b8";
      ctx.lineWidth = 1.5;
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x, y, w, h);

      if (lm.kind === "fup") {
        ctx.save();
        ctx.strokeStyle = "rgba(217, 119, 6, 0.25)";
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1;
        for (let i = 1; i < 3; i++) {
          const gy = y + (h / 3) * i;
          ctx.beginPath(); ctx.moveTo(x + 4, gy); ctx.lineTo(x + w - 4, gy); ctx.stroke();
        }
        ctx.restore();
      }

      ctx.font = `700 ${Math.max(9, Math.min(13, cam.scale * 5))}px system-ui, sans-serif`;
      ctx.fillStyle = lm.kind === "fup" ? "#92400e" : "#334155";
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2);
      if (lm.side === "left") ctx.rotate(-Math.PI / 2);
      if (lm.side === "right") ctx.rotate(Math.PI / 2);
      ctx.fillText(lm.label, 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawFocusPaths() {
    const focus = options.focusedUnit;
    if (!focus || !frameState?.focusPaths?.[focus]) return;

    ctx.save();
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 4]);
    for (const seg of frameState.focusPaths[focus]) {
      ctx.beginPath();
      seg.forEach((pt, idx) => {
        const p = worldToScreen(pt.x + 0.5, pt.y + 0.5);
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawWaypoints() {
    if (!options.showWaypoints) return;
    ctx.save();
    for (const [id, wp] of Object.entries(UNITY_SQUARE.waypoints)) {
      const sub = gridToSub(wp.r, wp.c, wp.sr, wp.sc);
      const p = worldToScreen(sub.x + 0.5, sub.y + 0.5);

      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.font = "700 10px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(wp.label || id, p.x, p.y - 9);
    }
    ctx.restore();
  }

  function drawFormations() {
    if (!options.showFormations || !plan) return;
    const focus = options.focusedUnit;
    const visibleMap = frameState?.unitVisible;
    const rotMap = frameState?.unitRotations;

    // 1. NPCC Band
    if (plan.BAND && (visibleMap ? visibleMap[plan.BAND.id] !== false : true)) {
      const b = plan.BAND;
      const center = unitAnchor(b);
      const sCenter = worldToScreen(center.x + 0.5, center.y + 0.5);
      const w = b.widthSub * cam.scale;
      const h = b.heightSub * cam.scale;

      ctx.save();
      ctx.globalAlpha = focus && focus !== b.id ? 0.18 : 1;
      ctx.fillStyle = b.color;
      ctx.strokeStyle = b.stroke;
      ctx.lineWidth = 1.5;
      ctx.fillRect(sCenter.x - w / 2, sCenter.y - h / 2, w, h);
      ctx.strokeRect(sCenter.x - w / 2, sCenter.y - h / 2, w, h);

      ctx.fillStyle = "#ffffff";
      ctx.font = `700 ${Math.max(8, Math.min(12, cam.scale * 4.5))}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(b.label, sCenter.x, sCenter.y);
      ctx.restore();
    }

    // 2. Cadet Contingents (uses exact per-rank fanning coords during snakeWheel / scMorphMarch)
    if (plan.CONTINGENTS) {
      for (const ct of plan.CONTINGENTS) {
        if (visibleMap && visibleMap[ct.id] === false) continue;

        const ccOverrides = frameState?.unitCCPositions?.[ct.id];
        const customCadets = frameState?.unitCadets?.[ct.id];
        if (customCadets) {
          ctx.save();
          ctx.globalAlpha = focus && focus !== ct.id ? 0.16 : 1;
          for (const d of customCadets) {
            const fill = d.isMarker ? ct.stroke : d.isBlue ? "#0000ff" : ct.color;
            const stroke = d.isBlue ? "#1e3a8a" : ct.stroke;
            fillSubTile(d.x, d.y, fill, stroke, false);
          }
          // Keep overridden CCs visible even while cadets use customCadets (e.g. scMorphMarch)
          if (ccOverrides) {
            for (const pos of ccOverrides) {
              if (!pos) continue;
              fillSubTile(pos.x, pos.y, ct.stroke, ct.stroke, false);
            }
          }
          ctx.restore();
          continue;
        }

        const anchor = unitAnchor(ct);
        const angle = rotMap?.[ct.id] ?? 0;
        const halfW = ((ct.cols - 1) * ct.gapX) / 2;
        const halfH = ((ct.rows - 1) * ct.gapY) / 2;
        const ccOffsetY = ct.markerOffsetY ?? 3;
        const sAnchor = worldToScreen(anchor.x + 0.5, anchor.y + 0.5);

        ctx.save();
        ctx.globalAlpha = focus && focus !== ct.id ? 0.16 : 1;
        ctx.translate(sAnchor.x, sAnchor.y);
        if (angle !== 0) ctx.rotate(angle);

        const blueList = frameState?.blueCadets?.[ct.id];
        const blueSet = blueList ? new Set(blueList.map(([r, c]) => `${r},${c}`)) : null;
        ctx.lineWidth = 0.6;

        for (let row = 0; row < ct.rows; row++) {
          for (let col = 0; col < ct.cols; col++) {
            const isBlue = blueSet && blueSet.has(`${row},${col}`);
            const ox = (-halfW + col * ct.gapX - 0.5) * cam.scale;
            const oy = (-halfH + row * ct.gapY - 0.5) * cam.scale;
            ctx.fillStyle = isBlue ? "#0000ff" : ct.color;
            ctx.strokeStyle = isBlue ? "#1e3a8a" : ct.stroke;
            ctx.fillRect(ox, oy, cam.scale, cam.scale);
            if (cam.scale >= 2.5) ctx.strokeRect(ox, oy, cam.scale, cam.scale);
          }
        }

        // Contingent commander marker(s) rotate with the contingent
        if (!ccOverrides) {
          ctx.fillStyle = ct.stroke;
          if (Array.isArray(ct.markers)) {
            for (const colIdx of ct.markers) {
              const mx = (-halfW + colIdx * ct.gapX - 0.5) * cam.scale;
              const my = (halfH + ccOffsetY - 0.5) * cam.scale;
              ctx.fillRect(mx, my, cam.scale, cam.scale);
            }
          } else if (ct.marker) {
            const my = (halfH + ccOffsetY - 0.5) * cam.scale;
            ctx.fillRect(-0.5 * cam.scale, my, cam.scale, cam.scale);
          }
        }

        ctx.restore();

        if (ccOverrides) {
          ctx.save();
          ctx.globalAlpha = focus && focus !== ct.id ? 0.16 : 1;
          for (const pos of ccOverrides) {
            if (!pos) continue;
            fillSubTile(pos.x, pos.y, ct.stroke, ct.stroke, false);
          }
          ctx.restore();
        }

        // Keep label upright underneath contingent
        if (cam.scale >= 2.2 || focus === ct.id) {
          ctx.save();
          ctx.globalAlpha = focus && focus !== ct.id ? 0.16 : 1;
          const lp = worldToScreen(anchor.x + 0.5, anchor.y + halfH + 5.5);
          ctx.fillStyle = "#0f172a";
          ctx.font = `700 ${Math.max(8, Math.min(11, cam.scale * 2.4))}px system-ui, sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(ct.label, lp.x, lp.y);
          ctx.restore();
        }
      }
    }

    // 3. PC & P2IC Command Tiles (smooth sub-tile motion, no snapping)
    if (plan.COMMANDERS) {
      for (const cmd of plan.COMMANDERS) {
        if (visibleMap && visibleMap[cmd.id] === false) continue;

        const pos = unitAnchor(cmd);
        ctx.save();
        ctx.globalAlpha = focus && focus !== cmd.id ? 0.18 : 1;
        fillSubTile(pos.x, pos.y, cmd.color, cmd.stroke, false);

        if (cam.scale >= 2 || focus === cmd.id) {
          const lp = worldToScreen(pos.x + 0.5, pos.y - 0.6);
          ctx.fillStyle = "#0f172a";
          ctx.font = `800 ${Math.max(7, Math.min(10, cam.scale * 2.1))}px system-ui, sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "bottom";
          ctx.fillText(cmd.label, lp.x, lp.y);
        }
        ctx.restore();
      }
    }
  }

  function render() {
    const w = canvas.width / devicePixelRatio;
    const h = canvas.height / devicePixelRatio;

    ctx.save();
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);

    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(0, 0, w, h);

    const tl = worldToScreen(0, 0);
    const br = worldToScreen(UNITY_SQUARE.totalSubCols, UNITY_SQUARE.totalSubRows);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);

    drawSubGrid();
    drawGrassPatches();
    drawDarkGreyBars();
    drawMajorLabels();
    drawLandmarks();
    drawFocusPaths();
    drawFormations();
    drawWaypoints();

    ctx.restore();
  }

  canvas.addEventListener("mousedown", (e) => {
    dragging = true;
    lastMouse = { x: e.clientX, y: e.clientY };
    canvas.style.cursor = "grabbing";
  });
  window.addEventListener("mouseup", () => {
    dragging = false;
    canvas.style.cursor = "grab";
  });
  window.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastMouse.x;
    const dy = e.clientY - lastMouse.y;
    lastMouse = { x: e.clientX, y: e.clientY };
    cam.x -= dx / cam.scale;
    cam.y -= dy / cam.scale;
    render();
  });
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.15 : 0.87;
    cam.scale = Math.max(cam.minScale, Math.min(cam.maxScale, cam.scale * factor));
    render();
  }, { passive: false });

  window.addEventListener("resize", resize);
  resize();
  fitToScreen();
  render();

  return { render, fitToScreen, resize, setFrameState };
}
