import { Buff, Translatable } from '.';
import { BreakthroughState } from './breakthrough';
import {
  PlayerEntity,
  CombatEntity,
  EnemyEntity,
  CombatEffectTracking,
  EntityType,
} from './entity';
import { ArtefactTechnique, Item } from './item';
import { InventoryItemState } from './reduxState';
import { Technique } from './technique';
import { PhysicalStatistic, SocialStatistic } from './stat';

export interface CombatLogEffects {
  source: string;
  damage?: number;
  barrier?: number;
  healing?: number;
  temporaryHealth?: number;
  /** Delta toxicity: positive = gained, negative = cleansed */
  toxicity?: number;
  buffsCreated?: Record<string, number>;
  buffsInflicted?: Record<string, number>;
  buffsConsumed?: Record<string, number>;
}

/**
 * Optional semantic metadata for structured analysis of log entries.
 * Used by defeatAnalysis and other systems to avoid regex-based string parsing.
 */
export interface CombatLogMeta {
  /** Name of the technique or buff that was executed */
  techniqueName?: string;
  /** A technique whose requirements were met and whose effects actually ran. */
  executedTechnique?: string;
  /** Final hit across barrier, temporary health and HP after mitigation. */
  resolvedHit?: number;
  damageTarget?: EntityType;
  /** True when this hit took the target from positive HP to zero or below. */
  lethalHit?: boolean;
  /** True when the technique failed to execute */
  failed?: boolean;
  /** The resource that was insufficient/excessive when a technique failed */
  failedResource?: string;
  /** True when this entry records a self-damage event */
  selfDamage?: boolean;
  /** Remaining HP of the target after this damage event */
  remainingHp?: number;
  /** True when this entry marks the end of a round */
  roundEnd?: boolean;
  /** Name of a weapon guardian puppet destroyed by this hit. */
  puppetDeath?: string;
  /** True when this entry is a turn section header (Player's Turn, Enemy's Turn, etc.) */
  turnHeader?: boolean;
}

export interface CombatEntitySnapshot {
  hp: number;
  maxHp: number;
  barrier: number;
  stance?: string;
}

export interface CombatPartyMemberSnapshot extends CombatEntitySnapshot {
  partyId?: string;
}

export interface CombatStateSnapshot {
  player?: CombatEntitySnapshot;
  enemy?: CombatEntitySnapshot;
  playerParty?: CombatPartyMemberSnapshot[];
  enemyParty?: CombatPartyMemberSnapshot[];
}

/** A single buff's stack count at a point in time, with the data needed to render it. */
export interface CombatBuffSnapshot {
  stacks: number;
  icon: string;
  colour?: string;
  displayName?: Translatable;
}

/** Cumulative effect tracking + current buff stacks for one entity at the end of a round. */
export interface CombatEntityRoundSnapshot {
  /** Cumulative effect tracking totals (mirrors entity.effectTracking) at this round. */
  effectTracking: Record<string, CombatEffectTracking>;
  /** Buff stacks held at this round, keyed by buff name (stacks summed across instances). */
  buffStacks: Record<string, CombatBuffSnapshot>;
  /** Current HP of the entity at this round. */
  hp: number;
  /** Max HP of the entity at this round. */
  maxhp: number;
  /** Current barrier of the entity at this round. */
  barrier: number;
  /** Max barrier of the entity at this round. */
  maxbarrier: number;
}

/**
 * Snapshot of combat data captured at the end of each round, used to render
 * round-by-round graphs in the combat results dialog. Player-side party members
 * are keyed by partyId (falling back to their index). The optional enemy slot
 * lets the same graphs visualize what was inflicted on the opposing entity.
 */
export interface CombatRoundSnapshot {
  round: number;
  player: CombatEntityRoundSnapshot;
  party: Record<string, CombatEntityRoundSnapshot>;
  /** Snapshot of the opposing entity (effect tracking, buff stacks, HP/barrier)
   *  at this round. Absent for legacy saves captured before enemy tracking. */
  enemy?: CombatEntityRoundSnapshot;
}

/** Indexed, append-only history shared by ordinary logs and paged replays. */
export interface CombatLogView extends Iterable<CombatLogEntry> {
  readonly length: number;
  at(index: number): CombatLogEntry | undefined;
  slice(start?: number, end?: number): CombatLogEntry[];
}

export interface CombatLogEntry {
  path: string;
  /** Which entity this log entry is about */
  entity: EntityType;
  /** UUID of the specific party member — only set when entity is PlayerParty or EnemyParty */
  partyId?: string;
  /**
   * Deferred translation, resolved with t() at render time (CombatLog, debug tools,
   * mod API). Built with tr()/trConcat() in the combat sim so translation never runs
   * in the hot combat loop. Plain strings remain valid (t passes them through).
   */
  message: Translatable;
  effects?: CombatLogEffects;
  meta?: CombatLogMeta;
  /** Snapshot of HP/barrier for all combat entities at the moment this entry was created */
  state?: CombatStateSnapshot;
}

