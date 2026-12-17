// engine/renderer.js
import { UNITY_SQUARE, gridToSub } from "../venue/unity-square.js?v=2";

export function createSquareRenderer(canvas, options) {
  const ctx = canvas.getContext("2d");

  // Full world bounds including exterior landmarks (in sub-tile units)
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
      ctx.moveTo(x, tl.y);
      ctx.lineTo(x, br.y);
    }
    for (let r = 0; r <= totalSubRows; r++) {
      const y = tl.y + r * cam.scale;
      ctx.moveTo(tl.x, y);
      ctx.lineTo(br.x, y);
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

    // Horizontal bars along each major row boundary (0..majorRows)
    for (let r = 0; r <= majorRows; r++) {
      const wy = r * stride;
      for (let c = 0; c < majorCols; c++) {
        const wx = c * stride + cornerGap;
        const p = worldToScreen(wx, wy);
        const w = length * cam.scale;
        const h = Math.max(1.5, cam.scale);
        ctx.fillRect(p.x, p.y - h / 2, w, h);
      }
    }

    // Vertical bars along each major col boundary (0..majorCols)
    for (let c = 0; c <= majorCols; c++) {
      const wx = c * stride;
      for (let r = 0; r < majorRows; r++) {
        const wy = r * stride + cornerGap;
        const p = worldToScreen(wx, wy);
        const w = Math.max(1.5, cam.scale);
        const h = length * cam.scale;
        ctx.fillRect(p.x - w / 2, p.y, w, h);
      }
    }
    ctx.restore();
  }

  function drawMajorLabels() {
    if (!options.showMajorLabels) return;
    const { majorRows, majorCols, stride } = UNITY_SQUARE;

    ctx.save();
    const fontSize = Math.max(7, Math.min(13, cam.scale * 4.2));
    ctx.font = `600 ${fontSize}px ui-monospace, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(71, 85, 105, 0.55)";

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
    const gapSub = 4; // gap between square edge and landmarks in sub-tile units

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

      // Subtle guide lines inside FUP 1 & FUP 2 for contingent staging
      if (lm.kind === "fup") {
        ctx.save();
        ctx.strokeStyle = "rgba(217, 119, 6, 0.25)";
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1;
        const rows = 3;
        for (let i = 1; i < rows; i++) {
          const gy = y + (h / rows) * i;
          ctx.beginPath();
          ctx.moveTo(x + 4, gy);
          ctx.lineTo(x + w - 4, gy);
          ctx.stroke();
        }
        ctx.restore();
      }

      const fontSize = Math.max(9, Math.min(13, cam.scale * 5));
      ctx.font = `700 ${fontSize}px system-ui, sans-serif`;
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
      ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.font = "700 10px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(wp.label || id, p.x, p.y - 10);
    }
    ctx.restore();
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
