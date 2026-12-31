import type { Site } from '../../../../../screens/worldShaping/terrain/drawing';
import { across, offsets, random } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';

interface Grove {
  cells: Site[];
  verge?: (x: number, y: number) => number;
  supported?: (placement: GrovePlacement) => boolean;
}
export interface GrovePlacement {
  x: number;
  y: number;
  width: number;
  height: number;
  seed: number;
  ownerKey: string;
  priority: number;
}
function neighbours(c: Site, byKey: Map<string, Site>) {
  return across.map(([dq, dr]) => byKey.get(`${c.q + dq},${c.r + dr}`));
}

function connectedGroves(cells: Site[], byKey: Map<string, Site>) {
  const pending = new Set(cells);
  const groves: Site[][] = [];
  for (const c of cells) {
    if (!pending.delete(c)) continue;
    const grove = [c];
    for (const member of grove) {
      for (const n of neighbours(member, byKey)) {
        if (n && pending.delete(n)) grove.push(n);
      }
    }
    groves.push(grove);
  }
  return groves;
}

function borderSegments(grove: Site[], byKey: Map<string, Site>) {
  const segments: [number, number, number, number][] = [];
  for (const c of grove) {
    neighbours(c, byKey).forEach((n, side) => {
      if (n) return;
      const [ax, az] = offsets[side],
        [bx, bz] = offsets[(side + 1) % 6];
      segments.push([
        c.xy[0] + ax,
        c.xy[1] + az * scenePitch,
        c.xy[0] + bx,
        c.xy[1] + bz * scenePitch,
      ]);
    });
  }
  return segments;
}

// In coordinates scaled to a square sprite, first contact with an edge
// occurs at a segment end or where the segment crosses a sprite diagonal.
function widthToBorder(
  x: number,
  y: number,
  ratio: number,
  segments: [number, number, number, number][],
  maxWidth: number,
) {
  let radius = maxWidth / 2;
  for (const [ax, ay, bx, by] of segments) {
    const x0 = ax - x,
      y0 = (ay - y) / ratio;
    const x1 = bx - x,
      y1 = (by - y) / ratio;
    if (
      Math.min(x0, x1) >= radius ||
      Math.max(x0, x1) <= -radius ||
      Math.min(y0, y1) >= radius ||
      Math.max(y0, y1) <= -radius
    )
      continue;
    radius = Math.min(
      radius,
      Math.max(Math.abs(x0), Math.abs(y0)),
      Math.max(Math.abs(x1), Math.abs(y1)),
    );
    for (const sign of [-1, 1]) {
      const a = x0 - sign * y0,
        b = x1 - sign * y1;
      if (a < 0 === b < 0) continue;
      radius = Math.min(radius, Math.abs(x0 + ((x1 - x0) * a) / (a - b)));
    }
  }
  return 2 * radius;
}

function clearingsFor(grove: Site[], byKey: Map<string, Site>) {
  const count = Math.floor(grove.length / 54);
  const clearings: { x: number; y: number; radius: number }[] = [];
  const ranked = grove
    .map((c) => ({ c, rank: neighbours(c, byKey).filter(Boolean).length + random(c, 902) }))
    .sort((a, b) => b.rank - a.rank);
  for (const { c } of ranked) {
    if (clearings.length === count) break;
    const x = c.xy[0] + (random(c, 903) - 0.5) * 0.82;
    const y = c.xy[1] + (random(c, 904) - 0.5) * 0.48;
    if (clearings.some((h) => Math.hypot(x - h.x, (y - h.y) / scenePitch) < 3.6)) continue;
    clearings.push({ x, y, radius: 0.44 + 0.31 * random(c, 905) });
  }
  return clearings;
}

// x and y are projected rectangle centres. The seed can select an art
// variant without consuming random state in the renderer.
export function collectPlacements(world: Grove, aspectForSeed: (seed: number) => number) {
  const cells = world.cells
    .filter((c) => c.terrain === 'formation')
    .sort((a, b) => a.q - b.q || a.r - b.r);
  const byKey = new Map(cells.map((c) => [c.key, c]));
  const placements: GrovePlacement[] = [];
  for (const grove of connectedGroves(cells, byKey)) {
    const borders = borderSegments(grove, byKey),
      clearings = clearingsFor(grove, byKey);
    const proposals: GrovePlacement[] = [];
    for (const c of grove) {
      for (let i = 0; i < 70; i++) {
        const salt = 1000 + i * 7;
        const dx = random(c, salt) * 2 - 1,
          dz = (random(c, salt + 1) - 0.5) * Math.sqrt(3);
        if (Math.abs(dx) + Math.abs(dz) / Math.sqrt(3) > 1) continue;
        const x = c.xy[0] + dx,
          y = c.xy[1] + dz * scenePitch;
        const seed = random(c, salt + 5);
        const ratio = aspectForSeed(seed);
        let width = widthToBorder(x, y, ratio, borders, 1.22 + 0.62 * random(c, salt + 3)) * 0.98;
        for (const opening of clearings) {
          const ox = x - opening.x,
            oy = (y - opening.y) / scenePitch,
            heading = Math.atan2(oy, ox);
          const gap =
            Math.hypot(ox, oy * 1.32 + ox * 0.24) -
            opening.radius *
              (0.82 + 0.23 * Math.cos(3 * heading + 0.45) + 0.1 * Math.sin(2 * heading));
          width = Math.min(width, (2 * gap) / Math.hypot(1, ratio / scenePitch));
        }
        if (world.verge && width >= 0.49) {
          const space = world.verge(x, y) - 0.09 + 0.15 * seed;
          width = Math.min(width, (2.25 * space) / Math.max(1, (0.82 * ratio) / scenePitch));
        }
        if (width < 0.49) continue;
        const priority = random(c, salt + 4) + 0.68 * width;
        proposals.push({ x, y, width, height: width * ratio, seed, ownerKey: c.key, priority });
      }
    }
    const accepted: GrovePlacement[] = [];
    for (const p of proposals.sort((a, b) => b.priority - a.priority)) {
      const crowded = accepted.some((n) => {
        const dx = (p.x - n.x) / ((p.width + n.width) * 0.5);
        const dy = (p.y - n.y) / ((p.height + n.height) * 0.5);
        return dx * dx + dy * dy < 0.54 ** 2;
      });
      if (!crowded && (!world.supported || world.supported(p))) accepted.push(p);
    }
    placements.push(...accepted);
  }
  return placements.sort((a, b) => a.y + a.height / 2 - (b.y + b.height / 2) || a.x - b.x);
}
