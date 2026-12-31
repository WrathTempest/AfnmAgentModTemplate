import type { CraftingTechniqueType, CraftingRecipeStats } from './craftingTechnique';
import type { CraftingCondition } from './crafting';
import type { CraftingEntity } from './entity';
import type { RecipeItem, ItemDesc } from './item';
import type { GameEventState } from './reduxState';
import type { Translatable } from './translatable';

export interface ForgeWorksData {
  heat: number;
}

export interface AlchemicalArtsData {
  charges: CraftingTechniqueType[];
  lastCombo: CraftingTechniqueType[];
}

export interface InscribedPatternsData {
  currentBlock: CraftingTechniqueType[];
  completedBlocks: number;
  stacks: number;
}

export interface ResonanceData {
  resonance: CraftingTechniqueType | undefined;
  strength: number;
  pendingResonance?: CraftingTechniqueType;
  pendingCount: number;
}

export interface EnhancingEchoData {
  /** The type of the first action of the current pair, awaiting its echo. */
  attunedType: CraftingTechniqueType | undefined;
  /** Bumped on every resolved action so the UI can replay its one-shot burst. */
  pulseKey?: number;
  /** Outcome of the most recent action; drives which burst visual plays. */
  lastOutcome?: 'attune' | 'echo' | 'discord';
  /** Technique type of the most recent action, used for the burst colour. */
  lastActionType?: CraftingTechniqueType;
}

export interface EccentricDecreeData {
  /** The bar the decree currently demands progress on. */
  focusedBar: 'completion' | 'perfection';
  /** Clamped completion/perfection after the most recent individual change, for delta detection. */
  lastCompletion: number;
  lastPerfection: number;
  /** Bar values at the start of the current action, used to defer focus flips until its effects resolve. */
  actionStartCompletion?: number;
  actionStartPerfection?: number;
  /** Bumped on every action so the UI can replay its one-shot pulse/crack visuals. */
  pulseKey?: number;
  /** Bar raised correctly this action (pulse), if any. */
  pulseBar?: 'completion' | 'perfection';
  /** Bar strayed onto this action (cracks flash), if any. */
  crackBar?: 'completion' | 'perfection';
  /** `progress.step` at the last bar change that wrote pulse/crack flags.
   *  The next change whose step differs is the first of a new turn and clears
   *  the previous turn's stale visuals before scoring itself. */
  lastVisualStep?: number;
}

/** Captivating Cadence tracks a growing run of non-repeating action types. */
export interface CaptivatingCadenceData {
  lastAction?: CraftingTechniqueType;
  chain: number;
  pulseKey?: number;
  lastOutcome?: 'build' | 'break';
}

export interface ReturningCycleData {
  /** Completed 10%-of-starting-pool units currently held for Stabilize. */
  charges: number;
  /** Qi spent toward the next Charge. This remainder survives a cash-out. */
  storedQi: number;
  /** The fixed amount of Qi that creates one Charge for this craft. */
  chargeSize: number;
  /** Bumped after each action so the UI can replay its one-shot response. */
  pulseKey?: number;
  lastOutcome?: 'charge' | 'drain' | 'release';
}

export interface HarmonyData {
  returningCycle?: ReturningCycleData;
  forgeWorks?: ForgeWorksData;
  alchemicalArts?: AlchemicalArtsData;
  inscribedPatterns?: InscribedPatternsData;
  resonance?: ResonanceData;
  enhancingEcho?: EnhancingEchoData;
  eccentricDecree?: EccentricDecreeData;
  captivatingCadence?: CaptivatingCadenceData;
  recommendedTechniqueTypes: CraftingTechniqueType[];
  additionalData?: unknown;
}

/** The costs actually paid by an action before its end-of-turn harmony resolves. */
export interface CraftingActionResolution {
  poolCost: number;
  stabilityCost: number;
  succeeded: boolean;
}

