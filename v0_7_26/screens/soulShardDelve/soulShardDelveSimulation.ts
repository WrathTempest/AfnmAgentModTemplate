import { PillarShardItem } from '../../types';
import {
  DelveRoomConfig,
  DelveRoomStepConfig,
  DelveRunNode,
  FixedGridCell,
  PendingReward,
  SoulShardDelveConfig,
  collectRoomRewards,
  getDelveCombatStrengthMult,
  getQitherDifficulty,
} from '../../types/soulShardDelve';
import { getFullItem } from '../../util/getFullItem';
import { PlacedShardEntry, GridSimulationResult } from '../../types/soulShardDelve';
import { allDelveRewardPools } from '../../data/soulShardDelve/rewardPools/allDelveRewardPools';

function hashPosKey(posKey: string): number {
  let h = 0;
  for (let i = 0; i < posKey.length; i++) h = (Math.imul(31, h) + posKey.charCodeAt(i)) | 0;
  return Math.abs(h);
}

const rewardPoolIds = Object.values(allDelveRewardPools).map((p) => p.id);

// ── Fixed cell → PillarShardItem for simulation ────────────────────────────

export function fixedCellToShard(posKey: string, cell: FixedGridCell): PillarShardItem {
  return {
    kind: 'pillar_shard',
    name: `__fixed_${posKey}`,
    description: '',
    icon: cell.icon,
    tooltip: '',
    stacks: 1,
    rarity: 'mundane',
    realm: 'any',
    inputs: cell.inputs,
    output: cell.output,
    anyInputSuffices: !cell.isSource,
  };
}

/** Sum of qither through all activated absorbers and fixed nodes. */
export function computeIntensityQither(
  simulation: GridSimulationResult,
  fixedCells: Record<string, FixedGridCell>,
  placedShards: PlacedShardEntry[],
): number {
  const { activatedShards } = simulation;
  let total = 0;
  for (const [posKey, cell] of Object.entries(fixedCells)) {
    if (!cell.isNode) continue;
    const activated = activatedShards.find((a) => a.position === posKey);
    if (!activated) continue;
    total += activated.power ?? 0;
  }
  for (const placed of placedShards) {
    const posKey = `${placed.x}-${placed.y}`;
    const activated = activatedShards.find(
      (a) => a.shardId === placed.shardName && a.position === posKey,
    );
    if (!activated) continue;
    const item = getFullItem({ name: placed.shardName });
    if (item?.kind !== 'pillar_shard' || item.output || item.portal) continue;
    total += Object.values(item.inputs ?? {}).reduce((s, v) => s + (v ?? 0), 0);
  }
  return total;
}

// ── Vestige merging ────────────────────────────────────────────────────────

type RoomCategory = 'blessing' | 'curse' | 'combat' | 'offering';

/** Any step kind that is not a reward, blessing, or curse is a combat step. */
function isCombatStepKind(kind: DelveRoomStepConfig['kind']): boolean {
  return kind !== 'reward' && kind !== 'blessing' && kind !== 'curse';
}

/** Which run lane a vestige's room belongs to. Combat takes priority over curse so the
 *  penalty room (a combat that also carries a curse) lands in the combat lane. */
function roomCategory(steps: DelveRoomStepConfig[]): RoomCategory {
  if (steps.some((s) => s.kind === 'blessing')) return 'blessing';
  if (steps.some((s) => isCombatStepKind(s.kind))) return 'combat';
  if (steps.some((s) => s.kind === 'curse')) return 'curse';
  return 'offering';
}

/** Rough weakest-to-strongest ordering of combat room types, used to sort the combat
 *  lane. Multiplied by a node's stacked-copy difficulty so a heavily merged weak fight
 *  can outrank a lone strong one. */
const COMBAT_STRENGTH_RANK: Record<string, number> = {
  swarm: 1,
  reinforcement: 2,
  elite: 3,
  augmentedElite: 4,
  dual: 5,
  penalty: 6,
  resurrect: 7,
  horde: 8,
  trio: 9,
};

function combatNodeStrength(node: DelveRunNode): number {
  return (COMBAT_STRENGTH_RANK[node.room.id] ?? 5) * node.combatStrengthMult;
}

interface ActivatedVestige {
  item: PillarShardItem;
  room: DelveRoomConfig;
}

// ── Main simulation entry point ────────────────────────────────────────────

export interface DelveSimulationResult {
  /** Merged, ordered challenge nodes: blessings, then curses, then combats sorted
   *  weakest-first. The boss follows the last node. */
  nodes: DelveRunNode[];
  /** How many vestige shards were placed (before merging), for the enter dialog. */
  vestigeCount: number;
  /** Total qither flowing through ALL activated absorbers and nodes. */
  totalQither: number;
  /** Enemy difficulty multiplier: 1 + totalQither * 0.01 */
  difficultyMultiplier: number;
  /** Remnants claimed on boss victory: fixed-node rewards plus every offering vestige. */
  nodeRewards: PendingReward[];
}