export interface StanceTracking {
  techniques: string[];
  name: string;
  count: number;
}

export interface PlayerStanceData {
  playerStanceIndex: number;
  usedPlayerStanceOpeners: boolean[];
  lastPlayerStance: string;
  lastCycleKey?: string;
  /**
   * Tracks how many times each conditional stance has fired, keyed by its
   * index in the stored style. Used to enforce the `maxCount` cap on `ConditionalStoredRule`.
   */
  usedConditionalStanceCounts?: Record<string, number>;
  /**
   * Tracks how many times each conditional cycle has been activated, keyed by
   * cycle id. Used to enforce the `maxCount` cap on `ConditionalCycle`.
   */
  usedConditionalCycleCounts?: Record<string, number>;
}

export interface CurrentCombatState {
  player: PlayerEntity | undefined;
  playerState: CombatEntity | undefined;
  breakthrough: BreakthroughState | undefined;
  playerStanceData: PlayerStanceData | undefined;

  enemies: EnemyEntity[];
  foughtEnemies: EnemyEntity[];
  enemyState: CombatEntity | undefined;
  lastEnemyStance: string | undefined;

  // Multi-phase enemy support
  currentPhase: number; // Index of current phase (0 = base enemy, 1+ = phases)
  allPhases: EnemyEntity[]; // All phases for current enemy [base, phase1, phase2, ...]
  phaseTransitioning: boolean; // True during phase transition animation

  roundNum: number;
  roundState: RoundState | undefined;
  consumedPills: number;

  noEnhancement?: boolean;
  noCrit?: boolean;
  trainingMode?: boolean;
  isSpar?: boolean;
  playerEffectTracking: Record<string, CombatEffectTracking>;
  enemyEffectTracking: Record<string, CombatEffectTracking>;
  stanceTracking: Record<string, StanceTracking>;
  partyStanceTracking: Record<number, Record<string, StanceTracking>>; // Keyed by party member index
  /** Enemy stance usage (name + count) for the combat results dialog's enemy tab.
   *  Absent for legacy saves / preview states captured before enemy tracking. */
  enemyStanceTracking?: Record<string, StanceTracking>;
  pillTracking: Record<string, InventoryItemState>;
  autoUseRowTracking: Record<number, number>;
  inventoryItems?: InventoryItemState[];
  loot: Item[];
  kills: { name: string; displayName?: Translatable }[];
  qi: number;
  combatState: 'victory' | 'defeat' | undefined;
  defeatReason?: 'death' | 'flee';
  combatLog: CombatLogEntry[];
  /** Per-round snapshots of player-side effect tracking and buff stacks (for results graphs). */
  roundSnapshots?: CombatRoundSnapshot[];
  gameFlags: Record<string, number>;

  // Pre-calculated loot for each enemy (in order)
  precalculatedLoot: { items: Item[]; qi: number }[];

  // Track if we've already triggered loot burst for current enemy
  lootBurstTriggered: boolean;

  lootBurstQueue: {
    id: string;
    loot: Item[];
    qi: number;
    enemyPosition: { x: number; y: number };
    playerPosition: { x: number; y: number };
  }[];

  previewCallbacks?: {
    onBuffFailed: (buff: Buff) => void;
  };

  /** Permanent stat changes accumulated during combat to be applied to the player on exit. */
  permanentStatChanges?: Partial<Record<PhysicalStatistic | SocialStatistic, number>>;
}

export interface RoundState {
  player: EntityRoundState;
  enemy: EntityRoundState;

  playerArtefacts: ArtefactRoundState[];
  enemyArtefacts: ArtefactRoundState[];

  playerParty: EntityRoundState[];
  enemyParty: EntityRoundState[];

  roundQueue: RoundStep[];
  delay: number;
}

export type RoundStep =
  | PlayerRoundStep
  | PlayerArtefactRoundStep
  | PlayerPartyRoundStep
  | EnemyRoundStep
  | EnemyArtefactRoundStep
  | EnemyPartyRoundStep
  | BuffsRoundStep
  | BuffsRoundStartStep
  | EndRoundStep;

export interface PlayerRoundStep {
  kind: 'player';
}

export interface PlayerArtefactRoundStep {
  kind: 'playerArtefact';
  index: number;
}

export interface PlayerPartyRoundStep {
  kind: 'playerParty';
  index: number;
}

export interface EnemyArtefactRoundStep {
  kind: 'enemyArtefact';
  index: number;
}

export interface EnemyPartyRoundStep {
  kind: 'enemyParty';
  index: number;
}

export interface EnemyRoundStep {
  kind: 'enemy';
}

export interface BuffsRoundStep {
  kind: 'buffs';
}

export interface BuffsRoundStartStep {
  kind: 'buffsStart';
}

export interface EndRoundStep {
  kind: 'end';
}

export interface EntityRoundState {
  techniques: Technique[];
  used: Technique[];
  doneUltimate: boolean;
}

export interface ArtefactRoundState {
  techniques: ArtefactTechnique[];
  used: ArtefactTechnique[];
}
