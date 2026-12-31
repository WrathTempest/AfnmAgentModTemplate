import type { GameEvent } from './event';
import type { ItemDesc, RegionMonsters } from './item';
import { Rarity, rarities } from './rarity';
import type { Beam } from './pillarGrid';
import type { PhysicalStatistic, SocialStatistic } from './stat';
import { Translatable } from './translatable';
import { Blessing, EnemyEntity } from '.';

export interface PlacedShardEntry {
  shardName: string;
  x: number;
  y: number;
  rotation: number;
  variantIndex: number;
}

export interface GridSimulationResult {
  beams: Beam[];
  activatedShards: { shardId: string; variantIndex?: number; position: string; power?: number }[];
}

export type DelveRoomStageKind = 'combat' | 'blessing' | 'curse' | 'reward' | 'event';

interface BaseDelveRoomStage {
  kind: DelveRoomStageKind;
}

export interface CombatStage extends BaseDelveRoomStage {
  kind: 'combat';
  buildEnemies: (monsters: RegionMonsters, difficultyMult: number) => EnemyEntity[];
}

export interface BlessingStage extends BaseDelveRoomStage {
  kind: 'blessing';
  blessingPool: Blessing[];
  count: number;
}

export interface CurseStage extends BaseDelveRoomStage {
  kind: 'curse';
  cursePool: Blessing[];
  count: number;
}

export interface RewardStage extends BaseDelveRoomStage {
  kind: 'reward';
  /** One or more remnants granted together when this stage resolves. Authored rooms
   *  carry a single entry; a merged run node folds every merged vestige's remnants
   *  into one stage so they all drop in one go. */
  rewards: PendingReward[];
}

export interface EventStage extends BaseDelveRoomStage {
  kind: 'event';
  event: GameEvent;
}

export type DelveRoomStage = CombatStage | BlessingStage | CurseStage | RewardStage | EventStage;

export interface DelveRoom {
  name: string;
  displayName?: Translatable;
  description: string;
  stages: DelveRoomStage[];
}

/** Identifies the runtime behavior for a single step in a serialized DelveRoomConfig.
 *  Each kind is bound to a builder in `buildDelveRoom` that produces the live `DelveRoomStage`. */
export type CombatDelveRoomStepKind =
  | 'mobCombat'
  | 'swarmCombat'
  | 'eliteCombat'
  | 'trioCombat'
  | 'hordeCombat'
  | 'reinforcementCombat'
  | 'augmentedEliteCombat'
  | 'dualCombat'
  | 'tetheredCombat'
  | 'penaltyCombat';

export type DelveRoomStepKind = CombatDelveRoomStepKind | 'reward' | 'blessing' | 'curse';

interface BaseDelveRoomStepConfig {
  kind: DelveRoomStepKind;
}

export interface CombatStepConfig extends BaseDelveRoomStepConfig {
  kind: CombatDelveRoomStepKind;
}

export interface RewardStepConfig extends BaseDelveRoomStepConfig {
  kind: 'reward';
  /** One or more remnants granted together. Authored rooms carry a single entry;
   *  merged run nodes combine every merged vestige's remnants into one stage. */
  rewards: PendingReward[];
}

export interface BlessingStepConfig extends BaseDelveRoomStepConfig {
  kind: 'blessing';
  count: number;
}

export interface CurseStepConfig extends BaseDelveRoomStepConfig {
  kind: 'curse';
  count: number;
}

export type DelveRoomStepConfig =
  | CombatStepConfig
  | RewardStepConfig
  | BlessingStepConfig
  | CurseStepConfig;

/** Pure-data, serializable description of a delve room. Lives on items. Functions
 *  (such as enemy builders) are NOT stored here; they are looked up by step kind
 *  via `buildDelveRoom`. */
export interface DelveRoomConfig {
  id: string;
  displayName: Translatable;
  description: string;
  steps: DelveRoomStepConfig[];
}

/** A single node in a delve run. Built at run-start by merging every placed vestige
 *  of the same type into one challenge: combats become a single harder fight, blessing
 *  and curse selections run back-to-back, and all of the merged vestiges' remnants drop
 *  together once the challenge is cleared. The node embeds a ready-to-build room config
 *  plus the presentation metadata the run strip and tooltips need. */
