import type { StoredPillarLayout } from '../types/entity';
import { lifeFoundation } from '../data/items/pillarShards/pc/absorbers/craftable/lifeFoundation';
import { soulReinforcer } from '../data/items/pillarShards/pc/absorbers/jadeMine/soulReinforcer';
import { stablizerSplitter } from '../data/items/pillarShards/pc/channelling/fallenStar/stablizerSplitter';
import { portalExit } from '../data/items/pillarShards/pc/channelling/heavenlySword/portalExit';
import { redirectLeft } from '../data/items/pillarShards/pc/channelling/jadeMine/redirectLeft';
import { redirectRight } from '../data/items/pillarShards/pc/channelling/jadeMine/redirectRight';
import { separatorLeft } from '../data/items/pillarShards/pc/channelling/jadeMine/separatorLeft';
import { separatorRight } from '../data/items/pillarShards/pc/channelling/jadeMine/separatorRight';
import { spreadOut } from '../data/items/pillarShards/pc/channelling/jadeMine/spreadOut';

export type PillarShape =
  | 'window'
  | 'arcade'
  | 'chain'
  | 'gates'
  | 'hook'
  | 'twins'
  | 'triple'
  | 'levelTriple'
  | 'cleft'
  | 'swept'
  | 'spark'
  | 'arch'
  | 'braid'
  | 'needle'
  | 'sun'
  | 'stair'
  | 'openFoot'
  | 'root'
  | 'broken'
  | 'crown'
  | 'fan'
  | 'spire';

type Form = { shape: PillarShape; flipX?: boolean };
type Shards = StoredPillarLayout['layout']['shards'];
type Line = { cells: Map<number, string>; min: number; max: number; exits: number };
type Lines = Map<number, Line>;

function addCell(lines: Lines, line: number, offset: number, shard: string) {
  const entry = lines.get(line) ?? {
    cells: new Map<number, string>(),
    min: offset,
    max: offset,
    exits: 0,
  };
  entry.cells.set(offset, shard);
  entry.min = Math.min(entry.min, offset);
  entry.max = Math.max(entry.max, offset);
  if (shard === portalExit.name) entry.exits++;
  lines.set(line, entry);
}

// Two adjacent thin columns form a waist only if substantial clusters lie on
// both sides. Prefer the fewest intact bridges, then the most central cut.
function splitPeaks(columns: Lines, count: number, left: number, width: number): Form | undefined {
  const candidates: { links: number; x: number; leftHeight: number; rightHeight: number }[] = [];
  for (const [x, column] of columns) {
    const next = columns.get(x + 1);
    if (!next) continue;
    let leftCount = 0,
      rightCount = 0,
      leftHeight = 0,
      rightHeight = 0;
    for (const [otherX, other] of columns) {
      const height = other.cells.size;
      if (otherX < x) {
        leftCount += height;
        leftHeight = Math.max(leftHeight, height);
      } else if (otherX > x + 1) {
        rightCount += height;
        rightHeight = Math.max(rightHeight, height);
      }
    }
    if (Math.min(leftCount, rightCount) < 0.2 * count) continue;
    if (Math.max(column.cells.size, next.cells.size) > 0.75 * Math.min(leftHeight, rightHeight))
      continue;
    let links = 0;
    for (const y of column.cells.keys()) if (next.cells.has(y)) links++;
    if (links) candidates.push({ links, x, leftHeight, rightHeight });
  }
  const centre = left + width / 2 - 1;
  candidates.sort(
    (a, b) => a.links - b.links || Math.abs(a.x - centre) - Math.abs(b.x - centre) || a.x - b.x,
  );
  const cut = candidates[0];
  if (!cut) return undefined;
  const { links, leftHeight, rightHeight } = cut;
  if (links > 3) return { shape: 'cleft' };
  const level = Math.abs(leftHeight - rightHeight) <= 1;
  const shape = links === 3 ? (level ? 'levelTriple' : 'triple') : 'twins';
  return { shape, flipX: leftHeight > rightHeight };
}

// Count empty cells with occupied cells on all four sides. No rule needs
// the exact count beyond twelve, even on a very sparse custom grid.
function lowerGaps(rows: Lines, columns: Lines, midY: number): number {
  let gaps = 0;
  for (const [y, row] of rows) {
    if (y < midY) continue;
    for (const [x, column] of columns) {
      if (x <= row.min || x >= row.max || y <= column.min || y >= column.max) continue;
      if (!row.cells.has(x)) gaps++;
      if (gaps === 12) return gaps;
    }
  }
  return gaps;
}

/** Match the Life Flourishing atlas in priority order. Every placed shard
 * affects the silhouette, regardless of beam activation or spare grid tiles. */
