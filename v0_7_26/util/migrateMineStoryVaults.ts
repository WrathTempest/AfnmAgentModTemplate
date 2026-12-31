import { directionOpposite, directionPoint, directions } from '../types/mine';
import type { MineChamberPoint, MineTile } from '../types/mine';
import { getMineStratumAt } from '../types/mineConfig';
import type { MineConfig, MineVault } from '../types/mineConfig';
import type { PerMineState } from '../types/reduxState';
import { findMineVaultTile, populateMineVault, refreshMineVaultLayout } from './mineVaults';

// Names used only by saves from before these encounters became vaults.
const legacyEncounters: Record<string, string> = {
  pulsingTower: 'Pulsing Tower',
  wound: 'The Wound',
};

const findLegacyPosition = (mine: PerMineState, name: string) => {
  const recorded = mine.uniqueChamberPositions?.[name];
  if (recorded) return recorded;
  for (const tile of Object.values(mine.tiles)) {
    const node = tile.chambers.find((candidate) => candidate.chamber.name === name);
    if (node) return { x: tile.x * 9 + node.x, y: tile.y * 9 + node.y };
  }
  return undefined;
};

const pointKey = (point: { x: number; y: number }): string => `${point.x},${point.y}`;
const chamberKey = (tile: MineTile, node: MineChamberPoint): string =>
  `${pointKey(tile)} ${pointKey(node)}`;

/** Connect a replacement tile to the existing surrounding tunnels. */
const connectBoundaries = (mine: PerMineState, tile: MineTile, entry: string): void => {
  for (const direction of directions) {
    const offset = directionPoint[direction];
    const neighbour = mine.tiles[`${tile.x + offset.x},${tile.y + offset.y}`];
    tile.edges[direction] = neighbour
      ? neighbour.edges[directionOpposite[direction]].map((edge) => ({
          x: edge.x + offset.x * 9,
          y: edge.y + offset.y * 9,
        }))
      : [
          {
            x: direction === 'left' ? 0 : direction === 'right' ? 8 : 4,
            y: direction === 'top' ? 0 : direction === 'bottom' ? 8 : 4,
          },
        ];
    tile.edgeConnections.push(
      ...tile.edges[direction].map((edge) => ({
        chamber: entry,
        edge: pointKey(edge),
        direction,
      })),
    );
  }
};

/** Replace the old rooms and tunnels with the authored vault layout. */
const installVault = (
  mine: PerMineState,
  config: MineConfig,
  vault: MineVault,
  x: number,
  y: number,
): MineTile => {
  const key = `${x},${y}`;
  const previous = mine.tiles[key];
  const tile: MineTile = {
    x,
    y,
    chambers: [],
    chamberConnections: [],
    edgeConnections: [],
    edges: { left: [], right: [], top: [], bottom: [] },
  };
  populateMineVault(tile, vault, config);
  const entry = tile.chambers.find((node) => node.chamber.vaultNodeId === vault.entryNode)!;
  const entryKey = pointKey(entry);
  const positions = new Map<string, string>();
  for (const node of previous?.chambers ?? []) {
    const replacement = tile.chambers.find(
      (candidate) =>
        node.chamber.vaultId === vault.id &&
        candidate.chamber.vaultNodeId === node.chamber.vaultNodeId,
    );
    if (replacement) positions.set(pointKey(node), chamberKey(tile, replacement));
    else if (node.chamber.name === legacyEncounters[vault.id])
      positions.set(pointKey(node), chamberKey(tile, entry));
  }
  if (previous) {
    tile.edges = previous.edges;
    // Only authored internal routes survive. Boundary tunnels enter at the threshold.
    tile.edgeConnections = previous.edgeConnections.map((edge) => ({
      ...edge,
      chamber: entryKey,
    }));
    const remap = (saved: string): string | undefined =>
      saved.startsWith(`${key} `) ? positions.get(saved.slice(key.length + 1)) : saved;
    mine.reached = [...new Set(mine.reached.map(remap).filter((saved) => saved !== undefined))];
    if (mine.lastReached) mine.lastReached = remap(mine.lastReached) ?? chamberKey(tile, entry);
    if (mine.extractors)
      mine.extractors = Object.fromEntries(
        Object.entries(mine.extractors).flatMap(([saved, extractor]) => {
          const next = remap(saved);
          return next === undefined ? [] : [[next, extractor]];
        }),
      );
  } else {
    connectBoundaries(mine, tile, entryKey);
  }
  mine.tiles[key] = tile;
  return tile;
};

