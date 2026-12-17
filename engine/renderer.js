// engine/renderer.js
import { UNITY_SQUARE, gridToSub } from "../venue/unity-square.js?v=3";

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
    maxScale: 16,
  };

  let dragging = false;
  let lastMouse = { x: 0, y: 0 };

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

  function drawSubGrid() {
    if (!options.showSubGrid || cam.scale < 1.35) return;
    const { totalSubCols, totalSubRows } = UNITY_SQUARE;
    const tl = worldToScreen(0, 0);
    const br = worldToScreen(totalSubCols, totalSubRows);

    ctx.save();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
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
      const br = gridToSub(gp.r2, gp.c2, UNITY_SQUARE.stride, UNITY_SQUARE.stride);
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
    ctx.fillStyle = "#7b818a";
    for (let r = 0; r <= majorRows; r++) {
      const wy = r * stride;
      for (let c = 0; c < majorCols; c++) {
        const p = worldToScreen(c * stride + cornerGap, wy);
        const h = Math.max(1.5, cam.scale);
        ctx.fillRect(p.x, p.y - h / 2, length * cam.scale, h);
      }
    }
    for (let c = 0; c <= majorCols; c++) {
      const wx = c * stride;
      for (let r = 0; r < majorRows; r++) {
        const p = worldToScreen(wx, r * stride + cornerGap);
        const w = Math.max(1.5, cam.scale);
        ctx.fillRect(p.x - w / 2, p.y, w, length * cam.scale);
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
    ctx.fillStyle = "rgba(71, 85, 105, 0.5)";

    for (let r = 1; r <= majorRows; r++) {
      for (let c = 1; c <= majorCols; c++) {
        const center = worldToScreen((c - 0.5) * stride, (r - 0.5) * stride);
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

      if (lm.side === "top") {
        const p1 = worldToScreen((lm.c1 - 1) * stride, 0);
        const p2 = worldToScreen(lm.c2 * stride, 0);
        x = p1.x; w = p2.x - p1.x; h = depth; y = p1.y - h - gap;
      } else if (lm.side === "bottom") {
        const p1 = worldToScreen((lm.c1 - 1) * stride, totalSubRows);
        const p2 = worldToScreen(lm.c2 * stride, totalSubRows);
        x = p1.x; w = p2.x - p1.x; h = depth; y = p1.y + gap;
      } else if (lm.side === "left") {
        const p1 = worldToScreen(0, (lm.r1 - 1) * stride);
        const p2 = worldToScreen(0, lm.r2 * stride);
        w = depth; x = p1.x - w - gap; y = p1.y; h = p2.y - p1.y;
      } else {
        const p1 = worldToScreen(totalSubCols, (lm.r1 - 1) * stride);
        const p2 = worldToScreen(totalSubCols, lm.r2 * stride);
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

  function drawWaypoints() {
    if (!options.showWaypoints) return;
    ctx.save();
    for (const [id, wp] of Object.entries(UNITY_SQUARE.waypoints)) {
      const sub = gridToSub(wp.r, wp.c, wp.sr, wp.sc);
      const p = worldToScreen(sub.x, sub.y);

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

    // 1. NPCC Band
    if (plan.BAND) {
      const b = plan.BAND;
      const center = gridToSub(b.r, b.c, b.sr, b.sc);
      const sCenter = worldToScreen(center.x, center.y);
      const w = b.widthSub * cam.scale;
      const h = b.heightSub * cam.scale;

      ctx.save();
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

    // 2. Cadet Contingents (each dot drawn in sub-tile units)
    if (plan.CONTINGENTS) {
      const dotSize = Math.max(2.2, cam.scale * 1.45);
      for (const ct of plan.CONTINGENTS) {
        const anchor = gridToSub(ct.r, ct.c, ct.sr, ct.sc);
        const halfW = ((ct.cols - 1) * ct.gapX) / 2;
        const halfH = ((ct.rows - 1) * ct.gapY) / 2;

        ctx.save();
        ctx.fillStyle = ct.color;
        ctx.strokeStyle = ct.stroke;
        ctx.lineWidth = 0.7;

        for (let row = 0; row < ct.rows; row++) {
          for (let col = 0; col < ct.cols; col++) {
            const wx = anchor.x - halfW + col * ct.gapX;
            const wy = anchor.y - halfH + row * ct.gapY;
            const p = worldToScreen(wx, wy);
            ctx.fillRect(p.x - dotSize / 2, p.y - dotSize / 2, dotSize, dotSize);
            if (cam.scale >= 2.2) {
              ctx.strokeRect(p.x - dotSize / 2, p.y - dotSize / 2, dotSize, dotSize);
            }
          }
        }

        // Contingent commander marker dot (just behind rear row)
        if (ct.marker) {
          const mp = worldToScreen(anchor.x, anchor.y - halfH - 5);
          const mSize = Math.max(2.8, cam.scale * 1.6);
          ctx.fillStyle = ct.stroke;
          ctx.fillRect(mp.x - mSize / 2, mp.y - mSize / 2, mSize, mSize);
        }

        // Subtle label above/over contingent when zoomed in enough
        if (cam.scale >= 1.8) {
          const lp = worldToScreen(anchor.x, anchor.y + halfH + 6);
          ctx.fillStyle = "#0f172a";
          ctx.font = `700 ${Math.max(8, Math.min(11, cam.scale * 3.2))}px system-ui, sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(ct.label, lp.x, lp.y);
        }
        ctx.restore();
      }
    }

    // 3. PC & P2IC Command Dots
    if (plan.COMMANDERS) {
      for (const cmd of plan.COMMANDERS) {
        const pos = gridToSub(cmd.r, cmd.c, cmd.sr, cmd.sc);
        const p = worldToScreen(pos.x, pos.y);
        const rad = Math.max(3.8, cam.scale * 2.1);

        ctx.save();
        ctx.fillStyle = cmd.color;
        ctx.strokeStyle = cmd.stroke;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#0f172a";
        ctx.font = `800 ${Math.max(8, Math.min(11, cam.scale * 3.5))}px system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText(cmd.label, p.x, p.y - rad - 4);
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

  return { render, fitToScreen, resize };
}
