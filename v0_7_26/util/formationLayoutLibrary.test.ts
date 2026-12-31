import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SavedFormationLayout } from '../types/formation';
import { loadSharedFormationLayouts, saveSharedFormationLayouts } from './formationLayoutLibrary';
import {
  __resetStickyStateForTesting,
  flushStickyState,
  initializeStickyState,
} from './stickyState';

const prefix = 'fallenCourtDividedCurrent';
const layout: SavedFormationLayout = {
  id: 'solution',
  name: 'Saved solution',
  flagPrefix: prefix,
  placements: [{ nodeId: 'turnRight', x: 5, y: 3, rotation: 1 }],
};

let disk = '{}';
const write = vi.fn(async (data: string): Promise<boolean> => {
  disk = data;
  return true;
});

beforeEach(async () => {
  vi.useFakeTimers();
  __resetStickyStateForTesting();
  disk = '{}';
  write.mockClear();
  vi.stubGlobal('window', {
    myFS: { readStickyState: async () => disk, writeStickyState: write },
  });
  await initializeStickyState();
});

afterEach(() => {
  __resetStickyStateForTesting();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const restart = async () => {
  __resetStickyStateForTesting();
  await initializeStickyState();
};

describe('shared formation layout persistence', () => {
  it('migrates a legacy solution and reloads it for a different character from disk', async () => {
    expect(loadSharedFormationLayouts(prefix, 'old-character', [layout])).toEqual([layout]);
    await flushStickyState();
    await restart();
    expect(loadSharedFormationLayouts(prefix, 'new-character', [])).toEqual([layout]);
  });

  it('saves a new layout and subsequent edits across restarts', async () => {
    loadSharedFormationLayouts(prefix, 'character', []);
    saveSharedFormationLayouts(prefix, [layout]);
    await flushStickyState();
    await restart();
    const edited = { ...layout, name: 'Renamed solution' };
    saveSharedFormationLayouts(prefix, [edited]);
    await flushStickyState();
    await restart();
    expect(loadSharedFormationLayouts(prefix, 'character', [])).toEqual([edited]);
  });

  it('persists edits made while the migration write is still in flight', async () => {
    let finishWrite = () => {};
    write.mockImplementationOnce(
      (data) =>
        new Promise<boolean>((resolve) => {
          finishWrite = () => {
            disk = data;
            resolve(true);
          };
        }),
    );
    loadSharedFormationLayouts(prefix, 'character', []);
    await vi.advanceTimersByTimeAsync(250);
    saveSharedFormationLayouts(prefix, [layout]);
    await vi.advanceTimersByTimeAsync(250);
    finishWrite();
    await vi.runAllTimersAsync();
    await restart();
    expect(loadSharedFormationLayouts(prefix, 'character', [])).toEqual([layout]);
  });

  it('recovers an unpersisted layout from a character already marked migrated', async () => {
    loadSharedFormationLayouts(prefix, 'character', []);
    await flushStickyState();
    await restart();
    expect(loadSharedFormationLayouts(prefix, 'character', [layout])).toEqual([layout]);
  });

  it('does not restore deleted layouts or overwrite newer shared edits from stale saves', async () => {
    loadSharedFormationLayouts(prefix, 'character', [layout]);
    const edited = { ...layout, name: 'Newer shared name' };
    saveSharedFormationLayouts(prefix, [edited]);
    expect(loadSharedFormationLayouts(prefix, 'character', [layout])).toEqual([edited]);
    saveSharedFormationLayouts(prefix, []);
    await flushStickyState();
    await restart();
    expect(loadSharedFormationLayouts(prefix, 'character', [layout])).toEqual([]);
    expect(loadSharedFormationLayouts(prefix, 'other-character', [layout])).toEqual([]);
  });
});
