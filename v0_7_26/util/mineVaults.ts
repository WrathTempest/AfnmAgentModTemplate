import Prando from 'prando';
import type { MineTile, Point } from '../types/mine';
import { getMineStratumAt, type MineConfig, type MineVault } from '../types/mineConfig';
import type { PerMineState } from '../types/reduxState';

export const findMineVaultTile = (mine: PerMineState, vaultId: string): MineTile | undefined =>
  Object.values(mine.tiles).find((tile) => tile.vaultId === vaultId);

/** Uses a separate seeded stream so adding vaults leaves ordinary tile draws intact. */
export const selectMineVault = (
  mine: PerMineState,
  config: MineConfig,
  point: Point,
): MineVault | undefined => {
  const stratum = getMineStratumAt(config, point.y * 9);
  if (!stratum || (point.x === 0 && point.y === 0)) return undefined;

  for (const vault of config.vaults ?? []) {
    const { spawn } = vault;
    if (spawn.belowVault) {
      const anchor = findMineVaultTile(mine, spawn.belowVault);
      if (!anchor || point.x !== anchor.x || point.y <= anchor.y) continue;
    }
    // Do not place a parent where its dependent vault's reserved tile is occupied.
    if (
      (config.vaults ?? []).some((dependent) => {
        if (dependent.spawn.belowVault !== vault.id) return false;
        return dependent.spawn.strata.every((stratum) => {
          const y = config.depthStrata.findIndex(
            (s) => s.realm === stratum.realm && s.progress === stratum.progress,
          );
          return y < 0 || mine.tiles[`${point.x},${y}`] !== undefined;
        });
      })
    )
      continue;
    if (spawn.chance <= 0) continue;
    if (!spawn.strata.some((s) => s.realm === stratum.realm && s.progress === stratum.progress)) {
      continue;
    }
    const bounds = spawn.bounds;
    if (
      point.x < (bounds?.minX ?? -Infinity) ||
      point.x > (bounds?.maxX ?? Infinity) ||
      point.y < (bounds?.minY ?? 0) ||
      point.y > (bounds?.maxY ?? Infinity)
    ) {
      continue;
    }
    const placed = Object.values(mine.tiles).filter((tile) => tile.vaultId === vault.id);
    const limit = spawn.maxSpawns === null ? Infinity : (spawn.maxSpawns ?? 1);
    if (placed.length >= limit) continue;
    if (
      placed.some(
        (tile) => Math.abs(tile.x - point.x) + Math.abs(tile.y - point.y) < (spawn.minSpacing ?? 0),
      )
    ) {
      continue;
    }
    const rng = new Prando(`${point.x},${point.y}vault${config.id}${mine.seed}${vault.id}`);
    if (spawn.chance > 0 && rng.next() < spawn.chance) return vault;
  }
  return undefined;
};

/** Fail early on invalid authored graphs instead of saving an inaccessible vault. */
export const populateMineVault = (tile: MineTile, vault: MineVault, config: MineConfig): void => {
  const stratum = getMineStratumAt(config, tile.y * 9);
  if (!stratum) throw new Error(`Vault ${vault.id} is outside the mine strata`);
  const nodes = new Map(vault.nodes.map((node) => [node.id, node]));
  const positions = new Set(vault.nodes.map((node) => `${node.x},${node.y}`));
  if (
    nodes.size !== vault.nodes.length ||
    positions.size !== vault.nodes.length ||
    !nodes.has(vault.entryNode) ||
    Object.values(vault.entrances ?? {}).some((id) => !nodes.has(id)) ||
    vault.nodes.some(
      (node) =>
        !Number.isFinite(node.x) ||
        !Number.isFinite(node.y) ||
        node.x < 0 ||
        node.x > 8 ||
        node.y < 0 ||
        node.y > 8 ||
        (node.size !== undefined && (!Number.isFinite(node.size) || node.size <= 0)),
    )
  ) {
    throw new Error(`Invalid nodes or entrance in mine vault ${vault.id}`);
  }
  const adjacency = new Map(vault.nodes.map((node) => [node.id, new Set<string>()]));
  for (const connection of vault.connections) {
    const src = adjacency.get(connection.src);
    const dst = adjacency.get(connection.dst);
    if (!src || !dst || connection.src === connection.dst) {
      throw new Error(`Invalid connection in mine vault ${vault.id}`);
    }
    src.add(connection.dst);
    dst.add(connection.src);
  }
  const reachable = new Set([vault.entryNode]);
  const queue = [vault.entryNode];
  for (const id of queue) {
    for (const neighbour of adjacency.get(id) ?? []) {
      if (reachable.has(neighbour)) continue;
      reachable.add(neighbour);
      queue.push(neighbour);
    }
  }
  if (reachable.size !== nodes.size) throw new Error(`Disconnected mine vault ${vault.id}`);

  tile.vaultId = vault.id;
  tile.chambers = vault.nodes.map((node) => ({
    x: node.x,
    y: node.y,
    size: node.size,
    chamber: {
      name: node.chamber.name,
      realm: stratum.realm,
      realmProgress: stratum.progress,
      vaultId: vault.id,
      vaultNodeId: node.id,
    },
  }));
  tile.chamberConnections = vault.connections.map(({ src, dst }) => {
    const source = nodes.get(src)!;
    const target = nodes.get(dst)!;
    return { src: `${source.x},${source.y}`, dst: `${target.x},${target.y}` };
  });
};

/** Refresh authored nodes and connections while preserving progress by stable node ID. */
export const refreshMineVaultLayout = (
  mine: PerMineState,
  tile: MineTile,
  vault: MineVault,
  config: MineConfig,
): void => {
  const authored = new Map(vault.nodes.map((node) => [node.id, node]));
  // Migrated story vaults retain neighbouring saved chambers and their routes.
  if (tile.chambers.some((node) => !node.chamber.vaultNodeId || node.chamber.vaultId !== vault.id))
    return;
  const entry = authored.get(vault.entryNode);
  if (!entry) return;
  const entryPosition = `${entry.x},${entry.y}`;
  const positions = new Map<string, string>();
  for (const node of tile.chambers) {
    const replacement = authored.get(node.chamber.vaultNodeId ?? '');
    if (!replacement) continue;
    positions.set(`${node.x},${node.y}`, `${replacement.x},${replacement.y}`);
  }
  const prefix = `${tile.x},${tile.y} `;
  const remapKey = (key: string): string | undefined =>
    key.startsWith(prefix)
      ? positions.has(key.slice(prefix.length))
        ? prefix + positions.get(key.slice(prefix.length))
        : undefined
      : key;
  const nextEdges = tile.edgeConnections.map((edge) => ({
    ...edge,
    chamber: positions.get(edge.chamber) ?? entryPosition,
  }));
  populateMineVault(tile, vault, config);
  tile.edgeConnections = nextEdges;
  mine.reached = mine.reached.map(remapKey).filter((key) => key !== undefined);
  if (mine.lastReached) mine.lastReached = remapKey(mine.lastReached) ?? prefix + entryPosition;
  if (mine.extractors)
    mine.extractors = Object.fromEntries(
      Object.entries(mine.extractors).flatMap(([key, extractor]) => {
        const nextKey = remapKey(key);
        return nextKey === undefined ? [] : [[nextKey, extractor]];
      }),
    );
};
