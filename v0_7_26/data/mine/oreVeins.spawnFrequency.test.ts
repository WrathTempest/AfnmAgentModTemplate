import { describe, expect, it } from 'vitest';
import mineReducer, { initFirstTile, markReached, updateMine } from '../../store/slices/mineSlice';
import { getMineConfig } from '../../data/mine/mineConfigs';
import { yinyingMineId } from '../../data/mine/yinyingMineConfig';
import type { MineChamber, MineTile, PerMineState } from '../../types';

type RootState = ReturnType<typeof mineReducer>;

const expandUntilTiles = (startState: RootState, mineId: string, targetTiles: number): RootState => {
  let state = startState;
  const maxIterations = 2000;
  for (let i = 0; i < maxIterations; i++) {
    const mineState = state.mines[mineId] as PerMineState | undefined;
    if (!mineState) break;
    if (Object.keys(mineState.tiles).length >= targetTiles) break;

    const reached = new Set(mineState.reached);
    let nextKey: string | undefined;
    for (const [tileKey, tile] of Object.entries(mineState.tiles) as [string, MineTile][]) {
      for (const chamber of tile.chambers) {
        const key = `${tileKey} ${chamber.x},${chamber.y}`;
        if (reached.has(key)) continue;
        const pointKey = `${chamber.x},${chamber.y}`;
        const hasEdge = tile.edgeConnections.some((edge) => edge.chamber === pointKey);
        if (hasEdge) {
          nextKey = key;
          break;
        }
      }
      if (nextKey) break;
    }
    if (!nextKey) break;
    state = mineReducer(state, markReached({ mineId, key: nextKey }));
  }
  return state;
};

const countGeneratedVeins = (mineState: PerMineState): { veins: number; total: number } => {
  const config = getMineConfig(yinyingMineId);
  if (!config) {
    throw new Error('Yinying mine config is not registered');
  }
  let veins = 0;
  let total = 0;
  for (const tile of Object.values(mineState.tiles)) {
    for (const point of tile.chambers) {
      total += 1;
      const realmPool = config.chambers[point.chamber.realm]?.[point.chamber.realmProgress];
      if (!realmPool) continue;
      const definition: MineChamber | undefined = realmPool.find(
        (candidate) => candidate.name === point.chamber.name,
      );
      if (definition?.kind === 'vein') veins += 1;
    }
  }
  return { veins, total };
};

describe('ore vein spawn frequency (issue #11415)', () => {
  it('surfaces enough veins across an explored area for the bell to find one', () => {
    const seeded: PerMineState = {
      tiles: {},
      reached: [],
      lastReached: undefined,
      seed: 11415,
    };
    const initialState = mineReducer(undefined, { type: '@@INIT' });
    const planted = mineReducer(
      initialState,
      updateMine({ mineId: yinyingMineId, state: seeded }),
    );
    const withEntrance = mineReducer(planted, initFirstTile({ mineId: yinyingMineId }));
    const expanded = expandUntilTiles(withEntrance, yinyingMineId, 80);

    const mineState = expanded.mines[yinyingMineId] as PerMineState;
    expect(mineState).toBeDefined();
    expect(Object.keys(mineState.tiles).length).toBeGreaterThanOrEqual(50);

    const { veins, total } = countGeneratedVeins(mineState);
    expect(total).toBeGreaterThan(0);
    // With seed 11415 the original base of 1 yields 79 veins across 80 tiles,
    // and the new base of 2 yields a clearly higher count. 100 sits between
    // them so this fails against the pre-fix code and passes against the fix.
    expect(veins).toBeGreaterThan(100);

    for (const tile of Object.values(mineState.tiles)) {
      const tileVeins = tile.chambers
        .map((point) => point.chamber.name)
        .filter((name) => name.endsWith(' Vein'));
      expect(new Set(tileVeins).size).toBe(tileVeins.length);
    }
  });

  it('produces more veins when the Vein-Finding Bell is in the player inventory', () => {
    const initialState = mineReducer(undefined, { type: '@@INIT' });
    let noBellVeins = 0;
    let bellVeins = 0;

    for (let seed = 1; seed <= 30; seed++) {
      const seeded: PerMineState = {
        tiles: {},
        reached: [],
        lastReached: undefined,
        seed,
      };
      const planted = mineReducer(
        initialState,
        updateMine({ mineId: yinyingMineId, state: seeded }),
      );
      const withoutBell = mineReducer(planted, initFirstTile({ mineId: yinyingMineId }));
      const withBell = mineReducer(
        planted,
        initFirstTile({ mineId: yinyingMineId, hasVeinFindingBell: true }),
      );
      const noBellMine = withoutBell.mines[yinyingMineId] as PerMineState;
      const bellMine = withBell.mines[yinyingMineId] as PerMineState;
      noBellVeins += countGeneratedVeins(noBellMine).veins;
      bellVeins += countGeneratedVeins(bellMine).veins;
    }

    // Each vein type can spawn once per tile, while the bell increases the
    // chance that different vein types appear across a batch of generated tiles.
    expect(bellVeins).toBeGreaterThan(noBellVeins);
  });
});
