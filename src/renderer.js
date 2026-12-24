import { PALETTE } from "./palette.js";
import { ENVIRONMENT, isInTidepool } from "./environment.js";

/**
 * 2D Canvas rendering system for G0931: Halcyon Bolometer.
 * Renders the mystical tidepool environment: dark chambers, moonlit rocks,
 * glowing water, luminous plants, ancient machinery, and radiant particles.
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

    ctx.save();
    if (state.effects.shakeTimer > 0) {
      const mag = state.effects.shakeTimer * 24;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    this.drawSky(ctx, width, height, t);
    this.drawStars(ctx, width, height, state, t);
    this.drawMoon(ctx, width, height);
    this.drawDistantHeadlands(ctx, width, height);
    this.drawWater(ctx, width, height, t);
    this.drawTidepoolsAndPlatforms(ctx, width, height, t);
    this.drawMoonTideEddies(ctx, width, height, state, t);
    this.drawBolometerConnections(ctx, width, height, state, t);
    this.drawAncientMachinery(ctx, width, height, state, t);
    this.drawSensorNodes(ctx, width, height, state, t);
    this.drawHeatSources(ctx, width, height, state, t);
    this.drawObstacles(ctx, width, height);
    this.drawPlayer(ctx, width, height, state);
    this.drawCoveChambersAndRocks(ctx, width, height);
    this.drawLuminousFlora(ctx, width, height, state, t);
    this.drawRadiantParticles(ctx, width, height, state, t);
    this.drawEnergyWaves(ctx, width, height, state);
    this.drawEffectSparks(ctx, width, height, state);
    this.drawForegroundDepth(ctx, width, height, t);
    this.drawTargetingReticle(ctx, width, height, state);
    this.drawVignette(ctx, width, height);
    this.drawScreenFlash(ctx, width, height, state);
    ctx.restore();
    this.drawChamberMap(ctx, width, height, state);
    this.drawDualBatteryHUD(ctx, width, height, state, t);
    this.drawLevelGuidance(ctx, width, height, state);
    this.drawDiscoveryBanner(ctx, width, height, state);
    this.drawOverlay(ctx, width, height, state);
  }

  drawSky(ctx, w, h, t) {
    const horizonY = h * 0.56;
    const grad = ctx.createLinearGradient(0, 0, 0, horizonY);
    grad.addColorStop(0, PALETTE.abyss);
    grad.addColorStop(0.5, PALETTE.chamberDeep);
    grad.addColorStop(0.82, PALETTE.chamberMid);
    grad.addColorStop(1, PALETTE.twilightHorizon);

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, horizonY + 4);

    // Subtle halcyon mist band
    const mistAlpha = 0.08 + Math.sin(t * 0.35) * 0.025;
    const mistGrad = ctx.createRadialGradient(
      w * 0.5,
      horizonY * 0.72,
      w * 0.05,
      w * 0.5,
      horizonY * 0.72,
      w * 0.55
    );
    mistGrad.addColorStop(0, `rgba(82, 242, 220, ${mistAlpha})`);
    mistGrad.addColorStop(1, "rgba(82, 242, 220, 0)");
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

  drawMoon(ctx, w, h) {
    const moonX = w * 0.52;
    const moonY = h * 0.23;
    const radius = Math.min(w, h) * 0.052;

    const halo = ctx.createRadialGradient(moonX, moonY, radius * 0.6, moonX, moonY, radius * 4.4);
    halo.addColorStop(0, "rgba(244, 235, 208, 0.28)");
    halo.addColorStop(0.5, "rgba(82, 242, 220, 0.08)");
    halo.addColorStop(1, "rgba(82, 242, 220, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, radius * 4.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.moonlight;
    ctx.beginPath();
    ctx.arc(moonX, moonY, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  drawDistantHeadlands(ctx, w, h) {
    const horizonY = h * 0.56;
    ctx.fillStyle = PALETTE.chamberMid;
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

  drawWater(ctx, w, h, t) {
    const horizonY = h * 0.56;
    const waterGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    waterGrad.addColorStop(0, PALETTE.waterSurface);
    waterGrad.addColorStop(0.5, PALETTE.waterDeep);
    waterGrad.addColorStop(1, PALETTE.abyss);

    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, horizonY, w, h - horizonY);

    // Bioluminescent tidepool center glow
    const poolGlow = ctx.createRadialGradient(
      w * 0.5,
      h * 0.76,
      w * 0.02,
      w * 0.5,
      h * 0.76,
      w * 0.38
    );
    poolGlow.addColorStop(0, PALETTE.waterBioGlow);
    poolGlow.addColorStop(1, "rgba(72, 224, 210, 0)");
    ctx.fillStyle = poolGlow;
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

    // Glowing caustic swells
    ctx.strokeStyle = PALETTE.waterCaustic;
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

  drawAncientMachinery(ctx, w, h, state, t) {
    const cx = w * 0.5;
    const cy = h * 0.73;
    const baseR = Math.min(w, h) * 0.11;

    ctx.save();
    ctx.translate(cx, cy);

    // Submerged stone plinth
    ctx.fillStyle = PALETTE.rockBase;
    ctx.beginPath();
    ctx.ellipse(0, baseR * 0.55, baseR * 1.35, baseR * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();

    // Outer brass ring
    ctx.save();
    ctx.rotate(state.bolometer.ringAngleA);
    ctx.strokeStyle = PALETTE.brassMid;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, baseR, 0, Math.PI * 2);
    ctx.stroke();

    // Engraved ticks on outer ring
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (baseR - 6), Math.sin(a) * (baseR - 6));
      ctx.lineTo(Math.cos(a) * (baseR + 5), Math.sin(a) * (baseR + 5));
      ctx.stroke();
    }
    ctx.restore();

    // Inner counter-rotating ring
    ctx.save();
    ctx.rotate(state.bolometer.ringAngleB);
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 0.66, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Radiant bolometer core
    const pulse = 0.7 + 0.3 * Math.sin(t * 2.2);
    const coreGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, baseR * 0.45);
    coreGlow.addColorStop(0, `rgba(110, 245, 228, ${0.85 * pulse})`);
    coreGlow.addColorStop(0.5, `rgba(230, 199, 124, ${0.35 * pulse})`);
    coreGlow.addColorStop(1, "rgba(110, 245, 228, 0)");
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 0.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawMoonTideEddies(ctx, w, h, state, t) {
    if (state.meta.level.number < 2) return;

    const scale = Math.min(w, h);
    for (const eddy of state.cove.eddies) {
      const ex = eddy.x * w;
      const ey = eddy.y * h;
      const r = eddy.currentR * scale;
      const isSurging = eddy.currentR >= 0.03;

      ctx.save();
      ctx.translate(ex, ey);

      // Outer max-surge warning ring (readable route boundary)
      ctx.strokeStyle = eddy.warning
        ? `rgba(255, 180, 76, ${0.55 + 0.35 * Math.sin(t * 10)})`
        : "rgba(169, 199, 214, 0.22)";
      ctx.lineWidth = eddy.warning ? 2 : 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.ellipse(0, 0, eddy.maxR * scale, eddy.maxR * scale * 0.55, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Swirling vortex fill
      const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, r);
      grad.addColorStop(0, isSurging ? "rgba(169, 224, 245, 0.45)" : "rgba(82, 242, 220, 0.15)");
      grad.addColorStop(1, "rgba(13, 37, 51, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rotating spiral arms
      ctx.rotate(t * (isSurging ? 2.8 : 1.0));
      ctx.strokeStyle = isSurging ? "rgba(210, 232, 245, 0.65)" : "rgba(110, 245, 228, 0.3)";
      ctx.lineWidth = isSurging ? 2 : 1.2;
      for (let i = 0; i < 3; i++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.72, 0, Math.PI * 0.65);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  drawBolometerConnections(ctx, w, h, state, t) {
    const cu = state.bolometer.centralUnit;
    const cx = cu.x * w;
    const cy = cu.y * h;

    for (const node of state.bolometer.nodes) {
      const nx = node.x * w;
      const ny = node.y * h;

      // Subtle dormant conduit line
      ctx.strokeStyle = "rgba(156, 116, 56, 0.28)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(nx, ny);
      ctx.lineTo(cx, cy);
      ctx.stroke();

      if (node.charge > 0.02) {
        // Radiant energy beam
        ctx.save();
        ctx.strokeStyle = `rgba(82, 242, 220, ${0.25 + node.charge * 0.55})`;
        ctx.lineWidth = 2 + node.charge * 3;
        ctx.beginPath();
        ctx.moveTo(nx, ny);
        ctx.lineTo(cx, cy);
        ctx.stroke();

        // Traveling energy pulse bead
        const progress = (t * 0.85) % 1;
        const px = nx + (cx - nx) * progress;
        const py = ny + (cy - ny) * progress;
        ctx.fillStyle = PALETTE.brassBright;
        ctx.beginPath();
        ctx.arc(px, py, 3.5 * node.charge, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  drawSensorNodes(ctx, w, h, state, t) {
    for (const node of state.bolometer.nodes) {
      const nx = node.x * w;
      const ny = node.y * h;
      const isNearby = state.bolometer.nearbyNodeId === node.id;
      const isSelected = state.bolometer.selectedNodeId === node.id;

      ctx.save();
      ctx.translate(nx, ny);

      // Aiming direction cone & beam
      if (node.active || isSelected) {
        const aimLen = Math.min(w, h) * (node.active ? 0.24 : 0.14);
        const coneSpread = 0.14;
        ctx.save();
        ctx.translate(0, -6);
        ctx.rotate(node.aimAngle);

        const coneGrad = ctx.createLinearGradient(0, 0, aimLen, 0);
        coneGrad.addColorStop(0, node.active ? "rgba(82, 242, 220, 0.42)" : "rgba(230, 199, 124, 0.24)");
        coneGrad.addColorStop(1, "rgba(82, 242, 220, 0)");

        ctx.fillStyle = coneGrad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(aimLen, -Math.tan(coneSpread) * aimLen);
        ctx.lineTo(aimLen, Math.tan(coneSpread) * aimLen);
        ctx.closePath();
        ctx.fill();

        // Crisp center aim line
        ctx.strokeStyle = node.active ? "rgba(110, 245, 228, 0.75)" : "rgba(230, 199, 124, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(14, 0);
        ctx.lineTo(aimLen, 0);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Selection indicator ring
      if (isSelected && state.meta.phase === "playing") {
        ctx.strokeStyle = "rgba(230, 199, 124, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(0, 6, 24, 11, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Stone & brass tripod base
      ctx.fillStyle = PALETTE.rockBase;
      ctx.beginPath();
      ctx.ellipse(0, 6, 18, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rotating emitter ring
      ctx.save();
      ctx.rotate(t * (node.active ? 1.4 : 0.3));
      ctx.strokeStyle = node.active ? PALETTE.brassBright : PALETTE.brassMid;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -6, 14, 0, Math.PI * 1.5);
      ctx.stroke();
      ctx.restore();

      // Radiant crystal core
      const glowR = 12 + node.charge * 14;
      const coreGrad = ctx.createRadialGradient(0, -6, 1, 0, -6, glowR);
      if (node.charge > 0.05) {
        coreGrad.addColorStop(0, `rgba(110, 245, 228, ${0.95 * node.charge})`);
        coreGrad.addColorStop(0.5, `rgba(230, 199, 124, ${0.4 * node.charge})`);
        coreGrad.addColorStop(1, "rgba(110, 245, 228, 0)");
      } else {
        coreGrad.addColorStop(0, "rgba(169, 199, 214, 0.35)");
        coreGrad.addColorStop(1, "rgba(169, 199, 214, 0)");
      }
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(0, -6, glowR, 0, Math.PI * 2);
      ctx.fill();

      // Interactive prompt when player is nearby
      if (isNearby && state.meta.phase === "playing") {
        ctx.fillStyle = "rgba(5, 11, 18, 0.78)";
        ctx.beginPath();
        ctx.roundRect(-52, -44, 104, 22, 6);
        ctx.fill();

        ctx.fillStyle = PALETTE.goldText;
        ctx.font = "600 11px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(node.active ? "[E] Deactivate" : "[E] Activate", 0, -29);
      }

      ctx.restore();
    }
  }

  drawPlayer(ctx, w, h, state) {
    const p = state.player;

    // Render dash afterimage trail
    for (const ghost of p.dashTrail) {
      ctx.save();
      ctx.translate(ghost.x * w, ghost.y * h);
      ctx.fillStyle = `rgba(82, 242, 220, ${ghost.alpha * 0.45})`;
      ctx.beginPath();
      ctx.ellipse(0, -10, 10, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const px = p.x * w;
    const py = p.y * h;
    const bob = p.isMoving ? Math.abs(Math.sin(p.animTime)) * 4 : Math.sin(p.animTime) * 1.5;
    const lean = p.dashTimer > 0 ? p.facing * 0.22 : p.isMoving ? p.facing * 0.08 : 0;

    ctx.save();
    ctx.translate(px, py);

    // Water ripple at feet only when wading in a tidepool
    if (isInTidepool(p.x, p.y)) {
      const rippleR = 16 + (p.isMoving ? Math.sin(p.animTime * 0.5) * 4 : Math.sin(p.animTime) * 2);
      ctx.strokeStyle = p.isMoving ? "rgba(110, 245, 228, 0.48)" : "rgba(169, 199, 214, 0.28)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 4, rippleR, rippleR * 0.35, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.translate(0, -bob);
    ctx.rotate(lean);
    ctx.scale(p.facing, 1);

    // Cloaked body
    ctx.fillStyle = "#162d3d";
    ctx.beginPath();
    ctx.moveTo(-10, 2);
    ctx.lineTo(10, 2);
    ctx.lineTo(7, -20);
    ctx.lineTo(-7, -20);
    ctx.closePath();
    ctx.fill();

    // Brass trim on cloak
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Hooded head
    ctx.fillStyle = "#1c394d";
    ctx.beginPath();
    ctx.arc(0, -25, 8, 0, Math.PI * 2);
    ctx.fill();

    // Bolometer staff & glowing lantern tip
    ctx.strokeStyle = PALETTE.brassMid;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(9, 2);
    ctx.lineTo(13, -28);
    ctx.stroke();

    const lanternGlow = ctx.createRadialGradient(13, -30, 1, 13, -30, 14);
    lanternGlow.addColorStop(0, "rgba(110, 245, 228, 0.95)");
    lanternGlow.addColorStop(0.5, "rgba(230, 199, 124, 0.35)");
    lanternGlow.addColorStop(1, "rgba(110, 245, 228, 0)");
    ctx.fillStyle = lanternGlow;
    ctx.beginPath();
    ctx.arc(13, -30, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawCoveChambersAndRocks(ctx, w, h) {
    // Dark upper chamber archways
    ctx.fillStyle = PALETTE.rockShadow;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w * 0.32, 0);
    ctx.quadraticCurveTo(w * 0.16, h * 0.12, 0, h * 0.28);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w, 0);
    ctx.lineTo(w * 0.68, 0);
    ctx.quadraticCurveTo(w * 0.84, h * 0.12, w, h * 0.26);
    ctx.closePath();
    ctx.fill();

    // Left moonlit rock ledge
    ctx.fillStyle = PALETTE.rockBase;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.34);
    ctx.quadraticCurveTo(w * 0.14, h * 0.44, w * 0.2, h * 0.66);
    ctx.quadraticCurveTo(w * 0.24, h * 0.84, w * 0.3, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Moonlit rim highlight on left rock
    ctx.strokeStyle = PALETTE.moonRim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.34);
    ctx.quadraticCurveTo(w * 0.14, h * 0.44, w * 0.2, h * 0.66);
    ctx.stroke();

    // Right moonlit rock ledge
    ctx.fillStyle = PALETTE.rockBase;
    ctx.beginPath();
    ctx.moveTo(w, h * 0.3);
    ctx.quadraticCurveTo(w * 0.85, h * 0.42, w * 0.79, h * 0.64);
    ctx.quadraticCurveTo(w * 0.76, h * 0.84, w * 0.69, h);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = PALETTE.moonRim;
    ctx.beginPath();
    ctx.moveTo(w, h * 0.3);
    ctx.quadraticCurveTo(w * 0.85, h * 0.42, w * 0.79, h * 0.64);
    ctx.stroke();
  }

  drawLuminousFlora(ctx, w, h, state, t) {
    for (const cluster of state.cove.flora) {
      const baseX = cluster.x * w;
      const baseY = cluster.y * h;
      const tipColor =
        cluster.hue === "gold"
          ? PALETTE.floraGold
          : cluster.hue === "teal"
            ? PALETTE.floraTeal
            : PALETTE.floraCyan;

      for (let i = 0; i < cluster.blades; i++) {
        const spread = (i - (cluster.blades - 1) / 2) * 14;
        const sway = Math.sin(t * 1.4 + cluster.phase + i * 0.6) * 8;
        const tipX = baseX + spread + sway;
        const tipY = baseY - cluster.height * h * (0.75 + (i % 2) * 0.2);

        ctx.strokeStyle = PALETTE.floraStem;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(baseX, baseY);
        ctx.quadraticCurveTo(baseX + spread * 0.4, (baseY + tipY) * 0.5, tipX, tipY);
        ctx.stroke();

        ctx.fillStyle = tipColor;
        ctx.beginPath();
        ctx.arc(tipX, tipY, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  drawRadiantParticles(ctx, w, h, state, t) {
    for (const mote of state.cove.motes) {
      const pulse = 0.45 + 0.55 * Math.sin(t * 1.8 + mote.phase);
      const x = mote.x * w;
      const y = mote.y * h;
      const glowR = mote.radius * 3.5;

      const grad = ctx.createRadialGradient(x, y, 0.5, x, y, glowR);
      if (mote.hue === "gold") {
        grad.addColorStop(0, `rgba(242, 207, 126, ${pulse * 0.9})`);
        grad.addColorStop(1, "rgba(242, 207, 126, 0)");
      } else {
        grad.addColorStop(0, `rgba(82, 242, 220, ${pulse * 0.85})`);
        grad.addColorStop(1, "rgba(82, 242, 220, 0)");
      }

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, glowR, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawTidepoolsAndPlatforms(ctx, w, h, t) {
    // Interconnected tidepool basins
    for (const pool of ENVIRONMENT.pools) {
      const cx = pool.x * w;
      const cy = pool.y * h;
      const rx = pool.rx * w;
      const ry = pool.ry * h;

      const glow = ctx.createRadialGradient(cx, cy, rx * 0.15, cx, cy, rx);
      glow.addColorStop(0, "rgba(82, 242, 220, 0.22)");
      glow.addColorStop(0.7, "rgba(21, 61, 77, 0.45)");
      glow.addColorStop(1, "rgba(8, 28, 40, 0)");

      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(110, 245, 228, ${0.18 + 0.06 * Math.sin(t * 1.5)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * 0.92, ry * 0.92, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Stone platforms & navigable causeways
    for (const plat of ENVIRONMENT.platforms) {
      const px = plat.x * w;
      const py = plat.y * h;
      const pw = plat.w * w;
      const ph = plat.h * h;

      ctx.fillStyle = PALETTE.rockBase;
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 8);
      ctx.fill();

      ctx.strokeStyle = PALETTE.moonRim;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px + 8, py + 1);
      ctx.lineTo(px + pw - 8, py + 1);
      ctx.stroke();
    }
  }

  drawObstacles(ctx, w, h) {
    for (const obs of ENVIRONMENT.obstacles) {
      const cx = obs.x * w;
      const cy = obs.y * h;
      const r = obs.r * Math.min(w, h);

      ctx.fillStyle = PALETTE.rockShadow;
      ctx.beginPath();
      ctx.ellipse(cx, cy + r * 0.35, r * 1.15, r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = PALETTE.rockBase;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = PALETTE.moonRim;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r - 1, Math.PI * 1.1, Math.PI * 1.85);
      ctx.stroke();
    }
  }

  drawForegroundDepth(ctx, w, h, t) {
    ctx.fillStyle = "rgba(5, 11, 18, 0.85)";
    ctx.beginPath();
    ctx.moveTo(0, h * 0.86);
    ctx.quadraticCurveTo(w * 0.1, h * 0.9, w * 0.16, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w, h * 0.84);
    ctx.quadraticCurveTo(w * 0.9, h * 0.89, w * 0.84, h);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    const mistAlpha = 0.06 + Math.sin(t * 0.5) * 0.02;
    const fgMist = ctx.createLinearGradient(0, h * 0.82, 0, h);
    fgMist.addColorStop(0, "rgba(82, 242, 220, 0)");
    fgMist.addColorStop(1, `rgba(82, 242, 220, ${mistAlpha})`);
    ctx.fillStyle = fgMist;
    ctx.fillRect(0, h * 0.82, w, h * 0.18);
  }

  drawHeatSources(ctx, w, h, state, t) {
    for (const source of state.bolometer.heatSources) {
      if (!source.detected && source.scanProgress <= 0.04) {
        continue; // Remain hidden until scanned/detected
      }

      const sx = source.x * w;
      const sy = source.y * h;

      ctx.save();
      ctx.translate(sx, sy);

      if (source.detected) {
        const pulse = 0.8 + 0.2 * Math.sin(t * 3.2);
        const r = 18 * source.intensity * pulse;

        const heatGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.8);
        heatGrad.addColorStop(0, "rgba(255, 224, 130, 0.95)");
        heatGrad.addColorStop(0.4, "rgba(255, 118, 64, 0.65)");
        heatGrad.addColorStop(1, "rgba(255, 80, 40, 0)");

        ctx.fillStyle = heatGrad;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.8, 0, Math.PI * 2);
        ctx.fill();

        // Rising thermal ripple ring
        const rippleR = 10 + ((t * 14) % 16);
        const rippleAlpha = Math.max(0, 0.55 - (rippleR - 10) / 28);
        ctx.strokeStyle = `rgba(255, 168, 88, ${rippleAlpha})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, rippleR, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // Scanning feedback arc
        ctx.strokeStyle = "rgba(255, 180, 90, 0.85)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 15, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * source.scanProgress);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  drawTargetingReticle(ctx, w, h, state) {
    if (state.meta.phase !== "playing") return;

    const rx = state.input.pointerX * w;
    const ry = state.input.pointerY * h;

    ctx.save();
    ctx.translate(rx, ry);
    ctx.strokeStyle = "rgba(230, 199, 124, 0.7)";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.stroke();

    // Crosshair ticks
    const tick = 5;
    ctx.beginPath();
    ctx.moveTo(-15, 0);
    ctx.lineTo(-10 + tick * 0.4, 0);
    ctx.moveTo(10 - tick * 0.4, 0);
    ctx.lineTo(15, 0);
    ctx.moveTo(0, -15);
    ctx.lineTo(0, -10 + tick * 0.4);
    ctx.moveTo(0, 10 - tick * 0.4);
    ctx.lineTo(0, 15);
    ctx.stroke();

    ctx.restore();
  }

  drawVignette(ctx, w, h) {
    const vig = ctx.createRadialGradient(
      w * 0.5,
      h * 0.5,
      Math.min(w, h) * 0.32,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.78
    );
    vig.addColorStop(0, "rgba(0, 0, 0, 0)");
    vig.addColorStop(1, "rgba(3, 8, 13, 0.62)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  drawEnergyWaves(ctx, w, h, state) {
    const scale = Math.min(w, h);
    for (const wave of state.effects.waves) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, wave.alpha);
      ctx.strokeStyle = wave.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(wave.x * w, wave.y * h, wave.r * scale, wave.r * scale * 0.55, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawEffectSparks(ctx, w, h, state) {
    for (const spark of state.effects.sparks) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, spark.life / spark.maxLife);
      ctx.fillStyle = spark.color;
      ctx.beginPath();
      ctx.arc(spark.x * w, spark.y * h, spark.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawScreenFlash(ctx, w, h, state) {
    const { alpha, color } = state.effects.screenFlash;
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  drawChamberMap(ctx, w, h, state) {
    if (state.meta.phase === "title") return;

    const mapW = 168;
    const mapH = 104;
    const pad = 16;
    const mx = w - mapW - pad;
    const my = pad;

    ctx.save();
    // Map frame
    ctx.fillStyle = "rgba(5, 11, 18, 0.78)";
    ctx.strokeStyle = "rgba(230, 199, 124, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(mx, my, mapW, mapH, 8);
    ctx.fill();
    ctx.stroke();

    // Helper to project normalized chamber coords (0.21..0.79, 0.58..0.91) into mini-map
    const innerPad = 10;
    const projectX = (nx) => mx + innerPad + ((nx - 0.21) / 0.58) * (mapW - innerPad * 2);
    const projectY = (ny) => my + innerPad + ((ny - 0.58) / 0.33) * (mapH - innerPad * 2);

    // Draw chamber sections (unmapped fog vs mapped glow)
    for (const sec of state.mapping.sections) {
      const sx = projectX(sec.x);
      const sy = projectY(sec.y);
      const sw = (sec.w / 0.58) * (mapW - innerPad * 2);
      const sh = (sec.h / 0.33) * (mapH - innerPad * 2);

      ctx.fillStyle = sec.mapped ? "rgba(82, 242, 220, 0.24)" : "rgba(16, 32, 46, 0.65)";
      ctx.strokeStyle = sec.mapped ? "rgba(110, 245, 228, 0.65)" : "rgba(58, 96, 115, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, sh, 4);
      ctx.fill();
      ctx.stroke();
    }

    // Draw detected heat-source pins
    for (const src of state.bolometer.heatSources) {
      if (!src.detected) continue;
      ctx.fillStyle = PALETTE.floraGold;
      ctx.beginPath();
      ctx.arc(projectX(src.x), projectY(src.y), 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw player dot
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(projectX(state.player.x), projectY(state.player.y), 3, 0, Math.PI * 2);
    ctx.fill();

    // Objective counter & mapping percentage below map
    const pct = Math.round((state.mapping.mappedCount / state.mapping.totalSections) * 100);
    ctx.fillStyle = PALETTE.goldText;
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(
      `Mapped: ${state.mapping.mappedCount}/${state.mapping.totalSections} (${pct}%)`,
      mx + mapW,
      my + mapH + 18
    );

    ctx.restore();
  }

  drawDualBatteryHUD(ctx, w, h, state, t) {
    if (state.meta.phase === "title") return;

    const { batteries, nodes } = state.bolometer;
    const list = Object.values(batteries);
    const panelW = 196;
    const panelH = 14 + list.length * 30;
    const x0 = 16;
    const y0 = h - panelH - 16;

    ctx.save();
    ctx.fillStyle = "rgba(5, 11, 18, 0.78)";
    ctx.strokeStyle = "rgba(230, 199, 124, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x0, y0, panelW, panelH, 8);
    ctx.fill();
    ctx.stroke();

    list.forEach((bat, idx) => {
      const node = nodes.find((n) => n.id === bat.id);
      const isActive = node ? node.active : false;
      const isWarning = bat.charge <= bat.warningThreshold && bat.charge > 0;
      const rowY = y0 + 14 + idx * 30;
      const barX = x0 + 76;
      const barW = 104;
      const barH = 12;

      // Label
      ctx.fillStyle = bat.depleted ? "#e06c75" : PALETTE.mistText;
      ctx.font = "600 11px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(bat.label, x0 + 10, rowY + 10);

      // Gauge background
      ctx.fillStyle = "rgba(16, 32, 46, 0.9)";
      ctx.beginPath();
      ctx.roundRect(barX, rowY, barW, barH, 4);
      ctx.fill();

      // Gauge fill
      let fillColor = PALETTE.floraCyan;
      if (bat.depleted) {
        fillColor = "#7a2e36";
      } else if (isWarning) {
        const pulse = 0.65 + 0.35 * Math.sin(t * 7);
        fillColor = `rgba(255, 168, 76, ${pulse})`;
      }

      if (bat.charge > 0) {
        ctx.fillStyle = fillColor;
        ctx.beginPath();
        ctx.roundRect(barX, rowY, Math.max(4, barW * bat.charge), barH, 4);
        ctx.fill();
      }

      // Status / percentage text
      ctx.fillStyle = "#ffffff";
      ctx.font = "600 10px monospace";
      ctx.textAlign = "center";
      const statusText = bat.depleted
        ? "DEPLETED"
        : isWarning
          ? `LOW ${Math.round(bat.charge * 100)}%`
          : `${Math.round(bat.charge * 100)}% ${isActive ? "▼" : "▲"}`;
      ctx.fillText(statusText, barX + barW * 0.5, rowY + 9.5);
    });

    // Dash cooldown indicator above battery panel
    const dashReady = state.player.dashCooldown <= 0;
    const dashProgress = dashReady ? 1 : 1 - state.player.dashCooldown / 0.65;
    const dashY = y0 - 24;
    ctx.fillStyle = "rgba(5, 11, 18, 0.78)";
    ctx.strokeStyle = dashReady ? "rgba(82, 242, 220, 0.55)" : "rgba(169, 199, 214, 0.3)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x0, dashY, panelW, 18, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = dashReady ? "rgba(82, 242, 220, 0.25)" : "rgba(230, 199, 124, 0.25)";
    ctx.beginPath();
    ctx.roundRect(x0 + 2, dashY + 2, Math.max(4, (panelW - 4) * dashProgress), 14, 4);
    ctx.fill();

    ctx.fillStyle = dashReady ? PALETTE.floraCyan : PALETTE.mistText;
    ctx.font = "600 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      dashReady ? "DASH [SHIFT]: READY" : `DASH: ${state.player.dashCooldown.toFixed(1)}s`,
      x0 + panelW * 0.5,
      dashY + 12.5
    );

    ctx.restore();
  }

  drawLevelGuidance(ctx, w, h, state) {
    if (state.meta.phase !== "playing") return;

    const { nodes } = state.bolometer;
    const { mappedCount, totalSections } = state.mapping;
    const anyActive = nodes.some((n) => n.active);

    let message = "";
    if (state.meta.level.completed) {
      message = `Level ${state.meta.level.number} Complete — All ${totalSections} Chambers Mapped!`;
    } else if (state.meta.level.number === 2) {
      message = `Time dashes (Shift) between surging Eddies • Mapped ${mappedCount}/${totalSections}`;
    } else if (!anyActive) {
      message = "Move with WASD/Arrows • Press [E] near a sensor node to activate";
    } else if (mappedCount === 0) {
      message = "Aim with Mouse (or Q/R) into dark chambers to scan hidden heat";
    } else {
      message = `Map all ${totalSections} chambers (${mappedCount}/${totalSections}) • Shift to Dash`;
    }

    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "500 12px system-ui, sans-serif";
    const textW = ctx.measureText(message).width;
    const boxW = textW + 28;

    ctx.fillStyle = "rgba(5, 11, 18, 0.72)";
    ctx.strokeStyle = state.meta.level.completed ? PALETTE.floraCyan : "rgba(169, 199, 214, 0.3)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(w * 0.5 - boxW * 0.5, h - 38, boxW, 24, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = state.meta.level.completed ? PALETTE.floraCyan : PALETTE.mistText;
    ctx.fillText(message, w * 0.5, h - 22);
    ctx.restore();
  }

  drawDiscoveryBanner(ctx, w, h, state) {
    const disc = state.mapping.recentDiscovery;
    if (!disc || state.meta.phase !== "playing") return;

    const alpha = Math.min(1, disc.timer / 0.6);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = "center";

    ctx.fillStyle = "rgba(5, 11, 18, 0.82)";
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(w * 0.5 - 150, 22, 300, 38, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PALETTE.floraCyan;
    ctx.font = "600 13px Georgia, serif";
    ctx.fillText(`Chamber Mapped: ${disc.name}`, w * 0.5, 46);
    ctx.restore();
  }

  drawOverlay(ctx, w, h, state) {
    if (state.meta.phase === "title") {
      ctx.save();
      ctx.textAlign = "center";

      ctx.fillStyle = PALETTE.goldText;
      ctx.font = `600 ${Math.max(26, Math.min(44, w * 0.036))}px Georgia, serif`;
      ctx.fillText("HALCYON BOLOMETER", w * 0.5, h * 0.38);

      ctx.fillStyle = PALETTE.mistText;
      ctx.font = `400 ${Math.max(13, Math.min(17, w * 0.015))}px Georgia, serif`;
      ctx.fillText("G0931  •  Mystical Tidepool", w * 0.5, h * 0.43);

      ctx.fillStyle = "rgba(230, 199, 124, 0.8)";
      ctx.font = "400 14px system-ui, sans-serif";
      ctx.fillText("Click or press Space to enter the cove", w * 0.5, h * 0.5);
      ctx.restore();
    } else if (state.meta.phase === "paused") {
      ctx.save();
      ctx.fillStyle = "rgba(5, 11, 18, 0.58)";
      ctx.fillRect(0, 0, w, h);
      ctx.textAlign = "center";
      ctx.fillStyle = PALETTE.goldText;
      ctx.font = "600 28px Georgia, serif";
      ctx.fillText("PAUSED", w * 0.5, h * 0.48);
      ctx.fillStyle = PALETTE.mistText;
      ctx.font = "400 14px system-ui, sans-serif";
      ctx.fillText("Press P or Esc to resume  •  Backspace to restart", w * 0.5, h * 0.53);
      ctx.restore();
    } else if (state.meta.phase === "level_complete" || state.meta.phase === "victory") {
      const isVictory = state.meta.phase === "victory";
      ctx.save();
      ctx.fillStyle = "rgba(5, 11, 18, 0.72)";
      ctx.fillRect(0, 0, w, h);

      const cardW = 360;
      const cardH = 210;
      const cx = w * 0.5 - cardW * 0.5;
      const cy = h * 0.5 - cardH * 0.5;

      ctx.fillStyle = "rgba(9, 21, 33, 0.94)";
      ctx.strokeStyle = isVictory ? PALETTE.floraCyan : PALETTE.brassBright;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx, cy, cardW, cardH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = isVictory ? PALETTE.floraCyan : PALETTE.goldText;
      ctx.font = "600 24px Georgia, serif";
      ctx.fillText(isVictory ? "VICTORY" : `LEVEL ${state.meta.level.number} COMPLETE`, w * 0.5, cy + 44);

      ctx.fillStyle = PALETTE.floraCyan;
      ctx.font = "500 14px Georgia, serif";
      ctx.fillText(
        `${state.meta.level.name} Mapped • 100% (${state.mapping.totalSections} / ${state.mapping.totalSections})`,
        w * 0.5,
        cy + 74
      );

      ctx.fillStyle = PALETTE.mistText;
      ctx.font = "400 13px system-ui, sans-serif";
      ctx.fillText(`Time: ${state.meta.level.elapsed.toFixed(1)}s`, w * 0.5, cy + 106);
      ctx.fillText(
        isVictory ? "Halcyon Bolometer Fully Calibrated" : "All Hidden Heat Signatures Detected",
        w * 0.5,
        cy + 130
      );

      ctx.fillStyle = "rgba(230, 199, 124, 0.85)";
      ctx.font = "600 13px system-ui, sans-serif";
      const nextPrompt = isVictory
        ? "Click or press Space to replay from Level 1"
        : "Click or press Space for Level 2: Moon-Tide Eddies";
      ctx.fillText(nextPrompt, w * 0.5, cy + 174);
      ctx.restore();
    } else if (state.meta.phase === "defeat") {
      ctx.save();
      ctx.fillStyle = "rgba(5, 11, 18, 0.78)";
      ctx.fillRect(0, 0, w, h);

      const cardW = 340;
      const cardH = 190;
      const cx = w * 0.5 - cardW * 0.5;
      const cy = h * 0.5 - cardH * 0.5;

      ctx.fillStyle = "rgba(22, 10, 14, 0.94)";
      ctx.strokeStyle = "#e06c75";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx, cy, cardW, cardH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = "#e06c75";
      ctx.font = "600 24px Georgia, serif";
      ctx.fillText("RESONANCE LOST", w * 0.5, cy + 48);

      ctx.fillStyle = PALETTE.mistText;
      ctx.font = "400 13px system-ui, sans-serif";
      ctx.fillText("All bolometer battery cells depleted.", w * 0.5, cy + 86);
      ctx.fillText(
        `Mapped: ${state.mapping.mappedCount} / ${state.mapping.totalSections} Chambers`,
        w * 0.5,
        cy + 112
      );

      ctx.fillStyle = PALETTE.goldText;
      ctx.font = "600 13px system-ui, sans-serif";
      ctx.fillText("Click, Space, or Backspace to Retry Level", w * 0.5, cy + 154);
      ctx.restore();
    }

    ctx.save();
    ctx.fillStyle = "rgba(169, 199, 214, 0.78)";
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.textAlign = "left";
    const detectedCount = state.bolometer.heatSources.filter((s) => s.detected).length;
    const totalCount = state.bolometer.heatSources.length;
    ctx.fillText(
      `LEVEL ${state.meta.level.number}: ${state.meta.level.name.toUpperCase()}  |  HEAT: ${detectedCount}/${totalCount}`,
      16,
      24
    );
    ctx.fillStyle = "rgba(169, 199, 214, 0.5)";
    ctx.font = "11px monospace";
    const muteLabel = state.meta.muted ? "[M] Unmute (Muted)" : "[M] Mute";
    ctx.fillText(
      `[P] Pause  •  [Backspace] Restart  •  ${muteLabel}  •  ${Math.round(state.time.fps)} FPS`,
      16,
      42
    );
    ctx.restore();
  }
}
