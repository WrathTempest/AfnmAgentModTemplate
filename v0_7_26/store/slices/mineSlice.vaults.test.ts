import { afterEach, describe, expect, test } from 'vitest';
import { mineConfigs } from '../../data/mine/mineConfigs';
import { yinyingMineConfig } from '../../data/mine/yinyingMineConfig';
import { goldwalkerStronghold } from '../../data/mine/vaults/goldwalkerStronghold';
import type { MineChamber, MineTile } from '../../types/mine';
import { getMineChamber, type MineConfig, type MineVault } from '../../types/mineConfig';
import type { PerMineState } from '../../types/reduxState';
import { populateMineVault, selectMineVault, refreshMineVaultLayout } from '../../util/mineVaults';
import mineReducer, {
  initFirstTile,
  loadLockedChambers,
  markReached,
  updateMine,
} from './mineSlice';

const chamber: MineChamber = {
  kind: 'event',
  name: 'Guard',
  icon: '',
  description: '',
  rarity: 'mundane',
  condition: '1',
  event: [],
};
const vault: MineVault = {
  id: 'testVault',
  name: 'Test Vault',
  background: 'vault.png',
  entryNode: 'entry',
  nodes: [
    { id: 'entry', x: 4, y: 1, chamber },
    { id: 'guard', x: 1, y: 3, chamber },
    { id: 'boss', x: 4, y: 4, size: 1.6, chamber: { ...chamber, name: 'Boss' } },
  ],
  connections: [
    { src: 'entry', dst: 'guard' },
    { src: 'guard', dst: 'boss' },
  ],
  spawn: {
    strata: [{ realm: 'meridianOpening', progress: 'Late' }],
    chance: 1,
    bounds: { minY: 1 },
  },
};
const config: MineConfig = {
  ...yinyingMineConfig,
  id: 'vaultTest',
  chambers: { meridianOpening: { Late: [chamber] } },
  depthStrata: Array.from({ length: 5 }, () => ({ realm: 'meridianOpening', progress: 'Late' })),
  vaults: [vault],
};
const emptyMine = (): PerMineState => ({
  tiles: {},
  reached: [],
  lastReached: undefined,
  seed: 19,
});
const emptyTile = (x = 0, y = 1): MineTile => ({
  x,
  y,
  chambers: [],
  chamberConnections: [],
  edgeConnections: [],
  edges: { left: [], right: [], top: [], bottom: [] },
});
const withVault = (definition: MineVault): MineConfig => ({ ...config, vaults: [definition] });

afterEach(() => {
  delete mineConfigs[config.id];
});

describe('mine vault spawning', () => {
  test('honours strata, inclusive tile bounds, zero chance, and the entrance exclusion', () => {
    const definition: MineVault = {
      ...vault,
      spawn: { ...vault.spawn, bounds: { minX: -2, maxX: 2, minY: 1, maxY: 2 } },
    };
    expect(selectMineVault(emptyMine(), withVault(definition), { x: -2, y: 1 })).toBe(definition);
    expect(selectMineVault(emptyMine(), withVault(definition), { x: 2, y: 2 })).toBe(definition);
    for (const point of [
      { x: -3, y: 1 },
      { x: 3, y: 1 },
      { x: 0, y: 0 },
      { x: 0, y: 3 },
    ]) {
      expect(selectMineVault(emptyMine(), withVault(definition), point)).toBeUndefined();
    }
    expect(
      selectMineVault(emptyMine(), withVault({ ...vault, spawn: { ...vault.spawn, chance: 0 } }), {
        x: 0,
        y: 1,
      }),
    ).toBeUndefined();
    expect(
      selectMineVault(
        emptyMine(),
        { ...config, depthStrata: [{ realm: 'bodyForging', progress: 'Early' }] },
        { x: 1, y: 0 },
      ),
    ).toBeUndefined();
    expect(selectMineVault(emptyMine(), config, { x: 0, y: 5 })).toBeUndefined();
  });

  test('uses seeded rarity draws without always succeeding or always failing', () => {
    const rare = withVault({ ...vault, spawn: { ...vault.spawn, chance: 0.1 } });
    const roll = () =>
      Array.from({ length: 200 }, (_, x) =>
        Boolean(selectMineVault(emptyMine(), rare, { x, y: 1 })),
      );
    const first = roll();
    expect(roll()).toEqual(first);
    expect(first.filter(Boolean).length).toBeGreaterThan(0);
    expect(first.filter(Boolean).length).toBeLessThan(60);
  });

  test('defaults to once per saved mine and supports limited and unlimited spaced copies', () => {
    const mine = emptyMine();
    const placed = emptyTile();
    populateMineVault(placed, vault, config);
    mine.tiles['0,1'] = placed;
    expect(selectMineVault(mine, config, { x: 2, y: 1 })).toBeUndefined();
    for (const maxSpawns of [2, null]) {
      const repeatable = withVault({
        ...vault,
        spawn: { ...vault.spawn, maxSpawns, minSpacing: 3 },
      });
      expect(selectMineVault(mine, repeatable, { x: 2, y: 1 })).toBeUndefined();
      expect(selectMineVault(mine, repeatable, { x: 3, y: 1 })?.id).toBe(vault.id);
    }
    expect(
      selectMineVault(mine, withVault({ ...vault, spawn: { ...vault.spawn, maxSpawns: 0 } }), {
        x: 3,
        y: 1,
      }),
    ).toBeUndefined();
  });

  test('rejects disconnected graphs, duplicate positions, and invalid entrances', () => {
    expect(() => populateMineVault(emptyTile(), { ...vault, connections: [] }, config)).toThrow(
      'Disconnected',
    );
    expect(() =>
      populateMineVault(emptyTile(), { ...vault, entryNode: 'missing' }, config),
    ).toThrow('Invalid');
    expect(() =>
      populateMineVault(
        emptyTile(),
        { ...vault, nodes: [...vault.nodes, { ...vault.nodes[0], id: 'duplicate' }] },
        config,
      ),
    ).toThrow('Invalid');
  });
});

