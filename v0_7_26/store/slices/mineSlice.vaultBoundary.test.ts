import { afterEach, describe, expect, test } from 'vitest';
import { mineConfigs } from '../../data/mine/mineConfigs';
import { yinyingMineConfig } from '../../data/mine/yinyingMineConfig';
import type { MineChamber, MineTile } from '../../types/mine';
import type { MineConfig, MineVault } from '../../types/mineConfig';
import type { PerMineState } from '../../types/reduxState';
import mineReducer, { markReached, updateMine } from './mineSlice';

const outsideChamber: MineChamber = {
  kind: 'event',
  name: 'Outside',
  icon: '',
  description: '',
  rarity: 'mundane',
  condition: '1',
  event: [],
};
const vault: MineVault = {
  id: 'singleBoundaryVault',
  name: 'Single Boundary Vault',
  background: '',
  entryNode: 'entry',
  nodes: [{ id: 'entry', x: 4, y: 1, chamber: outsideChamber }],
  connections: [],
  spawn: {
    strata: [{ realm: 'meridianOpening', progress: 'Late' }],
    chance: 1,
    bounds: { minX: 0, maxX: 0, minY: 1, maxY: 1 },
  },
};
const config: MineConfig = {
  ...yinyingMineConfig,
  id: 'vaultBoundaryTest',
  depthStrata: Array.from({ length: 5 }, () => ({
    realm: 'meridianOpening',
    progress: 'Late',
  })),
  vaults: [vault],
};

const outsideTile = (
  x: number,
  y: number,
  direction: keyof MineTile['edges'],
  edge: { x: number; y: number },
): MineTile => ({
  x,
  y,
  chambers: [
    {
      x: 4,
      y: 4,
      chamber: { name: 'Outside', realm: 'meridianOpening', realmProgress: 'Late' },
    },
  ],
  chamberConnections: [],
  edgeConnections: [{ chamber: '4,4', edge: `${edge.x},${edge.y}`, direction }],
  edges: { left: [], right: [], top: [], bottom: [], [direction]: [edge] },
});

afterEach(() => {
  delete mineConfigs[config.id];
});

describe('vault boundary connections', () => {
  test('connects its entry node to only one outside chamber when all neighboring tiles exist', () => {
    mineConfigs[config.id] = config;
    const mine: PerMineState = {
      tiles: {
        '0,0': outsideTile(0, 0, 'bottom', { x: 4, y: 8 }),
        '0,2': outsideTile(0, 2, 'top', { x: 4, y: 0 }),
        '-1,1': outsideTile(-1, 1, 'right', { x: 8, y: 4 }),
        '1,1': outsideTile(1, 1, 'left', { x: 0, y: 4 }),
      },
      reached: ['0,0 4,4'],
      lastReached: '0,0 4,4',
      seed: 19,
    };

    let state = mineReducer(undefined, updateMine({ mineId: config.id, state: mine }));
    state = mineReducer(state, markReached({ mineId: config.id, key: '0,0 4,4' }));

    expect(state.mines[config.id].tiles['0,1'].edgeConnections).toEqual([
      { chamber: '4,1', edge: '4,-1', direction: 'top' },
    ]);
  });
});
