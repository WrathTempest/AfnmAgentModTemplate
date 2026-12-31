import type {
  BattleCreation,
  BattleEncounter,
  BattleFormation,
  BattlePosition,
  BattleResult,
  BattleRealmMode,
  BattleRosterUnit,
  BattleUnit,
  BattleUnitDefinition,
  QuestBattleDefinition,
} from './battle';
import type {
  BattleArt,
  BattleArtType,
  BattleArtTargetting,
  BattleArtCondition,
  BattleArtEffect,
  BattleBuff,
  BattleGrantResourceEffect,
} from './battleArt';
import type { BattleArtLoadout } from './battle';
import type { Realm } from './realm';
import type { Scaling } from './stat';
import type { ActiveBattleTreasure } from './battleTreasure';
import type { BattleTreasureItem } from './item';
import type { GameEventState } from './reduxState';

export interface BattlesState {
  /** The event is suspended at its battle step throughout preparation and playback. */
  eventStateSnapshot?: GameEventState;
  /** Preparations retained while leaving an event quest battle. */
  eventPreparations?: Record<string, EventBattlePreparation>;
  /** Player progression. Optional so saves from before sect raids retain safe defaults. */
  learnedPlayerArts?: string[];
  playerArts?: Partial<Record<BattleArtType, string>>;
  raid?: {
    id: string;
    realm: Realm;
    realmMode?: BattleRealmMode;
    rosterIds: string[];
    definition?: QuestBattleDefinition;
    roster?: BattleRosterUnit[];
  };
  // Preparation and loadouts
  encounter: string;
  realm: Realm;
  formation: BattleFormation;
  savedFormations: BattleFormation[];
  loadouts: Record<string, BattleArtLoadout>;
  // Immutable replay inputs. Live simulation and playback stay in React.
  active?: {
    id: string;
    initial: BattleStart;
    settled: boolean;
    result?: BattleResult;
  };
  // Campaign results
  cleared: string[];
}

export interface EventBattlePreparation {
  sourceQuest: { name: string; index: number };
  encounter: string;
  formation: BattleFormation;
  raid: NonNullable<BattlesState['raid']>;
}

/** Freeze deployment inputs once so later roster or formation edits cannot change a replay. */
export interface BattleStart {
  seed: number;
  encounter: BattleEncounter;
  formation: BattleFormation;
  roster: BattleRosterUnit[];
  enemies: Record<string, BattleUnitDefinition>;
  treasures?: Record<string, BattleTreasureItem>;
}

export interface BattleCatalogue {
  treasures?: Record<string, BattleTreasureItem>;
  arts: Record<string, BattleArt>;
  buffs: Record<string, BattleBuff>;
  enemies: Record<string, BattleUnitDefinition>;
}

/** Geometry resolved from categorical ranges. Never authored in battle art data. */
export type BattleResolvedShape =
  | { kind: 'circle'; radius: number }
  | { kind: 'cone'; radius: number; angle: number }
  | { kind: 'line'; length: number; width: number };

/** A distinct burst retains its own recipients, including overlaps. */
export interface BattleTargetBatch {
  targets: number[];
  origin: number;
  anchor: number;
  position?: BattlePosition;
}

export interface EffectContext {
  treasure?: { side: 'ally' | 'enemy'; slot: number };
  // Source, selection and deterministic expression sampling
  caster: number;
  origin: number;
  target: number;
  targetting?: BattleArtTargetting;
  targetGroups?: {
    primary?: BattleTargetBatch[];
    named: Record<string, BattleTargetBatch[]>;
  };
  position?: BattlePosition;
  /** Prospective caster position when evaluating an approach before casting. */
  approachPosition?: BattlePosition;
  /** Prospective field membership while deciding whether placement is useful. */
  fieldPreview?: {
    identity: string;
    shape: BattleResolvedShape;
    position: BattlePosition;
    direction: BattlePosition;
  };
  art: BattleArt;
  release: number;
  random: number;
  // Captured payment and evaluation state
  consumed: number;
  values: Record<string, number>;
  event: Record<string, number>;
  status?: number;
  buff?: string;
  statusValues?: Record<string, number>;
  cohort?: number;
  stacks?: number;
  tick?: number;
  age?: number;
  field?: number;
  damageSources?: { amount: number; context: EffectContext }[];
  damageChargeFraction?: number;
  indirect?: boolean;
  independentCurse?: boolean;
  excludedCharge: number[];
  visited: number[];
}