/**
 * Builds the merged node list for a delve run from an already-computed grid simulation.
 *
 * - Fixed nodes contribute qither and one-time boss rewards but do not generate nodes.
 * - Activated placed vestiges of the same type merge into one node: combats become a
 *   single harder fight, blessings and curses run their selections back-to-back, and all
 *   of the merged vestiges' remnants drop together once the challenge is cleared.
 * - Offering vestiges (straight rewards) fold their remnants into the boss reward.
 * - Nodes are ordered blessings → curses → combats (weakest-first).
 * - Difficulty = 1 + totalQither * 0.01 (+1% per qither).
 */
export function buildDelveSimulation(
  simulation: GridSimulationResult,
  fixedCells: Record<string, FixedGridCell>,
  placedShards: PlacedShardEntry[],
  _config: SoulShardDelveConfig,
  _runSeed: number,
  _thresholdIndex: number,
): DelveSimulationResult {
  const { activatedShards } = simulation;

  const nodeRewards: PendingReward[] = [];
  for (const [posKey, cell] of Object.entries(fixedCells)) {
    if (!cell.isNode) continue;
    const shardId = `__fixed_${posKey}`;
    const activated = activatedShards.find((a) => a.shardId === shardId && a.position === posKey);
    const power = activated?.power ?? 0;
    if (cell.nodeRoomThreshold !== undefined && power >= cell.nodeRoomThreshold) {
      const poolId = rewardPoolIds[hashPosKey(posKey) % rewardPoolIds.length];
      nodeRewards.push({ pool: poolId, increasedRarity: false });
    }
  }

  const intensityQither = computeIntensityQither(simulation, fixedCells, placedShards);
  const difficultyMultiplier = getQitherDifficulty(intensityQither);

  // Collect every activated placed vestige that manifests a room, grouped by type.
  const groups = new Map<string, ActivatedVestige[]>();
  let vestigeCount = 0;
  for (const placed of placedShards) {
    const posKey = `${placed.x}-${placed.y}`;
    const activated = activatedShards.find(
      (a) => a.shardId === placed.shardName && a.position === posKey,
    );
    if (!activated || (activated.power ?? 0) <= 0) continue;

    const item = getFullItem({ name: placed.shardName });
    if (item?.kind !== 'pillar_shard') continue;
    if (item.output || item.portal) continue;
    const room = item.delveRoomConfig;
    if (!room) continue;

    vestigeCount += 1;
    const group = groups.get(room.id) ?? [];
    group.push({ item, room });
    groups.set(room.id, group);
  }

  const blessingNodes: DelveRunNode[] = [];
  const curseNodes: DelveRunNode[] = [];
  const combatNodes: DelveRunNode[] = [];

  for (const [id, group] of groups) {
    const category = roomCategory(group[0].room.steps);
    const rewards = group.flatMap((v) => collectRoomRewards(v.room.steps));

    // Offerings are not nodes; their remnants are claimed on the boss.
    if (category === 'offering') {
      nodeRewards.push(...rewards);
      continue;
    }

    const count = group.length;
    const rewardStep: DelveRoomStepConfig[] =
      rewards.length > 0 ? [{ kind: 'reward', rewards }] : [];

    let steps: DelveRoomStepConfig[];
    let combatStrengthMult = 1;
    if (category === 'blessing') {
      // Every selection back-to-back: keep each merged shard's selection steps.
      steps = group.flatMap((v) => v.room.steps.filter((s) => s.kind !== 'reward'));
    } else if (category === 'curse') {
      const curseSteps = group.flatMap((v) => v.room.steps.filter((s) => s.kind === 'curse'));
      steps = [...curseSteps, ...rewardStep];
    } else {
      // Combat: one fight scaled up by copy count, then all remnants together.
      const combatStep = group[0].room.steps.find((s) => isCombatStepKind(s.kind));
      steps = [...(combatStep ? [combatStep] : []), ...rewardStep];
      combatStrengthMult = getDelveCombatStrengthMult(count);
    }

    const node: DelveRunNode = {
      room: {
        id,
        displayName: group[0].room.displayName,
        description: group[0].room.description,
        steps,
      },
      icon: group[0].item.icon,
      count,
      combatStrengthMult,
    };

    if (category === 'blessing') blessingNodes.push(node);
    else if (category === 'curse') curseNodes.push(node);
    else combatNodes.push(node);
  }

  combatNodes.sort((a, b) => combatNodeStrength(a) - combatNodeStrength(b));

  const nodes = [...blessingNodes, ...curseNodes, ...combatNodes];

  return { nodes, vestigeCount, totalQither: intensityQither, difficultyMultiplier, nodeRewards };
}
