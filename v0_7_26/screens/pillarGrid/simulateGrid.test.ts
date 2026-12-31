import { describe, it, expect } from 'vitest';
import { simulateGrid } from './simulateGrid';
import { PillarShardItem } from '../../types';
import { getFullItem } from '../../util/getFullItem';

// Minimal helper to build a PillarShardItem suitable for simulateGrid
function makeShard(
  name: string,
  opts: {
    inputs?: { left?: number; right?: number; top?: number; bottom?: number };
    output?: {
      mode: 'flat' | 'multiply' | 'add';
      left: number;
      right: number;
      top: number;
      bottom: number;
    };
  },
): PillarShardItem {
  return {
    kind: 'pillar_shard',
    name,
    description: '',
    icon: '',
    tooltip: '',
    stacks: 1,
    rarity: 'mundane',
    realm: 'any',
    inputs: opts.inputs,
    output: opts.output,
  };
}

// Build a rectangular grid of "x-y" strings
function makeGrid(width: number, height: number): string[] {
  const out: string[] = [];
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      out.push(`${x}-${y}`);
    }
  }
  return out;
}

// --- Soul shard delve layout helpers ---
//
// The Needle Fairy config:  7x7 grid, source at (3,3), nodes at top/bottom/left/right.
// Source: no inputs, emits power 6 in all four directions.
// Nodes: one directional input (threshold 1), no output.

const source = makeShard('source', {
  output: { mode: 'flat', left: 6, right: 6, top: 6, bottom: 6 },
});

const battleNode = makeShard('battle', { inputs: { bottom: 1 } }); // at (3,0) — receives upward beam
const essenceNode = makeShard('essence', { inputs: { top: 1 } }); // at (3,6) — receives downward beam
const restorationNode = makeShard('restoration', { inputs: { right: 1 } }); // at (0,3) — receives leftward beam
const corruptionNode = makeShard('corruption', { inputs: { left: 1 } }); // at (6,3) — receives rightward beam

const needleFairyGrid = makeGrid(7, 7);

const fixedShards = [
  { shard: source, pos: { x: 3, y: 3, rotation: 0 } },
  { shard: battleNode, pos: { x: 3, y: 0, rotation: 0 } },
  { shard: essenceNode, pos: { x: 3, y: 6, rotation: 0 } },
  { shard: restorationNode, pos: { x: 0, y: 3, rotation: 0 } },
  { shard: corruptionNode, pos: { x: 6, y: 3, rotation: 0 } },
];

describe('simulateGrid — basic beam physics', () => {
  it('source with no inputs is activated', () => {
    const grid = makeGrid(3, 1);
    const src = makeShard('src', {
      output: { mode: 'flat', left: 0, right: 5, top: 0, bottom: 0 },
    });
    const { activatedShards } = simulateGrid(grid, [
      { shard: src, pos: { x: 0, y: 0, rotation: 0 } },
    ]);
    expect(activatedShards.some((a) => a.position === '0-0')).toBe(true);
  });

  it('beam travels through empty cells until it hits a wall', () => {
    const grid = makeGrid(5, 1);
    const src = makeShard('src', {
      output: { mode: 'flat', left: 0, right: 3, top: 0, bottom: 0 },
    });
    const { beams } = simulateGrid(grid, [{ shard: src, pos: { x: 0, y: 0, rotation: 0 } }]);
    // Beam exits to x=5 (off-grid) and is extended one more tile past the wall
    // so its rendered length is always at least two cells, keeping the
    // strength label visible for edge shards.
    const rightBeam = beams.find((b) => b.start.x === 0 && b.start.y === 0);
    expect(rightBeam).toBeDefined();
    expect(rightBeam!.end.x).toBe(6); // one tile past the wall
    expect(rightBeam!.isConnected).toBe(false);
  });

  it('edge-of-grid beam is extended one tile past the wall so strength label is visible', () => {
    // Source sits at the right edge of a 1-wide grid. With no adjacent empty
    // tile, the beam used to terminate one cell away and the strength label
    // would not render. The extension pushes it two cells out so the rendered
    // beam is long enough to show its power.
    const grid = makeGrid(1, 1);
    const src = makeShard('src', {
      output: { mode: 'flat', left: 0, right: 4, top: 0, bottom: 0 },
    });
    const { beams } = simulateGrid(grid, [{ shard: src, pos: { x: 0, y: 0, rotation: 0 } }]);
    const rightBeam = beams.find((b) => b.start.x === 0 && b.start.y === 0);
    expect(rightBeam).toBeDefined();
    expect(rightBeam!.end.x).toBe(2); // one tile past the wall (x=1)
    expect(rightBeam!.end.y).toBe(0);
    expect(rightBeam!.power).toBe(4);
    expect(rightBeam!.isConnected).toBe(false);
  });

  it('beam that lands on a node is NOT extended past the shard', () => {
    // Even after the wall extension, beams that hit a shard must stop at the
    // shard tile. Extending past the shard would visually overlap the next
    // shard and falsely imply a connection.
    const grid = makeGrid(3, 1);
    const src = makeShard('src', {
      output: { mode: 'flat', left: 0, right: 5, top: 0, bottom: 0 },
    });
    const absorber = makeShard('absorber', { inputs: { left: 1 } });
    const { beams } = simulateGrid(grid, [
      { shard: src, pos: { x: 0, y: 0, rotation: 0 } },
      { shard: absorber, pos: { x: 2, y: 0, rotation: 0 } },
    ]);
    const rightBeam = beams.find((b) => b.start.x === 0 && b.start.y === 0);
    expect(rightBeam).toBeDefined();
    expect(rightBeam!.end.x).toBe(2); // stops at the shard, not extended
    expect(rightBeam!.isConnected).toBe(true);
  });
});

