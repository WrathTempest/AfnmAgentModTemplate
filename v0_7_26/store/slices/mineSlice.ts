import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import Prando from 'prando';
import { getMineConfig, mineConfigs } from '../../data/mine/mineConfigs';
import { veinSpawnWeight } from '../../data/mine/oreVeins';
import { EXTRACTOR_STORAGE_MONTHS } from '../../data/items/oreExtractor/oreExtractors';
import {
  MineChamber,
  Direction,
  MineTile,
  Point,
  directionOpposite,
  directionPoint,
  directions,
} from '../../types/mine';
import { MineConfig, getMineChamber, getMineStratumAt } from '../../types/mineConfig';
import { rarities } from '../../types/rarity';
import { Realm, RealmProgress, realmProgress, realms } from '../../types/realm';
import { buildMaxRealm } from '../../util/maxRealm';
import { MineSliceState, PerMineState } from '../../types/reduxState';
import { isRealmLockedByDemo, verifyDemoAccess } from '../../util/demoMode';
import { populateMineVault, selectMineVault, refreshMineVaultLayout } from '../../util/mineVaults';

export const lockedChamber: MineChamber = {
  kind: 'locked',
  name: 'locked',
  icon: '',
  condition: '1',
  description: '',
  rarity: 'mundane',
};

/**
 * Legacy strata table preserved for the v0.2.0 save migration, which used
 * the original single-mine yinying ladder (skipping mundane and bodyForging).
 * New code should use getMineStratumAt(config, y) instead.
 */
const legacyTiers = realms
  .filter((_, i) => i > 1)
  .flatMap((e) => realmProgress.map((p) => ({ realm: e, progress: p })));

export const getMineStrata = (y: number): { realm: Realm; progress: RealmProgress } => {
  return legacyTiers[Math.floor(y / 9)];
};

const initialState: MineSliceState = {
  mines: {},
};

const createEmptyMineState = (): PerMineState => ({
  tiles: {},
  reached: [],
  lastReached: undefined,
  seed: new Prando().nextInt(0, 999999999),
});

const ensureMine = (state: MineSliceState, mineId: string): PerMineState => {
  if (!state.mines[mineId]) {
    state.mines[mineId] = createEmptyMineState();
  }
  return state.mines[mineId];
};

const resolveStratum = (
  config: MineConfig,
  y: number,
): { realm: Realm; progress: RealmProgress } => {
  const stratum = getMineStratumAt(config, y);
  if (stratum) {
    return stratum;
  }
  // Past the bottom of this mine: fall back to the deepest known stratum so
  // generated tiles are deterministically locked rather than crashing.
  const last = config.depthStrata[config.depthStrata.length - 1];
  return last ?? { realm: 'meridianOpening', progress: 'Early' };
};

const getIncomingPassage = (
  tile: MineTile,
  connection: MineTile['edgeConnections'][number],
): { direction: Direction; edge: Point } | undefined => {
  const edge = tile.edges[connection.direction].find(
    (point) => `${point.x},${point.y}` === connection.edge,
  );
  if (!edge) return undefined;

  const offset = directionPoint[connection.direction];
  const nextTile = { x: tile.x + offset.x, y: tile.y + offset.y };
  return {
    direction: directionOpposite[connection.direction],
    edge: {
      x: tile.x * 9 + edge.x - nextTile.x * 9,
      y: tile.y * 9 + edge.y - nextTile.y * 9,
    },
  };
};

