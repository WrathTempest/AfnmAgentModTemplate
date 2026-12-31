import { expect, it, vi } from 'vitest';
import type { MineTile } from '../../types/mine';
import { pulsingTower } from '../../data/mine/vaults/pulsingTower';
import { woundVault } from '../../data/mine/vaults/wound';
import type { PerMineState } from '../../types/reduxState';
import mineReducer, { loadLockedChambers, markReached } from './mineSlice';
import { yinyingMineConfig } from '../../data/mine/yinyingMineConfig';
import { selectMineVault, populateMineVault, findMineVaultTile } from '../../util/mineVaults';
import { discoverMineGraph, getMineUniqueSignals } from '../../screens/mine/mineGraph';

vi.mock('../../util/maxRealm', () => ({ buildMaxRealm: 'lifeFlourishing' }));

const addTower = (mine: PerMineState): void => {
  const tower: MineTile = {
    x: -2,
    y: 11,
    chambers: [],
    chamberConnections: [],
    edgeConnections: [],
    edges: { left: [], right: [], top: [], bottom: [] },
  };
  populateMineVault(
    tower,
    {
      ...pulsingTower,
      nodes: pulsingTower.nodes.map((node) => (node.id === 'threshold' ? { ...node, x: 5 } : node)),
    },
    yinyingMineConfig,
  );
  mine.tiles['-2,11'] = tower;
};

it('generates the Wound below the saved Tower and preserves it on subsequent exploration', () => {
  const mine: PerMineState = {
    seed: 19,
    reached: [],
    lastReached: undefined,
    tiles: {
      '-2,13': {
        x: -2,
        y: 13,
        chambers: [
          {
            x: 5,
            y: 7,
            chamber: {
              name: 'Gilded Vault',
              realm: 'lifeFlourishing',
              realmProgress: 'Middle',
            },
          },
        ],
        edges: { left: [], right: [], top: [], bottom: [{ x: 5, y: 8 }] },
        edgeConnections: [{ chamber: '5,7', edge: '5,8', direction: 'bottom' }],
        chamberConnections: [],
      },
    },
  };
  addTower(mine);
  const action = markReached({ mineId: 'yinying', key: '-2,13 5,7' });
  const state = mineReducer({ mines: { yinying: mine } }, action);
  const wound = state.mines.yinying.tiles['-2,14'].chambers.find(
    (point) => point.chamber.name === 'The Wound',
  );
  expect(wound).toBeDefined();
  expect(wound!.x).toBe(4);
  expect(state.mines.yinying.tiles['-2,14'].vaultId).toBe('wound');
  expect(mineReducer(state, action).mines.yinying.tiles['-2,14']).toEqual(
    state.mines.yinying.tiles['-2,14'],
  );
  const reached = mineReducer(
    state,
    markReached({ mineId: 'yinying', key: `-2,14 ${wound!.x},${wound!.y}` }),
  );
  const reloaded = mineReducer(reached, loadLockedChambers({ mineId: 'yinying' }));
  // The Wound keeps its authored layout regardless of the Tower room coordinates.
  expect(reloaded.mines.yinying.reached).toContain('-2,14 4,7.5');
  expect(
    discoverMineGraph(reloaded.mines.yinying, yinyingMineConfig).nodes.find(
      (node) => node.chamber.chamber.name === 'The Wound',
    )?.truePoint.x,
  ).toBe(-14);
  expect(
    reloaded.mines.yinying.tiles['-2,14'].chambers.find((node) => node.chamber.name === 'The Wound')
      ?.x,
  ).toBe(4);
});

it.each([-3, 0, 7])('reserves the Wound below a new Tower in column %i across seeds', (x) => {
  for (let seed = 1; seed <= 20; seed++) {
    const mine: PerMineState = {
      seed,
      reached: [],
      lastReached: undefined,
      tiles: {
        [`${x},10`]: {
          x,
          y: 10,
          chambers: [
            {
              x: 4,
              y: 7,
              chamber: {
                name: 'Unrefined Qi Pool',
                realm: 'pillarCreation',
                realmProgress: 'Middle',
              },
            },
          ],
          edges: { left: [], right: [], top: [], bottom: [{ x: 4, y: 8 }] },
          edgeConnections: [{ chamber: '4,7', edge: '4,8', direction: 'bottom' }],
          chamberConnections: [],
        },
      },
    };
    const state = mineReducer(
      { mines: { yinying: mine } },
      markReached({ mineId: 'yinying', key: `${x},10 4,7` }),
    );
    const result = state.mines.yinying;
    expect(result.tiles[`${x},11`].vaultId).toBe('pulsingTower');
    expect(result.tiles[`${x},14`].vaultId).toBe('wound');
    expect(findMineVaultTile(result, 'wound')?.x).toBe(
      findMineVaultTile(result, 'pulsingTower')?.x,
    );
    expect(result.uniqueChamberPositions).toBeUndefined();
    expect(result.tiles[`${x},11`].chambers).toHaveLength(pulsingTower.nodes.length);
    expect(result.tiles[`${x},14`].chambers).toHaveLength(woundVault.nodes.length);
    expect(getMineUniqueSignals(result, yinyingMineConfig)).toEqual([]);
    expect(selectMineVault(result, yinyingMineConfig, { x: x + 1, y: 11 })?.id).not.toBe(
      'pulsingTower',
    );
    expect(selectMineVault(result, yinyingMineConfig, { x: x + 1, y: 14 })?.id).not.toBe('wound');
    const reloaded = mineReducer(state, loadLockedChambers({ mineId: 'yinying' }));
    expect(reloaded.mines.yinying.tiles).toEqual(result.tiles);
  }
});

it('never rolls the Wound without its Tower or in a neighbouring column', () => {
  const mine: PerMineState = {
    seed: 19,
    reached: [],
    lastReached: undefined,
    tiles: {},
  };
  expect(selectMineVault(mine, yinyingMineConfig, { x: 0, y: 14 })).toBeUndefined();
  addTower(mine);
  expect(selectMineVault(mine, yinyingMineConfig, { x: -1, y: 14 })).toBeUndefined();
  expect(selectMineVault(mine, yinyingMineConfig, { x: -2, y: 14 })?.id).toBe('wound');
});

it('chooses a different Tower column when the Wound tile has already been explored', () => {
  const mine: PerMineState = {
    seed: 19,
    reached: [],
    lastReached: undefined,
    tiles: {
      '0,14': {
        x: 0,
        y: 14,
        chambers: [],
        edges: { left: [], right: [], top: [], bottom: [] },
        edgeConnections: [],
        chamberConnections: [],
      },
    },
  };
  expect(selectMineVault(mine, yinyingMineConfig, { x: 0, y: 11 })?.id).not.toBe('pulsingTower');
  expect(selectMineVault(mine, yinyingMineConfig, { x: 1, y: 11 })?.id).toBe('pulsingTower');
});
