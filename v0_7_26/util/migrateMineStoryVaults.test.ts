import { describe, expect, it } from 'vitest';
import type { MineTile } from '../types/mine';
import type { PerMineState } from '../types/reduxState';
import { yinyingMineConfig } from '../data/mine/yinyingMineConfig';
import { pulsingTower } from '../data/mine/vaults/pulsingTower';
import { woundVault } from '../data/mine/vaults/wound';
import {
  minePillarCompleted,
  minePillarDiscovered,
  theWoundFound,
} from '../data/quests/shadowsBeneath';
import { ruGongShardFound } from '../data/quests/questFlags';
import { getMineChamber, getMineStratumAt } from '../types/mineConfig';
import { discoverMineGraph } from '../screens/mine/mineGraph';
import mineReducer, { loadLockedChambers } from '../store/slices/mineSlice';
import { populateMineVault } from './mineVaults';
import { migrateMineStoryVaults } from './migrateMineStoryVaults';
import { rootReducer } from '../store';
import { migrateVersion } from './versionMigrator';

const tile = (x: number, y: number, story?: string): MineTile => {
  const tier = getMineStratumAt(yinyingMineConfig, y * 9)!;
  const ordinary = yinyingMineConfig.chambers[tier.realm]![tier.progress]!.find(
    (node) => !node.isUnique,
  )!;
  return {
    x,
    y,
    chambers: [
      {
        x: 5,
        y: 2,
        chamber: {
          name: story ?? ordinary.name,
          realm: tier.realm,
          realmProgress: tier.progress,
        },
      },
      {
        x: 4,
        y: 1,
        chamber: {
          name: ordinary.name,
          realm: tier.realm,
          realmProgress: tier.progress,
        },
      },
    ],
    chamberConnections: [{ src: '5,2', dst: '4,1' }],
    edges: {
      left: [{ x: 0, y: 2 }],
      right: [{ x: 8, y: 2 }],
      top: [{ x: 4, y: 0 }],
      bottom: [{ x: 4, y: 8 }],
    },
    edgeConnections: [
      { chamber: '5,2', edge: '0,2', direction: 'left' },
      { chamber: '4,1', edge: '8,2', direction: 'right' },
      { chamber: '5,2', edge: '4,0', direction: 'top' },
      { chamber: '4,1', edge: '4,8', direction: 'bottom' },
    ],
  };
};

const legacyStoryMine = (): PerMineState => ({
  seed: 123,
  reached: ['-2,11 4,1', '-2,14 4,1'],
  lastReached: '-2,11 4,1',
  tiles: {
    '-2,11': tile(-2, 11, 'Pulsing Tower'),
    '-1,14': tile(-1, 14, 'The Wound'),
    '-2,14': tile(-2, 14),
    '-2,13': tile(-2, 13),
  },
  placedUniqueChambers: ['Pulsing Tower', 'The Wound'],
  uniqueChamberPositions: {
    'Pulsing Tower': { x: -13, y: 101 },
    'The Wound': { x: -4, y: 128 },
  },
  extractors: {
    '-2,11 4,1': { ore: 'saved ore', ratePerMonth: 3, accumulated: 42 },
  },
});

const migrate = (mine: PerMineState) => migrateMineStoryVaults(mine, yinyingMineConfig);

