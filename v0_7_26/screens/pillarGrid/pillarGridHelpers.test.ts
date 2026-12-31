import { describe, it, expect } from 'vitest';
import type { PillarShardItem } from '../../types';
import type { Beam } from '../../types/pillarGrid';
import {
  findBestRotation,
  getBeamsAtPosition,
  isCellAdjacentToGrid,
  rotateLiftedShardsBlock,
  tryHandleShardGridRotateKey,
} from './pillarGridHelpers';

// Minimal PillarShardItem for tests (only the fields the helpers read).
function makeShard(name: string): PillarShardItem {
  return {
    kind: 'pillar_shard',
    name,
    description: '',
    icon: '',
    tooltip: '',
    stacks: 1,
    rarity: 'mundane',
    realm: 'any',
  };
}

interface LiftedShard {
  shard: PillarShardItem;
  ox: number;
  oy: number;
  rotation: number;
  variantIndex?: number;
}

describe('isCellAdjacentToGrid (issue #14619)', () => {
  it('offers only the center cell when every pillar tile has been fractured', () => {
    const emptyGrid = new Set<string>();

    expect(isCellAdjacentToGrid(emptyGrid, 0, 0)).toBe(true);
    expect(isCellAdjacentToGrid(emptyGrid, 1, 0)).toBe(false);
    expect(isCellAdjacentToGrid(emptyGrid, 0, 1)).toBe(false);
    expect(isCellAdjacentToGrid(emptyGrid, -1, 0)).toBe(false);
  });

  it('offers only orthogonal neighbors once a tile has been placed', () => {
    const grid = new Set(['0-0']);

    expect(isCellAdjacentToGrid(grid, 1, 0)).toBe(true);
    expect(isCellAdjacentToGrid(grid, 0, 1)).toBe(true);
    expect(isCellAdjacentToGrid(grid, -1, 0)).toBe(true);
    expect(isCellAdjacentToGrid(grid, 0, -1)).toBe(true);
    expect(isCellAdjacentToGrid(grid, 1, 1)).toBe(false);
    expect(isCellAdjacentToGrid(grid, 0, 0)).toBe(false);
  });
});

describe('rotateLiftedShardsBlock (issue #8251)', () => {
  it('advances rotation by exactly 1 for a single held shard and keeps its origin', () => {
    const shard = makeShard('absorber');
    const lifted: LiftedShard[] = [{ shard, ox: 2, oy: 3, rotation: 0 }];

    const next = rotateLiftedShardsBlock(lifted, 0);

    expect(next[0].rotation).toBe(1);
    expect(next[0].ox).toBe(2);
    expect(next[0].oy).toBe(3);
    expect(next[0].shard).toBe(shard);
  });

  it('rotates the whole held block 90° around the anchor (multi-shard group)', () => {
    const sA = makeShard('a');
    const sB = makeShard('b');
    const sC = makeShard('c');
    // Anchor at (0,0); shard B sits to the right, shard C sits below.
    const lifted: LiftedShard[] = [
      { shard: sA, ox: 0, oy: 0, rotation: 0 },
      { shard: sB, ox: 1, oy: 0, rotation: 0 },
      { shard: sC, ox: 0, oy: 1, rotation: 0 },
    ];

    const next = rotateLiftedShardsBlock(lifted, 0);

    // Anchor stays put while its rotation increments.
    expect(next[0].ox).toBe(0);
    expect(next[0].oy).toBe(0);
    expect(next[0].rotation).toBe(1);
    // Right (1,0) → up (0,1) after one quarter clockwise.
    expect(next[1].ox).toBe(0);
    expect(next[1].oy).toBe(1);
    expect(next[1].rotation).toBe(1);
    // Below (0,1) → left (-1,0) after one quarter clockwise.
    expect(next[2].ox).toBe(-1);
    expect(next[2].oy).toBe(0);
    expect(next[2].rotation).toBe(1);
  });

  it('returns an empty array unchanged when nothing is lifted', () => {
    expect(rotateLiftedShardsBlock([], 0)).toEqual([]);
  });

  it('uses the anchored shard as the pivot, not the first one', () => {
    const sA = makeShard('a');
    const sB = makeShard('b');
    const sC = makeShard('c');
    const lifted: LiftedShard[] = [
      { shard: sA, ox: 0, oy: 0, rotation: 0 },
      { shard: sB, ox: 2, oy: 0, rotation: 0 },
      { shard: sC, ox: 2, oy: 2, rotation: 0 },
    ];
    // Anchor is index 1 (sB at (2,0)); sA sits 2 left, sC sits 2 down.
    const next = rotateLiftedShardsBlock(lifted, 1);

    expect(next[1].ox).toBe(2);
    expect(next[1].oy).toBe(0);
    // sA offset (-2,0) rotates 90° CW to (0,-2) → world (2,-2)
    expect(next[0].ox).toBe(2);
    expect(next[0].oy).toBe(-2);
    // sC offset (0,2) rotates 90° CW to (-2,0) → world (0,0)
    expect(next[2].ox).toBe(0);
    expect(next[2].oy).toBe(0);
  });
});

