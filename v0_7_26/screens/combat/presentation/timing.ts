export const ARENA_MAX_RATE = 3;
// Minimum gap for repeated releases from one fighter. Other fighters do not wait.
export const ARENA_MIN_RELEASE_GAP = 0.1;
export const ARENA_MIN_CONTACT_TIME = 0.14;
export const ARENA_MIN_ACTION_TIME = 0.28;
export const ARENA_MAX_MOVE_SPEED = 2200;

/** Combat speed controls event production. Only backlog may accelerate playback. */
export function arenaSlowdown(speedMult: number): number {
  return 1 / Math.max(1, speedMult);
}

/** A ceiling is not a target. Short native cues need enough real frames to read. */
export function arenaActionRate(requested: number, contact: number, duration: number): number {
  return Math.min(
    ARENA_MAX_RATE,
    requested,
    duration / ARENA_MIN_ACTION_TIME,
    contact > 0 ? contact / ARENA_MIN_CONTACT_TIME : ARENA_MAX_RATE,
  );
}

/** Limit both clip playback and distance covered, including long horde leaps. */
export function arenaMovementRate(
  requested: number,
  duration: number,
  distance: number,
  derivative: number,
): number {
  const velocityLimit =
    distance > 0
      ? (duration * 0.7 * ARENA_MAX_MOVE_SPEED) / (distance * derivative)
      : ARENA_MAX_RATE;
  return Math.min(
    ARENA_MAX_RATE,
    Math.min(1.8, Math.max(0.9, requested)),
    duration / 0.18,
    velocityLimit,
  );
}