export interface DelveRunNode {
  /** Merged room config (combined steps from every merged vestige of one type). */
  room: DelveRoomConfig;
  /** Representative icon taken from one of the merged vestige shards. */
  icon: string;
  /** How many vestige shards were merged into this node. */
  count: number;
  /** Extra combat difficulty multiplier applied on top of the run's base difficulty
   *  (1 = none). Combat nodes only; blessing/curse nodes stay at 1. */
  combatStrengthMult: number;
}

/** A pre-placed cell in the soul shard grid (source, fixed node, or fixed routing shard). */
export interface FixedGridCell {
  inputs?: { top?: number; bottom?: number; left?: number; right?: number };
  output?: {
    mode: 'flat' | 'multiply' | 'add';
    left: number;
    top: number;
    right: number;
    bottom: number;
  };
  rotation: number;
  isNode?: boolean;
  icon: string;
  isSource: boolean;
  /** Minimum qither through this node to add a one-time reward to the run. */
  nodeRoomThreshold?: number;
}

export interface DelveDropPool {
  id: string;
  displayName: Translatable;
  items: {
    name: string;
    stacks: number;
    rarity: Rarity;
  }[];
}

/** A remnant accumulated during the delve. The item is rolled from the pool when
 *  opened; its rarity range is derived from delve progress at that point (see
 *  `getDelveRewardRarity`), not stored on the remnant. */
export interface PendingReward {
  /** Which loot pool to draw from when the remnant is opened. */
  pool: string;
  /** Whether this remnant came from an increased-rarity room. Raises the floor of
   *  the rarity range resolved at opening time. */
  increasedRarity: boolean;
}

/** Static config for a soul shard delve location. */
export interface SoulShardDelveConfig {
  key: string;
  location: string;

  /** Events played when each threshold is crossed, in order. Length determines total threshold count. */
  thresholdEvents: GameEvent[];

  /** One-time rewards granted when accumulatedQither reaches each intensity level. */
  intensityRewards: (
    | { intensity: number; reward: ItemDesc }
    | { intensity: number; minorAspectId: string }
    | { intensity: number; unlockTechnique: string }
    | { intensity: number; unlockCraftingTechnique: string }
    | { intensity: number; physicalStat: PhysicalStatistic; amount: number }
    | { intensity: number; socialStat: SocialStatistic; amount: number }
  )[];

  /** Source power regeneration rate: 1 qither per this many months. Default 6. */
  rechargeMonths: number;

  monsters: RegionMonsters;
  /** The boss room fought after all vestige rooms are cleared. */
  boss: DelveRoom;
}

/** Persistent placed shard entry (survives between sessions). */
export interface PersistedPlacedShard {
  shardName: string;
  x: number;
  y: number;
  rotation: number;
  variantIndex: number;
}

/** A named soul-shard layout for one delve. The active layout's shards are auto-synced
 *  from the live grid; the player keeps any number of stored layouts to switch between. */
export interface SavedDelveLayout {
  id: string;
  name: string;
  /** When true the name is regenerated from the placed shards on every edit. Cleared once
   *  the player types a custom name. */
  autoName?: boolean;
  placedShards: PersistedPlacedShard[];
  /** The delve this layout belongs to. Every layout is scoped to one delve because
   *  each delve has its own procedurally generated grid with unique cell coordinates,
   *  so a layout from one delve would land its shards on cells that don't exist in
   *  another. Used to filter the switch-layout list and to validate file imports. */
  delveKey: string;
}

/** Per-shard persistent progression state. */
export interface SoulShardProgression {
  /** Total qither accumulated across all completed delves. */
  accumulatedQither: number;
  /** Number of thresholds already cleared. */
  thresholdIndex: number;
  /** Shards placed on this shard's grid (persist between sessions). */
  placedShards: PersistedPlacedShard[];
  /** Power of the currently inserted qither source (0 = no source inserted). Consumed on a successful delve. */
  sourcePower: number;
  /** Name of the qither source item currently inserted, if any. */
  sourceItem?: string;
  /** Months elapsed toward next recharge tick. @deprecated sources are now consumed, not recharged. */
  rechargeProgress: number;
  /** How many intensityRewards have already been granted. */
  claimedIntensityRewards: number;
  /** True once the player has started at least one run on this shard. */
  hasEnteredRun?: boolean;
  /** The active layout. The live `placedShards` are auto-synced into it, and switching
   *  layouts loads the chosen entry back onto the grid. */
  currentLayout?: SavedDelveLayout;
  /** Every stored layout for this delve, including the current one. The player switches,
   *  reorders, and deletes entries here; inventory deltas are reconciled by the grid. */
  savedLayouts?: SavedDelveLayout[];
}

