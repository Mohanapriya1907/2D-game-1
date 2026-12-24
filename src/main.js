import { createGameState } from "./state.js";
import { Renderer } from "./renderer.js";
import { resolveEnvironmentCollision, resolveEddyHazards } from "./environment.js";
import { SoundEngine } from "./audio.js";

const canvas = document.getElementById("gameCanvas");
const state = createGameState();
const renderer = new Renderer(canvas);
const sound = new SoundEngine();

function handleResize() {
  renderer.resize(state.viewport);
}

window.addEventListener("resize", handleResize);
handleResize();

// Input handling
function startOrToggle() {
  sound.unlock();
  if (state.meta.phase === "title") {
    state.meta.phase = "playing";
  } else if (state.meta.phase === "level_complete") {
    startLevel(2);
  } else if (state.meta.phase === "defeat") {
    startLevel(state.meta.level.number);
  } else if (state.meta.phase === "victory") {
    startLevel(1);
  }
}

function startLevel(levelNumber) {
  const fresh = createGameState();
  state.meta.phase = "playing";
  state.meta.level = {
    number: levelNumber,
    name: levelNumber === 2 ? "Moon-Tide Eddies" : "Sheltered Cove",
    completed: false,
    elapsed: 0,
  };
  state.player = fresh.player;
  state.bolometer = fresh.bolometer;
  state.mapping = fresh.mapping;
  state.effects = fresh.effects;

  if (levelNumber === 2) {
    state.cove.eddies = [
      { id: "eddy-w", x: 0.41, y: 0.74, minR: 0.014, maxR: 0.052, cycleSpeed: 1.25, phase: 0, currentR: 0.014, warning: false },
      { id: "eddy-e", x: 0.59, y: 0.74, minR: 0.014, maxR: 0.052, cycleSpeed: 1.25, phase: Math.PI, currentR: 0.014, warning: false },
      { id: "eddy-n", x: 0.5, y: 0.67, minR: 0.012, maxR: 0.046, cycleSpeed: 1.35, phase: Math.PI * 0.5, currentR: 0.012, warning: false },
    ];
    state.bolometer.nodes.push({
      id: "north",
      label: "North Sanctuary Node",
      x: 0.5,
      y: 0.62,
      active: false,
      charge: 0,
      radius: 0.055,
      aimAngle: -Math.PI * 0.5,
    });
    state.bolometer.batteries.north = {
      id: "north",
      label: "North Cell",
      charge: 1,
      drainRate: 0.08,
      rechargeRate: 0.14,
      warningThreshold: 0.25,
      depleted: false,
    };
    state.bolometer.heatSources = [
      { id: "thermal-nw", sectionId: "nw", x: 0.22, y: 0.61, intensity: 0.9, scanProgress: 0, isScanning: false, detected: false },
      { id: "thermal-n", sectionId: "n", x: 0.5, y: 0.59, intensity: 0.85, scanProgress: 0, isScanning: false, detected: false },
      { id: "thermal-ne", sectionId: "ne", x: 0.77, y: 0.61, intensity: 0.95, scanProgress: 0, isScanning: false, detected: false },
      { id: "thermal-wa", sectionId: "wa", x: 0.23, y: 0.84, intensity: 0.85, scanProgress: 0, isScanning: false, detected: false },
      { id: "thermal-ea", sectionId: "ea", x: 0.77, y: 0.75, intensity: 0.9, scanProgress: 0, isScanning: false, detected: false },
      { id: "thermal-se", sectionId: "se", x: 0.73, y: 0.89, intensity: 0.8, scanProgress: 0, isScanning: false, detected: false },
    ];
    state.mapping.totalSections = 6;
    state.mapping.sections = [
      { id: "nw", name: "Northwest Cavern", x: 0.21, y: 0.58, w: 0.2, h: 0.15, mapped: false },
      { id: "n", name: "Northern Sanctuary", x: 0.41, y: 0.58, w: 0.18, h: 0.15, mapped: false },
      { id: "ne", name: "Northeast Grotto", x: 0.59, y: 0.58, w: 0.2, h: 0.15, mapped: false },
      { id: "wa", name: "West Abyssal Alcove", x: 0.21, y: 0.73, w: 0.19, h: 0.18, mapped: false },
      { id: "ea", name: "East Abyssal Alcove", x: 0.6, y: 0.73, w: 0.19, h: 0.1, mapped: false },
      { id: "se", name: "Southeast Tide-Shelf", x: 0.58, y: 0.83, w: 0.21, h: 0.08, mapped: false },
    ];
  }
}

