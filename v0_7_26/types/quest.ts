import type { Translatable } from './translatable';
import type { EventStep, GameEvent } from './event';
import type { ItemDesc } from './item';
import type { StoredStyle } from './entity';
import type { SectMission } from './location';

export interface Quest {
  name: string;
  displayName?: Translatable;
  description: Translatable;
  category:
    'main' | 'side' | 'missionHall' | 'vaultMission' | 'craftingMission' | 'requestBoard' | 'guild' | 'breakthrough';
  guild?: string;
  steps: QuestStep[];
  rewards: QuestReward[];
  acceptFlags?: Record<string, number>;
  /** Allow cancellation through this step, releasing the supplied global flags. */
  abandonment?: { throughStep: number; flags: Record<string, number> };
  /** Mission Hall availability authored alongside this quest. */
  missionOffer?: Omit<SectMission, 'quest'>;

  /** Days consumed by completing the quest's current event. */
  timeCostDays?: number;

  failureCondition?: string;
  cost?: number;
}

export interface QuestProgressState {
  name: string;
  seenUpTo: number;
  completed: number[];
  killTally: Record<string, number>;
  raidsComplete: number;
  waitMonths?: Record<number, number>;
  /** Successful expeditions counted separately for each active expedition objective. */
  expeditionsComplete?: Record<number, number>;
  /** Items sold toward each active sale objective. */
  soldItems?: Record<number, number>;
  /**
   * Multiplier applied to every reward this mission grants at the mission hall.
   * Defaults to 1 when unset. Written during the quest's events by a
   * `questRewardMultiplier` step (e.g. a larger contribution earning more
   * favour), so it is scoped to this single mission run with no global state.
   */
  rewardMultiplier?: number;
  /** Absolute calendar month when this quest expires. Unset quests never expire. */
  deadlineMonth?: number;
  guidance?: {
    discipleId: string;
    puppetId: string;
    targetTier: number;
    /** Fixed health and power multiplier proven with the reference build. */
    weakeningFactor?: number;
    calibrationVersion?: number;
    /** A successful trial unlocks the mission hall reward step. */
    completed: boolean;
    /** Style presets belong only to this accepted guidance mission. */
    storedStyles?: StoredStyle[];
  };
}

export type QuestReward =
  | ItemQuestReward
  | MoneyQuestReward
  | FavourQuestReward
  | ReputationQuestReward
  | GuildApprovalQuestReward;

interface ItemQuestReward {
  kind: 'item';
  item: ItemDesc;
  amount: number;
}

interface MoneyQuestReward {
  kind: 'money';
  amount: number;
}

interface FavourQuestReward {
  kind: 'favour';
  amount: number;
}

interface ReputationQuestReward {
  kind: 'reputation';
  amount: number;
  name: string;
  max?: number;
}

interface GuildApprovalQuestReward {
  kind: 'approval';
  amount: number;
  guild: string;
}

export type QuestStep =
  | EventQuestStep
  | GuidanceQuestStep
  | ExplorationEventQuestStep
  | ConditionQuestStep
  | CollectQuestStep
  | SellQuestStep
  | MissionHallQuestStep
  | FlagValueQuestStep
  | SpeakToCharacterQuestStep
  | KillQuestStep
  | WaitQuestStep
  | RaidQuestStep
  | ExpeditionQuestStep;

export interface ExpeditionQuestStep extends QuestStepBase {
  kind: 'expedition';
  amount: number;
  /** Omit to accept any expedition. */
  expedition?: string;
  /** All named companions must be on the expedition team. */
  requiredCompanions?: string[];
}

interface QuestStepBase {
  hint: Translatable;
  /** Extra conversations available only while this step is current. They do not complete it. */
  optionalDialogues?: QuestStepDialogue[];
}

export interface QuestStepDialogue {
  character: string;
  name: Translatable;
  event: EventStep[];
  condition?: string;
}

interface GuidanceQuestStep extends QuestStepBase {
  kind: 'guidance';
  location: string;
  locations?: string[];
}

interface EventQuestStep extends QuestStepBase {
  kind: 'event';
  event: GameEvent;
  /** Locations where this event can be started. Defaults to the event's location. */
  locations?: string[];
  completionCondition?: string;
}

export interface ExplorationEventQuestStep extends QuestStepBase {
  kind: 'explorationEvent';
  event: GameEvent;
  locations: string[];
  completionCondition?: string;
  triggerChance?: number;
}

interface ConditionQuestStep extends QuestStepBase {
  kind: 'condition';
  completionCondition: string;
  /** Recurring calendar date shown as a live countdown beneath this objective. */
  calendarCountdown?: {
    year: number;
    month: number;
    recurrenceYears: number;
  };
  /** Optional live flag progress displayed beneath the active objective. */
  progressBar?: {
    flag: string;
    target: number;
  };
}

interface CollectQuestStep extends QuestStepBase {
  kind: 'collect';
  item: string;
  alternates?: string[];
  amount: number;
  completionCondition?: string;
  /** Character who sells or otherwise provides the requested item. */
  character?: string;
  /** Alternate hint selected at render time when a recipe produces a target item. */
  craftableHint?: Translatable;
}

interface SellQuestStep extends QuestStepBase {
  kind: 'sell';
  item: string;
  amount: number;
}

export interface KillQuestStep extends QuestStepBase {
  kind: 'kill';
  enemy: string;
  amount: number;
}

export interface MissionHallQuestStep extends QuestStepBase {
  kind: 'missionHall';
  /** Additional locations where rewards can be claimed without a mission hall. */
  locations?: string[];
  consume?: {
    item: string;
    amount: number;
  };
}

interface FlagValueQuestStep extends QuestStepBase {
  kind: 'flagValue';
  flag: string;
  value: number;
}

interface SpeakToCharacterQuestStep extends QuestStepBase {
  kind: 'speakToCharacter';
  character: string;
  event: EventStep[];
  completionCondition?: string;
}

interface WaitQuestStep extends QuestStepBase {
  kind: 'wait';
  months: number;
}

export interface RaidQuestStep extends QuestStepBase {
  kind: 'raid';
  amount: number;
}