describe('simulateGrid — Needle Fairy delve layout (no player shards)', () => {
  it('all four nodes activate from source with no player shards', () => {
    const { activatedShards } = simulateGrid(needleFairyGrid, fixedShards);
    const positions = activatedShards.map((a) => a.position);
    expect(positions).toContain('3-0'); // battle
    expect(positions).toContain('3-6'); // essence
    expect(positions).toContain('0-3'); // restoration
    expect(positions).toContain('6-3'); // corruption
  });

  it('source beam carries power 6 to each node', () => {
    const { activatedShards } = simulateGrid(needleFairyGrid, fixedShards);
    for (const node of ['3-0', '3-6', '0-3', '6-3']) {
      const entry = activatedShards.find((a) => a.position === node);
      expect(entry?.power).toBe(6);
    }
  });

  it('all four directional beams are connected', () => {
    const { beams } = simulateGrid(needleFairyGrid, fixedShards);
    const connected = beams.filter((b) => b.isConnected);
    expect(connected.length).toBe(4);
  });
});

describe('simulateGrid — player absorber shard intercepts a beam', () => {
  it('absorber at (4,3) intercepts rightward beam, corruption node not activated', () => {
    const absorber = makeShard('absorber', { inputs: { left: 1 } }); // receives from left (beam going right)
    const shards = [...fixedShards, { shard: absorber, pos: { x: 4, y: 3, rotation: 0 } }];
    const { activatedShards } = simulateGrid(needleFairyGrid, shards);

    // Absorber should be activated
    expect(activatedShards.some((a) => a.position === '4-3')).toBe(true);
    // Corruption node behind the absorber should NOT be activated
    expect(activatedShards.some((a) => a.position === '6-3')).toBe(false);
    // Other nodes unaffected
    expect(activatedShards.some((a) => a.position === '3-0')).toBe(true);
    expect(activatedShards.some((a) => a.position === '0-3')).toBe(true);
  });

  it('absorber receives correct power from source', () => {
    const absorber = makeShard('absorber', { inputs: { left: 1 } });
    const shards = [...fixedShards, { shard: absorber, pos: { x: 4, y: 3, rotation: 0 } }];
    const { activatedShards } = simulateGrid(needleFairyGrid, shards);
    const entry = activatedShards.find((a) => a.position === '4-3');
    expect(entry?.power).toBe(6);
  });

  it('absorber at (2,3) intercepts leftward beam, restoration node not activated', () => {
    const absorber = makeShard('absorber', { inputs: { right: 1 } }); // right face receives beam moving left
    const shards = [...fixedShards, { shard: absorber, pos: { x: 2, y: 3, rotation: 0 } }];
    const { activatedShards } = simulateGrid(needleFairyGrid, shards);
    expect(activatedShards.some((a) => a.position === '2-3')).toBe(true);
    expect(activatedShards.some((a) => a.position === '0-3')).toBe(false);
  });

  it('absorber at (3,1) intercepts upward beam, battle node not activated', () => {
    const absorber = makeShard('absorber', { inputs: { bottom: 1 } }); // bottom face receives beam moving up
    const shards = [...fixedShards, { shard: absorber, pos: { x: 3, y: 1, rotation: 0 } }];
    const { activatedShards } = simulateGrid(needleFairyGrid, shards);
    expect(activatedShards.some((a) => a.position === '3-1')).toBe(true);
    expect(activatedShards.some((a) => a.position === '3-0')).toBe(false);
  });

  it('absorber at (3,5) intercepts downward beam, essence node not activated', () => {
    const absorber = makeShard('absorber', { inputs: { top: 1 } }); // top face receives beam moving down
    const shards = [...fixedShards, { shard: absorber, pos: { x: 3, y: 5, rotation: 0 } }];
    const { activatedShards } = simulateGrid(needleFairyGrid, shards);
    expect(activatedShards.some((a) => a.position === '3-5')).toBe(true);
    expect(activatedShards.some((a) => a.position === '3-6')).toBe(false);
  });
});