function setKeyState(code, isDown) {
  switch (code) {
    case "KeyW":
    case "ArrowUp":
      state.input.keys.up = isDown;
      return true;
    case "KeyS":
    case "ArrowDown":
      state.input.keys.down = isDown;
      return true;
    case "KeyA":
    case "ArrowLeft":
      state.input.keys.left = isDown;
      return true;
    case "KeyD":
    case "ArrowRight":
      state.input.keys.right = isDown;
      return true;
    case "KeyQ":
      state.input.keys.aimLeft = isDown;
      return true;
    case "KeyR":
      state.input.keys.aimRight = isDown;
      return true;
    case "ShiftLeft":
    case "ShiftRight":
      state.input.keys.dash = isDown;
      return true;
    default:
      return false;
  }
}

window.addEventListener("keydown", (event) => {
  if (setKeyState(event.code, true)) {
    event.preventDefault();
  }
  if (
    event.code === "Space" &&
    (state.meta.phase === "title" ||
      state.meta.phase === "level_complete" ||
      state.meta.phase === "defeat" ||
      state.meta.phase === "victory")
  ) {
    event.preventDefault();
    startOrToggle();
  } else if ((event.code === "ShiftLeft" || event.code === "ShiftRight") && state.meta.phase === "playing") {
    event.preventDefault();
    tryDash();
  } else if ((event.code === "KeyE" || event.code === "Space") && state.meta.phase === "playing") {
    event.preventDefault();
    interactWithNearbyNode();
  } else if (event.code === "KeyP" || event.code === "Escape") {
    if (state.meta.phase === "playing") {
      state.meta.phase = "paused";
    } else if (state.meta.phase === "paused") {
      state.meta.phase = "playing";
    }
  } else if (event.code === "KeyM") {
    state.meta.muted = sound.toggleMute();
  } else if (
    event.code === "Backspace" &&
    (state.meta.phase === "playing" ||
      state.meta.phase === "paused" ||
      state.meta.phase === "defeat" ||
      state.meta.phase === "victory")
  ) {
    event.preventDefault();
    startLevel(state.meta.level.number);
  }
});

window.addEventListener("keyup", (event) => {
  setKeyState(event.code, false);
});

canvas.addEventListener("pointerdown", () => {
  state.input.pointerActive = true;
  startOrToggle();
});

canvas.addEventListener("pointerup", () => {
  state.input.pointerActive = false;
});

canvas.addEventListener("pointermove", (event) => {
  if (state.viewport.width > 0 && state.viewport.height > 0) {
    state.input.pointerX = event.clientX / state.viewport.width;
    state.input.pointerY = event.clientY / state.viewport.height;

    if (state.meta.phase === "playing") {
      const targetId = state.bolometer.nearbyNodeId || state.bolometer.selectedNodeId;
      const node = state.bolometer.nodes.find((n) => n.id === targetId);
      if (node) {
        const dx = (state.input.pointerX - node.x) * state.viewport.width;
        const dy = (state.input.pointerY - node.y) * state.viewport.height;
        node.aimAngle = Math.atan2(dy, dx);
      }
    }
  }
});

