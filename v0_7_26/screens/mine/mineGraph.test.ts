import { describe, expect, it } from 'vitest';
import type { MineChamber, MineTile } from '../../types/mine';
import type { MineConfig, MineVault } from '../../types/mineConfig';
import type { PerMineState } from '../../types/reduxState';
import { discoverMineGraph, getMineUniqueSignals } from './mineGraph';

const room: MineChamber = {
  name: 'Room',
  kind: 'event',
  icon: '',
  description: '',
  condition: '1',
  rarity: 'mundane',
  event: [],
};
const vein: MineChamber = {
  name: 'Vein',
  kind: 'vein',
  icon: '',
  description: '',
  condition: '1',
  rarity: 'mundane',
  ore: 'Iron',
  oreRarity: 'mundane',
};
const config: Pick<MineConfig, 'chambers' | 'vaults'> = {
  chambers: { meridianOpening: { Early: [room, vein] } },
};
const tile = (x = 0): MineTile => ({
  x,
  y: 0,
  chambers: [],
  chamberConnections: [],
  edgeConnections: [],
  edges: { left: [], right: [], top: [], bottom: [] },
});
const addChamber = (target: MineTile, x: number, name: string) => {
  target.chambers.push({
    x,
    y: 0,
    chamber: { name, realm: 'meridianOpening', realmProgress: 'Early' },
  });
};

describe('canvas mine discovery', () => {
  it('signals unreached unique chambers without revealing their nodes or changing the save', () => {
    const hidden = tile(-2);
    hidden.y = 14;
    addChamber(hidden, 5, 'The Wound');
    addChamber(hidden, 6, 'Room');
    const mine: PerMineState = { tiles: { '-2,14': hidden }, reached: [], lastReached: undefined };
    const saved = structuredClone(mine);
    const definitions = {
      chambers: {
        meridianOpening: { Early: [room, { ...room, name: 'The Wound', isUnique: true }] },
      },
    };
    expect(discoverMineGraph(mine, definitions).nodes).toEqual([]);
    expect(getMineUniqueSignals(mine, definitions)).toEqual([{ x: -13, y: 126 }]);
    expect(getMineUniqueSignals(mine, undefined)).toEqual([]);
    expect(mine).toEqual(saved);
  });

  it('reveals through uncompleted veins but stops at the next ordinary chamber', () => {
    const first = tile();
    addChamber(first, 0, 'Room');
    addChamber(first, 1, 'Vein');
    addChamber(first, 2, 'Room');
    addChamber(first, 3, 'Room');
    first.chamberConnections = [
      { src: '0,0', dst: '1,0' },
      { src: '1,0', dst: '2,0' },
      { src: '2,0', dst: '3,0' },
    ];
    const mine: PerMineState = {
      tiles: { '0,0': first },
      reached: ['0,0 0,0'],
      lastReached: undefined,
    };
    const saved = structuredClone(mine);
    const graph = discoverMineGraph(mine, config);
    expect(graph.nodes.map((node) => node.key)).toEqual(['0,0 0,0', '0,0 1,0', '0,0 2,0']);
    expect(graph.connections).toHaveLength(2);
    expect(mine).toEqual(saved);
  });

  it('retains cross-tile authored vault connections and enlarged encounter positions', () => {
    const first = tile(),
      second = tile(1);
    addChamber(first, 7, 'Room');
    addChamber(second, 0, 'Room');
    first.edges.right = [{ x: 8, y: 0 }];
    second.edges.left = [{ x: 0, y: 0 }];
    first.edgeConnections = [{ chamber: '7,0', edge: '8,0', direction: 'right' }];
    second.edgeConnections = [{ chamber: '0,0', edge: '0,0', direction: 'left' }];
    second.vaultId = 'vault';
    second.chambers[0].size = 1.6;
    second.chambers[0].chamber.vaultId = 'vault';
    second.chambers[0].chamber.vaultNodeId = 'entry';
    const mine: PerMineState = {
      tiles: { '0,0': first, '1,0': second },
      reached: ['0,0 7,0'],
      lastReached: undefined,
    };
    const graph = discoverMineGraph(mine, config);
    expect(graph.connections).toEqual([
      { src: { x: 7, y: 0 }, srcKey: '0,0 7,0', dst: { x: 9, y: 0 }, dstKey: '1,0 0,0' },
    ]);
    expect(graph.nodes[1]).toMatchObject({
      key: '1,0 0,0',
      truePoint: { x: 9, y: 0 },
      chamber: { size: 1.6, chamber: { vaultId: 'vault', vaultNodeId: 'entry' } },
    });
  });

  it('does not reveal through unavailable rooms or stale reached keys', () => {
    const first = tile();
    addChamber(first, 0, 'Room');
    addChamber(first, 1, 'locked');
    addChamber(first, 2, 'Room');
    first.chamberConnections = [
      { src: '0,0', dst: '1,0' },
      { src: '1,0', dst: '2,0' },
    ];
    const graph = discoverMineGraph(
      { tiles: { '0,0': first }, reached: ['0,0 0,0', '9,9 9,9'] },
      config,
    );
    expect(graph.nodes.map((node) => node.key)).toEqual(['0,0 0,0', '0,0 1,0']);
    expect(graph.connections).toHaveLength(1);
  });

  it('does not join mismatched tile entrances and deduplicates undirected links', () => {
    const first = tile(),
      second = tile(1);
    addChamber(first, 0, 'Room');
    addChamber(first, 1, 'Room');
    addChamber(second, 0, 'Room');
    first.chamberConnections = [
      { src: '0,0', dst: '1,0' },
      { src: '1,0', dst: '0,0' },
    ];
    first.edges.right = [{ x: 8, y: 0 }];
    second.edges.left = [{ x: 0, y: 0 }];
    first.edgeConnections = [{ chamber: '1,0', edge: '8,0', direction: 'right' }];
    const graph = discoverMineGraph(
      { tiles: { '0,0': first, '1,0': second }, reached: ['0,0 0,0'] },
      config,
    );
    expect(graph.connections).toHaveLength(1);
    expect(graph.nodes.map((node) => node.key)).not.toContain('1,0 0,0');
  });
});

