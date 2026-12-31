import { describe, expect, it } from 'vitest';
import { pulsingTower } from '../../data/mine/vaults/pulsingTower';
import { woundVault } from '../../data/mine/vaults/wound';
import { directionOpposite, directionPoint } from '../../types/mine';
import type { Direction, MineTile } from '../../types/mine';
import { discoverMineGraph } from './mineGraph';

describe.each([pulsingTower, woundVault])('$name outside routes', (vault) => {
  it.each<Direction>(['top', 'left', 'right', 'bottom'])(
    'keeps the %s approach outside the interior on existing maps',
    (direction) => {
      const entry = vault.nodes.find((node) => node.id === vault.entryNode)!;
      const offset = directionPoint[direction];
      const first: MineTile = {
        x: -2,
        y: 4,
        vaultId: vault.id,
        chambers: [
          {
            x: entry.x,
            y: entry.y,
            chamber: {
              name: entry.chamber.name,
              realm: 'pillarCreation',
              realmProgress: 'Late',
              vaultId: vault.id,
              vaultNodeId: entry.id,
            },
          },
        ],
        chamberConnections: [],
        edges: { top: [], left: [], right: [], bottom: [] },
        edgeConnections: [],
      };
      const second: MineTile = {
        x: first.x + offset.x,
        y: first.y + offset.y,
        chambers: [
          {
            x: 4,
            y: 4,
            chamber: { name: 'Outside', realm: 'pillarCreation', realmProgress: 'Late' },
          },
        ],
        chamberConnections: [],
        edges: { top: [], left: [], right: [], bottom: [] },
        edgeConnections: [],
      };
      first.edges[direction] = [{ x: 4, y: 4 }];
      second.edges[directionOpposite[direction]] = [{ x: 4, y: 4 }];
      const entryKey = `${entry.x},${entry.y}`;
      first.edgeConnections = [{ chamber: entryKey, edge: '4,4', direction }];
      second.edgeConnections = [
        { chamber: '4,4', edge: '4,4', direction: directionOpposite[direction] },
      ];
      const mine = {
        tiles: { [`${first.x},${first.y}`]: first, [`${second.x},${second.y}`]: second },
        reached: [`${second.x},${second.y} 4,4`],
      };
      const saved = structuredClone(mine);
      const graph = discoverMineGraph(mine, { chambers: {}, vaults: [vault] });
      expect(graph.connections).toHaveLength(1);
      const edge = graph.connections[0];
      expect(edge.waypoints?.length).toBeGreaterThan(0);
      const points = [edge.src, ...(edge.waypoints ?? []), edge.dst].map((point) => ({
        x: point.x - first.x * 9,
        y: point.y - first.y * 9,
      }));
      // Every external segment must stay clear of the area occupied by the ascent/descent.
      const top = vault.id === pulsingTower.id ? 0 : 1;
      const bottom = vault.id === pulsingTower.id ? 7 : 8;
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1],
          b = points[i];
        expect(a.x === b.x || a.y === b.y).toBe(true);
        const crosses =
          a.x === b.x
            ? a.x > 0 && a.x < 8 && Math.max(a.y, b.y) > top && Math.min(a.y, b.y) < bottom
            : a.y > top && a.y < bottom && Math.max(a.x, b.x) > 0 && Math.min(a.x, b.x) < 8;
        expect(crosses).toBe(false);
      }
      expect(mine).toEqual(saved);
    },
  );
});