// Update simulation with clamped delta-time
function update(dt) {
  if (state.meta.phase === "paused") {
    return;
  }

  state.time.elapsed += dt;
  state.cove.tidePhase += dt * 0.4;
  state.cove.windPhase += dt * 0.25;
  state.bolometer.ringAngleA += dt * 0.22;
  state.bolometer.ringAngleB -= dt * 0.34;

  if (state.meta.phase === "playing") {
    state.meta.level.elapsed += dt;
    updatePlayer(dt);
    if (state.meta.level.number >= 2) {
      updateEddies(dt);
      resolveEddyHazards(state.player, state.cove.eddies, state.bolometer.batteries, dt);
    }
    updateBolometer(dt);
    updateBatteries(dt);
    updateHeatDetection(dt);
    updateMappingBanner(dt);
    updateEffects(dt);
  }

  for (const mote of state.cove.motes) {
    mote.x += mote.speedX * dt;
    mote.y += mote.speedY * dt;

    if (mote.y < 0.15) {
      mote.y = 0.92;
      mote.x = Math.random();
    }
    if (mote.x < 0) mote.x = 1;
    if (mote.x > 1) mote.x = 0;
  }
}

function tryDash() {
  const p = state.player;
  if (p.dashTimer > 0 || p.dashCooldown > 0) return;

  const { west, east } = state.bolometer.batteries;
  const perCellCost = p.dashCost * 0.5;
  if (west.charge < perCellCost || east.charge < perCellCost) {
    return; // Insufficient dual-battery energy
  }

  west.charge = Math.max(0, west.charge - perCellCost);
  east.charge = Math.max(0, east.charge - perCellCost);

  const { keys } = state.input;
  let dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  let dy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);

  if (dx === 0 && dy === 0) {
    dx = p.facing;
  } else if (dx !== 0 && dy !== 0) {
    const inv = 1 / Math.SQRT2;
    dx *= inv;
    dy *= inv;
  }

  p.dashDirX = dx;
  p.dashDirY = dy;
  p.dashTimer = 0.18;
  p.dashCooldown = 0.65;

  spawnWave(p.x, p.y, 0.08, "rgba(82, 242, 220, 0.7)");
  spawnSparks(p.x, p.y, 10, "rgba(110, 245, 228, 0.9)");
  state.effects.shakeTimer = 0.08;
  sound.playDash();
}

function updatePlayer(dt) {
  const { keys } = state.input;
  const p = state.player;

  if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);

  // Fade dash trail
  for (let i = p.dashTrail.length - 1; i >= 0; i--) {
    p.dashTrail[i].alpha -= dt * 4.5;
    if (p.dashTrail[i].alpha <= 0) {
      p.dashTrail.splice(i, 1);
    }
  }

  if (p.dashTimer > 0) {
    p.dashTimer = Math.max(0, p.dashTimer - dt);
    p.vx = p.dashDirX * p.dashSpeed;
    p.vy = p.dashDirY * p.dashSpeed;
    p.dashTrail.push({ x: p.x, y: p.y, alpha: 0.75 });
  } else {
    let inputX = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    let inputY = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);

    // Normalize diagonal movement
    if (inputX !== 0 && inputY !== 0) {
      const inv = 1 / Math.SQRT2;
      inputX *= inv;
      inputY *= inv;
    }

    if (inputX !== 0) {
      p.facing = inputX > 0 ? 1 : -1;
    }

    // Smooth acceleration
    p.vx += inputX * p.accel * dt;
    p.vy += inputY * p.accel * dt;

    // Apply damping/friction when no input on that axis
    if (inputX === 0) {
      p.vx -= p.vx * Math.min(1, p.friction * dt);
    }
    if (inputY === 0) {
      p.vy -= p.vy * Math.min(1, p.friction * dt);
    }

    // Clamp to maxSpeed
    const speed = Math.hypot(p.vx, p.vy);
    if (speed > p.maxSpeed) {
      const scale = p.maxSpeed / speed;
      p.vx *= scale;
      p.vy *= scale;
    }
  }

  p.x += p.vx * dt;
  p.y += p.vy * dt;

  // Environmental collision detection (chamber bounds & stone obstacles)
  resolveEnvironmentCollision(p);

  const finalSpeed = Math.hypot(p.vx, p.vy);
  p.isMoving = finalSpeed > 0.015;
  p.animTime += dt * (p.dashTimer > 0 ? 18 : p.isMoving ? 9 : 2.6);
}