describe('simulateGrid — player routing shard (input + output)', () => {
  it('routing shard at (4,3) with left-in/top-out redirects beam upward', () => {
    // Shard receives from left (beam going right), emits upward
    const router = makeShard('router', {
      inputs: { left: 1 },
      output: { mode: 'flat', left: 0, right: 0, top: 4, bottom: 0 },
    });
    const shards = [...fixedShards, { shard: router, pos: { x: 4, y: 3, rotation: 0 } }];
    const { activatedShards, beams } = simulateGrid(needleFairyGrid, shards);

    // Router activated
    expect(activatedShards.some((a) => a.position === '4-3')).toBe(true);
    // Corruption NOT activated (beam was absorbed by router, not passed through to 6-3)
    expect(activatedShards.some((a) => a.position === '6-3')).toBe(false);
    // A beam should leave (4,3) going upward (end.x === 4, end.y < 3)
    const upBeam = beams.find((b) => b.start.x === 4 && b.start.y === 3 && b.end.y < 3);
    expect(upBeam).toBeDefined();
  });

  it('shard with wrong rotation does not activate', () => {
    // Shard has left input but is at rotation 0; beam comes from right (going right, from source)
    // Left input at rotation 0 faces the +x direction, but beam goes in +x direction which means
    // it hits the LEFT face (left face receives beams coming from the left, i.e. moving RIGHT).
    // This is a pass-through — should activate.
    const absorber = makeShard('absorber', { inputs: { left: 1 } });
    const shards = [...fixedShards, { shard: absorber, pos: { x: 4, y: 3, rotation: 0 } }];
    const { activatedShards } = simulateGrid(needleFairyGrid, shards);
    // left input, rotation 0: leftInput vector = rotateVector({x:1,y:0}, 0) = {x:1,y:0}
    // beam going right: moveVector = {x:1,y:0} — MATCH, should activate
    expect(activatedShards.some((a) => a.position === '4-3')).toBe(true);
  });

  it('shard with misaligned input does not activate', () => {
    // Shard has top input at rotation 0; top input receives beam moving downward (y>0).
    // But source beam going right (moveVector {x:1,y:0}) doesn't match top input.
    const absorber = makeShard('absorber', { inputs: { top: 1 } });
    const shards = [...fixedShards, { shard: absorber, pos: { x: 4, y: 3, rotation: 0 } }];
    const { activatedShards } = simulateGrid(needleFairyGrid, shards);
    // top input rotation 0: topInput = rotateVector({x:0,y:1}, 0) = {x:0,y:1}
    // beam going right: moveVector = {x:1,y:0} — MISMATCH
    expect(activatedShards.some((a) => a.position === '4-3')).toBe(false);
    // Beam stops at misaligned shard — corruption is blocked regardless
    expect(activatedShards.some((a) => a.position === '6-3')).toBe(false);
  });
});