const generateTile = (
  mineState: PerMineState,
  config: MineConfig,
  point: Point,
  isInitial: boolean,
  hasVeinFindingBell: boolean,
  incomingPassage?: { direction: Direction; edge: Point },
) => {
  const tileKey = point.x + ',' + point.y;
  if (mineState.tiles[tileKey]) {
    return;
  }

  if (!mineState.seed) {
    mineState.seed = new Prando().nextInt(0, 999999999);
  }

  const rng = new Prando(tileKey + 'mine' + config.id + mineState.seed);
  let numChambers = rng.nextInt(8, 16);

  const newTile: MineTile = {
    chambers: [],
    edges: {
      left: [],
      right: [],
      top: [],
      bottom: [],
    },
    chamberConnections: [],
    edgeConnections: [],
    x: point.x,
    y: point.y,
  };

  const vaultTier = resolveStratum(config, point.y * 9);
  const vault =
    !isInitial &&
    realms.indexOf(vaultTier.realm) <= realms.indexOf(buildMaxRealm) &&
    !isRealmLockedByDemo(vaultTier.realm) &&
    verifyDemoAccess(realms.indexOf(vaultTier.realm))
      ? selectMineVault(mineState, config, point)
      : undefined;
  const vaultEntryDirection = incomingPassage?.direction ?? directions[0];
  const hasConfiguredVaultEntrances =
    vault !== undefined && Object.keys(vault.entrances ?? {}).length > 0;

  if (vault) {
    populateMineVault(newTile, vault, config);
  } else {
    if (isInitial) {
      numChambers--;

      const entrance = config.depthStrata[0] ?? { realm: 'meridianOpening', progress: 'Early' };
      newTile.chambers.push({
        x: 4,
        y: 0,
        chamber: {
          name: 'Mine Entrance',
          realm: entrance.realm,
          realmProgress: entrance.progress,
        },
      });
    }

    const tier = resolveStratum(config, point.y * 9);

    let chambers = config.chambers[tier.realm]?.[tier.progress];
    const realmBeyondMax = realms.indexOf(tier.realm) > realms.indexOf(buildMaxRealm);
    const realmLockedByDemo =
      isRealmLockedByDemo(tier.realm) || !verifyDemoAccess(realms.indexOf(tier.realm));
    if (!chambers || chambers.length === 0 || realmBeyondMax || realmLockedByDemo) {
      chambers = [lockedChamber];
    }

    const tileX = point.x;
    const tileY = point.y;

    // Resolve a unique chamber's absolute grid position: prefer the recorded value,
    // otherwise scan already-generated tiles (handles saves placed before positions
    // were tracked).
    const findUniquePos = (name: string): { x: number; y: number } | undefined => {
      const recorded = mineState.uniqueChamberPositions?.[name];
      if (recorded) {
        return recorded;
      }
      for (const t of Object.values(mineState.tiles)) {
        const c = t.chambers.find((ch) => ch.chamber.name === name);
        if (c) {
          return { x: t.x * 9 + c.x, y: t.y * 9 + c.y };
        }
      }
      return undefined;
    };

    const uniqueChambers = chambers
      .filter((e) => e.isUnique && !mineState.placedUniqueChambers?.includes(e.name))
      .filter((e) => {
        // An anchored unique can only appear in a tile whose columns can land within
        // maxOffset of its anchor, and only once that anchor has been placed.
        if (!e.anchorToUnique) {
          return true;
        }
        const anchor = findUniquePos(e.anchorToUnique.name);
        if (!anchor) {
          return false;
        }
        const lo = anchor.x - e.anchorToUnique.maxOffset - tileX * 9;
        const hi = anchor.x + e.anchorToUnique.maxOffset - tileX * 9;
        return hi >= 0 && lo <= 7;
      });
    chambers = chambers.filter((e) => !e.isUnique);

    const tilePoints: Point[] = [];
    for (let x = 0; x < 8; x++) {
      for (let y = 0; y < 8; y++) {
        if (isInitial && x === 4 && y === 0) {
          continue;
        }

        tilePoints.push({ x, y });
      }
    }

    const placed: Record<string, number> = {};
    for (let i = 0; i < numChambers; i++) {
      const chosenChambers = i === 0 && uniqueChambers.length > 0 ? uniqueChambers : chambers;

      // Weighted draw supporting fractional weights. Chambers without an explicit
      // spawnWeight keep the original rarity-derived integer weight (and the same
      // relative odds), while ore veins use their sub-1 spawnWeight to appear far
      // more rarely than any rarity tier would otherwise allow. Carrying the
      // Vein-Finding Bell doubles the vein weight on the fly so the bell actively
      // increases vein chance rather than only detecting veins that already exist.
      const weights = chosenChambers.map((chamber) => ({
        chamber,
        weight:
          chamber.kind === 'vein'
            ? placed[chamber.name]
              ? 0
              : veinSpawnWeight(chamber.oreRarity, hasVeinFindingBell)
            : (chamber.spawnWeight ??
              Math.max(
                0,
                rarities.length - rarities.indexOf(chamber.rarity) - (placed[chamber.name] ?? 0),
              )),
      }));
      const totalWeight = weights.reduce((sum, e) => sum + e.weight, 0);

      let chosen: MineChamber;
      if (totalWeight <= 0) {
        chosen = chosenChambers[rng.nextInt(0, chosenChambers.length - 1)];
      } else {
        let roll = rng.next() * totalWeight;
        chosen = weights[weights.length - 1].chamber;
        for (const entry of weights) {
          if (roll < entry.weight) {
            chosen = entry.chamber;
            break;
          }
          roll -= entry.weight;
        }
      }

      placed[chosen.name] = (placed[chosen.name] ?? 0) + 1;

      // Pick the tile position. An anchored unique is constrained to the local
      // columns that fall within maxOffset of its anchor's column; otherwise the
      // next random free point is used.
      let pointIndex = rng.nextInt(0, tilePoints.length - 1);
      if (chosen.anchorToUnique) {
        const anchor = findUniquePos(chosen.anchorToUnique.name);
        if (anchor) {
          const lo = anchor.x - chosen.anchorToUnique.maxOffset - tileX * 9;
          const hi = anchor.x + chosen.anchorToUnique.maxOffset - tileX * 9;
          const eligible = tilePoints
            .map((p, idx) => ({ p, idx }))
            .filter(({ p }) => p.x >= lo && p.x <= hi);
          if (eligible.length > 0) {
            pointIndex = eligible[rng.nextInt(0, eligible.length - 1)].idx;
          }
        }
      }
      const point = tilePoints.splice(pointIndex, 1)[0];

      if (chosenChambers === uniqueChambers) {
        mineState.placedUniqueChambers = [...(mineState.placedUniqueChambers ?? []), chosen.name];
        mineState.uniqueChamberPositions = {
          ...(mineState.uniqueChamberPositions ?? {}),
          [chosen.name]: { x: tileX * 9 + point.x, y: tileY * 9 + point.y },
        };
      }

      newTile.chambers.push({
        ...point,
        chamber: {
          name: chosen.name,
          realm: tier.realm,
          realmProgress: tier.progress,
        },
      });
    }
  }

  for (const dir of directions) {
    if (point.y === 0 && dir === 'top') {
      continue;
    }
    const dirPoint = directionPoint[dir];

    const nx = point.x + dirPoint.x;
    const ny = point.y + dirPoint.y;

    const nKey = nx + ',' + ny;

    const nTile = mineState.tiles[nKey];
    if (nTile) {
      newTile.edges[dir] = nTile.edges[directionOpposite[dir]]
        .map((e) => ({ x: nx * 9 + e.x, y: ny * 9 + e.y }))
        .map((e) => ({ x: e.x - point.x * 9, y: e.y - point.y * 9 }));
    } else {
      switch (dir) {
        case 'left':
          newTile.edges[dir].push({ x: 0, y: rng.nextInt(0, 8) });
          break;
        case 'right':
          newTile.edges[dir].push({ x: 8, y: rng.nextInt(0, 8) });
          break;
        case 'top':
          newTile.edges[dir].push({ x: rng.nextInt(0, 8), y: 0 });
          break;
        case 'bottom':
          newTile.edges[dir].push({ x: rng.nextInt(0, 8), y: 8 });
          break;
      }
    }

    const entranceId = vault
      ? hasConfiguredVaultEntrances
        ? vault.entrances?.[dir]
        : dir === vaultEntryDirection
          ? vault.entryNode
          : undefined
      : undefined;
    if (vault && !entranceId) continue;

    const requestedVaultEntryEdge =
      dir === incomingPassage?.direction
        ? newTile.edges[dir].find(
            (edge) => edge.x === incomingPassage?.edge.x && edge.y === incomingPassage?.edge.y,
          )
        : undefined;
    const vaultEntryEdge = requestedVaultEntryEdge ?? newTile.edges[dir][0];

    for (const point of newTile.edges[dir]) {
      if (vault && (point.x !== vaultEntryEdge?.x || point.y !== vaultEntryEdge?.y)) {
        continue;
      }

      const entrance = entranceId
        ? newTile.chambers.find((chamber) => chamber.chamber.vaultNodeId === entranceId)
        : undefined;
      const closest =
        entrance ??
        newTile.chambers
          .map((e) => ({
            point: e,
            dist: Math.abs(e.x - point.x) + Math.abs(e.y - point.y),
          }))
          .reduce((min, current) => (current.dist < min.dist ? current : min)).point;

      const chamberKey = closest.x + ',' + closest.y;

      newTile.edgeConnections.push({
        chamber: chamberKey,
        edge: point.x + ',' + point.y,
        direction: dir,
      });
    }

    // Authored vault links must never gain procedural shortcuts.
    if (vault) continue;

    let pointsToConnect = [...newTile.chambers];
    const connected: Point[] = [pointsToConnect[0]];

    pointsToConnect.splice(0, 1);

    while (pointsToConnect.length > 0) {
      let pointToConnect = pointsToConnect[0];
      let dstPoint = connected[0];
      let dst = 99999999999;

      for (const point of pointsToConnect) {
        const closest = connected
          .map((e) => ({
            point: e,
            dist: Math.abs(e.x - point.x) + Math.abs(e.y - point.y),
          }))
          .reduce((min, current) => (current.dist < min.dist ? current : min));

        if (closest.dist < dst) {
          pointToConnect = point;
          dstPoint = closest.point;
          dst = closest.dist;
        }
      }

      pointsToConnect = pointsToConnect.filter((e) => e !== pointToConnect);

      newTile.chamberConnections.push({
        src: pointToConnect.x + ',' + pointToConnect.y,
        dst: dstPoint.x + ',' + dstPoint.y,
      });

      connected.push(pointToConnect);
    }
  }

  mineState.tiles[tileKey] = newTile;
  // Reserve dependent story vaults immediately, before unrelated exploration can
  // occupy their column. Their normal realm and demo locks still apply.
  if (vault) {
    for (const dependent of config.vaults ?? []) {
      if (dependent.spawn.belowVault !== vault.id) continue;
      const stratum = dependent.spawn.strata[0];
      const y = config.depthStrata.findIndex(
        (s) => s.realm === stratum.realm && s.progress === stratum.progress,
      );
      if (y > point.y)
        generateTile(mineState, config, { x: point.x, y }, false, hasVeinFindingBell);
    }
  }
};

