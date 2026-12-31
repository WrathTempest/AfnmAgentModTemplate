import { ARENA_WIDTH, ARENA_HEIGHT } from '../../../battle/camera';
import Prando from 'prando';
import { projectBattlePosition, unprojectBattlePosition } from '../../../battle/arenaGeometry';
import { COMBAT_FIELD_ORIGIN } from './camera';
import type { ArenaPoint } from './motion';
import { vfxHash } from '../vfx/techniqueVfx';
import { measureRowRightEdges } from '../vfx/alphaBounds';
import { bakedFloorEdges } from '../vfx/bakedCombatArt';

export interface ReserveFootprint {
  width: number;
  height: number;
}
export interface PlacedReserve extends ReserveFootprint {
  point: ArenaPoint;
}
export type ReserveEdge = (y: number) => number;
const edgeCache = new WeakMap<HTMLImageElement, ReserveEdge>();

export const combatFloorRightAt: ReserveEdge = (y) => {
  const depth = (y + COMBAT_FIELD_ORIGIN.y - 440) / 340;
  return (
    projectBattlePosition({ x: 1, y: depth }, { width: 1, depth: 1 }).x - COMBAT_FIELD_ORIGIN.x
  );
};

export interface GroundPlacement extends ArenaPoint {
  plantSize?: number;
}

export function combatPlantPoint(
  key: string,
  owner: ArenaPoint,
  plantSize: number,
  occupied: readonly GroundPlacement[],
): GroundPlacement {
  const field = { width: 1, depth: 1 };
  const center = unprojectBattlePosition(
    { x: owner.x + COMBAT_FIELD_ORIGIN.x, y: owner.y + COMBAT_FIELD_ORIGIN.y },
    field,
  );
  const random = new Prando(key + ':plant');
  let best: GroundPlacement = { ...owner, plantSize };
  let leastOverlap = Infinity;
  for (const spread of [1, 2, 4, 8, 16]) {
    const width = Math.min(0.9, 0.16 * spread);
    const depth = Math.min(0.9, 0.36 * spread);
    const left = Math.max(0.05, Math.min(0.95 - width, center.x - width / 2));
    const back = Math.max(0.05, Math.min(0.95 - depth, center.y - depth / 2));
    for (let attempt = 0; attempt < 32; attempt++) {
      const projected = projectBattlePosition(
        { x: random.next(left, left + width), y: random.next(back, back + depth) },
        field,
      );
      const x = projected.x - COMBAT_FIELD_ORIGIN.x;
      const y = projected.y - COMBAT_FIELD_ORIGIN.y;
      let overlap = 0;
      for (const other of occupied) {
        if (other.plantSize === undefined) continue;
        const dx =
          Math.min(x + plantSize / 2, other.x + other.plantSize / 2) -
          Math.max(x - plantSize / 2, other.x - other.plantSize / 2);
        const dy = Math.min(y, other.y) - Math.max(y - plantSize, other.y - other.plantSize);
        overlap += Math.max(0, dx) * Math.max(0, dy);
        if (overlap >= leastOverlap) break;
      }
      if (overlap === 0) return { x, y, plantSize };
      if (overlap < leastOverlap) {
        best = { x, y, plantSize };
        leastOverlap = overlap;
      }
    }
  }
  // A packed field still gets a plant at the least crowded sampled spot.
  return best;
}

/** Measure the visible terrain, rather than its rectangular transparent padding. */
export function floorRightEdgeFromPixels(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
): ReserveEdge {
  return floorRightEdgeFromRows(measureRowRightEdges(pixels, width, height, 96), width);
}

function floorRightEdgeFromRows(rows: readonly number[], width: number): ReserveEdge {
  const edges = Float64Array.from(
    rows,
    (edge) => (edge * ARENA_WIDTH) / width - COMBAT_FIELD_ORIGIN.x,
  );
  return (y) =>
    edges[
      Math.max(
        0,
        Math.min(
          rows.length - 1,
          Math.round(((y + COMBAT_FIELD_ORIGIN.y) * rows.length) / ARENA_HEIGHT),
        ),
      )
    ];
}

export function paintedFloorRightEdge(image: HTMLImageElement): ReserveEdge {
  const cached = edgeCache.get(image);
  if (cached) return cached;
  const baked = bakedFloorEdges(image);
  if (baked) {
    const edge = floorRightEdgeFromRows(baked.value, image.width);
    edgeCache.set(image, edge);
    return edge;
  }
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return combatFloorRightAt;
  ctx.drawImage(image, 0, 0);
  const edge = floorRightEdgeFromPixels(
    ctx.getImageData(0, 0, image.width, image.height).data,
    image.width,
    image.height,
  );
  edgeCache.set(image, edge);
  return edge;
}

/** Active horde members fight in separate lanes on the painted floor. */
export function combatHordePoint(id: string, formation: number): ArenaPoint {
  const slots = [
    { x: 0.86, y: 0.1 },
    { x: 0.98, y: 0.38 },
    { x: 0.8, y: 0.92 },
    { x: 0.98, y: 0.88 },
  ];
  const point = projectBattlePosition(slots[formation % slots.length], { width: 1, depth: 1 });
  const seed = vfxHash(id + ':horde');
  return {
    x: point.x - COMBAT_FIELD_ORIGIN.x + (seed % 17) - 8,
    y: point.y - COMBAT_FIELD_ORIGIN.y + ((seed >>> 8) % 17) - 8,
  };
}

/** Stable scattered packing beside the sloped edge. No fixed slots or rows.
 * Rejection sampling keeps the individual silhouettes from intersecting.
 */
export function combatWaitingReservePoint(
  id: string,
  footprint: ReserveFootprint,
  occupied: readonly PlacedReserve[] = [],
  edge: ReserveEdge = combatFloorRightAt,
): ArenaPoint {
  const random = new Prando(id + ':reserve');
  const preferred = random.next(12, 60);
  const gap = 14;
  for (let band = 1; band <= 8; band++) {
    let best: ArenaPoint | undefined;
    let score = Infinity;
    for (let attempt = 0; attempt < 160; attempt++) {
      const y = random.next(360, 700);
      const offset = random.next(0, Math.max(80, footprint.width * 0.8) * band);
      const boundary = Math.max(
        ...[0, 0.25, 0.5, 0.75, 1].map((part) => edge(y - footprint.height * part)),
      );
      const x = boundary + footprint.width / 2 + 18 + offset;
      if (
        occupied.some(
          (other) =>
            Math.abs(x - other.point.x) < (footprint.width + other.width) / 2 + gap &&
            y + gap > other.point.y - other.height &&
            other.point.y + gap > y - footprint.height,
        )
      )
        continue;
      // Prefer staggered feet as well as free silhouettes. Otherwise compact
      // rectangle packing can accidentally settle into horizontal bands.
      const alignment = occupied.reduce(
        (sum, other) => sum + Math.max(0, 34 - Math.abs(y - other.point.y)) * 5,
        0,
      );
      const candidateScore = offset * 0.35 + Math.abs(offset - preferred) * 0.3 + alignment;
      if (candidateScore < score) {
        score = candidateScore;
        best = { x, y };
      }
    }
    if (best) return best;
  }
  const y = random.next(360, 700);
  return {
    x: Math.max(
      edge(y) + footprint.width / 2 + 18,
      ...occupied.map((other) => other.point.x + other.width / 2 + footprint.width / 2 + gap),
    ),
    y,
  };
}