describe('vault route geometry', () => {
  it('orients authored bends with the sorted edge and offsets them into the vault tile', () => {
    const vault: MineVault = {
      id: 'route',
      name: 'Route',
      background: '',
      entryNode: 'entry',
      spawn: { strata: [], chance: 1 },
      nodes: [
        { id: 'entry', x: 6, y: 0, chamber: room },
        { id: 'end', x: 1, y: 0, chamber: room },
      ],
      connections: [
        {
          src: 'entry',
          dst: 'end',
          waypoints: [
            { x: 5, y: 2 },
            { x: 2, y: 3 },
          ],
        },
      ],
    };
    const vaultTile = tile(-1);
    vaultTile.vaultId = vault.id;
    for (const node of vault.nodes)
      vaultTile.chambers.push({
        x: node.x,
        y: node.y,
        chamber: {
          name: room.name,
          realm: 'meridianOpening',
          realmProgress: 'Early',
          vaultId: vault.id,
          vaultNodeId: node.id,
        },
      });
    vaultTile.chamberConnections = [{ src: '6,0', dst: '1,0' }];
    const graph = discoverMineGraph(
      { tiles: { '-1,0': vaultTile }, reached: ['-1,0 6,0'] },
      { ...config, vaults: [vault] },
    );
    expect(graph.connections[0].srcKey).toBe('-1,0 1,0');
    expect(graph.connections[0].waypoints).toEqual([
      { x: -7, y: 3 },
      { x: -4, y: 2 },
    ]);

    // Reposition the artwork after this vault has already been discovered.
    vault.nodes[0].x = 5.5;
    vault.nodes[0].y = 1.25;
    const repositioned = discoverMineGraph(
      { tiles: { '-1,0': vaultTile }, reached: ['-1,0 6,0'] },
      { ...config, vaults: [vault] },
    );
    expect(repositioned.nodes.find((node) => node.key === '-1,0 6,0')?.truePoint).toEqual({
      x: -3.5,
      y: 1.25,
    });
    expect(repositioned.connections[0].dstKey).toBe('-1,0 6,0');
    expect(repositioned.connections[0].dst).toEqual({ x: -3.5, y: 1.25 });
    expect(vaultTile.chambers[0].x).toBe(6);
  });

  it('routes the outside approach around the vault and does not create extra connections', () => {
    const vault: MineVault = {
      id: 'route',
      name: 'Route',
      background: '',
      entryNode: 'entry',
      spawn: { strata: [], chance: 1 },
      nodes: [{ id: 'entry', x: 1, y: 1, chamber: room }],
      connections: [],
      entryPaths: {
        right: [
          { x: 1, y: -0.5 },
          { x: 8.7, y: -0.5 },
        ],
      },
    };
    const first = tile(),
      second = tile(1);
    first.vaultId = vault.id;
    first.chambers = [
      {
        x: 1,
        y: 1,
        chamber: {
          name: room.name,
          realm: 'meridianOpening',
          realmProgress: 'Early',
          vaultId: vault.id,
          vaultNodeId: 'entry',
        },
      },
    ];
    addChamber(second, 2, room.name);
    first.edges.right = [{ x: 8, y: 0 }];
    second.edges.left = [{ x: 0, y: 0 }];
    first.edgeConnections = [{ chamber: '1,1', edge: '8,0', direction: 'right' }];
    second.edgeConnections = [{ chamber: '2,0', edge: '0,0', direction: 'left' }];
    const graph = discoverMineGraph(
      { tiles: { '0,0': first, '1,0': second }, reached: ['1,0 2,0'] },
      { ...config, vaults: [vault] },
    );
    expect(graph.connections).toHaveLength(1);
    expect(graph.connections[0].waypoints).toEqual([
      { x: 1, y: -0.5 },
      { x: 8.7, y: -0.5 },
      { x: 8.7, y: 0 },
    ]);
  });
});