/** Idempotent save migration. No reward events run. Chambers outside the replaced tiles are untouched. */
export const migrateMineStoryVaults = (
  mine: PerMineState,
  config: MineConfig,
): boolean => {
  let changed = false;
  const vaults = (config.vaults ?? [])
    .filter((vault) => legacyEncounters[vault.id])
    .sort((a, b) => Number(Boolean(a.spawn.belowVault)) - Number(Boolean(b.spawn.belowVault)));
  for (const vault of vaults) {
    const name = legacyEncounters[vault.id];
    if (!name) continue;
    let existing = Object.values(mine.tiles).find((tile) => tile.vaultId === vault.id);
    if (
      existing?.chambers.some(
        (node) => node.chamber.vaultId !== vault.id || !node.chamber.vaultNodeId,
      )
    ) {
      existing = installVault(mine, config, vault, existing.x, existing.y);
      const unique = existing.chambers.find((node) => node.chamber.name === name)!;
      mine.uniqueChamberPositions = {
        ...mine.uniqueChamberPositions,
        [name]: { x: existing.x * 9 + unique.x, y: existing.y * 9 + unique.y },
      };
      changed = true;
    }
    if (existing) {
      // Restore authored positions from saves made with the former node alignment.
      if (
        existing.chambers.length !== vault.nodes.length ||
        existing.chambers.some((node) => {
          const authored = vault.nodes.find(
            (candidate) => candidate.id === node.chamber.vaultNodeId,
          );
          return authored && (node.x !== authored.x || node.y !== authored.y);
        })
      ) {
        refreshMineVaultLayout(mine, existing, vault, config);
        const aligned = existing.chambers.find((node) => node.chamber.name === name)!;
        mine.uniqueChamberPositions = {
          ...mine.uniqueChamberPositions,
          [name]: { x: existing.x * 9 + aligned.x, y: existing.y * 9 + aligned.y },
        };
        changed = true;
      }
      continue;
    }
    const oldTile = Object.values(mine.tiles).find((tile) =>
      tile.chambers.some((node) => !node.chamber.vaultId && node.chamber.name === name),
    );
    const oldNode = oldTile?.chambers.find(
      (node) => !node.chamber.vaultId && node.chamber.name === name,
    );
    const oldKey = oldTile && oldNode ? chamberKey(oldTile, oldNode) : undefined;
    const anchor = vault.spawn.belowVault
      ? findMineVaultTile(mine, vault.spawn.belowVault)
      : undefined;
    const dependent = vaults.find((candidate) => candidate.spawn.belowVault === vault.id);
    const position =
      findLegacyPosition(mine, name) ??
      (dependent && legacyEncounters[dependent.id]
        ? findLegacyPosition(mine, legacyEncounters[dependent.id])
        : undefined);
    if (!position && !anchor) continue;
    const stratum = vault.spawn.strata[0];
    if (!stratum) continue;
    const y = config.depthStrata.findIndex(
      (s) => s.realm === stratum.realm && s.progress === stratum.progress,
    );
    if (y < 0) continue;
    const x = anchor?.x ?? Math.floor(position!.x / 9);
    const wasLastReached = oldKey !== undefined && mine.lastReached === oldKey;

    // A displaced Wound becomes an ordinary chamber in its old tunnel. Existing
    // links and reached state remain valid there, including routes through it.
    if (oldTile && oldNode && (oldTile.x !== x || oldTile.y !== y)) {
      const tier = getMineStratumAt(config, oldTile.y * 9);
      const replacement =
        tier &&
        config.chambers[tier.realm]?.[tier.progress]?.find(
          (chamber) => !chamber.isUnique && chamber.kind !== 'vein',
        );
      if (!replacement || !tier) continue;
      oldNode.chamber = { name: replacement.name, realm: tier.realm, realmProgress: tier.progress };
    }
    const tile = installVault(mine, config, vault, x, y);
    const unique = tile.chambers.find(
      (node) => node.chamber.vaultId === vault.id && node.chamber.name === name,
    )!;
    mine.uniqueChamberPositions = {
      ...mine.uniqueChamberPositions,
      [name]: { x: x * 9 + unique.x, y: y * 9 + unique.y },
    };
    mine.placedUniqueChambers = [...new Set([...(mine.placedUniqueChambers ?? []), name])];
    // The replacement vault starts unexplored, regardless of legacy completion.
    mine.reached = mine.reached.filter((key) => !key.startsWith(`${x},${y} `));
    if (wasLastReached)
      mine.lastReached = chamberKey(
        tile,
        tile.chambers.find((node) => node.chamber.vaultNodeId === vault.entryNode)!,
      );
    changed = true;
  }
  return changed;
};
