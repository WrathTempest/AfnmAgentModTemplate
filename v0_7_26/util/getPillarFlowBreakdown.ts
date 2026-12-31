import { BreakthroughState } from '../types/breakthrough';
import { PillarShardItem } from '../types/item';
import { itemMap } from '../data/items/items';
import { simulateGrid } from '../screens/pillarGrid/simulateGrid';

/** The base stability every pillar starts with as a requirement to meet. */
export const PILLAR_BASE_STABILITY = 100;

export type PillarShardCategory = 'source' | 'channeling' | 'stabilizer' | 'absorber' | 'portal';

/**
 * Classify a shard by its beam structure. Sources only emit, channeling shards
 * both receive and emit, absorbers only receive. A stabilizer is an absorber
 * whose purpose is providing stability (positive stability value). Portals are
 * a transport mechanism and are accounted for separately.
 */
export const categorizePillarShard = (shard: PillarShardItem): PillarShardCategory => {
  if (shard.portal) {
    return 'portal';
  }
  const hasInput = !!shard.inputs;
  const hasOutput = !!shard.output;
  if (hasInput && hasOutput) {
    return 'channeling';
  }
  if (hasOutput) {
    return 'source';
  }
  // input only
  return (shard.stability ?? 0) > 0 ? 'stabilizer' : 'absorber';
};

export interface PillarStabilityBreakdown {
  /** The flat baseline requirement (always PILLAR_BASE_STABILITY). */
  baseRequirement: number;
  /** Magnitude of negative stability contributed by absorbers. */
  usedByAbsorbers: number;
  /** Magnitude of negative stability contributed by channeling shards. */
  usedByChanneling: number;
  /** Positive stability contributed by stabilizers. */
  providedByStabilizers: number;
  /** Positive stability contributed by channeling shards. */
  providedByChanneling: number;
  /** baseRequirement + usedByAbsorbers + usedByChanneling. */
  totalRequirement: number;
  /** providedByStabilizers + providedByChanneling. */
  totalProvided: number;
}

export interface PillarQitherBreakdown {
  /** Qither emitted by source shards. */
  providedBySources: number;
  /** Net qither created across channeling shards (output minus input). */
  createdByChanneling: number;
  /** Qither emitted by portal exit shards after being transported from entrances. */
  emittedByPortalExits: number;
  /** Qither absorbed by activated stabilizers. */
  consumedByStabilizers: number;
  /** Qither absorbed by activated (non-stabilizer) absorbers. */
  consumedByAbsorbers: number;
  /** Qither lost to the void or to non-input faces of shards. */
  wasted: number;
}

export interface PillarFlowBreakdown {
  stability: PillarStabilityBreakdown;
  qither: PillarQitherBreakdown;
}

const emptyBreakdown = (): PillarFlowBreakdown => ({
  stability: {
    baseRequirement: PILLAR_BASE_STABILITY,
    usedByAbsorbers: 0,
    usedByChanneling: 0,
    providedByStabilizers: 0,
    providedByChanneling: 0,
    totalRequirement: PILLAR_BASE_STABILITY,
    totalProvided: 0,
  },
  qither: {
    providedBySources: 0,
    createdByChanneling: 0,
    emittedByPortalExits: 0,
    consumedByStabilizers: 0,
    consumedByAbsorbers: 0,
    wasted: 0,
  },
});

/**
 * Computes a categorised breakdown of where stability and qither come from and
 * go to across the currently placed pillar grid. Only activated shards are
 * counted, mirroring getPillarCreationStats.
 */
export const getPillarFlowBreakdown = (breakthrough: BreakthroughState): PillarFlowBreakdown => {
  const result = emptyBreakdown();

  if (!breakthrough.pillarCreation) {
    return result;
  }

  const { grid, shards } = breakthrough.pillarCreation;
  if (!grid || !shards) {
    return result;
  }

  const gridShards = shards
    .map((shardData) => {
      const shard = itemMap[shardData.shard] as PillarShardItem;
      if (shard?.kind !== 'pillar_shard') {
        return undefined;
      }
      return { shard, pos: shardData.pos, variantIndex: shardData.variantIndex };
    })
    .filter((e) => e !== undefined);

  const { beams, activatedShards } = simulateGrid(grid, gridShards);

  // Aggregate beam power leaving and (when connected) arriving at each cell.
  const outgoing: Record<string, number> = {};
  const incoming: Record<string, number> = {};
  for (const beam of beams) {
    const startKey = `${beam.start.x}-${beam.start.y}`;
    outgoing[startKey] = (outgoing[startKey] ?? 0) + beam.power;
    if (beam.isConnected) {
      const endKey = `${beam.end.x}-${beam.end.y}`;
      incoming[endKey] = (incoming[endKey] ?? 0) + beam.power;
    } else {
      result.qither.wasted += beam.power;
    }
  }

  for (const activated of activatedShards) {
    const shard = itemMap[activated.shardId] as PillarShardItem;
    if (!shard || shard.kind !== 'pillar_shard') {
      continue;
    }

    const category = categorizePillarShard(shard);
    const out = outgoing[activated.position] ?? 0;
    const inc = incoming[activated.position] ?? 0;
    const stability = shard.stability ?? 0;

    // Stability contribution (portals carry no stability).
    if (stability > 0) {
      if (category === 'channeling') {
        result.stability.providedByChanneling += stability;
      } else {
        result.stability.providedByStabilizers += stability;
      }
    } else if (stability < 0) {
      if (category === 'channeling') {
        result.stability.usedByChanneling += -stability;
      } else {
        result.stability.usedByAbsorbers += -stability;
      }
    }

    // Portal entrances transport qither already counted at its source. Record
    // exit output separately so the emitted beam power remains visible without
    // attributing that transported power to channeling shards.
    switch (category) {
      case 'source':
        result.qither.providedBySources += out;
        break;
      case 'channeling':
        result.qither.createdByChanneling += out - inc;
        break;
      case 'stabilizer':
        result.qither.consumedByStabilizers += inc;
        break;
      case 'absorber':
        result.qither.consumedByAbsorbers += inc;
        break;
      case 'portal':
        if (shard.portal?.type === 'exit') {
          result.qither.emittedByPortalExits += out;
        }
        break;
    }
  }

  result.stability.totalRequirement =
    result.stability.baseRequirement +
    result.stability.usedByAbsorbers +
    result.stability.usedByChanneling;
  result.stability.totalProvided =
    result.stability.providedByStabilizers + result.stability.providedByChanneling;

  return result;
};