function interactWithNearbyNode() {
  const { nearbyNodeId, nodes, batteries } = state.bolometer;
  if (!nearbyNodeId) return;
  const node = nodes.find((n) => n.id === nearbyNodeId);
  if (node) {
    const bat = batteries[node.id];
    if (!node.active && bat && bat.depleted) {
      return; // Cannot activate while depleted
    }
    node.active = !node.active;
    sound.playSensorToggle(node.active);
    spawnWave(
      node.x,
      node.y,
      0.11,
      node.active ? "rgba(82, 242, 220, 0.8)" : "rgba(230, 199, 124, 0.5)"
    );
    spawnSparks(
      node.x,
      node.y,
      node.active ? 14 : 6,
      node.active ? "rgba(110, 245, 228, 0.95)" : "rgba(230, 199, 124, 0.75)"
    );
  }
}

function updateBolometer(dt) {
  const p = state.player;
  const b = state.bolometer;
  let closestId = null;
  let closestDist = Infinity;
  let totalCharge = 0;

  for (const node of b.nodes) {
    const dist = Math.hypot(p.x - node.x, p.y - node.y);
    if (dist <= node.radius && dist < closestDist) {
      closestDist = dist;
      closestId = node.id;
    }

    const target = node.active ? 1 : 0;
    node.charge += (target - node.charge) * Math.min(1, dt * 4.5);
    totalCharge += node.charge;
  }

  b.nearbyNodeId = closestId;
  if (closestId) {
    b.selectedNodeId = closestId;
  }

  // Keyboard-based sensor rotation (Q / R)
  const targetNode = b.nodes.find((n) => n.id === (b.nearbyNodeId || b.selectedNodeId));
  if (targetNode) {
    const aimDir = (state.input.keys.aimRight ? 1 : 0) - (state.input.keys.aimLeft ? 1 : 0);
    if (aimDir !== 0) {
      targetNode.aimAngle += aimDir * 1.8 * dt;
    }
  }

  b.resonance = totalCharge / b.nodes.length;
  b.calibrated = b.nodes.every((n) => n.active);
}

function updateBatteries(dt) {
  const { nodes, batteries, centralUnit } = state.bolometer;
  const nearCentral = Math.hypot(state.player.x - centralUnit.x, state.player.y - centralUnit.y) < 0.1;

  for (const node of nodes) {
    const bat = batteries[node.id];
    if (!bat) continue;

    if (node.active) {
      bat.charge = Math.max(0, bat.charge - bat.drainRate * dt);
      if (bat.charge <= 0) {
        bat.depleted = true;
        node.active = false;
        spawnWave(node.x, node.y, 0.1, "rgba(224, 108, 117, 0.8)");
        spawnSparks(node.x, node.y, 12, "rgba(255, 130, 100, 0.9)");
        triggerFlash(0.14, "rgba(224, 108, 117, 1)");
        state.effects.shakeTimer = 0.16;
        sound.playBatteryWarning();
      }
    } else {
      const rate = nearCentral ? bat.rechargeRate * 1.5 : bat.rechargeRate;
      bat.charge = Math.min(1, bat.charge + rate * dt);
      if (bat.depleted && bat.charge >= 0.2) {
        bat.depleted = false;
      }
    }
  }

  // Defeat condition: all battery cells simultaneously depleted
  if (Object.values(batteries).every((b) => b.depleted)) {
    state.meta.phase = "defeat";
  }
}

function wrapAngle(angle) {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function updateHeatDetection(dt) {
  const { nodes, heatSources } = state.bolometer;
  const detectionRange = 0.28;
  const coneHalfAngle = 0.18;

  for (const source of heatSources) {
    source.isScanning = false;
    if (source.detected) continue;

    for (const node of nodes) {
      if (!node.active || node.charge < 0.4) continue;

      const dx = source.x - node.x;
      const dy = source.y - node.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= detectionRange) {
        const angleToSource = Math.atan2(dy, dx);
        const diff = Math.abs(wrapAngle(node.aimAngle - angleToSource));
        if (diff <= coneHalfAngle) {
          source.isScanning = true;
          break;
        }
      }
    }

    if (source.isScanning) {
      source.scanProgress = Math.min(1, source.scanProgress + 0.7 * dt);
      if (source.scanProgress >= 1) {
        source.detected = true;
        sound.playHeatDetected();
        spawnWave(source.x, source.y, 0.12, "rgba(255, 200, 100, 0.85)");
        spawnSparks(source.x, source.y, 16, "rgba(255, 210, 120, 0.95)");
        revealChamberSection(source.sectionId);
      }
    } else {
      source.scanProgress = Math.max(0, source.scanProgress - 0.25 * dt);
    }
  }
}