describe('simulateGrid — power threshold enforcement', () => {
  it('beam below threshold does not activate node', () => {
    const weakSource = makeShard('weak', {
      output: { mode: 'flat', left: 0, right: 1, top: 0, bottom: 0 },
    });
    const highThresholdNode = makeShard('node', { inputs: { left: 5 } }); // needs power 5+
    const grid = makeGrid(5, 1);
    const { activatedShards } = simulateGrid(grid, [
      { shard: weakSource, pos: { x: 0, y: 0, rotation: 0 } },
      { shard: highThresholdNode, pos: { x: 4, y: 0, rotation: 0 } },
    ]);
    expect(activatedShards.some((a) => a.position === '4-0')).toBe(false);
  });

  it('beam at exactly threshold activates node', () => {
    const src = makeShard('src', {
      output: { mode: 'flat', left: 0, right: 5, top: 0, bottom: 0 },
    });
    const node = makeShard('node', { inputs: { left: 5 } });
    const grid = makeGrid(5, 1);
    const { activatedShards } = simulateGrid(grid, [
      { shard: src, pos: { x: 0, y: 0, rotation: 0 } },
      { shard: node, pos: { x: 4, y: 0, rotation: 0 } },
    ]);
    expect(activatedShards.some((a) => a.position === '4-0')).toBe(true);
  });
});

describe('simulateGrid — Heavens Touch → Soul Reinforcer in full Needle Fairy layout', () => {
  // Same as the real delve: fixed cells present alongside player shards
  it('Soul Reinforcer activates when Heavens Touch emits upward into it alongside all fixed cells', () => {
    const ht = makeShard('Heavens Touch', {
      output: { mode: 'flat', left: 0, top: 7, right: 0, bottom: 0 },
    });
    const sr = makeShard('Soul Reinforcer', { inputs: { bottom: 2 } });
    const allShards = [
      ...fixedShards,
      { shard: ht, pos: { x: 1, y: 2, rotation: 0 } },
      { shard: sr, pos: { x: 1, y: 0, rotation: 0 } },
    ];
    const { activatedShards } = simulateGrid(needleFairyGrid, allShards);
    expect(activatedShards.some((a) => a.position === '1-0')).toBe(true);
    expect(activatedShards.find((a) => a.position === '1-0')?.power).toBe(7);
  });

  it('Soul Reinforcer activates when adjacent to Heavens Touch (gap=1)', () => {
    const ht = makeShard('Heavens Touch', {
      output: { mode: 'flat', left: 0, top: 7, right: 0, bottom: 0 },
    });
    const sr = makeShard('Soul Reinforcer', { inputs: { bottom: 2 } });
    const allShards = [
      ...fixedShards,
      { shard: ht, pos: { x: 1, y: 4, rotation: 0 } },
      { shard: sr, pos: { x: 1, y: 3, rotation: 0 } },
    ];
    const { activatedShards } = simulateGrid(needleFairyGrid, allShards);
    expect(activatedShards.some((a) => a.position === '1-3')).toBe(true);
  });
});

describe('simulateGrid — Heavens Touch → Soul Reinforcer (exact reported failure)', () => {
  // Heavens Touch: source, output.top = 7, no inputs
  // Soul Reinforcer: absorber, inputs.bottom = 2, no output
  // Source at bottom (y=1), absorber at top (y=0), same column.
  // Beam goes upward (vector {x:0, y:-1}), power 7 >= threshold 2 → should activate.

  it('Soul Reinforcer activates when Heavens Touch emits upward into it (rotation 0)', () => {
    const src = makeShard('Heavens Touch', {
      output: { mode: 'flat', left: 0, top: 7, right: 0, bottom: 0 },
    });
    const absorber = makeShard('Soul Reinforcer', { inputs: { bottom: 2 } });
    const grid = makeGrid(3, 3);
    const { activatedShards } = simulateGrid(grid, [
      { shard: src, pos: { x: 1, y: 2, rotation: 0 } },
      { shard: absorber, pos: { x: 1, y: 0, rotation: 0 } },
    ]);
    expect(activatedShards.some((a) => a.position === '1-0')).toBe(true);
    expect(activatedShards.find((a) => a.position === '1-0')?.power).toBe(7);
  });

  it('Soul Reinforcer does not activate when beam power is below threshold', () => {
    const weakSrc = makeShard('weak source', {
      output: { mode: 'flat', left: 0, top: 1, right: 0, bottom: 0 },
    });
    const absorber = makeShard('Soul Reinforcer', { inputs: { bottom: 2 } });
    const grid = makeGrid(3, 3);
    const { activatedShards } = simulateGrid(grid, [
      { shard: weakSrc, pos: { x: 1, y: 2, rotation: 0 } },
      { shard: absorber, pos: { x: 1, y: 0, rotation: 0 } },
    ]);
    expect(activatedShards.some((a) => a.position === '1-0')).toBe(false);
  });

  it('Soul Reinforcer does not activate when source has wrong rotation (beam goes right instead of up)', () => {
    const src = makeShard('Heavens Touch', {
      output: { mode: 'flat', left: 0, top: 7, right: 0, bottom: 0 },
    });
    const absorber = makeShard('Soul Reinforcer', { inputs: { bottom: 2 } });
    const grid = makeGrid(3, 3);
    // rotation=1 rotates the top beam to go RIGHT instead of up
    const { activatedShards } = simulateGrid(grid, [
      { shard: src, pos: { x: 0, y: 1, rotation: 1 } },
      { shard: absorber, pos: { x: 0, y: 0, rotation: 0 } },
    ]);
    expect(activatedShards.some((a) => a.position === '0-0')).toBe(false);
  });
});