describe('tryHandleShardGridRotateKey (issue #8251)', () => {
  function makeEvent(key: string, target: HTMLElement | null = null): KeyboardEvent {
    return { key, target } as unknown as KeyboardEvent;
  }
  function makeInputTarget(): HTMLElement {
    return { tagName: 'INPUT' } as HTMLElement;
  }
  function makeTextareaTarget(): HTMLElement {
    return { tagName: 'TEXTAREA' } as HTMLElement;
  }
  function makeEditableTarget(): HTMLElement {
    return { tagName: 'DIV', contentEditable: 'true' } as unknown as HTMLElement;
  }
  function makeBodyTarget(): HTMLElement {
    return { tagName: 'BODY' } as HTMLElement;
  }

  it('returns true for plain "r" while a shard is held', () => {
    const e = makeEvent('r', makeBodyTarget());
    expect(tryHandleShardGridRotateKey(e, 1)).toBe(true);
  });

  it('is case-insensitive (caps lock sends "R")', () => {
    const e = makeEvent('R', makeBodyTarget());
    expect(tryHandleShardGridRotateKey(e, 1)).toBe(true);
  });

  it('returns false when nothing is held', () => {
    const e = makeEvent('r', makeBodyTarget());
    expect(tryHandleShardGridRotateKey(e, 0)).toBe(false);
  });

  it('returns false for unrelated keys', () => {
    const e = makeEvent('a', makeBodyTarget());
    expect(tryHandleShardGridRotateKey(e, 1)).toBe(false);
  });

  it('returns false when an input is focused', () => {
    const e = makeEvent('r', makeInputTarget());
    expect(tryHandleShardGridRotateKey(e, 1)).toBe(false);
  });

  it('returns false when a textarea is focused', () => {
    const e = makeEvent('r', makeTextareaTarget());
    expect(tryHandleShardGridRotateKey(e, 1)).toBe(false);
  });

  it('returns false when a contentEditable element is focused', () => {
    const e = makeEvent('r', makeEditableTarget());
    expect(tryHandleShardGridRotateKey(e, 1)).toBe(false);
  });
});

describe('getBeamsAtPosition (issue #8696: pillar shard auto-rotation across a grid hole)', () => {
  // The beam simulator (traceBeam) extends a beam one cell past a wall so the
  // rendered beam is at least two cells long. The "end" position in the Beam
  // object therefore sits in a cell the beam never physically reached. When
  // the wall is a hole inside the grid (a missing "x-y" cell rather than the
  // grid edge), the off-grid extension cell can be a real tile, and the
  // auto-rotation logic for the pillar shard grid was incorrectly treating
  // that extension cell as if the beam passed through it.
  //
  // Layout for the failing case (vertical beam, wall is a hole inside the grid):
  //   start = (3, 5)
  //   vector = up
  //   hole at (3, 4), beam stops here
  //   visual extension pushes end to (3, 3), a real grid cell
  // The cell at (3, 3) must NOT be considered "on the beam" for game logic
  // such as auto-rotation. It is the visual extension only.
  const wallHoleBeam: Beam = {
    start: { x: 3, y: 5 },
    end: { x: 3, y: 3 },
    power: 9,
    isConnected: false,
  };

  it('does not include the cell past a wall hole as being on the beam', () => {
    // (3, 3) is the visual extension cell, past the wall at (3, 4). The beam
    // physically stopped at the wall; (3, 3) is one tile further.
    expect(getBeamsAtPosition(3, 3, [wallHoleBeam])).toEqual([]);
  });

  it('still includes the beam origin cell', () => {
    // (3, 5) is where the beam starts; it must be reported as on the beam.
    const result = getBeamsAtPosition(3, 5, [wallHoleBeam]);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ direction: 'down', power: 9 });
  });

  it('does not include cells beyond the start (in the opposite direction)', () => {
    expect(getBeamsAtPosition(3, 6, [wallHoleBeam])).toEqual([]);
    expect(getBeamsAtPosition(3, 7, [wallHoleBeam])).toEqual([]);
  });

  it('does not include cells on a different column for a vertical beam', () => {
    expect(getBeamsAtPosition(2, 3, [wallHoleBeam])).toEqual([]);
    expect(getBeamsAtPosition(4, 3, [wallHoleBeam])).toEqual([]);
  });

  it('horizontal beam across a wall hole: cell past the hole is not on the beam', () => {
    // start = (5, 2) going left, hole at (4, 2), end pushed to (3, 2)
    const beam: Beam = {
      start: { x: 5, y: 2 },
      end: { x: 3, y: 2 },
      power: 5,
      isConnected: false,
    };
    expect(getBeamsAtPosition(3, 2, [beam])).toEqual([]);
    // The origin cell IS on the beam.
    const origin = getBeamsAtPosition(5, 2, [beam]);
    expect(origin).toHaveLength(1);
    expect(origin[0]).toMatchObject({ direction: 'right', power: 5 });
  });

  it('still includes cells for a beam that hits a node (isConnected = true)', () => {
    // When the beam reaches a shard, end IS the last cell the beam reached.
    // No adjustment is needed; behaviour matches the pre-fix semantics.
    const beam: Beam = {
      start: { x: 3, y: 5 },
      end: { x: 3, y: 2 },
      power: 9,
      isConnected: true,
    };
    const result = getBeamsAtPosition(3, 2, [beam]);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ direction: 'down', power: 9 });
  });
});