function revealChamberSection(sectionId) {
  const { mapping } = state;
  const section = mapping.sections.find((s) => s.id === sectionId);
  if (section && !section.mapped) {
    section.mapped = true;
    mapping.mappedCount = mapping.sections.filter((s) => s.mapped).length;
    mapping.recentDiscovery = { name: section.name, timer: 3.2 };
    triggerFlash(0.16, "rgba(82, 242, 220, 1)");
    spawnWave(state.bolometer.centralUnit.x, state.bolometer.centralUnit.y, 0.18, "rgba(230, 199, 124, 0.75)");
    if (mapping.mappedCount >= mapping.totalSections) {
      state.meta.level.completed = true;
      state.meta.phase = state.meta.level.number >= 2 ? "victory" : "level_complete";
      sound.playLevelComplete();
    }
  }
}

function spawnWave(x, y, maxR, color) {
  state.effects.waves.push({ x, y, r: 0.01, maxR, alpha: 0.9, color });
}

function spawnSparks(x, y, count, color) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.04 + Math.random() * 0.12;
    state.effects.sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.45 + Math.random() * 0.35,
      maxLife: 0.8,
      size: 2 + Math.random() * 2.5,
      color,
    });
  }
}

function triggerFlash(alpha, color) {
  state.effects.screenFlash.alpha = alpha;
  state.effects.screenFlash.color = color;
}

function updateEffects(dt) {
  const fx = state.effects;

  if (fx.shakeTimer > 0) {
    fx.shakeTimer = Math.max(0, fx.shakeTimer - dt);
  }
  if (fx.screenFlash.alpha > 0) {
    fx.screenFlash.alpha = Math.max(0, fx.screenFlash.alpha - dt * 0.45);
  }

  for (let i = fx.waves.length - 1; i >= 0; i--) {
    const w = fx.waves[i];
    w.r += (w.maxR - w.r) * Math.min(1, dt * 6);
    w.alpha -= dt * 1.4;
    if (w.alpha <= 0) fx.waves.splice(i, 1);
  }

  for (let i = fx.sparks.length - 1; i >= 0; i--) {
    const s = fx.sparks[i];
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vx *= 0.94;
    s.vy *= 0.94;
    s.life -= dt;
    if (s.life <= 0) fx.sparks.splice(i, 1);
  }
}

function updateEddies() {
  const t = state.time.elapsed;
  for (const eddy of state.cove.eddies) {
    const angle = t * eddy.cycleSpeed + eddy.phase;
    const wave = 0.5 + 0.5 * Math.sin(angle);
    const rising = Math.cos(angle) > 0;
    eddy.currentR = eddy.minR + (eddy.maxR - eddy.minR) * wave;
    eddy.warning = rising && wave > 0.28 && wave < 0.55;
  }
}

function updateMappingBanner(dt) {
  const { recentDiscovery } = state.mapping;
  if (recentDiscovery) {
    recentDiscovery.timer -= dt;
    if (recentDiscovery.timer <= 0) {
      state.mapping.recentDiscovery = null;
    }
  }
}

// Main requestAnimationFrame loop
let lastTimestamp = performance.now();

function gameLoop(now) {
  const rawDelta = (now - lastTimestamp) / 1000;
  lastTimestamp = now;

  // Clamp delta-time to 50ms to prevent huge jumps when switching tabs
  const dt = Math.min(Math.max(rawDelta, 0), 0.05);
  state.time.delta = dt;
  state.time.frameCount += 1;
  if (rawDelta > 0) {
    const instantFps = 1 / rawDelta;
    state.time.fps = state.time.fps * 0.9 + instantFps * 0.1;
  }

  update(dt);
  renderer.render(state);

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