describe('legacy mine story vault migration', () => {
  it('runs during save loading even when the version has not changed, without granting rewards', async () => {
    const state = structuredClone(rootReducer(undefined, { type: '@@INIT' }));
    state.version.version = '0.7.20';
    state.player.player.realm = 'lifeFlourishing';
    state.mine.mines.yinying = legacyStoryMine();
    state.gameData.flags = { [minePillarCompleted]: 1, [ruGongShardFound]: 1 };
    const inventory = structuredClone(state.inventory.items);
    const migrated = await migrateVersion(state, '0.7.20');
    expect(migrated?.mine.mines.yinying.tiles['-2,11'].vaultId).toBe('pulsingTower');
    expect(migrated?.mine.mines.yinying.tiles['-2,14'].vaultId).toBe('wound');
    expect(migrated?.inventory.items).toEqual(inventory);
    expect(migrated?.gameData.flags).toMatchObject(state.gameData.flags);
    expect(migrated?.mine.mines.yinying.reached).toEqual([]);
    const reloaded = await migrateVersion(migrated!, '0.7.20');
    expect(reloaded?.mine.mines.yinying.reached).toEqual([]);
    expect(state.mine.mines.yinying.tiles['-2,11'].vaultId).toBeUndefined();
  });
  it('replaces both encounters and aligns the Wound despite an occupied destination', () => {
    const mine = legacyStoryMine();
    const untouched = structuredClone(mine.tiles['-2,13']);
    const originalEdges = structuredClone(mine.tiles['-2,11'].edges);
    expect(migrate(mine)).toBe(true);
    expect(mine.tiles['-2,11'].vaultId).toBe('pulsingTower');
    expect(mine.tiles['-2,14'].vaultId).toBe('wound');
    expect(mine.uniqueChamberPositions?.['The Wound'].x).toBe(
      mine.uniqueChamberPositions?.['Pulsing Tower'].x,
    );
    expect(mine.tiles['-2,13']).toEqual(untouched);
    expect(mine.tiles['-2,11'].edges).toEqual(originalEdges);
    expect(
      Object.values(mine.tiles)
        .flatMap((t) => t.chambers)
        .filter((node) => node.chamber.name === 'The Wound'),
    ).toHaveLength(1);
    expect(mine.tiles['-1,14'].chambers[0].chamber.name).not.toBe('The Wound');
    for (const key of ['-2,11', '-2,14']) {
      const vault = key === '-2,11' ? pulsingTower : woundVault;
      expect(mine.tiles[key].chambers).toHaveLength(vault.nodes.length);
      expect(mine.tiles[key].chamberConnections).toHaveLength(vault.connections.length);
      expect(
        mine.tiles[key].chambers.every((node) => node.chamber.vaultId === mine.tiles[key].vaultId),
      ).toBe(true);
    }
    expect(mine.reached).not.toContain('-2,11 4,1');
    expect(mine.lastReached).toBe('-2,11 4,7.5');
    expect(mine.extractors).toEqual({});
    expect(mine.reached).not.toContain('-2,14 4,1');
    for (const t of Object.values(mine.tiles)) {
      const keys = new Set(t.chambers.map((node) => `${node.x},${node.y}`));
      expect(keys.size).toBe(t.chambers.length);
      for (const edge of t.chamberConnections) {
        expect(keys.has(edge.src)).toBe(true);
        expect(keys.has(edge.dst)).toBe(true);
      }
      for (const edge of t.edgeConnections) expect(keys.has(edge.chamber)).toBe(true);
      for (const node of t.chambers)
        expect(getMineChamber(yinyingMineConfig, node.chamber)).toBeDefined();
    }
    const snapshot = structuredClone(mine);
    expect(migrate(mine)).toBe(false);
    expect(mine).toEqual(snapshot);
    const reloaded = mineReducer(
      { mines: { yinying: mine } },
      loadLockedChambers({ mineId: 'yinying' }),
    );
    expect(reloaded.mines.yinying).toEqual(snapshot);
  });

  it('leaves replacement vaults unexplored despite completed legacy encounters', () => {
    const mine = legacyStoryMine();
    mine.reached.push('-2,11 5,2', '-1,14 5,2');
    mine.lastReached = '-1,14 5,2';
    migrate(mine);
    for (const t of Object.values(mine.tiles).filter((t) => t.vaultId)) {
      for (const node of t.chambers.filter((node) => node.chamber.vaultId)) {
        expect(mine.reached).not.toContain(`${t.x},${t.y} ${node.x},${node.y}`);
      }
    }
    expect(mine.lastReached).toBe('-2,14 4,0.7');
    const snapshot = structuredClone(mine);
    expect(migrate(mine)).toBe(false);
    expect(mine).toEqual(snapshot);
    const graph = discoverMineGraph(mine, yinyingMineConfig);
    expect(graph.nodes.find((node) => node.chamber.chamber.name === 'The Wound')).toBeUndefined();
  });

  it('does not complete rewards or challenges from discovery flags alone', () => {
    const mine = legacyStoryMine();
    const flags = { [minePillarDiscovered]: 1, [theWoundFound]: 1 };
    migrate(mine);
    expect(flags).toEqual({ [minePillarDiscovered]: 1, [theWoundFound]: 1 });
    for (const t of Object.values(mine.tiles)) {
      for (const node of t.chambers.filter((node) => node.chamber.vaultId)) {
        expect(mine.reached).not.toContain(`${t.x},${t.y} ${node.x},${node.y}`);
      }
    }
  });

  it('reserves an undiscovered Wound and copies existing neighbour boundaries', () => {
    const mine = legacyStoryMine();
    delete mine.tiles['-1,14'];
    delete mine.tiles['-2,14'];
    delete mine.uniqueChamberPositions?.['The Wound'];
    mine.placedUniqueChambers = ['Pulsing Tower'];
    migrate(mine);
    expect(mine.tiles['-2,14'].vaultId).toBe('wound');
    expect(mine.tiles['-2,14'].edges.top).toEqual([{ x: 4, y: -1 }]);
    expect(
      mine.tiles['-2,14'].edgeConnections.find((edge) => edge.direction === 'top')?.chamber,
    ).toBe('4,0.7');
  });

  it('recovers an old Wound even if the Tower location was not recorded', () => {
    const mine = legacyStoryMine();
    delete mine.tiles['-2,11'];
    delete mine.uniqueChamberPositions;
    migrate(mine);
    expect(mine.tiles['-1,11'].vaultId).toBe('pulsingTower');
    expect(mine.tiles['-1,14'].vaultId).toBe('wound');
    expect(mine.uniqueChamberPositions).toMatchObject({
      'The Wound': { x: -5 },
    });
  });

  it('restores authored Wound coordinates from saves made with node alignment', () => {
    const mine = legacyStoryMine();
    delete mine.tiles['-1,14'];
    populateMineVault(
      mine.tiles['-2,14'],
      {
        ...woundVault,
        nodes: woundVault.nodes.map((node) => (node.id === 'heart' ? { ...node, x: 5 } : node)),
      },
      yinyingMineConfig,
    );
    mine.reached.push('-2,14 5,7.5');
    mine.lastReached = '-2,14 5,7.5';
    migrate(mine);
    expect(mine.reached).toContain('-2,14 4,7.5');
    expect(mine.lastReached).toBe('-2,14 4,7.5');
    expect(mine.uniqueChamberPositions?.['The Wound'].x).toBe(-14);
    expect(migrate(mine)).toBe(false);
  });

  it('repairs already-migrated mixed layouts while preserving authored progress', () => {
    const mine = legacyStoryMine();
    migrate(mine);
    const vault = mine.tiles['-2,11'];
    const ordinary = tile(-2, 11).chambers[1];
    ordinary.x = 4.125;
    vault.chambers.push(ordinary);
    vault.chamberConnections.push({ src: '4,1', dst: '4.125,1' });
    vault.edgeConnections[0].chamber = '4.125,1';
    mine.reached.push('-2,11 4.125,1', '-2,11 4,1');
    mine.lastReached = '-2,11 4.125,1';
    mine.extractors = {
      ...mine.extractors,
      '-2,11 4.125,1': { ore: 'second ore', ratePerMonth: 2, accumulated: 17 },
    };
    const flags = { [minePillarCompleted]: 1 };
    expect(migrate(mine)).toBe(true);
    expect(mine.tiles['-2,11'].chambers).toHaveLength(pulsingTower.nodes.length);
    expect(mine.tiles['-2,11'].chamberConnections).toHaveLength(pulsingTower.connections.length);
    expect(mine.tiles['-2,11'].edgeConnections.every((edge) => edge.chamber === '4,7.5')).toBe(
      true,
    );
    expect(mine.reached).toContain('-2,11 4,1');
    expect(mine.reached).not.toContain('-2,11 4.125,1');
    expect(mine.lastReached).toBe('-2,11 4,7.5');
    expect(mine.extractors).toEqual({});
    expect(flags).toMatchObject({ [minePillarCompleted]: 1 });
    const snapshot = structuredClone(mine);
    expect(migrate(mine)).toBe(false);
    expect(mine).toEqual(snapshot);
  });

  it('keeps partial tower victories without skipping the new upper challenges', () => {
    const mine = legacyStoryMine();
    const flags: Record<string, number> = {};
    migrate(mine);
    const tower = mine.tiles['-2,11'];
    tower.chambers = tower.chambers.filter(
      (node) => !['current', 'upper'].includes(node.chamber.vaultNodeId ?? ''),
    );
    const lower = tower.chambers.find((node) => node.chamber.vaultNodeId === 'script')!;
    lower.y = 5.5;
    mine.reached = ['-2,11 4,7.5', '-2,11 2,5.5', '-2,11 1.7,2.4'];
    expect(migrate(mine)).toBe(true);
    expect(flags[minePillarCompleted]).toBeUndefined();
    expect(mine.reached).toContain('-2,11 2,6');
    expect(mine.reached).not.toContain('-2,11 2.7,4.4');
    expect(mine.reached).not.toContain('-2,11 5.5,3.5');
    expect(mine.tiles['-2,11'].chambers).toHaveLength(pulsingTower.nodes.length);
    expect(migrate(mine)).toBe(false);
  });

  it('does nothing to saves that have never generated either encounter', () => {
    const mine: PerMineState = {
      tiles: {},
      reached: [],
      lastReached: undefined,
    };
    expect(migrate(mine)).toBe(false);
    expect(mine.tiles).toEqual({});
  });

  it.each([false, true])('preserves Wound entry combat completion: %s', (wonFight) => {
    const mine = legacyStoryMine();
    migrate(mine);
    const saved = mine.tiles['-2,14'];
    const entrance = saved.chambers.find((node) => node.chamber.vaultNodeId === 'drowned')!;
    saved.chambers.push({
      x: 4,
      y: 0.7,
      chamber: { ...entrance.chamber, vaultNodeId: 'rim' },
    });
    entrance.x = 2;
    entrance.y = 2.7;
    mine.reached = ['-2,14 4,0.7', ...(wonFight ? ['-2,14 2,2.7'] : [])];
    expect(migrate(mine)).toBe(true);
    expect(mine.reached.includes('-2,14 4,0.7')).toBe(wonFight);
    expect(mine.reached).not.toContain('-2,14 2,2.7');
    expect(saved.chambers).toHaveLength(woundVault.nodes.length);
    expect(migrate(mine)).toBe(false);
  });
});