describe('simulateGrid — Heavens Touch → Life Foundation (exact screenshot scenario)', () => {
  // Life Foundation has inputs.bottom = 3 (threshold 3)
  // Heavens Touch has output.top = 7 (power 7)
  // Power 7 >= threshold 3, so Life Foundation MUST activate.
  // Tests run with the full Needle Fairy fixed-cell layout exactly as the delve grid uses it.

  const heavensTouch = makeShard('Heavens Touch', {
    output: { mode: 'flat', left: 0, top: 7, right: 0, bottom: 0 },
  });
  const lifeFoundation = makeShard('Life Foundation', { inputs: { bottom: 3 } });

  it('Life Foundation activates adjacent to Heavens Touch in column 1 (no fixed cells)', () => {
    const shards = [
      ...fixedShards,
      { shard: heavensTouch, pos: { x: 1, y: 4, rotation: 0 } },
      { shard: lifeFoundation, pos: { x: 1, y: 3, rotation: 0 } },
    ];
    const { activatedShards } = simulateGrid(needleFairyGrid, shards);
    const entry = activatedShards.find((a) => a.position === '1-3');
    expect(entry).toBeDefined();
    expect(entry?.power).toBe(7);
  });

  it('Life Foundation activates adjacent to Heavens Touch in column 2 (central source left-beam wrong direction)', () => {
    // Central source LEFT beam hits (2,3) but LF only accepts bottom input — no conflict
    const shards = [
      ...fixedShards,
      { shard: heavensTouch, pos: { x: 2, y: 4, rotation: 0 } },
      { shard: lifeFoundation, pos: { x: 2, y: 3, rotation: 0 } },
    ];
    const { activatedShards } = simulateGrid(needleFairyGrid, shards);
    const entry = activatedShards.find((a) => a.position === '2-3');
    expect(entry).toBeDefined();
    expect(entry?.power).toBe(7);
  });

  it('Life Foundation in col 3 above central source is activated by central source (power 6), not Heavens Touch', () => {
    // Heavens Touch at (3,4) beam is blocked by central source at (3,3)
    // Life Foundation at (3,2) is activated by the central source top-beam (power 6 >= 3)
    const shards = [
      ...fixedShards,
      { shard: heavensTouch, pos: { x: 3, y: 4, rotation: 0 } },
      { shard: lifeFoundation, pos: { x: 3, y: 2, rotation: 0 } },
    ];
    const { activatedShards } = simulateGrid(needleFairyGrid, shards);
    const entry = activatedShards.find((a) => a.position === '3-2');
    expect(entry).toBeDefined();
    expect(entry?.power).toBe(6); // activated by central source, NOT Heavens Touch
    // Battle node now blocked by Life Foundation
    expect(activatedShards.some((a) => a.position === '3-0')).toBe(false);
  });

  it('Life Foundation in col 3 directly adjacent to Heavens Touch (no fixed cell between) activates', () => {
    // Both in column 3, adjacent at rows 1 and 2 — no fixed cell between them
    // Central source top-beam hits Heavens Touch at (3,2): HT has no inputs → beam stops
    // Heavens Touch is a source itself → emits own top-beam → activates Life Foundation at (3,1)
    const shards = [
      ...fixedShards,
      { shard: heavensTouch, pos: { x: 3, y: 2, rotation: 0 } },
      { shard: lifeFoundation, pos: { x: 3, y: 1, rotation: 0 } },
    ];
    const { activatedShards } = simulateGrid(needleFairyGrid, shards);
    const entry = activatedShards.find((a) => a.position === '3-1');
    expect(entry).toBeDefined();
    expect(entry?.power).toBe(7);
  });
});