describe('findBestRotation (issue #8696: pillar shard auto-rotation across a grid hole)', () => {
  // End-to-end reproduction of the auto-rotation bug: a player holding a
  // shard hovers over the cell that is one step past a grid hole, while a
  // 9q beam from the cell below tries to pass through it. The held shard
  // currently auto-rotates as if the beam reaches it; after the fix it
  // must keep its current rotation because the beam physically hit the wall
  // before reaching the hovered cell.

  const beamAcrossHole: Beam = {
    start: { x: 3, y: 5 },
    end: { x: 3, y: 3 },
    power: 9,
    isConnected: false,
  };

  const shardWithBottomInput = (): PillarShardItem => ({
    ...makeShard('bottomInput'),
    inputs: { bottom: 1 },
  });

  it('keeps current rotation when hovering over the cell past a wall hole', () => {
    // Held at rotation 2 (bottom input points up). If the phantom "down"
    // beam were real, findBestRotation would rotate the shard to 0 to match
    // it. With the fix, no beam is reported at (3, 3), so the current
    // rotation is preserved.
    expect(findBestRotation(shardWithBottomInput(), 2, 3, 3, [beamAcrossHole])).toBe(2);
  });

  it('keeps current rotation when hovering one cell further past the wall hole', () => {
    expect(findBestRotation(shardWithBottomInput(), 1, 3, 2, [beamAcrossHole])).toBe(1);
  });

  it('still rotates to match a real beam on the beam origin cell', () => {
    // (3, 5) is the beam origin. The beam does reach it, so auto-rotate
    // must still work for shards placed there.
    expect(findBestRotation(shardWithBottomInput(), 2, 3, 5, [beamAcrossHole])).toBe(0);
  });

  it('prefers an orientation where converging qither activates an any-input shard', () => {
    const shard: PillarShardItem = {
      ...shardWithBottomInput(),
      inputs: { left: 5, right: 5, top: 5 },
      anyInputSuffices: true,
    };
    const convergingBeams: Beam[] = [
      { start: { x: 0, y: 1 }, end: { x: 0, y: 0 }, power: 5, isConnected: true },
      { start: { x: 0, y: -1 }, end: { x: 0, y: 0 }, power: 1, isConnected: true },
      { start: { x: -1, y: 0 }, end: { x: 0, y: 0 }, power: 1, isConnected: true },
      { start: { x: 1, y: 0 }, end: { x: 0, y: 0 }, power: 1, isConnected: true },
    ];

    // Rotation 0 catches three weak streams (3 total). Rotations 1 through 3
    // include the 5-power stream, which meets the shard's activation threshold.
    expect(findBestRotation(shard, 0, 0, 0, convergingBeams)).toBe(1);
  });

  it('adds power from multiple streams entering through the same input side', () => {
    const shard: PillarShardItem = {
      ...shardWithBottomInput(),
      inputs: { left: 3 },
      anyInputSuffices: true,
    };
    const convergingBeams: Beam[] = [
      { start: { x: -1, y: 0 }, end: { x: 0, y: 0 }, power: 1, isConnected: true },
      { start: { x: -2, y: 0 }, end: { x: 0, y: 0 }, power: 2, isConnected: true },
      { start: { x: 0, y: -1 }, end: { x: 0, y: 0 }, power: 1, isConnected: true },
    ];

    // The two leftward streams combine to meet 3 qither. The weaker stream
    // from above alone is insufficient.
    expect(findBestRotation(shard, 1, 0, 0, convergingBeams)).toBe(0);
  });
});
