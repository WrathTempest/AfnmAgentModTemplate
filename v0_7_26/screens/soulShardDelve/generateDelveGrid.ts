import { locationMap } from '../../data/locations/locations';
import { FixedGridCell, SoulShardDelveConfig } from '../../types/soulShardDelve';

/**
 * Simple seeded PRNG (linear congruential generator).
 */
function createSeededRandom(seed: number) {
  let current = Math.abs(seed) || 1;
  return {
    /** Returns a float in [0, 1). */
    next(): number {
      current = (current * 9301 + 49297) % 233280;
      return current / 233280;
    },
    /** Returns an integer in [min, max] inclusive. */
    nextInt(min: number, max: number): number {
      return Math.floor(this.next() * (max - min + 1)) + min;
    },
    /** Picks a random element from an array. */
    pick<T>(arr: T[]): T {
      return arr[Math.floor(this.next() * arr.length)];
    },
    /** Shuffles an array in place. */
    shuffle<T>(arr: T[]): T[] {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(this.next() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    },
  };
}

/** Hash a string to a numeric seed. */
function hashSeed(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

type Direction = 'top' | 'bottom' | 'left' | 'right';

const DIR_OFFSET: Record<Direction, { dx: number; dy: number }> = {
  top: { dx: 0, dy: -1 },
  bottom: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

interface GeneratedGrid {
  /** Set of "x-y" position keys that are currently active (placeable). */
  gridCells: Set<string>;
  /** Set of "x-y" position keys that belong to not-yet-unlocked thresholds. */
  inactiveCells: Set<string>;
  /** Fixed cells (source + nodes) belonging to currently active thresholds. */
  fixedCells: Record<string, FixedGridCell>;
  /** Fixed cells (future nodes) belonging to not-yet-unlocked thresholds. */
  inactiveFixedCells: Record<string, FixedGridCell>;
  /** The source power for this grid. */
  sourcePower: number;
}

/**
 * BFS from the source over the grid, treating `blocked` cells as impassable.
 * Beams originate at the source and cannot pass through a node, so nodes count
 * as blocked when testing whether the rest of the grid stays reachable.
 * Returns the set of reached cell keys.
 */
function reachableFromSource(
  cells: Set<string>,
  source: string,
  blocked: Set<string>,
): Set<string> {
  const reached = new Set<string>();
  if (!cells.has(source) || blocked.has(source)) return reached;
  const queue = [source];
  reached.add(source);
  while (queue.length > 0) {
    const current = queue.pop()!;
    const [x, y] = current.split('-').map(Number);
    for (const { dx, dy } of Object.values(DIR_OFFSET)) {
      const nk = `${x + dx}-${y + dy}`;
      if (!cells.has(nk) || reached.has(nk) || blocked.has(nk)) continue;
      reached.add(nk);
      queue.push(nk);
    }
  }
  return reached;
}

/**
 * A node placement is valid against the FULL grid if, with the node (and all
 * previously placed nodes) treated as impassable, every remaining open cell is
 * still reachable from the source, and every node still has a reachable
 * neighbour so it can be activated. Validating against the full grid (rather
 * than the partial grid at the current threshold) guarantees a node never sits
 * on the only connector to a future expansion block.
 */
function isNodePlacementValid(
  cells: Set<string>,
  source: string,
  placedNodes: Set<string>,
  candidate: string,
): boolean {
  const blocked = new Set(placedNodes);
  blocked.add(candidate);
  const reached = reachableFromSource(cells, source, blocked);

  // Every open (non-blocked) cell must remain reachable from the source.
  for (const cell of cells) {
    if (blocked.has(cell)) continue;
    if (!reached.has(cell)) return false;
  }

  // Every node (including the candidate) must have a reachable neighbour.
  for (const node of blocked) {
    const [x, y] = node.split('-').map(Number);
    let activatable = false;
    for (const { dx, dy } of Object.values(DIR_OFFSET)) {
      if (reached.has(`${x + dx}-${y + dy}`)) {
        activatable = true;
        break;
      }
    }
    if (!activatable) return false;
  }

  return true;
}

type SeededRandom = ReturnType<typeof createSeededRandom>;

/**
 * Add fringe tiles to make edges look non-uniform. Random cells are added
 * adjacent to the border of `frontierSeed` (defaulting to the whole grid), so
 * callers can localise the noise to a single region instead of spraying stray
 * tiles around the entire perimeter.
 */
function addEdgeNoise(
  cells: Set<string>,
  rng: SeededRandom,
  count: number,
  frontierSeed?: Set<string>,
) {
  const frontier = new Set<string>();
  for (const key of frontierSeed ?? cells) {
    const [x, y] = key.split('-').map(Number);
    for (const { dx, dy } of Object.values(DIR_OFFSET)) {
      const nk = `${x + dx}-${y + dy}`;
      if (!cells.has(nk)) frontier.add(nk);
    }
  }

  let added = 0;
  const frontierArr = rng.shuffle(Array.from(frontier));
  for (const key of frontierArr) {
    if (added >= count) break;
    cells.add(key);
    added++;
    // Add new frontier from the added cell
    const [x, y] = key.split('-').map(Number);
    for (const { dx, dy } of Object.values(DIR_OFFSET)) {
      const nk = `${x + dx}-${y + dy}`;
      if (!cells.has(nk)) frontier.add(nk);
    }
  }
}

/**
 * Build one candidate expansion block attached to an edge of the existing region.
 * The block is made non-uniform: corners are randomly removed and extra cells
 * are added along edges, so it looks organic rather than rectangular. The block
 * grows OUTWARD from a border cell into empty space.
 *
 * Does not mutate `cells`. Returns only the genuinely-new cell keys (cells that
 * are not already part of the grid). The caller is responsible for retrying and
 * merging the chosen block.
 */
function buildExpansionBlock(
  cells: Set<string>,
  rng: SeededRandom,
  blockWidth: number,
  blockHeight: number,
): Set<string> {
  // Find all border cells that have at least one empty neighbor
  const borderCells: { x: number; y: number; dir: Direction }[] = [];
  for (const key of cells) {
    const [x, y] = key.split('-').map(Number);
    for (const [dir, { dx, dy }] of Object.entries(DIR_OFFSET) as [
      Direction,
      { dx: number; dy: number },
    ][]) {
      if (!cells.has(`${x + dx}-${y + dy}`)) {
        borderCells.push({ x, y, dir });
      }
    }
  }
  if (borderCells.length === 0) return new Set();

  // Pick a random border cell and its outward direction
  const anchor = rng.pick(borderCells);
  const { dx, dy } = DIR_OFFSET[anchor.dir];

  // The block extends outward from the anchor in the chosen direction.
  const perpDx = dy === 0 ? 0 : 1;
  const perpDy = dx === 0 ? 0 : 1;

  // Center the block width around the anchor
  const halfW = Math.floor(blockWidth / 2);

  // Work on a clone so collision tests see this block's own cells but the
  // original grid is left untouched until the caller commits.
  const working = new Set(cells);
  // Cells this block contributes, used to keep edge noise local to the block.
  const blockCells = new Set<string>();
  const addBlockCell = (key: string) => {
    working.add(key);
    blockCells.add(key);
  };

  // Build the raw rectangular block, then carve it for non-uniformity
  const blockKeys: { key: string; depth: number; spread: number }[] = [];
  for (let depth = 1; depth <= blockHeight; depth++) {
    for (let spread = -halfW; spread <= halfW; spread++) {
      const nx = anchor.x + dx * depth + perpDx * spread;
      const ny = anchor.y + dy * depth + perpDy * spread;
      blockKeys.push({ key: `${nx}-${ny}`, depth, spread });
    }
  }

  for (const tile of blockKeys) {
    const isCorner =
      (tile.depth === 1 || tile.depth === blockHeight) &&
      (tile.spread === -halfW || tile.spread === halfW);
    const isEdgeMid = (tile.depth === 1 || tile.depth === blockHeight) && tile.spread === 0;

    // Remove corners ~60% of the time
    if (isCorner && rng.next() < 0.6) continue;
    // Keep edge midpoints and sometimes add an extra cell outward from them
    if (isEdgeMid && rng.next() < 0.4) {
      // Add a bump cell beyond the edge midpoint
      const [mx, my] = tile.key.split('-').map(Number);
      addBlockCell(`${mx + dx}-${my + dy}`);
    }

    addBlockCell(tile.key);
  }

  // Add edge noise around THIS block only, so we don't scatter stray tiles
  // around the rest of the grid's perimeter.
  addEdgeNoise(working, rng, rng.nextInt(2, 4), blockCells);

  // Return only the cells this block actually added.
  const additions = new Set<string>();
  for (const key of working) {
    if (!cells.has(key)) additions.add(key);
  }
  return additions;
}

/**
 * Grow one expansion block onto the grid, retrying anchors until the block adds
 * a worthwhile number of genuinely-new cells (blocks can otherwise grow back
 * over the existing grid and contribute only a stray tile or two). Mutates
 * `cells` and returns the set of newly added cell keys.
 */
function growExpansionBlock(
  cells: Set<string>,
  rng: SeededRandom,
  blockWidth: number,
  blockHeight: number,
): Set<string> {
  const MIN_BLOCK_CELLS = 5;
  let best = new Set<string>();
  for (let attempt = 0; attempt < 8; attempt++) {
    const block = buildExpansionBlock(cells, rng, blockWidth, blockHeight);
    if (block.size > best.size) best = block;
    if (best.size >= MIN_BLOCK_CELLS) break;
  }
  for (const key of best) cells.add(key);
  return best;
}

/**
 * Pick a node position from a pool of candidates, maximizing distance from
 * already-placed points. Uses weighted random from top candidates.
 */
function pickSpreadPosition(
  pool: { x: number; y: number; key: string }[],
  placedPoints: { x: number; y: number }[],
  rng: SeededRandom,
): { x: number; y: number; key: string } | undefined {
  if (pool.length === 0) return undefined;

  const scored = pool.map((cell) => {
    let md = Infinity;
    for (const pt of placedPoints) {
      const d = Math.sqrt((cell.x - pt.x) ** 2 + (cell.y - pt.y) ** 2);
      if (d < md) md = d;
    }
    return { cell, dist: md };
  });
  scored.sort((a, b) => b.dist - a.dist);

  const topCount = Math.max(3, Math.ceil(scored.length * 0.2));
  const topCandidates = scored.slice(0, topCount);
  const distWeights = topCandidates.map((s) => s.dist ** 2);
  const totalDW = distWeights.reduce((a, b) => a + b, 0);
  let roll = rng.next() * totalDW;
  let best = topCandidates[topCandidates.length - 1].cell;
  for (let i = 0; i < distWeights.length; i++) {
    roll -= distWeights[i];
    if (roll <= 0) {
      best = topCandidates[i].cell;
      break;
    }
  }
  return best;
}

/**
 * Generates a procedural grid layout for a soul shard delve.
 *
 * The FULL grid (every threshold) is always generated. Cells and fixed cells
 * are tagged with the threshold at which they unlock; the caller renders cells
 * beyond `thresholdIndex` as faded/inactive. Generating the whole grid up front
 * lets node placement be validated against the final shape, so a node can never
 * sit on the only connector to a future expansion block.
 *
 * Because the RNG seed is based only on config.key, the layout is deterministic
 * and stable: the same delve always produces the same cells and node positions.
 */
export function generateDelveGrid(
  config: SoulShardDelveConfig,
  thresholdIndex: number,
  maxThresholdIndex: number,
  sourcePowerOverride?: number,
): GeneratedGrid {
  // Seed based on config key only, so the layout is stable across thresholds.
  const seed = hashSeed(config.key);
  const rng = createSeededRandom(seed);

  const delveLocation = locationMap[config.location];

  const cells = new Set<string>();
  // Threshold at which each cell unlocks (0 = base grid).
  const cellThreshold = new Map<string, number>();
  // Threshold at which each fixed cell (source / node) unlocks.
  const fixedThreshold = new Map<string, number>();
  const fixedCells: Record<string, FixedGridCell> = {};
  const placedPoints: { x: number; y: number }[] = [];
  const nodePositions = new Set<string>();

  // Tag any newly added cells with the given threshold (first tag wins).
  const tagCells = (t: number) => {
    for (const key of cells) {
      if (!cellThreshold.has(key)) cellThreshold.set(key, t);
    }
  };

  // === Phase 1: geometry. Build the base grid and every expansion block ===
  const baseW = rng.nextInt(7, 8);
  const baseH = rng.nextInt(7, 8);

  // Build the base rectangle centered around (50, 50) for working room
  const ox = 50;
  const oy = 50;
  for (let x = ox; x < ox + baseW; x++) {
    for (let y = oy; y < oy + baseH; y++) {
      cells.add(`${x}-${y}`);
    }
  }

  // Remove corners to break the rectangular look (each corner has 1-2 cells carved)
  const corners = [
    { x: ox, y: oy }, // top-left
    { x: ox + baseW - 1, y: oy }, // top-right
    { x: ox, y: oy + baseH - 1 }, // bottom-left
    { x: ox + baseW - 1, y: oy + baseH - 1 }, // bottom-right
  ];
  for (const c of corners) {
    // Always remove the corner cell
    cells.delete(`${c.x}-${c.y}`);
    // ~50% chance to also remove one adjacent cell along each edge
    if (rng.next() < 0.5) {
      const adjX = c.x === ox ? c.x + 1 : c.x - 1;
      cells.delete(`${adjX}-${c.y}`);
    }
    if (rng.next() < 0.5) {
      const adjY = c.y === oy ? c.y + 1 : c.y - 1;
      cells.delete(`${c.x}-${adjY}`);
    }
  }

  // Add generous edge noise so the shape is clearly non-rectangular
  addEdgeNoise(cells, rng, rng.nextInt(8, 14));
  tagCells(0);

  // Grow every expansion block, tagging each with its threshold.
  for (let t = 1; t <= maxThresholdIndex; t++) {
    const blockW = rng.nextInt(3, 5);
    const blockH = rng.nextInt(3, 5);
    growExpansionBlock(cells, rng, blockW, blockH);
    tagCells(t);
  }

  const sourcePower = Math.min(sourcePowerOverride ?? 0, 9);

  // === Phase 2: place the source on a base-grid edge cell ===
  // Only base-rectangle perimeter cells that belong to the default grid (threshold
  // 0) are eligible. A corner cell carved away in Phase 1 can be re-added by a
  // later expansion block and tagged with a future threshold; such a cell shares a
  // base-perimeter coordinate but is NOT a default tile, so placing the source on
  // it would leave the source floating in not-yet-unlocked space.
  const baseEdgeCells: string[] = [];
  for (let x = ox; x < ox + baseW; x++) {
    for (let y = oy; y < oy + baseH; y++) {
      if (x === ox || x === ox + baseW - 1 || y === oy || y === oy + baseH - 1) {
        const key = `${x}-${y}`;
        if (cells.has(key) && cellThreshold.get(key) === 0) baseEdgeCells.push(key);
      }
    }
  }
  const baseGridCells = Array.from(cells).filter((key) => cellThreshold.get(key) === 0);
  const sourcePool = baseEdgeCells.length > 0 ? baseEdgeCells : baseGridCells;
  const sourceKey = rng.pick(sourcePool);
  const [srcX, srcY] = sourceKey.split('-').map(Number);

  // Determine source output direction, toward center of grid
  const sourceOutput: {
    mode: 'flat' | 'multiply' | 'add';
    top: number;
    bottom: number;
    left: number;
    right: number;
  } = { mode: 'flat', top: 0, bottom: 0, left: 0, right: 0 };
  const centerX = ox + Math.floor(baseW / 2);
  const centerY = oy + Math.floor(baseH / 2);
  let bestDir: Direction | null = null;
  let bestDirScore = -Infinity;
  for (const [dir, { dx, dy }] of Object.entries(DIR_OFFSET)) {
    if (!cells.has(`${srcX + dx}-${srcY + dy}`)) continue;
    const score = (centerX - srcX) * dx + (centerY - srcY) * dy;
    if (score > bestDirScore) {
      bestDirScore = score;
      bestDir = dir as Direction;
    }
  }
  if (!bestDir) {
    for (const [dir, { dx, dy }] of Object.entries(DIR_OFFSET)) {
      if (cells.has(`${srcX + dx}-${srcY + dy}`)) {
        bestDir = dir as Direction;
        break;
      }
    }
  }
  if (bestDir) {
    sourceOutput[bestDir] = sourcePower;
  }

  fixedCells[sourceKey] = {
    isSource: true,
    rotation: 0,
    output: sourceOutput,
    icon: delveLocation.icon,
  };
  fixedThreshold.set(sourceKey, 0);
  placedPoints.push({ x: srcX, y: srcY });

  // === Phase 3: place nodes, validating each against the full grid ===
  const placeNode = (pos: { x: number; y: number; key: string }, t: number) => {
    const inputs: Record<string, number> = {};
    for (const [dir, { dx, dy }] of Object.entries(DIR_OFFSET)) {
      if (cells.has(`${pos.x + dx}-${pos.y + dy}`)) {
        inputs[dir] = 1;
      }
    }
    fixedCells[pos.key] = {
      isSource: false,
      rotation: 0,
      inputs: inputs as FixedGridCell['inputs'],
      isNode: true,
      icon: delveLocation.icon,
      nodeRoomThreshold: 5,
    };
    fixedThreshold.set(pos.key, t);
    nodePositions.add(pos.key);
    placedPoints.push({ x: pos.x, y: pos.y });
  };

  // Candidate cells unlocked at threshold `t` that keep the full grid reachable.
  const getCandidates = (t: number): { x: number; y: number; key: string }[] => {
    const candidates: { x: number; y: number; key: string }[] = [];
    for (const key of cells) {
      if (cellThreshold.get(key) !== t) continue;
      if (fixedCells[key]) continue;
      if (!isNodePlacementValid(cells, sourceKey, nodePositions, key)) continue;
      const [x, y] = key.split('-').map(Number);
      candidates.push({ x, y, key });
    }
    return candidates;
  };

  // Fallback: any unlocked-so-far cell that keeps the grid reachable.
  const getFallbackCandidates = (maxT: number): { x: number; y: number; key: string }[] => {
    const candidates: { x: number; y: number; key: string }[] = [];
    for (const key of cells) {
      if ((cellThreshold.get(key) ?? 0) > maxT) continue;
      if (fixedCells[key]) continue;
      if (!isNodePlacementValid(cells, sourceKey, nodePositions, key)) continue;
      const [x, y] = key.split('-').map(Number);
      candidates.push({ x, y, key });
    }
    return candidates;
  };

  const placeNodeForThreshold = (t: number) => {
    const candidates = getCandidates(t);
    const pool = candidates.length > 0 ? candidates : getFallbackCandidates(t);
    const pos = pickSpreadPosition(pool, placedPoints, rng);
    if (pos) placeNode(pos, t);
  };

  // Base grid gets 2 nodes; each expansion block gets 1.
  placeNodeForThreshold(0);
  placeNodeForThreshold(0);
  for (let t = 1; t <= maxThresholdIndex; t++) {
    placeNodeForThreshold(t);
  }

  // A source emits in one direction and cannot relay a beam across itself.
  // Connect stranded neighbours after seeded placement so saved shards stay put.
  if (bestDir) {
    const output = DIR_OFFSET[bestDir];
    const start = `${srcX + output.dx}-${srcY + output.dy}`;
    const active = new Set<string>();
    const blocked = new Set([sourceKey]);
    for (let t = 0; t <= maxThresholdIndex; t++) {
      for (const [key, unlock] of cellThreshold) {
        if (unlock === t) active.add(key);
      }
      for (const [key, unlock] of fixedThreshold) {
        if (unlock === t) blocked.add(key);
      }
      let reached = reachableFromSource(active, start, blocked);
      for (const { dx, dy } of Object.values(DIR_OFFSET)) {
        const neighbour = `${srcX + dx}-${srcY + dy}`;
        if (!active.has(neighbour) || blocked.has(neighbour) || reached.has(neighbour)) continue;
        // Bridge the corner between this neighbour and a powered side of the source.
        for (const side of Object.values(DIR_OFFSET)) {
          if (!reached.has(`${srcX + side.dx}-${srcY + side.dy}`)) continue;
          const corner = `${srcX + dx + side.dx}-${srcY + dy + side.dy}`;
          if (fixedCells[corner]) continue;
          cells.add(corner);
          cellThreshold.set(corner, t);
          active.add(corner);
          reached = reachableFromSource(active, start, blocked);
          break;
        }
      }
    }
  }

  // === Split into active vs inactive based on the current threshold ===
  const gridCells = new Set<string>();
  const inactiveCells = new Set<string>();
  for (const key of cells) {
    if ((cellThreshold.get(key) ?? 0) <= thresholdIndex) gridCells.add(key);
    else inactiveCells.add(key);
  }

  const activeFixedCells: Record<string, FixedGridCell> = {};
  const inactiveFixedCells: Record<string, FixedGridCell> = {};
  for (const [key, cell] of Object.entries(fixedCells)) {
    if ((fixedThreshold.get(key) ?? 0) <= thresholdIndex) activeFixedCells[key] = cell;
    else inactiveFixedCells[key] = cell;
  }

  return {
    gridCells,
    inactiveCells,
    fixedCells: activeFixedCells,
    inactiveFixedCells,
    sourcePower,
  };
}