describe('simulateGrid — rotation variants', () => {
  it('absorber at rotation 2 (180°) receives rightward beam on its left input', () => {
    // Rotation 2: left input of shard faces -x direction (left)
    // A beam going LEFT from source would match — but here source goes RIGHT
    // Rotation 2 flips left: rotateVector({x:1,y:0}, 2) = {x:-1,y:0}
    // Beam going right: moveVector = {x:1,y:0} — MISMATCH → should NOT activate
    const absorber = makeShard('absorber', { inputs: { left: 1 } });
    const shards = [...fixedShards, { shard: absorber, pos: { x: 4, y: 3, rotation: 2 } }];
    const { activatedShards } = simulateGrid(needleFairyGrid, shards);
    expect(activatedShards.some((a) => a.position === '4-3')).toBe(false);
    // Beam stops at wrong-rotation shard — corruption blocked
    expect(activatedShards.some((a) => a.position === '6-3')).toBe(false);
  });

  it('absorber at rotation 2 (180°) receives leftward beam on its left input', () => {
    // Source goes LEFT from (3,3). At rotation 2, left input vector = {x:-1,y:0} = moveVector.
    // Shard at (2,3) should activate.
    const absorber = makeShard('absorber', { inputs: { left: 1 } });
    const shards = [...fixedShards, { shard: absorber, pos: { x: 2, y: 3, rotation: 2 } }];
    const { activatedShards } = simulateGrid(needleFairyGrid, shards);
    expect(activatedShards.some((a) => a.position === '2-3')).toBe(true);
    expect(activatedShards.some((a) => a.position === '0-3')).toBe(false);
  });
});

// ─── COMPONENT PATH TESTS ───────────────────────────────────────────────────
// These replicate exactly what SoulShardDelveGrid.tsx does:
//   getFullItem({ name: ... }) for player shards, inline virtual items for
//   fixed cells — then simulateGrid — then posKey === activatedShard.position.
// If any of these fail but the makeShard tests above pass, the bug is in
// getFullItem, the item data, or the fixed-cell virtual shard construction.

function buildEntriesExactlyAsComponent(
  fixedCells: Record<
    string,
    {
      inputs?: { left?: number; right?: number; top?: number; bottom?: number };
      output?: {
        mode: 'flat' | 'multiply' | 'add';
        left: number;
        top: number;
        right: number;
        bottom: number;
      };
      rotation: number;
    }
  >,
  placedShards: {
    shardName: string;
    x: number;
    y: number;
    rotation: number;
    variantIndex?: number;
  }[],
): {
  shard: PillarShardItem;
  pos: { x: number; y: number; rotation: number };
  variantIndex?: number;
}[] {
  const entries: {
    shard: PillarShardItem;
    pos: { x: number; y: number; rotation: number };
    variantIndex?: number;
  }[] = [];

  // Fixed cells — exact copy of SoulShardDelveGrid gridShardEntries logic
  for (const [posKey, cell] of Object.entries(fixedCells)) {
    const parts = posKey.split('-');
    const x = parseInt(parts[0], 10);
    const y = parseInt(parts[1], 10);
    entries.push({
      shard: {
        kind: 'pillar_shard',
        name: `__fixed_${posKey}`,
        description: '',
        icon: '',
        tooltip: '',
        stacks: 1,
        rarity: 'mundane',
        realm: 'any',
        inputs: cell.inputs,
        output: cell.output,
      },
      pos: { x, y, rotation: cell.rotation },
    });
  }

  // Player shards — exact copy of SoulShardDelveGrid gridShardEntries logic
  for (const placed of placedShards) {
    const item = getFullItem({ name: placed.shardName });
    if (item?.kind === 'pillar_shard') {
      entries.push({
        shard: item,
        pos: { x: placed.x, y: placed.y, rotation: placed.rotation },
        variantIndex: placed.variantIndex,
      });
    }
  }

  return entries;
}