/**
 * Generate tiles beyond visible ore veins so the map can reveal the chamber on
 * the far side. Ordinary boundary chambers continue to generate their
 * neighbouring tile only when reached.
 *
 * Visibility follows the same rule as the mine screens: start at reached
 * chambers and continue through reached chambers or ore veins. Rebuild the
 * network after each batch because a newly generated tile may begin with
 * another vein that also needs to reveal what lies beyond it.
 */
const revealTilesBeyondVeins = (
  mineState: PerMineState,
  config: MineConfig,
  hasVeinFindingBell: boolean,
) => {
  const maxTilesPerUpdate = 100;
  let generatedTiles = 0;

  while (generatedTiles < maxTilesPerUpdate) {
    const nodes = new Map<string, { tile: MineTile; pointKey: string; isVein: boolean }>();
    const adjacency = new Map<string, Set<string>>();

    const connect = (src: string, dst: string) => {
      if (!adjacency.has(src)) adjacency.set(src, new Set());
      if (!adjacency.has(dst)) adjacency.set(dst, new Set());
      adjacency.get(src)!.add(dst);
      adjacency.get(dst)!.add(src);
    };

    for (const tile of Object.values(mineState.tiles)) {
      const tilePrefix = `${tile.x},${tile.y} `;

      for (const chamber of tile.chambers) {
        const pointKey = `${chamber.x},${chamber.y}`;
        const chamberDefinition = getMineChamber(config, chamber.chamber);
        nodes.set(tilePrefix + pointKey, {
          tile,
          pointKey,
          isVein: chamberDefinition?.kind === 'vein',
        });
      }

      for (const connection of tile.chamberConnections) {
        connect(tilePrefix + connection.src, tilePrefix + connection.dst);
      }
    }

    for (const tile of Object.values(mineState.tiles)) {
      const tilePrefix = `${tile.x},${tile.y} `;

      for (const connection of tile.edgeConnections) {
        const offset = directionPoint[connection.direction];
        const neighbour = mineState.tiles[`${tile.x + offset.x},${tile.y + offset.y}`];
        if (!neighbour) continue;

        const edgeIndex = tile.edges[connection.direction].findIndex(
          (edge) => connection.edge === `${edge.x},${edge.y}`,
        );
        const neighbourEdge = neighbour.edges[directionOpposite[connection.direction]][edgeIndex];
        if (!neighbourEdge) continue;

        const neighbourConnection = neighbour.edgeConnections.find(
          (candidate) => candidate.edge === `${neighbourEdge.x},${neighbourEdge.y}`,
        );
        if (!neighbourConnection) continue;

        connect(
          tilePrefix + connection.chamber,
          `${neighbour.x},${neighbour.y} ${neighbourConnection.chamber}`,
        );
      }
    }

    const reached = new Set(mineState.reached);
    const visible = new Set(mineState.reached);
    const queue = [...mineState.reached];

    while (queue.length > 0) {
      const current = queue.shift()!;
      if (!reached.has(current) && !nodes.get(current)?.isVein) continue;

      for (const neighbour of adjacency.get(current) ?? []) {
        if (visible.has(neighbour)) continue;
        visible.add(neighbour);
        queue.push(neighbour);
      }
    }

    let generatedThisPass = false;
    for (const key of visible) {
      const node = nodes.get(key);
      if (!node?.isVein) continue;

      for (const connection of node.tile.edgeConnections) {
        if (connection.chamber !== node.pointKey) continue;

        const offset = directionPoint[connection.direction];
        const point = { x: node.tile.x + offset.x, y: node.tile.y + offset.y };
        if (mineState.tiles[`${point.x},${point.y}`]) continue;

        generateTile(
          mineState,
          config,
          point,
          false,
          hasVeinFindingBell,
          getIncomingPassage(node.tile, connection),
        );
        generatedTiles++;
        generatedThisPass = true;

        if (generatedTiles >= maxTilesPerUpdate) break;
      }

      if (generatedTiles >= maxTilesPerUpdate) break;
    }

    if (!generatedThisPass) break;
  }
};

