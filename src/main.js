import { createGameState } from "./state.js";
import { Renderer } from "./renderer.js";

const canvas = document.getElementById("gameCanvas");
const state = createGameState();
const renderer = new Renderer(canvas);

function handleResize() {
  renderer.resize(state.viewport);
}

window.addEventListener("resize", handleResize);
handleResize();

// Input handling
function startOrToggle() {
  if (state.meta.phase === "title") {
    state.meta.phase = "playing";
  }
}

window.addEventListener("keydown", (event) => {
  if (event.code === "Space" && state.meta.phase === "title") {
    event.preventDefault();
    startOrToggle();
  } else if (event.code === "KeyP" || event.code === "Escape") {
    if (state.meta.phase === "playing") {
      state.meta.phase = "paused";
    } else if (state.meta.phase === "paused") {
      state.meta.phase = "playing";
    }
  }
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
