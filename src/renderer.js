/**
 * 2D Canvas rendering system for G0931: Halcyon Bolometer.
 * Renders the sheltered fantasy cove atmosphere, water, cliffs, motes, and UI.
 */
export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
  }

  resize(viewport) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;

    this.canvas.width = Math.floor(width * dpr);
    this.canvas.height = Math.floor(height * dpr);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;

    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    viewport.width = width;
    viewport.height = height;
    viewport.dpr = dpr;
  }

  render(state) {
    const { ctx } = this;
    const { width, height } = state.viewport;
    const t = state.time.elapsed;

    ctx.clearRect(0, 0, width, height);

    this.drawSky(ctx, width, height, state, t);
    this.drawStars(ctx, width, height, state, t);
    this.drawMoon(ctx, width, height, t);
    this.drawDistantHeadlands(ctx, width, height);
    this.drawWater(ctx, width, height, state, t);
    this.drawCoveCliffs(ctx, width, height);
    this.drawMotes(ctx, width, height, state, t);
    this.drawVignette(ctx, width, height);
    this.drawOverlay(ctx, width, height, state);
  }

  drawSky(ctx, w, h, state, t) {
    const horizonY = h * 0.56;
    const grad = ctx.createLinearGradient(0, 0, 0, horizonY);
    grad.addColorStop(0, "#06101c");
    grad.addColorStop(0.55, "#10273b");
    grad.addColorStop(0.85, "#1c3f52");
    grad.addColorStop(1, "#2a5664");

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, horizonY + 4);

    // Subtle aurora / halcyon mist band
    const mistAlpha = 0.08 + Math.sin(t * 0.35) * 0.025;
    const mistGrad = ctx.createRadialGradient(
      w * 0.5,
      horizonY * 0.72,
      w * 0.05,
      w * 0.5,
      horizonY * 0.72,
      w * 0.55
    );
    mistGrad.addColorStop(0, `rgba(126, 214, 200, ${mistAlpha})`);
    mistGrad.addColorStop(1, "rgba(126, 214, 200, 0)");
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, 0, w, horizonY);
  }

  drawStars(ctx, w, h, state, t) {
    for (const star of state.cove.stars) {
      const alpha = 0.35 + 0.55 * Math.sin(t * star.twinkleSpeed + star.phase);
      ctx.fillStyle = `rgba(224, 240, 255, ${Math.max(0.1, alpha)})`;
      ctx.beginPath();
      ctx.arc(star.x * w, star.y * h, star.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawMoon(ctx, w, h, t) {
    const moonX = w * 0.52;
    const moonY = h * 0.24;
    const radius = Math.min(w, h) * 0.055;

    // Outer halo
    const halo = ctx.createRadialGradient(moonX, moonY, radius * 0.6, moonX, moonY, radius * 4.2);
    halo.addColorStop(0, "rgba(235, 218, 172, 0.28)");
    halo.addColorStop(0.5, "rgba(142, 208, 214, 0.08)");
    halo.addColorStop(1, "rgba(142, 208, 214, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, radius * 4.2, 0, Math.PI * 2);
    ctx.fill();

    // Moon disc
    ctx.fillStyle = "#f4ebd0";
    ctx.beginPath();
    ctx.arc(moonX, moonY, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  drawDistantHeadlands(ctx, w, h) {
    const horizonY = h * 0.56;
    ctx.fillStyle = "#122634";
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(w * 0.18, horizonY - h * 0.09);
    ctx.lineTo(w * 0.34, horizonY - h * 0.03);
    ctx.lineTo(w * 0.48, horizonY);
    ctx.lineTo(w * 0.62, horizonY - h * 0.04);
    ctx.lineTo(w * 0.82, horizonY - h * 0.11);
    ctx.lineTo(w, horizonY - h * 0.02);
    ctx.lineTo(w, horizonY + 2);
    ctx.lineTo(0, horizonY + 2);
    ctx.closePath();
    ctx.fill();
  }

  drawWater(ctx, w, h, state, t) {
    const horizonY = h * 0.56;
    const waterGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    waterGrad.addColorStop(0, "#163847");
    waterGrad.addColorStop(0.45, "#0d2533");
    waterGrad.addColorStop(1, "#06131c");

    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, horizonY, w, h - horizonY);

    // Moonlit shimmer column
    const shimmerX = w * 0.52;
    for (let i = 0; i < 18; i++) {
      const progress = i / 18;
      const y = horizonY + 8 + progress * (h - horizonY - 24);
      const waveOffset = Math.sin(t * 1.4 + i * 0.7) * (8 + progress * 14);
      const barWidth = (18 + progress * 56) * (0.7 + 0.3 * Math.sin(t * 2 + i));
      const alpha = (1 - progress * 0.65) * 0.22;

      ctx.fillStyle = `rgba(244, 235, 208, ${alpha})`;
      ctx.fillRect(shimmerX + waveOffset - barWidth * 0.5, y, barWidth, 2);
    }

    // Gentle cove swells
    ctx.strokeStyle = "rgba(169, 199, 214, 0.14)";
    ctx.lineWidth = 1.5;
    for (let layer = 0; layer < 4; layer++) {
      const baseY = horizonY + (h - horizonY) * (0.18 + layer * 0.2);
      ctx.beginPath();
      for (let x = 0; x <= w; x += 24) {
        const y =
          baseY +
          Math.sin(x * 0.012 + t * (0.8 + layer * 0.2) + layer) * (3 + layer * 1.5);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  drawCoveCliffs(ctx, w, h) {
    // Left framing cliff
    ctx.fillStyle = "#08141e";
    ctx.beginPath();
    ctx.moveTo(0, h * 0.22);
    ctx.quadraticCurveTo(w * 0.14, h * 0.35, w * 0.19, h * 0.62);
    ctx.quadraticCurveTo(w * 0.22, h * 0.82, w * 0.28, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Right framing cliff
    ctx.beginPath();
    ctx.moveTo(w, h * 0.18);
    ctx.quadraticCurveTo(w * 0.85, h * 0.34, w * 0.8, h * 0.6);
    ctx.quadraticCurveTo(w * 0.77, h * 0.82, w * 0.7, h);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  }

  drawMotes(ctx, w, h, state, t) {
    for (const mote of state.cove.motes) {
      const pulse = 0.45 + 0.55 * Math.sin(t * 1.8 + mote.phase);
      const x = mote.x * w;
      const y = mote.y * h;
      const color =
        mote.hue === "gold"
          ? `rgba(230, 199, 124, ${pulse * 0.75})`
          : `rgba(126, 224, 212, ${pulse * 0.7})`;

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, mote.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawVignette(ctx, w, h) {
    const vig = ctx.createRadialGradient(
      w * 0.5,
      h * 0.5,
      Math.min(w, h) * 0.32,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.75
    );
    vig.addColorStop(0, "rgba(0, 0, 0, 0)");
    vig.addColorStop(1, "rgba(3, 8, 13, 0.55)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  drawOverlay(ctx, w, h, state) {
    if (state.meta.phase === "title") {
      ctx.save();
      ctx.textAlign = "center";

      ctx.fillStyle = "rgba(230, 199, 124, 0.92)";
      ctx.font = `600 ${Math.max(26, Math.min(44, w * 0.036))}px Georgia, serif`;
      ctx.fillText("HALCYON BOLOMETER", w * 0.5, h * 0.42);

      ctx.fillStyle = "rgba(169, 199, 214, 0.8)";
      ctx.font = `400 ${Math.max(13, Math.min(17, w * 0.015))}px Georgia, serif`;
      ctx.fillText("G0931  •  Sheltered Cove", w * 0.5, h * 0.47);

      ctx.fillStyle = "rgba(230, 199, 124, 0.75)";
      ctx.font = `400 14px system-ui, sans-serif`;
      ctx.fillText("Click or press Space to enter the cove", w * 0.5, h * 0.55);
      ctx.restore();
    } else if (state.meta.phase === "paused") {
      ctx.save();
      ctx.fillStyle = "rgba(6, 16, 28, 0.55)";
      ctx.fillRect(0, 0, w, h);
      ctx.textAlign = "center";
      ctx.fillStyle = "#e6c77c";
      ctx.font = "600 28px Georgia, serif";
      ctx.fillText("PAUSED", w * 0.5, h * 0.48);
      ctx.fillStyle = "rgba(169, 199, 214, 0.85)";
      ctx.font = "400 14px system-ui, sans-serif";
      ctx.fillText("Press P or Esc to resume", w * 0.5, h * 0.53);
      ctx.restore();
    }

    // Minimal corner status
    ctx.save();
    ctx.fillStyle = "rgba(169, 199, 214, 0.55)";
    ctx.font = "12px monospace";
    ctx.textAlign = "left";
    ctx.fillText(`G0931 | ${state.meta.phase.toUpperCase()} | ${Math.round(state.time.fps)} FPS`, 16, 24);
    ctx.restore();
  }
}