export interface ActiveBattleBuff {
  id: number;
  definition: BattleBuff;
  caster: number;
  stacks: number;
  art: BattleArt;
  expires?: number;
  nextTicks: number[];
  variables: Record<string, number>;
  context: EffectContext;
  cohort?: number;
  stats?: BattleBuff['stats'];
}

export type TimedEffect = {
  id: number;
  expires: number;
  context: EffectContext;
  condition?: BattleArtCondition;
} & (
  | { kind: 'dodge'; hits?: number }
  | {
      kind: 'intercept';
      percent: number;
      percentScaling: Scaling;
      interceptor: number;
      guardRange?: number;
      budget?: number;
      budgetKey?: string;
    }
  | {
      kind: 'amplify';
      amount: number;
      budget: number;
      uses: number;
    }
);

export interface BattleActor extends BattleUnit {
  // Derived attributes and active effects
  base: { maxhp: number; maxbarrier: number; power: number; speed: number };
  statuses: ActiveBattleBuff[];
  modifiers: TimedEffect[];
  cast?: { context: EffectContext; starts: number; ends: number };
  // Action scheduling and controls
  nextAction: number;
  stunUntil: number;
  used: string[];
  openingChecked: boolean;
  defeated: boolean;
  // Movement and creation ownership
  approach?: { art: string; target: number };
  guardTarget?: number;
  guardUntil?: number;
  markedEnemy?: number;
  creationNextTicks?: number[];
  hostileWounds?: number;
  chargeApplications?: number[];
  barrierSources?: { amount: number; context: EffectContext }[];
  creation?: BattleCreation;
  endsOnOwnerDefeat?: boolean;
  /** Original ally copied by this reflection, separate from its summoner. */
  reflectionOf?: number;
  rebuildDelay?: number;
  rebuildAt: Record<string, number>;
  excludedCharge: number[];
  // Finisher charging and Desperation
  chargeWindow: { second: number; amount: number };
  landedReleases: number[];
  healthCeiling?: number;
}

export interface ScheduledEffect {
  id: number;
  at: number;
  context: EffectContext;
  effect: BattleArtEffect;
  hit: number;
  hits: number;
  successful: boolean;
  chain?: { visited: number[] };
}

export interface BattleField {
  id: number;
  key: string;
  context: EffectContext;
  effect: Extract<BattleArtEffect, { kind: 'field' }>;
  shape?: BattleResolvedShape;
  direction: BattlePosition;
  position: BattlePosition;
  expires?: number;
  starts?: number;
  recipientTotals?: Record<number, number>;
  nextTick: number;
  tick: number;
}

export interface BattleCohort {
  id: number;
  members: number[];
  variables: Record<string, number>;
}

export interface BattleVisualEvent {
  id: number;
  time: number;
  kind: BattleArtEffect['kind'] | 'release' | 'defeat' | 'dodge' | 'treasure';
  treasure?: { side: 'ally' | 'enemy'; slot: number };
  caster: number;
  target: number;
  from: BattlePosition;
  to: BattlePosition;
  art: BattleArt;
  amount?: number;
  /** Resolved damage in multiples of the caster's base Power, captured at impact for presentation. */
  impact?: number;
  shape?: BattleResolvedShape;
}

/** Everything needed to resume a fixed-step simulation. Contains only saveable data. */
export interface BattleSnapshot {
  // Content and deployment
  version: 1;
  encounter: BattleEncounter;
  formation: BattleFormation;
  roster: BattleRosterUnit[];
  // Runtime state
  actors: BattleActor[];
  treasures?: ActiveBattleTreasure[];
  resourceGainBudgets?: Record<string, { tokens: number; time: number }>;
  queuedResourceGrants?: {
    target: number;
    remaining: number;
    expires?: number;
    context: EffectContext;
    effect: BattleGrantResourceEffect;
  }[];
  fields: BattleField[];
  effects: ScheduledEffect[];
  cohorts: BattleCohort[];
  interceptBudgets?: Record<string, number>;
  // Presentation events
  visuals: BattleVisualEvent[];
  // Clock, random state and reinforcement progress
  tick: number;
  remainder: number;
  random: number;
  sequence: number;
  waves: number[];
  reinforcementTime?: number;
  /** Battle time when every scheduled reinforcement wave was deployed. */
  desperationStartTime?: number;
  /** Units already pulled from the end of each scheduled batch for emergency replenishment. */
  reinforcementUsed?: Record<number, number>;
  result?: BattleResult;
}
