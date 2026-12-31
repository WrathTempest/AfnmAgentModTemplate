import type { MineChamberPoint, MineTile, Point } from '../../types/mine';
import { directionOpposite, directionPoint } from '../../types/mine';
import { getMineChamber, type MineConfig } from '../../types/mineConfig';
import type { PerMineState } from '../../types/reduxState';

export interface DiscoveredMineNode {
  chamber: MineChamberPoint;
  tile: MineTile;
  truePoint: Point;
  key: string;
}

export interface DiscoveredMineConnection {
  waypoints?: Point[];
  src: Point;
  srcKey: string;
  dst: Point;
  dstKey: string;
}

/** Unique chambers signal through rock even before their paths are discovered. */
export function getMineUniqueSignals(
  mine: Pick<PerMineState, 'tiles'>,
  config: Pick<MineConfig, 'chambers' | 'vaults'> | undefined,
): Point[] {
  if (!config) return [];
  return Object.values(mine.tiles).flatMap((tile) =>
    tile.chambers
      .filter((point) => getMineChamber(config, point.chamber)?.isUnique)
      .map((point) => ({ x: tile.x * 9 + point.x, y: tile.y * 9 + point.y })),
  );
}

/** Reveal the existing saved graph without generating or completing any chamber. */
export function discoverMineGraph(
  mine: Pick<PerMineState, 'tiles' | 'reached'>,
  config: Pick<MineConfig, 'chambers' | 'vaults'> | undefined,
): { nodes: DiscoveredMineNode[]; connections: DiscoveredMineConnection[] } {
  const nodes = new Map<string, DiscoveredMineNode>();
  const connections = new Map<string, { src: string; dst: string }>();
  const connect = (first: string, second: string) => {
    const [src, dst] = [first, second].sort();
    connections.set(JSON.stringify([src, dst]), { src, dst });
  };

  for (const tile of Object.values(mine.tiles)) {
    const prefix = `${tile.x},${tile.y} `;
    for (const connection of tile.chamberConnections) {
      connect(prefix + connection.src, prefix + connection.dst);
    }
    for (const connection of tile.edgeConnections) {
      const offset = directionPoint[connection.direction];
      const adjacent = mine.tiles[`${tile.x + offset.x},${tile.y + offset.y}`];
      if (!adjacent) continue;
      const index = tile.edges[connection.direction].findIndex(
        (point) => connection.edge === `${point.x},${point.y}`,
      );
      const edge = adjacent.edges[directionOpposite[connection.direction]][index];
      if (!edge) continue;
      const neighbor = adjacent.edgeConnections.find(
        (entry) => entry.edge === `${edge.x},${edge.y}`,
      );
      if (!neighbor) continue;
      connect(prefix + connection.chamber, `${adjacent.x},${adjacent.y} ${neighbor.chamber}`);
    }
    for (const chamber of tile.chambers) {
      const key = `${prefix}${chamber.x},${chamber.y}`;
      // Saved coordinates remain the exploration key. Artwork placement follows
      // the current vault definition so existing discoveries receive art fixes.
      const vault = config?.vaults?.find((entry) => entry.id === chamber.chamber.vaultId);
      const placement =
        vault?.nodes.find((node) => node.id === chamber.chamber.vaultNodeId) ?? chamber;
      nodes.set(key, {
        chamber,
        tile,
        truePoint: { x: tile.x * 9 + placement.x, y: tile.y * 9 + placement.y },
        key,
      });
    }
  }

  const reached = new Set(mine.reached);
  const visible = new Set(mine.reached);
  const adjacency = new Map<string, string[]>();
  for (const { src, dst } of connections.values()) {
    const source = adjacency.get(src) ?? [];
    const target = adjacency.get(dst) ?? [];
    source.push(dst);
    target.push(src);
    adjacency.set(src, source);
    adjacency.set(dst, target);
  }

  const queue = [...reached];
  for (let index = 0; index < queue.length; index++) {
    const key = queue[index];
    const node = nodes.get(key);
    const vein = node && config && getMineChamber(config, node.chamber.chamber)?.kind === 'vein';
    if (!reached.has(key) && !vein) continue;
    for (const neighbor of adjacency.get(key) ?? []) {
      if (visible.has(neighbor)) continue;
      visible.add(neighbor);
      queue.push(neighbor);
    }
  }

  const visibleNodes: DiscoveredMineNode[] = [];
  for (const key of visible) {
    const node = nodes.get(key);
    if (node) visibleNodes.push(node);
  }
  const visibleConnections: DiscoveredMineConnection[] = [];
  for (const { src, dst } of connections.values()) {
    if (!visible.has(src) || !visible.has(dst)) continue;
    const source = nodes.get(src);
    const target = nodes.get(dst);
    if (source && target) {
      const waypoints = vaultConnectionWaypoints(source, target, config);
      visibleConnections.push({
        ...(waypoints ? { waypoints } : {}),
        src: source.truePoint,
        srcKey: src,
        dst: target.truePoint,
        dstKey: dst,
      });
    }
  }
  return { nodes: visibleNodes, connections: visibleConnections };
}

/** Route geometry is read from current vault data, never written into exploration state. */
function vaultConnectionWaypoints(
  source: DiscoveredMineNode,
  target: DiscoveredMineNode,
  config: Pick<MineConfig, 'vaults'> | undefined,
): Point[] | undefined {
  const vault = config?.vaults?.find((entry) => entry.id === source.tile.vaultId);
  if (!vault) {
    if (!source.tile.vaultId && target.tile.vaultId && source.tile !== target.tile) {
      return vaultConnectionWaypoints(target, source, config)?.reverse();
    }
    return undefined;
  }
  const sourceId = source.chamber.chamber.vaultNodeId;
  const world = (point: Point): Point => ({
    x: source.tile.x * 9 + point.x,
    y: source.tile.y * 9 + point.y,
  });
  if (source.tile === target.tile) {
    const targetId = target.chamber.chamber.vaultNodeId;
    const connection = vault.connections.find(
      (edge) =>
        (edge.src === sourceId && edge.dst === targetId) ||
        (edge.dst === sourceId && edge.src === targetId),
    );
    if (!connection?.waypoints) return undefined;
    const points = connection.waypoints.map(world);
    return connection.src === sourceId ? points : points.reverse();
  }
  const dx = target.tile.x - source.tile.x;
  const dy = target.tile.y - source.tile.y;
  const direction = dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'top' : 'bottom';
  const points = vault.entryPaths?.[direction]?.map(world);
  if (!points?.length) return undefined;
  const exit = points[points.length - 1];
  points.push(dx ? { x: exit.x, y: target.truePoint.y } : { x: target.truePoint.x, y: exit.y });
  return points;
}