export interface CraftingEffectTracking {
  icon: string;
  background: string;
  completion: number;
  perfection: number;
  poolSpend: number;
  poolRestore: number;
  stabilitySpend: number;
  stabilityRestore: number;
}

export interface ChanceAttempt {
  p: number;
  success: boolean;
}

export interface ActionTracking {
  name: string;
  count: number;
  chanceTrials: number;
  chanceSuccesses: number;
  attempts: ChanceAttempt[];
}

/** A single crafting buff's stack count at a point in time, with data to render it. */
export interface CraftingBuffSnapshot {
  stacks: number;
  icon: string;
  displayName?: Translatable;
}

/** Cumulative effect tracking + current buff stacks captured at the end of a step. */
export interface CraftingStepSnapshot {
  step: number;
  effectTracking: Record<string, CraftingEffectTracking>;
  buffStacks: Record<string, CraftingBuffSnapshot>;
}

export interface ProgressState {
  /** Unique action identity for once-per-action crit cycles. */
  critActionSerial?: number;
  completion: number;
  perfection: number;
  stability: number;
  stabilityPenalty: number;
  condition: CraftingCondition;
  nextConditions: CraftingCondition[];
  harmony: number;
  harmonyTypeData?: HarmonyData;
  step: number;
  effectTracking: Record<string, CraftingEffectTracking>;
  actionTracking: Record<string, ActionTracking>;
  pillTracking: Record<string, number>;
  lastActionType?: CraftingTechniqueType;
  /** Per-step snapshots of effect tracking and buff stacks (for results graphs). */
  stepSnapshots?: CraftingStepSnapshot[];
}

/**
 * How far past its targets a finished craft actually got, as a continuous multiple of the
 * recipe's own targets (1 = hit the target exactly, 2.3 = well past it). The craft tier only
 * records which of the four outcomes was reached, which is too coarse to rank one craft against
 * another, so a crafting competition scores off these instead.
 */
interface CraftingResultScore {
  completionRatio?: number;
  perfectionRatio?: number;
  /** Quality tiers the finished craft reached, the same count a custom threshold bar
   *  reads while the pot is worked. 0 on a craft that reached none. Scored against the
   *  step's custom threshold when the craft came out of an event. */
  qualityTiers?: number;
  /** Pills replicated during this craft, returned separately from material refunds. */
  replicatedPills?: ItemDesc[];
}

export interface FailedCraftingResult extends CraftingResultScore {
  state: 'failed';
  item?: undefined;
  quality?: undefined;
  refund?: ItemDesc[];
}

export interface SuccessCraftingResult extends CraftingResultScore {
  state: 'basic' | 'perfect' | 'sublime';
  item: ItemDesc;
  refund: ItemDesc[];
}

export type CraftingResult = FailedCraftingResult | SuccessCraftingResult;

export interface CraftingTrainingMode {
  flagKey: string;
  tier: number;
  recipeTypeId: string;
  conditionName?: string;
}

export interface CraftingState {
  player?: CraftingEntity;
  recipe?: RecipeItem;
  recipeStats?: CraftingRecipeStats;
  progressState?: ProgressState;
  consumedPills: number;
  craftingLog: string[];
  craftResult?: CraftingResult;
  trainingMode?: CraftingTrainingMode;
  /** Snapshot of entire event state when crafting started, restored on completion */
  eventStateSnapshot?: GameEventState;
  /**
   * Recipe day cost BEFORE the completion-based speedup is applied, captured at
   * Begin Craft. Issue #8867 moves the day-cost adjustment from clicking Begin
   * Craft to Craft Completion so the speedup reflects what the player achieved
   * in this craft, not their previous best. CraftCompleteDialog reads this
   * back and feeds it through `getCraftDaysForCompletion` against
   * `progressState.completion` when the player returns from the craft.
   */
  baseDays?: number;
  inCraftingRoom?: boolean;
}
