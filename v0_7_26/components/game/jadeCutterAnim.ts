import Prando from 'prando';

// Shared timing/layout for the jade-cutter cutting animation. Both the DOM path
// (CuttingOverlay, used for small cuts so per-shard tooltips survive) and the
// WebGL path (JadeCutBurst, used for large cuts) derive their timeline from
// these so the two render the same animation.

export const INITIAL_SHOW_MS = 350;
export const SHARD_REVEAL_MS = 450;
export const SHARD_STAGGER_MS = 55;
export const CRACK_SFX_CAP = 6;
export const HOLD_AFTER_REVEAL_MS = 350;
export const COLLECT_MS = 500;
export const COLLECT_STAGGER_MS = 35;
export const PARTICLE_COUNT = 14;

// Cut counts at or below this render through the DOM path (full hover tooltips);
// above it the WebGL burst takes over (one canvas, no per-shard DOM).
export const DOM_MAX_SHARDS = 60;

// The reveal/collect staggers are capped to a fixed wall-clock window so a huge
// cut does not spread over count*stagger ms (1000 shards would otherwise reveal
// over ~55s). The cap is set to the DOM ceiling, so at or below DOM_MAX_SHARDS it
// is never reached and the DOM timeline is identical to before.
const MAX_REVEAL_WINDOW_MS = DOM_MAX_SHARDS * SHARD_STAGGER_MS;
const MAX_COLLECT_WINDOW_MS = DOM_MAX_SHARDS * COLLECT_STAGGER_MS;

/** Total time the per-shard reveal staggers span, capped for large cuts. */
export const revealWindowMs = (count: number): number =>
  count <= 1 ? 0 : Math.min((count - 1) * SHARD_STAGGER_MS, MAX_REVEAL_WINDOW_MS);

/** Total time the per-shard collect staggers span, capped for large cuts. */
export const collectWindowMs = (count: number): number =>
  count <= 1 ? 0 : Math.min((count - 1) * COLLECT_STAGGER_MS, MAX_COLLECT_WINDOW_MS);

/** Per-shard reveal delay; equals idx * SHARD_STAGGER_MS until the cap bites. */
export const revealDelayMs = (idx: number, count: number): number =>
  count <= 1 ? 0 : (idx / (count - 1)) * revealWindowMs(count);

/** Per-shard collect delay; equals idx * COLLECT_STAGGER_MS until the cap bites. */
export const collectDelayMs = (idx: number, count: number): number =>
  count <= 1 ? 0 : (idx / (count - 1)) * collectWindowMs(count);

/** Wall-clock from animation start to when the collect phase begins. */
export const revealEndMs = (count: number): number =>
  INITIAL_SHOW_MS + SHARD_REVEAL_MS + revealWindowMs(count) + HOLD_AFTER_REVEAL_MS;

/** Total animation duration from start to the final collected shard fading out. */
export const totalDurationMs = (count: number): number =>
  revealEndMs(count) + COLLECT_MS + collectWindowMs(count) + 100;

export interface ScatterPos {
  x: number;
  y: number;
}

// Phyllotaxis scatter in vh units, seeded by the cut size so a given count always
// lays out the same way. The RNG is consumed in the same order as the original
// inline version (angle jitter, then radius jitter) so positions are unchanged.
export const computeScatterPositions = (count: number): ScatterPos[] => {
  const rng = new Prando(`scatter-${count}`);
  return Array.from({ length: count }, (_, idx) => {
    if (count === 1) {
      return { x: 0, y: 0 };
    }
    const angle = idx * 137.508 * (Math.PI / 180) + rng.next() * 0.6;
    const t = (idx + 0.5) / count;
    const baseRadius = Math.sqrt(t) * 22;
    const jitter = (rng.next() - 0.5) * 3;
    const radius = baseRadius + jitter;
    return { x: Math.cos(angle) * radius * 1.4, y: Math.sin(angle) * radius };
  });
};
