/**
 * Centralized game state for G0931: Halcyon Bolometer.
 * All subsystems read from and update this single source of truth.
 */
export function createGameState() {
  return {
    meta: {
      id: "G0931",
      title: "Halcyon Bolometer",
      phase: "title", // "title" | "playing" | "paused"
    },
    time: {
      elapsed: 0,
      delta: 0,
      fps: 60,
      frameCount: 0,
    },
    viewport: {
      width: 1280,
      height: 720,
      dpr: 1,
    },
    input: {
      pointerX: 0.5, // normalized 0..1
      pointerY: 0.5,
      pointerActive: false,
    },
    cove: {
      tidePhase: 0,
      windPhase: 0,
      ambientGlow: 0.65,
      motes: createMotes(36),
      stars: createStars(48),
    },
    bolometer: {
      // Reserved for Phase 2+ mechanics
      resonance: 0,
      calibrated: false,
    },
  };
}

function createMotes(count) {
  const motes = [];
  for (let i = 0; i < count; i++) {
    motes.push({
      x: Math.random(),
      y: 0.25 + Math.random() * 0.65,
      radius: 1.2 + Math.random() * 2.4,
      speedX: (Math.random() - 0.5) * 0.012,
      speedY: -0.004 - Math.random() * 0.01,
      phase: Math.random() * Math.PI * 2,
      hue: Math.random() > 0.35 ? "gold" : "aqua",
    });
  }
  return motes;
}

function createStars(count) {
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random(),
      y: 0.03 + Math.random() * 0.38,
      size: 0.7 + Math.random() * 1.5,
      twinkleSpeed: 0.8 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
    });
  }
  return stars;
}