const requireConfig = (mineId: string): MineConfig => {
  const config = getMineConfig(mineId);
  if (!config) {
    throw new Error(`Unknown mineId: ${mineId}`);
  }
  return config;
};

interface UpdateMinePayload {
  mineId: string;
  state: PerMineState;
}

interface MarkReachedPayload {
  mineId: string;
  key: string;
  hasVeinFindingBell?: boolean;
}

const mineSlice = createSlice({
  name: 'mine',
  initialState,
  reducers: {
    updateMine: (state, payload: PayloadAction<UpdateMinePayload>) => {
      state.mines[payload.payload.mineId] = payload.payload.state;
    },
    markReached: (state, payload: PayloadAction<MarkReachedPayload>) => {
      const { mineId, key, hasVeinFindingBell = false } = payload.payload;
      const config = requireConfig(mineId);
      const mineState = ensureMine(state, mineId);

      const split = key.split(' ');
      const tileKey = split[0];
      const pointKey = split[1];

      const tilePos = tileKey.split(',').map((e) => parseInt(e));

      mineState.reached = [...mineState.reached, key];
      mineState.lastReached = key;

      mineState.tiles = { ...mineState.tiles };

      // generate required new tiles
      const tile = mineState.tiles[tileKey];
      for (const connection of tile.edgeConnections) {
        if (connection.chamber === pointKey) {
          const dir = directionPoint[connection.direction];
          const nx = tilePos[0] + dir.x;
          const ny = tilePos[1] + dir.y;

          generateTile(
            mineState,
            config,
            { x: nx, y: ny },
            false,
            hasVeinFindingBell,
            getIncomingPassage(tile, connection),
          );
        }
      }

      revealTilesBeyondVeins(mineState, config, hasVeinFindingBell);
    },
    loadLockedChambers: (
      state,
      payload: PayloadAction<{ mineId: string; hasVeinFindingBell?: boolean }>,
    ) => {
      const { mineId, hasVeinFindingBell = false } = payload.payload;
      const config = requireConfig(mineId);
      const mineState = state.mines[mineId];
      if (!mineState) {
        return;
      }

      mineState.tiles = { ...mineState.tiles };

      for (const entry of Object.entries(mineState.tiles)) {
        // Vault nodes resolve from their authored definitions, never the random pool.
        if (entry[1].vaultId) {
          const vault = config.vaults?.find((candidate) => candidate.id === entry[1].vaultId);
          if (vault) refreshMineVaultLayout(mineState, entry[1], vault, config);
          continue;
        }
        const newTile: MineTile = { ...entry[1] };
        newTile.chambers = [...newTile.chambers];

        const tileKey = newTile.x + ',' + newTile.y;
        const rng = new Prando(tileKey);

        const tier = resolveStratum(config, newTile.y * 9);
        const chambers = config.chambers[tier.realm]?.[tier.progress];

        if (chambers) {
          let changed = false;

          // Ore veins are never used to backfill locked/relocated slots; they
          // are placed only during fresh generation.
          const weightedChambers: MineChamber[] = [];
          for (const chamber of chambers.filter((c) => c.kind !== 'vein')) {
            const weight = rarities.length - rarities.indexOf(chamber.rarity);
            for (let i = 0; i < weight; i++) {
              weightedChambers.push(chamber);
            }
          }

          for (let i = 0; i < newTile.chambers.length; i++) {
            if (
              realms.indexOf(tier.realm) > realms.indexOf(buildMaxRealm) ||
              isRealmLockedByDemo(tier.realm)
            ) {
              newTile.chambers[i] = {
                x: newTile.chambers[i].x,
                y: newTile.chambers[i].y,
                chamber: {
                  name: 'locked',
                  realm: tier.realm,
                  realmProgress: tier.progress,
                },
              };
              changed = true;
            } else if (
              newTile.chambers[i].chamber.name === 'locked' ||
              newTile.chambers[i].chamber.realm !== tier.realm
            ) {
              const newChamber = weightedChambers[rng.nextInt(0, weightedChambers.length - 1)];
              newTile.chambers[i] = {
                x: newTile.chambers[i].x,
                y: newTile.chambers[i].y,
                chamber: {
                  name: newChamber.name,
                  realm: tier.realm,
                  realmProgress: tier.progress,
                },
              };
              changed = true;
            }
          }

          if (changed) {
            mineState.tiles[entry[0]] = newTile;
          }
        }
      }

      revealTilesBeyondVeins(mineState, config, hasVeinFindingBell);
    },
    initFirstTile: (
      state,
      payload: PayloadAction<{ mineId: string; hasVeinFindingBell?: boolean }>,
    ) => {
      const { mineId, hasVeinFindingBell = false } = payload.payload;
      const config = requireConfig(mineId);
      const mineState = ensureMine(state, mineId);

      if (!mineState.tiles['0,0']) {
        mineState.tiles = { ...mineState.tiles };

        generateTile(mineState, config, { x: 0, y: 0 }, true, hasVeinFindingBell);

        mineState.reached = ['0,0 4,0'];
        mineState.lastReached = mineState.reached[0];

        revealTilesBeyondVeins(mineState, config, hasVeinFindingBell);
      }
    },
    /** Permanently install an ore extractor into a reached vein chamber. */
    markChamberExtracting: (
      state,
      payload: PayloadAction<{
        mineId: string;
        key: string;
        ore: string;
        ratePerMonth: number;
        extractorName?: string;
      }>,
    ) => {
      const { mineId, key, ore, ratePerMonth, extractorName } = payload.payload;
      const mineState = ensureMine(state, mineId);
      mineState.extractors = { ...(mineState.extractors ?? {}) };
      // Replacement collects whole ores and carries partial production forward.
      const accumulated = (mineState.extractors[key]?.accumulated ?? 0) % 1;
      mineState.extractors[key] = { ore, ratePerMonth, accumulated, extractorName };
    },
    /** Accrue one month of mined ore into every installed extractor. */
    accrueMineExtractors: (state) => {
      for (const mineState of Object.values(state.mines)) {
        if (!mineState.extractors) continue;
        for (const entry of Object.values(mineState.extractors)) {
          // Cap each extractor at EXTRACTOR_STORAGE_MONTHS of production so a
          // long absence can't compound into hundreds of ore in one click.
          const cap = entry.ratePerMonth * EXTRACTOR_STORAGE_MONTHS;
          if (entry.accumulated >= cap) continue;
          entry.accumulated = Math.min(cap, entry.accumulated + entry.ratePerMonth);
        }
      }
    },
    /** Drop the whole-unit portion of every extractor in a mine after collection. */
    collectMineExtractors: (state, payload: PayloadAction<string>) => {
      const mineState = state.mines[payload.payload];
      if (!mineState?.extractors) return;
      for (const entry of Object.values(mineState.extractors)) {
        entry.accumulated -= Math.floor(entry.accumulated);
      }
    },
  },
});

export const {
  updateMine,
  markReached,
  initFirstTile,
  loadLockedChambers,
  markChamberExtracting,
  accrueMineExtractors,
  collectMineExtractors,
} = mineSlice.actions;

// Used by translations / tooling to enumerate available mines.
export const allMineIds = (): string[] => Object.keys(mineConfigs);

export default mineSlice.reducer;
