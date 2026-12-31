import { afterEach, describe, expect, test } from 'vitest';
import { mineConfigs } from '../../data/mine/mineConfigs';
import { yinyingMineConfig } from '../../data/mine/yinyingMineConfig';
import type { MineChamber, MineTile } from '../../types/mine';
import type { MineConfig, MineVault } from '../../types/mineConfig';
import type { PerMineState } from '../../types/reduxState';
import mineReducer, { markReached, updateMine } from './mineSlice';

const chamber: MineChamber = {
  kind: 'event',
  name: 'Outside',
  icon: '',
  description: '',
  rarity: 'mundane',
  condition: '1',
  event: [],
};
const vault: MineVault = {
  id: 'multipleEntrancesVault',
  name: 'Multiple Entrances Vault',
  background: '',
  entryNode: 'entry',
  entrances: { top: 'entry', right: 'side' },
  nodes: [
    { id: 'entry', x: 4, y: 1, chamber },
    { id: 'side', x: 7, y: 4, chamber: { ...chamber, name: 'Side' } },
  ],
  connections: [{ src: 'entry', dst: 'side' }],
  spawn: {
    strata: [{ realm: 'meridianOpening', progress: 'Late' }],
    chance: 1,
    bounds: { minX: 0, maxX: 0, minY: 1, maxY: 1 },
  },
};
const config: MineConfig = {
  ...yinyingMineConfig,
  id: 'vaultEntrancesTest',
  depthStrata: Array.from({ length: 5 }, () => ({
    realm: 'meridianOpening',
    progress: 'Late',
  })),
  vaults: [vault],
};

const neighborTile = (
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

describe('vault entrances', () => {
  test('creates one boundary connection for each configured entrance direction', () => {
    mineConfigs[config.id] = config;
    const mine: PerMineState = {
      tiles: {
        '0,0': neighborTile(0, 0, 'bottom', { x: 4, y: 8 }),
        '1,1': neighborTile(1, 1, 'left', { x: 0, y: 4 }),
      },
      reached: ['0,0 4,4'],
      lastReached: '0,0 4,4',
      seed: 19,
    };

    let state = mineReducer(undefined, updateMine({ mineId: config.id, state: mine }));
    state = mineReducer(state, markReached({ mineId: config.id, key: '0,0 4,4' }));

    expect(state.mines[config.id].tiles['0,1'].edgeConnections).toEqual([
      { chamber: '7,4', edge: '9,4', direction: 'right' },
      { chamber: '4,1', edge: '4,-1', direction: 'top' },
    ]);
  });
});