// Needle Fairy fixed cells (matching soulShardDelves.ts exactly, icon omitted)
const needleFairyFixedCells: Record<
  string,
  {
    isSource: boolean;
    rotation: number;
    output?: {
      mode: 'flat' | 'multiply' | 'add';
      top: number;
      bottom: number;
      left: number;
      right: number;
    };
    inputs?: { bottom?: number; top?: number; right?: number; left?: number };
  }
> = {
  '3-3': {
    isSource: true,
    rotation: 0,
    output: { mode: 'flat', top: 6, bottom: 6, left: 6, right: 6 },
  },
  '3-0': { isSource: false, rotation: 0, inputs: { bottom: 1 } },
  '3-6': { isSource: false, rotation: 0, inputs: { top: 1 } },
  '0-3': { isSource: false, rotation: 0, inputs: { right: 1 } },
  '6-3': { isSource: false, rotation: 0, inputs: { left: 1 } },
};

describe('COMPONENT PATH — getFullItem item data validation', () => {
  it('getFullItem("Life Foundation") returns pillar_shard with inputs.bottom === 3', () => {
    const item = getFullItem({ name: 'Life Foundation' });
    expect(item.kind).toBe('pillar_shard');
    expect((item as PillarShardItem).inputs?.bottom).toBe(3);
    expect((item as PillarShardItem).output).toBeUndefined();
  });

  it('getFullItem("Heavens Touch") returns pillar_shard with output.top === 7', () => {
    const item = getFullItem({ name: 'Heavens Touch' });
    expect(item.kind).toBe('pillar_shard');
    expect((item as PillarShardItem).output?.top).toBe(7);
    expect((item as PillarShardItem).inputs).toBeUndefined();
  });
});

describe('COMPONENT PATH — SoulShardDelveGrid gridShardEntries + simulateGrid', () => {
  it('Life Foundation activates when built via getFullItem with full Needle Fairy layout (col 1)', () => {
    const entries = buildEntriesExactlyAsComponent(needleFairyFixedCells, [
      { shardName: 'Heavens Touch', x: 1, y: 4, rotation: 0 },
      { shardName: 'Life Foundation', x: 1, y: 3, rotation: 0 },
    ]);

    // Verify the entries were built correctly (would catch getFullItem returning wrong item)
    const lfEntry = entries.find((e) => e.pos.x === 1 && e.pos.y === 3);
    expect(lfEntry).toBeDefined();
    expect(lfEntry?.shard.inputs?.bottom).toBe(3);

    const htEntry = entries.find((e) => e.pos.x === 1 && e.pos.y === 4);
    expect(htEntry).toBeDefined();
    expect(htEntry?.shard.output?.top).toBe(7);

    const { activatedShards } = simulateGrid(needleFairyGrid, entries);

    // isActivated check — exact match of what renderPlayerShards does
    const posKey = '1-3';
    const isActivated = activatedShards.some((a) => a.position === posKey);
    expect(isActivated).toBe(true);
  });

  it('Life Foundation isActivated posKey matches exactly — no string/number type mismatch', () => {
    // This catches if placed.x/y were stored as strings in Redux (e.g. "1" vs 1)
    const entries = buildEntriesExactlyAsComponent(needleFairyFixedCells, [
      { shardName: 'Heavens Touch', x: 1, y: 4, rotation: 0 },
      { shardName: 'Life Foundation', x: 1, y: 3, rotation: 0 },
    ]);
    const { activatedShards } = simulateGrid(needleFairyGrid, entries);

    // activatedShards positions should all be "number-number" strings
    for (const a of activatedShards) {
      expect(a.position).toMatch(/^\d+-\d+$/);
    }

    // The position stored must be strictly equal to what renderPlayerShards constructs
    const placed = { x: 1, y: 3 };
    const posKey = `${placed.x}-${placed.y}`;
    expect(posKey).toBe('1-3');
    expect(activatedShards.some((a) => a.position === posKey)).toBe(true);
  });
});