describe('vault generation and saves', () => {
  test('keeps the authored network, connects one outside passage to its entrance, and survives reloads', () => {
    mineConfigs[config.id] = config;
    let state = mineReducer(undefined, updateMine({ mineId: config.id, state: emptyMine() }));
    state = mineReducer(state, initFirstTile({ mineId: config.id }));
    expect(state.mines[config.id].tiles['0,0'].vaultId).toBeUndefined();
    const exit = state.mines[config.id].tiles['0,0'].edgeConnections.find(
      (edge) => edge.direction === 'bottom',
    );
    expect(exit).toBeDefined();
    state = mineReducer(state, markReached({ mineId: config.id, key: `0,0 ${exit!.chamber}` }));
    const tile = state.mines[config.id].tiles['0,1'];
    expect(tile.vaultId).toBe(vault.id);
    expect(tile.chamberConnections).toEqual([
      { src: '4,1', dst: '1,3' },
      { src: '1,3', dst: '4,4' },
    ]);
    expect(tile.edgeConnections.every((edge) => edge.chamber === '4,1')).toBe(true);
    expect(tile.chambers.map((point) => getMineChamber(config, point.chamber)?.name)).toEqual([
      'Guard',
      'Guard',
      'Boss',
    ]);
    expect(tile.chambers[2].size).toBe(1.6);

    state = mineReducer(state, markReached({ mineId: config.id, key: '0,1 4,1' }));
    // The vault's only outside passage leads back to the tile it was entered from.
    expect(state.mines[config.id].tiles['0,2']).toBeUndefined();
    expect(Object.values(state.mines[config.id].tiles).filter((t) => t.vaultId).length).toBe(1);
    const restored: PerMineState = structuredClone(state.mines[config.id]);
    state = mineReducer(undefined, updateMine({ mineId: config.id, state: restored }));
    state = mineReducer(state, loadLockedChambers({ mineId: config.id }));
    expect(state.mines[config.id].tiles['0,1']).toEqual(tile);
    expect(state.mines[config.id].reached).toContain('0,1 4,1');
    expect(selectMineVault(state.mines[config.id], config, { x: 4, y: 1 })).toBeUndefined();
  });

  test('refreshes a saved vault by node ID without losing cleared encounters or its outside entrance', () => {
    const tile = emptyTile(0, 2);
    populateMineVault(tile, goldwalkerStronghold, yinyingMineConfig);
    const oldGate = tile.chambers.find((node) => node.chamber.vaultNodeId === 'gate');
    const oldBoss = tile.chambers.find((node) => node.chamber.vaultNodeId === 'castellan');
    if (!oldGate || !oldBoss) throw new Error('Missing vault nodes');
    oldGate.x = 4;
    oldGate.y = 0.5;
    oldBoss.x = 4;
    oldBoss.y = 4;
    tile.edgeConnections = [{ chamber: '4,0.5', edge: '4,0', direction: 'top' }];
    tile.chamberConnections = [{ src: '4,0.5', dst: '4,4' }];
    const mine: PerMineState = {
      tiles: { '0,2': tile },
      reached: ['0,0 4,0', '0,2 4,0.5', '0,2 4,4'],
      lastReached: '0,2 4,4',
    };
    refreshMineVaultLayout(mine, tile, goldwalkerStronghold, yinyingMineConfig);
    expect(mine.reached).toEqual(['0,0 4,0', '0,2 1.12,1.3', '0,2 4.18,4.54']);
    expect(mine.lastReached).toBe('0,2 4.18,4.54');
    expect(tile.edgeConnections).toEqual([{ chamber: '1.12,1.3', edge: '4,0', direction: 'top' }]);
    expect(tile.chamberConnections).toHaveLength(3);
    const restored = structuredClone(mine);
    refreshMineVaultLayout(mine, tile, goldwalkerStronghold, yinyingMineConfig);
    expect(mine).toEqual(restored);
  });

  test('removes retired vault nodes without transferring their completion to a replacement at the same position', () => {
    const tile = emptyTile(0, 2);
    const oldVault: MineVault = {
      ...goldwalkerStronghold,
      nodes: [
        ...goldwalkerStronghold.nodes.map((node) =>
          node.id === 'innerGate' ? { ...node, x: 4.81, y: 6.7 } : node,
        ),
        { id: 'southwest', x: 0.97, y: 6.34, chamber },
      ],
      connections: [...goldwalkerStronghold.connections, { src: 'northeast', dst: 'southwest' }],
    };
    populateMineVault(tile, oldVault, yinyingMineConfig);
    tile.edgeConnections = [{ chamber: '1.12,1.3', edge: '4,0', direction: 'top' }];
    const mine: PerMineState = {
      tiles: { '0,2': tile },
      reached: ['0,0 4,0', '0,2 1.12,1.3', '0,2 6.64,2.86', '0,2 0.97,6.34'],
      lastReached: '0,2 0.97,6.34',
    };
    refreshMineVaultLayout(mine, tile, goldwalkerStronghold, yinyingMineConfig);
    expect(tile.chambers).toHaveLength(4);
    expect(mine.reached).toEqual(['0,0 4,0', '0,2 1.12,1.3', '0,2 6.64,2.86']);
    expect(mine.lastReached).toBe('0,2 1.12,1.3');
    expect(tile.edgeConnections[0].chamber).toBe('1.12,1.3');
    const restored = structuredClone(mine);
    refreshMineVaultLayout(mine, tile, goldwalkerStronghold, yinyingMineConfig);
    expect(mine).toEqual(restored);
  });

  test('Goldwalker stronghold is MO Late, connected, and its central boss has one guarded approach', () => {
    expect(goldwalkerStronghold.spawn.strata).toEqual([
      { realm: 'meridianOpening', progress: 'Late' },
    ]);
    const tile = emptyTile(0, 2);
    populateMineVault(tile, goldwalkerStronghold, yinyingMineConfig);
    expect(tile.chambers.length).toBe(4);
    const boss = goldwalkerStronghold.nodes.find((node) => node.id === 'castellan');
    expect(boss).toMatchObject({ x: 4.18, y: 4.54, size: 1.6 });
    expect(
      goldwalkerStronghold.connections.filter(
        (edge) => edge.src === 'castellan' || edge.dst === 'castellan',
      ),
    ).toMatchObject([{ src: 'innerGate', dst: 'castellan' }]);
    const route = ['gate', 'northeast', 'innerGate', 'castellan'];
    expect(
      goldwalkerStronghold.connections.map(({ src, dst }) => ({ src, dst })),
    ).toEqual(
      route.slice(1).map((dst, index) => ({ src: route[index], dst })),
    );
    expect(new Set(route)).toEqual(new Set(goldwalkerStronghold.nodes.map((node) => node.id)));
    for (const node of goldwalkerStronghold.nodes) {
      expect(node.chamber.kind).toBe('event');
      if (node.chamber.kind !== 'event') continue;
      const combat = node.chamber.event.find((step) => step.kind === 'combat');
      expect(combat?.enemies[0].realmProgress).toBe('Late');
      expect(['veryhard', 'veryhard+', 'veryhard++']).toContain(combat?.enemies[0].difficulty);
      expect(combat?.defeat.at(-1)).toEqual({ kind: 'exit' });
    }
  });
});