export function getPillarShape(shards: Shards): Form | undefined {
  if (!shards.length) return undefined;
  const rows: Lines = new Map();
  const columns: Lines = new Map();
  let exits = 0;
  let zhong = 0;
  let fenge = 0;
  let foundations = 0;
  for (const {
    shard,
    pos: { x, y },
  } of shards) {
    addCell(rows, y, x, shard);
    addCell(columns, x, y, shard);
    if (shard === portalExit.name) exits++;
    if (shard === redirectLeft.name || shard === redirectRight.name) zhong++;
    if (shard === separatorLeft.name || shard === separatorRight.name) fenge++;
    if (shard === lifeFoundation.name) foundations++;
  }
  const left = Math.min(...columns.keys());
  const top = Math.min(...rows.keys());
  const width = Math.max(...columns.keys()) - left + 1;
  const height = Math.max(...rows.keys()) - top + 1;
  const count = shards.length;
  const at = (x: number, y: number) => rows.get(y)?.cells.get(x);
  const rowWidth = (y: number) => rows.get(y)?.cells.size ?? 0;

  // This exact frame takes precedence over portal runs and footprint rules.
  for (const {
    shard,
    pos: { x, y },
  } of shards) {
    if (
      shard === spreadOut.name &&
      !at(x, y + 1) &&
      at(x, y + 2) === stablizerSplitter.name &&
      [-1, 1].every(
        (dx) =>
          at(x + dx, y) === stablizerSplitter.name &&
          at(x + dx, y + 1) === soulReinforcer.name &&
          at(x + dx, y + 2) === soulReinforcer.name,
      )
    )
      return { shape: 'window' };
  }

  if (exits >= 7) {
    const rails = [...columns.values()].map((column) => column.exits);
    if (width >= 1.6 * height && [...rows.values()].some((row) => row.exits >= 6))
      return { shape: 'arcade' };
    if (height >= 2.5 * width && Math.max(...rails) >= 6) return { shape: 'chain' };
    if (rails.filter((length) => length >= 6).length >= 2) return { shape: 'gates' };
    if (height >= 1.5 * width && Math.max(...rails) >= 4) return { shape: 'hook' };
  }
  if (count >= 80 && width >= 11 && height <= 1.1 * width) {
    const peaks = splitPeaks(columns, count, left, width);
    if (peaks) return peaks;
  }
  if (count >= 45 && height >= 8 && width >= 7) {
    const upper = top + Math.ceil(height / 4);
    const meanX = (parts: Shards) =>
      parts.reduce((sum, part) => sum + (part.pos.x - left), 0) / parts.length;
    const drift =
      meanX(shards.filter((s) => s.pos.y < upper)) - meanX(shards.filter((s) => s.pos.y >= upper));
    if (Math.abs(drift) >= 0.3 * (width - 1)) return { shape: 'swept', flipX: drift < 0 };
  }
  if (count <= 35) return { shape: 'spark' };

  if (count >= 80 && height >= 1.4 * width && zhong < 9) {
    for (let y = top + height - 5; y < top + height - 1; y++) {
      if (
        rowWidth(y) >= 9 &&
        (rowWidth(y - 1) <= 4 || rowWidth(y - 2) <= 2) &&
        rowWidth(y + 1) <= 7
      )
        return { shape: 'arch' };
    }
  }
  const density = count / (width * height);
  if (fenge >= 10 && height >= 1.8 * width && density <= 0.46) return { shape: 'braid' };
  if (height >= 16 && (width <= 8 || height >= 2.3 * width) && density >= 0.43 && zhong < 9)
    return { shape: 'needle' };

  const widest = Math.max(...[...rows.values()].map((row) => row.cells.size));
  if (width >= 12 && widest >= width * 0.85 && density < 0.29) return { shape: 'sun' };
  const spine = Math.max(...[...columns.values()].map((column) => column.cells.size));
  const gaps = lowerGaps(rows, columns, top + Math.floor(height / 2));
  if (
    zhong >= 9 &&
    height >= 1.25 * width &&
    spine >= 0.8 * height &&
    density >= 0.445 &&
    (gaps < 12 || height > 2.5 * width)
  )
    return { shape: 'stair' };

  const third = Math.max(1, Math.floor(height / 3));
  let topWidth = 0,
    footWidth = 0;
  for (const [y, row] of rows) {
    if (y < top + third) topWidth = Math.max(topWidth, row.cells.size);
    if (y >= top + height - third) footWidth = Math.max(footWidth, row.cells.size);
  }
  if (
    count >= 40 &&
    height > width &&
    gaps >= 4 &&
    gaps <= 8 &&
    spine >= height * 0.85 &&
    footWidth >= topWidth &&
    density > 0.43
  )
    return { shape: 'openFoot' };
  if (foundations >= 5 && height > width * 1.35 && spine >= 0.9 * height) return { shape: 'root' };
  if (density <= 0.45 || gaps >= 10) return { shape: 'broken' };
  if (topWidth >= 9 && topWidth >= footWidth) return { shape: 'crown' };
  if (
    footWidth >= 9 &&
    footWidth >= topWidth + 2 &&
    (height <= 1.8 * width || (footWidth === width && rowWidth(top + height - 3) === footWidth))
  )
    return { shape: 'fan' };
  return { shape: 'spire' };
}
