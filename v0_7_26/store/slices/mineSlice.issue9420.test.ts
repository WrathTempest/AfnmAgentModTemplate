/**
 * Regression coverage for issue #9420. The reported save had explored every
 * ordinary chamber in the entrance tile, while each exit from that tile was
 * attached to an unreached ore vein. Veins reveal the map beyond them, but the
 * neighbouring tiles did not exist because tile generation still required the
 * boundary chamber to be reached. With no extractor in the inventory, the
 * player could neither complete a vein nor see any route forward.
 */
import { describe, expect, test } from 'vitest';
import type { MineTile, PerMineState } from '../../types';
import mineReducer, { loadLockedChambers, updateMine } from './mineSlice';
import { yinyingMineId } from '../../data/mine/yinyingMineConfig';

describe('mine vein boundary reveal (issue #9420)', () => {
  test('generates the tile beyond a visible but unreached boundary vein', () => {
    const entranceTile: MineTile = {
      x: 0,
      y: 0,
      chambers: [
        {
          x: 4,
          y: 0,
          chamber: {
            name: 'Mine Entrance',
            realm: 'meridianOpening',
            realmProgress: 'Early',
          },
        },
        {
          x: 4,
          y: 7,
          chamber: {
            name: 'Cold Iron Vein',
            realm: 'meridianOpening',
            realmProgress: 'Early',
          },
        },
      ],
      edges: {
        left: [],
        right: [],
        top: [],
        bottom: [{ x: 6, y: 8 }],
      },
      chamberConnections: [{ src: '4,7', dst: '4,0' }],
      edgeConnections: [{ chamber: '4,7', edge: '6,8', direction: 'bottom' }],
    };
    const reportedMineState: PerMineState = {
      tiles: { '0,0': entranceTile },
      reached: ['0,0 4,0'],
      lastReached: '0,0 4,0',
      seed: 9420,
    };

    let state = mineReducer(undefined, { type: '@@INIT' });
    state = mineReducer(
      state,
      updateMine({ mineId: yinyingMineId, state: reportedMineState }),
    );

    state = mineReducer(state, loadLockedChambers({ mineId: yinyingMineId }));

    const revealedTile = state.mines[yinyingMineId].tiles['0,1'];
    expect(revealedTile).toBeDefined();
    expect(revealedTile.chambers.length).toBeGreaterThan(0);
    expect(revealedTile.edges.top).toEqual([{ x: 6, y: -1 }]);

    // Revealing the route must not complete the vein or install an extractor.
    expect(state.mines[yinyingMineId].reached).toEqual(['0,0 4,0']);
    expect(state.mines[yinyingMineId].extractors).toBeUndefined();
  });
});