/** Current run state stored in Redux. */
export interface SoulShardDelveRunState {
  /** Ordered merged challenge nodes for this run (blessings, then curses, then combats
   *  sorted weakest-first). The boss follows the last node. */
  nodes: DelveRunNode[];
  currentRoomIndex: number;
  currentStageIndex: number;
  failedRun: boolean;
  progressQither: number;
  difficultyMultiplier: number;
  blessings: string[];
  curses: string[];
  rewards: PendingReward[];
  openedRewards: boolean[];
  /** Node rewards held back until the boss is beaten. */
  nodeRewards: PendingReward[];
  /** True once the threshold progression event has been played this run. */
  thresholdEventPlayed?: boolean;
  /** Damage dealt by the player entity itself (techniques, items, artefacts, equipment-driven effects) across this run's fights. */
  playerDamageDealt?: number;
  /** Damage dealt by the player's party members (collectively, regardless of kind) across this run's fights. */
  partyDamageDealt?: number;
}

export interface SoulShardDelveState {
  /** Which soul shard config is currently selected (screen is open). */
  delveKey?: string;
  currentRun?: SoulShardDelveRunState;
  /** delveKey -> persistent progression data */
  progression: Record<string, SoulShardProgression>;
}

/** Cumulative qither required to reach threshold n (1-indexed).
 *  Based on ~2 perfect runs per threshold, where a perfect run = 3 + gridSize.
 *  Grid starts at ~60 cells and grows by ~15 per threshold, so run(t) = 63 + t*15.
 *  Cumulative: sum of 2*(63 + t*15) for t=0..n-1 = n*(111 + 15n).
 *  Gives: 126, 282, 468, 684, 930, ...
 */
export function getThresholdQither(n: number): number {
  return n * (111 + 15 * n);
}

/** Enemy difficulty multiplier from total qither used to activate all absorbers.
 *  +2% HP and power per 1 qither.
 */
export function getQitherDifficulty(totalQither: number): number {
  return 1 + totalQither * 0.01;
}

/** Flatten every reward step in a step list into a flat remnant list. */
export function collectRoomRewards(steps: DelveRoomStepConfig[]): PendingReward[] {
  return steps.flatMap((s) => (s.kind === 'reward' ? s.rewards : []));
}

/** Per-node combat difficulty bonus for a merged combat node holding `count` copies of
 *  the same combat vestige. Each duplicate beyond the first adds 50%, and this factor is
 *  multiplied onto the run's qither-derived delve strength in the combat step (so against
 *  a delve strength D, one copy fights at D, two at D*1.5, three at D*2.0, four at D*2.5).
 */
export function getDelveCombatStrengthMult(count: number): number {
  return 1 + 0.5 * Math.max(0, count - 1);
}

/** Reward rarity range scaled to delve progression (the same threshold index that
 *  drives difficulty). The base rarity rises one step per threshold and the cap sits
 *  two steps above it, giving: mundane→empowered, qitouched→resplendent,
 *  empowered→incandescent, resplendent→transcendent.
 *  The cap is the delve's maximum reward rarity (shown in the enter dialog).
 *  `increasedRarity` rooms raise only the floor toward that cap; they never roll
 *  above the delve's maximum rarity.
 */
export function getDelveRewardRarity(
  thresholdIndex: number,
  increasedRarity = false,
): { base: Rarity; cap: Rarity } {
  const bump = increasedRarity ? 1 : 0;
  const maxIdx = rarities.length - 1;
  const capIdx = Math.min(thresholdIndex + 2, maxIdx);
  const baseIdx = Math.min(Math.max(thresholdIndex + bump, 0), capIdx);
  return { base: rarities[baseIdx], cap: rarities[capIdx] };
}

/** Whether every collected remnant on a run has been opened (an empty run counts as
 *  collected, since `every` is vacuously true). The opened flags are persisted in
 *  Redux while the completion screen's open/results/leave flow lives in local state,
 *  so the screen must consult this when it mounts: if the remnants were already opened
 *  (the vision event unmounted and remounted the delve screen, or the run was restored
 *  from a save) it should open directly to the leave portal instead of stranding the
 *  player on an Open All button that has nothing left to open. */
export function allDelveRewardsCollected(
  rewards: PendingReward[],
  openedRewards: readonly boolean[],
): boolean {
  return rewards.every((_, i) => openedRewards[i] === true);
}
