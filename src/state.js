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
      level: {
        number: 1,
        name: "Sheltered Cove",
        completed: false,
        elapsed: 0,
      },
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
      keys: {
        up: false,
        down: false,
        left: false,
        right: false,
        aimLeft: false,
        aimRight: false,
        dash: false,
      },
    },
    player: {
      x: 0.5,
      y: 0.78,
      vx: 0,
      vy: 0,
      maxSpeed: 0.24,
      accel: 1.6,
      friction: 7.5,
      facing: 1, // 1 = right, -1 = left
      isMoving: false,
      animTime: 0,
      dashTimer: 0,
      dashCooldown: 0,
      dashSpeed: 0.72,
      dashCost: 0.15,
      dashDirX: 1,
      dashDirY: 0,
      dashTrail: [],
    },
    cove: {
      tidePhase: 0,
      windPhase: 0,
      ambientGlow: 0.65,
      motes: createMotes(44),
      stars: createStars(48),
      flora: createFlora(),
      eddies: [
        { id: "eddy-w", x: 0.41, y: 0.74, minR: 0.014, maxR: 0.052, cycleSpeed: 1.1, phase: 0, currentR: 0.014 },
        { id: "eddy-e", x: 0.59, y: 0.74, minR: 0.014, maxR: 0.052, cycleSpeed: 1.1, phase: Math.PI, currentR: 0.014 },
      ],
    },
    bolometer: {
      resonance: 0,
      calibrated: false,
      ringAngleA: 0,
      ringAngleB: 0,
      nearbyNodeId: null,
      selectedNodeId: "west",
      centralUnit: { x: 0.5, y: 0.73 },
      nodes: [
        { id: "west", label: "West Eddy Node", x: 0.32, y: 0.75, active: false, charge: 0, radius: 0.055, aimAngle: -0.2 },
        { id: "east", label: "East Eddy Node", x: 0.68, y: 0.76, active: false, charge: 0, radius: 0.055, aimAngle: Math.PI + 0.2 },
      ],
      batteries: {
        west: { id: "west", label: "West Cell", charge: 1, drainRate: 0.08, rechargeRate: 0.14, warningThreshold: 0.25, depleted: false },
        east: { id: "east", label: "East Cell", charge: 1, drainRate: 0.08, rechargeRate: 0.14, warningThreshold: 0.25, depleted: false },
      },
      heatSources: [
        { id: "thermal-nw", sectionId: "nw", x: 0.22, y: 0.62, intensity: 0.9, scanProgress: 0, isScanning: false, detected: false },
        { id: "thermal-n", sectionId: "n", x: 0.48, y: 0.59, intensity: 0.85, scanProgress: 0, isScanning: false, detected: false },
        { id: "thermal-ne", sectionId: "ne", x: 0.77, y: 0.63, intensity: 0.95, scanProgress: 0, isScanning: false, detected: false },
        { id: "thermal-se", sectionId: "se", x: 0.75, y: 0.87, intensity: 0.8, scanProgress: 0, isScanning: false, detected: false },
      ],
    },
    mapping: {
      mappedCount: 0,
      totalSections: 4,
      recentDiscovery: null, // { name: string, timer: number }
      sections: [
        { id: "nw", name: "Northwest Cavern", x: 0.21, y: 0.58, w: 0.22, h: 0.16, mapped: false },
        { id: "n", name: "Northern Sanctuary", x: 0.43, y: 0.58, w: 0.18, h: 0.16, mapped: false },
        { id: "ne", name: "Northeast Grotto", x: 0.61, y: 0.58, w: 0.18, h: 0.16, mapped: false },
        { id: "se", name: "Southeast Tide-Shelf", x: 0.58, y: 0.74, w: 0.21, h: 0.17, mapped: false },
      ],
    },
    effects: {
      waves: [],
      sparks: [],
      screenFlash: { alpha: 0, color: "rgba(82, 242, 220, 1)" },
      shakeTimer: 0,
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

function createFlora() {
  return [
    { x: 0.14, y: 0.76, height: 0.13, blades: 5, hue: "cyan", phase: 0.4 },
    { x: 0.21, y: 0.84, height: 0.1, blades: 4, hue: "gold", phase: 1.7 },
    { x: 0.79, y: 0.82, height: 0.12, blades: 5, hue: "cyan", phase: 2.5 },
    { x: 0.86, y: 0.74, height: 0.14, blades: 6, hue: "teal", phase: 3.9 },
  ];
}
