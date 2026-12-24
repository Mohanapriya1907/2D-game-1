/**
 * Sheltered cove tidepool environment for G0931: Halcyon Bolometer.
 * Defines interconnected tidepools, stone platforms, navigable paths,
 * solid obstacles, and chamber boundaries in normalized (0..1) space.
 */
export const ENVIRONMENT = {
  bounds: {
    minX: 0.21,
    maxX: 0.79,
    minY: 0.58,
    maxY: 0.91,
  },

  // Interconnected tidepool basins
  pools: [
    { id: "west", x: 0.32, y: 0.75, rx: 0.11, ry: 0.08 },
    { id: "central", x: 0.5, y: 0.73, rx: 0.14, ry: 0.1 },
    { id: "east", x: 0.68, y: 0.76, rx: 0.11, ry: 0.08 },
  ],

  // Stone platforms & navigable causeways
  platforms: [
    { x: 0.24, y: 0.63, w: 0.14, h: 0.07 },
    { x: 0.43, y: 0.84, w: 0.14, h: 0.06 },
    { x: 0.62, y: 0.63, w: 0.14, h: 0.07 },
    { x: 0.39, y: 0.69, w: 0.05, h: 0.08 }, // west-central stepping stone
    { x: 0.56, y: 0.7, w: 0.05, h: 0.08 },  // east-central stepping stone
  ],

  // Solid stone pillars / boulders with circular collision
  obstacles: [
    { x: 0.36, y: 0.63, r: 0.028 },
    { x: 0.64, y: 0.64, r: 0.028 },
    { x: 0.28, y: 0.85, r: 0.032 },
    { x: 0.72, y: 0.85, r: 0.032 },
  ],
};

/**
 * Resolves player collision against chamber boundaries and solid obstacles.
 */
export function resolveEnvironmentCollision(player) {
  const { bounds, obstacles } = ENVIRONMENT;
  const playerRadius = 0.018;

  // Clamp to chamber boundaries
  player.x = Math.max(bounds.minX, Math.min(bounds.maxX, player.x));
  player.y = Math.max(bounds.minY, Math.min(bounds.maxY, player.y));

  // Push out of circular stone obstacles
  for (const obs of obstacles) {
    const dx = player.x - obs.x;
    const dy = player.y - obs.y;
    const dist = Math.hypot(dx, dy);
    const minDist = obs.r + playerRadius;

    if (dist < minDist && dist > 0.0001) {
      const push = (minDist - dist) / dist;
      player.x += dx * push;
      player.y += dy * push;
    }
  }
}

/**
 * Returns true if the given normalized point is inside a tidepool and not on a stone platform.
 */
export function isInTidepool(x, y) {
  for (const plat of ENVIRONMENT.platforms) {
    if (x >= plat.x && x <= plat.x + plat.w && y >= plat.y && y <= plat.y + plat.h) {
      return false;
    }
  }

  for (const pool of ENVIRONMENT.pools) {
    const nx = (x - pool.x) / pool.rx;
    const ny = (y - pool.y) / pool.ry;
    if (nx * nx + ny * ny <= 1) {
      return true;
    }
  }

  return false;
}

/**
 * Applies fair knockback and minor battery drain if the player touches a surging moon-tide eddy.
 */
export function resolveEddyHazards(player, eddies, batteries, dt) {
  const playerRadius = 0.016;
  for (const eddy of eddies) {
    if (eddy.currentR < 0.03) continue; // Safe when receded

    const dx = player.x - eddy.x;
    const dy = player.y - eddy.y;
    const dist = Math.hypot(dx, dy);
    const minDist = eddy.currentR + playerRadius;

    if (dist < minDist && dist > 0.0001) {
      const push = (minDist - dist) / dist;
      player.x += dx * push;
      player.y += dy * push;

      // Minor energy drain on contact
      batteries.west.charge = Math.max(0, batteries.west.charge - 0.12 * dt);
      batteries.east.charge = Math.max(0, batteries.east.charge - 0.12 * dt);
    }
  }
}
