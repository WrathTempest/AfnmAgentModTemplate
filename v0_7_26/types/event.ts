import type { BattleRealmMode, EventBattleSetup } from './battle';
import type { Translatable } from './translatable';
import type { GameScreen } from './GameScreen';
import type { MusicName, SoundEffectName } from './audio';
import type { Buff } from './buff';
import type { FollowCharacterDefinition, SpeechPose } from './character';
import type { CraftCustomThreshold } from './crafting';
import type { CraftingBuff } from './craftingBuff';
import type { IntimateTrait } from './dualCultivation';
import type { TechniqueElement } from './element';
import type { EnemyEntity } from './entity';
import type { EnemyBuilderData } from './enemyBuilder';
import type { FormationGlyphId, FormationNodeId, FormationWinCondition } from './formation';
import type { ItemDesc } from './item';
import type { Realm, RealmProgress } from './realm';
import type { RootState } from './reduxState';
import type { PhysicalStatistic, ReputationTier, SocialStatistic } from './stat';
import type { TournamentRoundKind } from './tournament';
import type { SectRank } from './sect';

export interface TriggeredEvent {
  prepareEvent?: (state: RootState) => GameEvent;
  event: GameEvent;
  name: string;
  trigger: string;
  screens: GameScreen[];
  locations?: string[];
  triggerChance?: number;
  resetMonths?: { min: number; max: number };
  usesCooldown?: boolean;
  minLocationCharacters?: number;
  requiredLocationCharacters?: string[];
  /**
   * Optional override (in months) for the decay window of the repeat penalty
   * applied each time this event fires. Leave undefined to use the default
   * (REPEAT_PENALTY_DURATION_MONTHS). The penalty softens the trigger chance
   * for a window after firing, on top of any `resetMonths` cooldown.
   */
  repeatPenaltyMonths?: number;
}

export interface GameEvent {
  location: string;
  recapMetric?: string;
  recapMetricAmount?: number;
  /** Require a quest to be active at a specific step before this event can start. */
  requiredQuestStep?: { questName: string; stepIndex: number };
  /** Initial speaker for interaction-driven events that begin with a condition. */
  character?: string;
  steps: EventStep[];
  onCompleteFlags?: { flag: string; value: number }[];
}

export const EVENT_STEP_KINDS = [
  'text',
  'speech',
  'startGroup',
  'endGroup',
  'combat',
  'battle',
  'crafting',
  'choice',
  'conditional',
  'rankReactiveDialogue',
  'flag',
  'questRewardMultiplier',
  'exit',
  'createBuff',
  'consumeBuff',
  'addItem',
  'addMultipleItem',
  'dropItem',
  'schoolBiasedDrop',
  'removeItem',
  'displayAddItem',
  'displayRemoveItem',
  'replaceItem',
  'location',
  'quest',
  'money',
  'favour',
  'destiny',
  'reputation',
  'qi',
  'unlockLocation',
  'unlockAltar',
  'setCharacter',
  'pose',
  'setMultiCharacter',
  'clearCharacter',
  'label',
  'gotoLabel',
  'unlockCraftingTechnique',
  'unlockTechnique',
  'unlockAuctionTechnique',
  'addRecipe',
  'addManual',
  'learnNpcStances',
  'talkToCharacter',
  'tradeWithCharacter',
  'craftWithCharacter',
  'fightCharacter',
  'markBeatCharacter',
  'markDidEncounter',
  'changeHp',
  'passTime',
  'analytics',
  'approval',
  'progressRelationship',
  'selectRelationshipPath',
  'updateCharacterDefinition',
  'markGifted',
  'auction',
  'markCalendarEventComplete',
  'advanceMysticalRegion',
  'craftSkill',
  'tournament',
  'dualCultivation',
  'teamUp',
  'craftingTeamUp',
  'addFollower',
  'breakParty',
  'expeditionCompanionEvents',
  'clearTeamUp',
  'setTradeCooldown',
  'setPatrolCooldown',
  'setCustomCooldown',
  'compressCore',
  'changeScreen',
  'changeBGM',
  'clearChangeBGM',
  'addGuildApproval',
  'advanceGuildRank',
  'advanceSectRank',
  'overridePlayerRealm',
  'setContentRealmOverride',
  'setAidBreakthroughCooldown',
  'increasePillarSlots',
  'stoneCutting',
  'formationPuzzle',
  'spawnMapEvent',
  'giveItem',
  'raiseHiddenPotential',
  'studyItem',
  'oreExtractor',
  'changePhysicalStat',
  'changeSocialStat',
  'status',
  'clearStatus',
] as const;

export type EventStepKind = (typeof EVENT_STEP_KINDS)[number];

export interface BaseEventStep {
  kind: EventStepKind;
  condition?: string;
}

export type EventStep =
  | TextStep
  | SpeechStep
  | StartGroupStep
  | EndGroupStep
  | CombatStep
  | BattleStep
  | CraftingStep
  | ChoiceStep
  | ConditionalStep
  | RankReactiveDialogueStep
  | SetFlagStep
  | SpawnMapEventStep
  | QuestRewardMultiplierStep
  | ExitStep
  | CreateBuffStep
  | ConsumeBuffStep
  | ChangeLocationStep
  | AddItemStep
  | RemoveItemStep
  | DisplayAddItemStep
  | DisplayRemoveItemStep
  | AddQuestStep
  | ChangeMoneyStep
  | ChangeFavourStep
  | AddDestinyStep
  | ChangeReputationStep
  | QiStep
  | UnlockLocationStep
  | ClearCharacterStep
  | SetCharacterStep
  | PoseStep
  | SetMultiCharacterStep
  | LabelStep
  | GotoLabelStep
  | UnlockCraftingTechniqueStep
  | TalkToCharacterStep
  | TradeWithCharacterStep
  | CraftWithCharacterStep
  | FightCharacterStep
  | MarkBeatCharacterStep
  | MarkDidEncounterStep
  | ChangeHpStep
  | PassTimeStep
  | ReportAnalyticsStep
  | ApprovalStep
  | ProgressRelationshipStep
  | MarkGiftedStep
  | UpdateCharacterDefinitionStep
  | AuctionStep
  | MarkCalendarEventCompleteStep
  | AddMultipleItemStep
  | AdvanceMysticalRegionStep
  | CraftSkillStep
  | TournamentStep
  | TeamUpStep
  | CraftingTeamUpStep
  | AddFollowerStep
  | BreakPartyStep
  | ClearTeamUpStep
  | UnlockAltarStep
  | DropItemStep
  | SchoolBiasedDropStep
  | CompressCoreStep
  | ChangeScreenStep
  | UnlockTechniqueStep
  | UnlockAuctionTechniqueStep
  | AddRecipeStep
  | AddManualStep
  | LearnNpcStancesStep
  | ReplaceItemStep
  | DualCultivationStep
  | ChangeBGMStep
  | ClearChangeBGMStep
  | AddGuildApprovalStep
  | AdvanceGuildRankStep
  | AdvanceSectRankStep
  | OverridePlayerRealmStep
  | SetContentRealmOverrideStep
  | SetAidBreakthroughCooldownStep
  | IncreasePillarSlotsStep
  | StoneCuttingStep
  | FormationPuzzleStep
  | GiveItemStep
  | RaiseHiddenPotentialStep
  | StudyItemStep
  | OreExtractorStep
  | ChangePhysicalStatStep
  | ChangeSocialStatStep
  | SelectRelationshipPathStep
  | SetTradeCooldownStep
  | SetPatrolCooldownStep
  | SetCustomCooldownStep
  | StatusStep
  | ClearStatusStep
  | IncreaseInstabilityStep
  | EndExpeditionStep
  | ExpeditionCompanionEventsStep
  | AddItemsToFoundStep
  | AddItemsToExtractedStep;

export interface TextStep extends BaseEventStep {
  kind: 'text';
  text: Translatable;
  sfx?: SoundEffectName;
}

export interface SpeechStep extends BaseEventStep {
  kind: 'speech';
  character: string;
  /** Applies only to this line. Missing poses use the current story appearance. */
  pose?: SpeechPose;
  /** Hides the speaker's current realm for dialogue set earlier in their life. */
  hideRealm?: boolean;
  /** Overrides the speaker name shown in the dialogue banner while still using
   *  `character` for the portrait. Useful for reusing a generic character's
   *  portrait under a unique, one-off name. */
  nameOverride?: Translatable;
  text: Translatable;
}

/** Starts a run of event steps whose messages are shown together. */
export interface StartGroupStep extends BaseEventStep {
  kind: 'startGroup';
}

/** Ends a message group started by a preceding `startGroup` step. */
export interface EndGroupStep extends BaseEventStep {
  kind: 'endGroup';
}

export interface CombatStep extends BaseEventStep {
  kind: 'combat';
  enemies: EnemyEntity[];
  /** Enemy definitions assembled when this combat begins. */
  enemyBuilders?: EnemyBuilderData[];
  playerBuffs?: Buff[];
  numEnemies?: number;
  isSpar?: boolean;
  /**
   * Set on wandering-monster combats generated while exploring a location
   * (see createCombatEvent). Used to gate manifestation combat support, which
   * only accompanies the player during exploration, not arena/spar/story fights.
   */
  fromExploration?: boolean;
  /**
   * When true, the fight is a 1-on-1 duel: the following-character and
   * expedition-team companion buffs are skipped, so the player faces the
   * enemy alone. Use for solo challenges such as the progenitor echoes.
   */
  soloOnly?: boolean;
  bgm?: string[];
  victory: EventStep[];
  defeat: EventStep[];
}

/** A squad battle pauses the event, then resumes one authored outcome branch. */
export interface BattleStep extends BaseEventStep {
  kind: 'battle';
  title?: Translatable;
  /** Stable identity retained in saves. The encounter itself is authored below. */
  encounter: string;
  /** Mission arena and enemies are authored here, alongside the outcome branches. */
  setup: EventBattleSetup;
  realm?: Realm;
  realmMode?: BattleRealmMode;
  timeCostDays?: number;
  victory: EventStep[];
  defeat: EventStep[];
}

/** A custom threshold on an event craft, with the steps clearing it plays. */
export interface CraftingStepCustomThreshold extends CraftCustomThreshold {
  /** Steps run in place of `sublime` once the craft reaches the threshold, whether it
   *  lands on it exactly or goes past it. */
  steps: EventStep[];
  /** Require the craft to reach the Sublime tier as well as the quality mark. */
  requiresSublime?: boolean;
}

export interface CraftingStep extends BaseEventStep {
  kind: 'crafting';
  recipe: string;
  basicCraftSkill: number;
  perfectCraftSkill: number;
  sublimeCraftSkill?: number;
  /** A named quality mark this craft is scored against, shown as its own bar while the
   *  pot is worked. Clearing it runs its own steps instead of `sublime`. */
  customThreshold?: CraftingStepCustomThreshold;
  sublime?: EventStep[];
  perfect: EventStep[];
  basic: EventStep[];
  failed: EventStep[];
  useCurrentBackground?: boolean;
  buffs?: CraftingBuff[];
  forceSublimeCrafting?: boolean;
  noCompanionBuff?: boolean;
}

export interface ChoiceStep extends BaseEventStep {
  kind: 'choice';
  choices: ChoiceStepChoice[];
}

export interface ChoiceStepChoice {
  text: Translatable;
  recapMetric?: string;
  school?: TechniqueElement;
  showCondition?: string;
  condition?: EventChoiceCondition;
  hideIfDisabled?: boolean;
  children: EventStep[];
}

export type EventChoiceCondition =
  | RealmCondition
  | PhysicalStatisticCondition
  | SocialStatisticCondition
  | ItemCondition
  | BuffCondition
  | MoneyCondition
  | FavourCondition
  | MultiCondition
  | AffinityCondition
  | QiCondition
  | ReputationCondition
  | HealthCondition
  | InjuredCondition
  | SexualityCondition;

export interface RealmCondition {
  kind: 'realm';
  realm: Realm;
  mode?: 'more' | 'exact' | 'less' | 'lessOrEqual';
}

interface PhysicalStatisticCondition {
  kind: 'physicalStatistic';
  stat: PhysicalStatistic;
  amount: number;
}

interface HealthCondition {
  kind: 'hp';
  amount: number;
  mode: 'more' | 'equal' | 'less';
}

interface InjuredCondition {
  kind: 'injured';
  injured: boolean;
}

interface SexualityCondition {
  kind: 'sexuality';
  targetSex: 'male' | 'female';
}

interface SocialStatisticCondition {
  kind: 'socialStatistic';
  stat: SocialStatistic;
  amount: number;
}

interface AffinityCondition {
  kind: 'affinity';
  element: TechniqueElement;
  amount: number;
}

interface ItemCondition {
  kind: 'item';
  item: ItemDesc;
  alternates?: ItemDesc[];
  amount: number;
  displayName?: Translatable;
}

interface MoneyCondition {
  kind: 'money';
  amount: number;
}

interface FavourCondition {
  kind: 'favour';
  amount: number;
}

interface BuffCondition {
  kind: 'buff';
  buff: Buff;
  amount: number;
}

interface QiCondition {
  kind: 'qi';
  amount: number | string;
}

interface ReputationCondition {
  kind: 'reputation';
  tier: ReputationTier;
  name: string;
}

interface MultiCondition {
  kind: 'multiple';
  conditions: EventChoiceCondition[];
}

export interface ConditionalStep extends BaseEventStep {
  kind: 'conditional';
  branches: { condition: string; children: EventStep[] }[];
}

export interface RankReactiveDialogueStep extends BaseEventStep {
  kind: 'rankReactiveDialogue';
  /** The player's rank is below the current speaker's rank. */
  playerBelow: EventStep[];
  /** The player and current speaker have the same rank. */
  playerEqual: EventStep[];
  /** The player's rank is above the current speaker's rank. */
  playerAbove: EventStep[];
}

export interface SetFlagStep extends BaseEventStep {
  kind: 'flag';
  global: boolean;
  flag: string;
  value: string;
}

/**
 * Sets the reward multiplier on the active mission's progress record (the quest
 * that launched this event, `gameEvent.sourceQuest`). When that mission is later
 * turned in at the mission hall, every reward it grants is multiplied by this
 * value. Use it to record a tiered contribution made during the quest's event
 * (e.g. a larger delivery earning more favour) without any global flag state.
 */
export interface QuestRewardMultiplierStep extends BaseEventStep {
  kind: 'questRewardMultiplier';
  multiplier: number;
}

export interface ExitStep extends BaseEventStep {
  kind: 'exit';
  preventQuestStepCompletion?: boolean;
}

export interface CreateBuffStep extends BaseEventStep {
  kind: 'createBuff';
  buff: Buff;
  amount: string;
  persistBeyondEvent?: boolean;
  debuff?: boolean;
}

export interface ConsumeBuffStep extends BaseEventStep {
  kind: 'consumeBuff';
  buff: Buff;
  amount: string;
}

export interface AddItemStep extends BaseEventStep {
  kind: 'addItem';
  item: ItemDesc;
  amount: string;
}

export interface AddMultipleItemStep extends BaseEventStep {
  kind: 'addMultipleItem';
  items: { item: ItemDesc; amount: string }[];
}

export interface DropItemStep extends BaseEventStep {
  kind: 'dropItem';
  items: { item: ItemDesc; amount: string }[];
  count: string;
}

/** Ordinary item drops grouped by their school, independent of item kind. */
export type SchoolBiasedDropTable = Partial<Record<TechniqueElement, DropItemStep['items']>>;

export interface SchoolBiasedDropStep extends BaseEventStep {
  kind: 'schoolBiasedDrop';
  table: SchoolBiasedDropTable;
  /** Number of draws. Ordinary items can be selected more than once. */
  count: string;
}

export interface RemoveItemStep extends BaseEventStep {
  kind: 'removeItem';
  fromStorage?: boolean;
  item: ItemDesc;
  alternates?: ItemDesc[];
  amount: string;
}

/**
 * Display-only counterparts to addItem/removeItem. They push the same gain/loss log
 * entry (which drives the fly-in / crumble animation) but DO NOT touch the inventory.
 * Use when a thunk has already applied the inventory change and just needs the visual.
 */
export interface DisplayAddItemStep extends BaseEventStep {
  kind: 'displayAddItem';
  item: ItemDesc;
  /** Optional log line; defaults to "You gain N item". */
  text?: Translatable;
}

export interface DisplayRemoveItemStep extends BaseEventStep {
  kind: 'displayRemoveItem';
  item: ItemDesc;
  /** Optional log line; defaults to "You lose N item". */
  text?: Translatable;
}

export interface ReplaceItemStep extends BaseEventStep {
  kind: 'replaceItem';
  source: ItemDesc;
  target: ItemDesc;
}

export interface ChangeLocationStep extends BaseEventStep {
  kind: 'location';
  location: string;
  updatePlayerLocation?: boolean;
}

export interface AddQuestStep extends BaseEventStep {
  kind: 'quest';
  quest: string;
}

export interface ChangeMoneyStep extends BaseEventStep {
  kind: 'money';
  amount: string;
}

export interface ChangeFavourStep extends BaseEventStep {
  kind: 'favour';
  amount: string;
}

export interface AddDestinyStep extends BaseEventStep {
  kind: 'destiny';
  destiny: string;
}

export interface ChangeReputationStep extends BaseEventStep {
  kind: 'reputation';
  amount: string;
  name: string;
  max?: ReputationTier;
}

export interface QiStep extends BaseEventStep {
  kind: 'qi';
  amount: string;
}

export interface UnlockLocationStep extends BaseEventStep {
  kind: 'unlockLocation';
  location: string;
}

export interface UnlockAltarStep extends BaseEventStep {
  kind: 'unlockAltar';
}

/** A silent reaction from a visible character. Continues immediately to the next step. */
export interface PoseStep extends BaseEventStep {
  kind: 'pose';
  character: string;
  pose: SpeechPose;
}

export interface SetCharacterStep extends BaseEventStep {
  kind: 'setCharacter';
  character: string;
}

/**
 * Marks the scene as having multiple characters present at once, split into a
 * left-hand and a right-hand group shown facing each other at fullscreen size.
 * Each side shows ONE character at a time: the most recent member of that group
 * to speak, or the first member listed until one of them speaks (switching
 * members plays the slide transition). This lets a single side stand in for
 * several characters, supporting 3+ way conversations.
 *
 * While active, a speech line highlights the speaker's side and darkens the
 * other; a text line darkens everyone. A speech line from a character in neither
 * group, or a `clearCharacter` step, wipes the groups and returns to
 * single-character mode.
 */
export interface SetMultiCharacterStep extends BaseEventStep {
  kind: 'setMultiCharacter';
  /** Character keys in the left-hand group (face right). */
  left: string[];
  /** Character keys in the right-hand group (face left). */
  right: string[];
}

export interface ClearCharacterStep extends BaseEventStep {
  kind: 'clearCharacter';
}

export interface LabelStep extends BaseEventStep {
  kind: 'label';
  label: string;
}

export interface GotoLabelStep extends BaseEventStep {
  kind: 'gotoLabel';
  label: string;
}

export interface UnlockCraftingTechniqueStep extends BaseEventStep {
  kind: 'unlockCraftingTechnique';
  craftingTechnique: string;
}

export interface UnlockTechniqueStep extends BaseEventStep {
  kind: 'unlockTechnique';
  technique: string;
}

export interface UnlockAuctionTechniqueStep extends BaseEventStep {
  kind: 'unlockAuctionTechnique';
  ability: string;
}

export interface AddRecipeStep extends BaseEventStep {
  kind: 'addRecipe';
  recipe: string;
}

export interface AddManualStep extends BaseEventStep {
  kind: 'addManual';
  manual: string;
}

export interface LearnNpcStancesStep extends BaseEventStep {
  kind: 'learnNpcStances';
  characterName: string;
}

export interface TalkToCharacterStep extends BaseEventStep {
  kind: 'talkToCharacter';
  character: string;
}

export interface TradeWithCharacterStep extends BaseEventStep {
  kind: 'tradeWithCharacter';
  character: string;
}

export interface CraftWithCharacterStep extends BaseEventStep {
  kind: 'craftWithCharacter';
  character: string;
}

export interface FightCharacterStep extends BaseEventStep {
  kind: 'fightCharacter';
  character: string;
  isSpar?: boolean;
  /** Keep the player's starting HP and injury status on defeat. */
  restoreHpOnDefeat?: boolean;
  spawnCondition?: {
    hpMult: number;
    buffs: Buff[];
  };
  victory: EventStep[];
  defeat: EventStep[];
}

export interface MarkBeatCharacterStep extends BaseEventStep {
  kind: 'markBeatCharacter';
  character: string;
}

export interface MarkDidEncounterStep extends BaseEventStep {
  kind: 'markDidEncounter';
  character: string;
}

export interface ChangeHpStep extends BaseEventStep {
  kind: 'changeHp';
  amount: string;
}

export interface PassTimeStep extends BaseEventStep {
  kind: 'passTime';
  days: string;
}

export interface ReportAnalyticsStep extends BaseEventStep {
  kind: 'analytics';
  type: 'progression' | 'design';
  eventName: string;
  optionalName?: string;
  valueName?: string;
  value?: string;
  computedValue?: number;
}

export interface ApprovalStep extends BaseEventStep {
  kind: 'approval';
  character: string;
  amount: string;
}

export interface ProgressRelationshipStep extends BaseEventStep {
  kind: 'progressRelationship';
  character: string;
}

export interface SelectRelationshipPathStep extends BaseEventStep {
  kind: 'selectRelationshipPath';
  character: string;
  path: string;
}

export interface UpdateCharacterDefinitionStep extends BaseEventStep {
  kind: 'updateCharacterDefinition';
  character: string;
}

export interface MarkGiftedStep extends BaseEventStep {
  kind: 'markGifted';
  character: string;
  key: string;
}

export interface AuctionStep extends BaseEventStep {
  kind: 'auction';
  /** When set, reads this flag's numeric value as a realm index to use for auction generation */
  selectedRealmFlag?: string;
}

export interface MarkCalendarEventCompleteStep extends BaseEventStep {
  kind: 'markCalendarEventComplete';
  event: string;
}

export interface AdvanceMysticalRegionStep extends BaseEventStep {
  kind: 'advanceMysticalRegion';
  success: boolean;
}

export interface CraftSkillStep extends BaseEventStep {
  kind: 'craftSkill';
  amount: string;
  realm: Realm;
  realmProgress: RealmProgress;
}

/**
 * One rung of a tournament's placement-reward ladder, authored per tournament. A tier is
 * earned when the player's final placement (rank, 1 = champion) is `placementMin` or better,
 * and tiers are cumulative, so a champion (rank 1) collects every tier. The same data drives
 * both the payout and the reward displays (entry dialog, standings boxes, fight-bar rewards).
 */
export interface TournamentRewardTier {
  /** Best final rank still awarded this tier (e.g. 8 = top eight, 1 = champion only). */
  placementMin: number;
  /** Spirit stones awarded. */
  money?: number;
  /** Sect favour awarded. */
  favour?: number;
  /** Items awarded; each entry's `stacks` is the quantity (defaults to 1). */
  items: ItemDesc[];
}

/**
 * One conditional announcer line for a tournament's opening, authored per tournament so it can
 * react to that festival's own cross-tournament record (its win flags, the player's realm versus
 * the field). The `condition` is a flag expression, evaluated the same way event `condition`s are.
 */
export interface TournamentIntroEntry {
  /** Flag expression; the entry applies when it evaluates truthy. */
  condition: string;
  /** A few announcer variants; one is picked. `{player}` and `{n}` fill at play time. */
  lines: string[];
  /** Optional flag whose value fills `{n}` in the lines (e.g. a win count). */
  countFlag?: string;
}

/** A tournament's announcer opening: the strongest matching credential, then a flavour line. */
export interface TournamentIntro {
  /** Names substituted after translating the opening credential and flavour lines. */
  openingVariables?: Record<string, Translatable>;
  /** Credentials, most impressive first; the first whose condition holds is spoken. */
  credentials: TournamentIntroEntry[];
  /** Optional flavour (e.g. how far under the field's realm), spoken after the credential. */
  flavour?: TournamentIntroEntry[];
  /** Optional reaction when the player is eliminated despite a record that made them a favourite. */
  upset?: TournamentIntroEntry[];
}

/**
 * Extra crowd chatter for one tournament, mixed into the shared pools rather than replacing
 * them. The shared pools carry everything true of any tournament; this is where an occasion
 * puts what is true only of itself (a festival's six-year wait, a yearly circuit's standings),
 * so the same stands can sound like they are at a different event. Each field feeds the pool of
 * the same name: `fighter` lines may use `{fighter}` and `champion` lines `{champion}`.
 */
export interface TournamentCrowdChatter {
  /** Use only this tournament's pools instead of mixing them with public festival chatter. */
  replaceShared?: boolean;
  /** Idle gossip with no fighter named. */
  generic?: string[];
  /** Idle gossip naming a live fighter, via `{fighter}`. */
  fighter?: string[];
  /** Short shouts answering an announcer call. */
  hype?: string[];
  /** Idle gossip once the field is down to four. */
  semi?: string[];
  /** Idle gossip once the field is down to two. */
  final?: string[];
  /** Idle gossip once a champion is crowned, via `{champion}`. */
  champion?: string[];
  /** Idle gossip while a crafting round is the live one, with no fighter named. */
  craftGeneric?: string[];
  /** Idle gossip during a crafting round naming a live competitor, via `{fighter}`. */
  craftFighter?: string[];
  /** Idle chatter during the player's live combat bout. */
  combat?: string[];
  /** Idle chatter after the player wins their live combat bout. */
  combatVictory?: string[];
  /** Idle chatter after the player loses their live combat bout. */
  combatDefeat?: string[];
}

/**
 * Tournament-specific lines for the speaking official. These replace the generic festival
 * caster while supplied, allowing a story tournament to give the role to an authored
 * character with the right authority and voice.
 */
export interface TournamentAnnouncerChatter {
  /** A decided simulated combat match, via `{winner}` and `{loser}`. */
  match: string[];
  /** The player's simulated combat win, via `{player}` and `{opponent}`. */
  playerWin: string[];
  /** The player's simulated combat loss, via `{player}` and `{opponent}`. */
  playerLoss: string[];
  /** A completed combat round, via `{stage}` and `{survivors}`. */
  round: string[];
  /** A combat round that leaves two finalists. */
  finalists: string[];
  /** A decided simulated crafting match, via `{winner}` and `{loser}`. */
  craftMatch?: string[];
  /** The player's simulated crafting win, via `{player}` and `{opponent}`. */
  craftPlayerWin?: string[];
  /** The player's simulated crafting loss, via `{player}` and `{opponent}`. */
  craftPlayerLoss?: string[];
  /** A completed crafting round, via `{stage}` and `{survivors}`. */
  craftRound?: string[];
  /** A crafting round that leaves two finalists. */
  craftFinalists?: string[];
  /** The player's result appended to a round wrap, via `{player}`. */
  playerAdvanced: string[];
  /** The player's elimination appended to a round wrap, via `{player}`. */
  playerOut: string[];
  /** The player wins the bracket, via `{player}`. */
  championPlayer: string[];
  /** Another entrant wins the bracket, via `{winner}`. */
  championOther: string[];
  /** The declared harmony at the start of a crafting round, via `{harmony}`. */
  craftBoard?: string[];
  /** Transition from a combat round to a crafting round. */
  toCrafting?: string[];
  /** Transition from a crafting round to a combat round. */
  toCombat?: string[];
  /** Commentary during the player's live combat rounds. */
  liveCombatRound: string[];
  /** Commentary when the player wins their live combat bout, via `{player}`. */
  liveCombatVictory: string[];
  /** Commentary when the player loses their live combat bout, via `{player}`. */
  liveCombatDefeat: string[];
}

/**
 * A named character entered into a tournament's field.
 *
 * These are not part of the seeded draw: they are built from live game state and
 * stand at their own realm rather than being scaled to the bracket, so whether they
 * belong in a given card depends on where the game currently has them. A character
 * the player has never met cannot walk out onto the sand, and one who has advanced
 * past the bracket's realm has no business in it, which is what `condition` is for.
 */
export interface TournamentParticipantCharacter {
  /** Character name, as keyed in `characterMap`. */
  character: string;
  /**
   * Expression gating their entry, evaluated against the player's flags when the
   * bracket is seeded. Omitted means they always stand.
   *
   * Any event dialogue that assumes the character was in the field has to be gated
   * on this same expression, or it plays for a bracket they were never entered into.
   */
  condition?: string;
}

/**
 * Everything that is true of a tournament whoever runs into it: what it charges,
 * what it pays, who may fight in it and under what restrictions.
 *
 * Held centrally in `data/tournament/tournamentConfigs.ts` and looked up by id, not
 * carried on the event step. Steps are copied into redux state and from there into
 * the save file, so a config on the step meant every fighter in the field was
 * written into every save taken during the event.
 */
export interface TournamentConfig {
  /** Stable, non-translated key. A running bracket resolves its config by it. */
  id: string;
  title: string;
  /** Total bracket size including the player. Defaults to 64 for legacy cards. */
  entrantCount?: number;
  /** Use only the saved roster members; never fill empty slots with anonymous fighters. */
  rosterOnly?: boolean;
  /** Assign third and fourth place randomly among the losing semifinalists. */
  randomThirdPlace?: boolean;
  /** The realm this tournament is fought at. Its whole roster is written at it. */
  realm: Realm;
  /** The announcer's opening credentials, reacting to the player's record. */
  announcerIntro?: TournamentIntro;
  /** Authored character who speaks the tournament commentary. */
  announcerCharacter?: string;
  /** Occasion-specific replacement for the generic festival caster's lines. */
  announcerChatter?: TournamentAnnouncerChatter;
  /**
   * The authored fighters this tournament draws its opponents from. A drawn
   * fighter is the roster entry as written, carrying a generated name and a
   * generic sprite and nothing else of the draw's.
   *
   * A function rather than an array: the roster is built when a bracket is
   * seeded, then dropped, instead of being held for the session.
   */
  roster: () => EnemyEntity[];
  /**
   * The named cast entered into this bracket on top of the drawn field, each with
   * the condition that has to hold for them to stand in it.
   */
  participantCharacters?: TournamentParticipantCharacter[];
  participantBuffs: Buff[];
  guaranteedWinner?: string;
  /**
   * Spirit stones this tournament charges at the registration booth, matching the `money` step
   * the entry choice deducts. The prize displays read purses against it, so a haul shows as a
   * multiple of what the player paid to walk in. Omitted where entry is free (story bouts).
   */
  entryFee?: number;
  /** Placement-reward ladder (paid cumulatively by final placement). */
  rewards?: TournamentRewardTier[];
  /** Occasion-specific crowd lines, mixed into the shared chatter pools. */
  crowdChatter?: TournamentCrowdChatter;
  /**
   * How each round of this bracket is contested. A single kind applies to every
   * round; an array assigns one kind per round from the opening round outwards,
   * with the last entry covering any round past the end of the list. Omitted means
   * every round is fought, which is what every bracket did before rounds could
   * differ.
   */
  roundKinds?: TournamentRoundKind | TournamentRoundKind[];
}

export interface TournamentStep extends BaseEventStep {
  kind: 'tournament';
  /** The tournament to run, by {@link TournamentConfig.id}. */
  tournamentId: string;
  victory: EventStep[];
  secondPlace?: EventStep[];
  defeat: EventStep[];
  /**
   * Extra steps selected by final placement. The narrowest qualifying cutoff wins,
   * allowing a tournament to resolve rank-gated consequences after the bracket.
   */
  placementBranches?: TournamentPlacementBranch[];
}

export interface TournamentPlacementBranch {
  /** Worst final rank that qualifies for these steps (8 means top eight). */
  placementMin: number;
  steps: EventStep[];
}

export interface DualCultivationStep extends BaseEventStep {
  kind: 'dualCultivation';
  character: string;
  traits: IntimateTrait[];
  success: EventStep[];
  failure: EventStep[];
}

export interface TeamUpStep extends BaseEventStep {
  kind: 'teamUp';
  character: string;
  fallbackBuff?: Omit<Buff, 'name' | 'icon'>;
}

export interface CraftingTeamUpStep extends BaseEventStep {
  kind: 'craftingTeamUp';
  character: string;
}

export interface AddFollowerStep extends BaseEventStep {
  kind: 'addFollower';
  character: string;
  followDef: FollowCharacterDefinition | undefined;
}

export interface BreakPartyStep extends BaseEventStep {
  kind: 'breakParty';
  /** If supplied, dismiss only this character, preserving the rest of the party. */
  character?: string;
}

export interface ClearTeamUpStep extends BaseEventStep {
  kind: 'clearTeamUp';
}

export interface SetTradeCooldownStep extends BaseEventStep {
  kind: 'setTradeCooldown';
  character: string;
  cooldown: number;
}

export interface SetPatrolCooldownStep extends BaseEventStep {
  kind: 'setPatrolCooldown';
  character: string;
  cooldown: number;
}

export interface SetCustomCooldownStep extends BaseEventStep {
  kind: 'setCustomCooldown';
  character: string;
  /** The custom interaction's `name`, used as the cooldown key. */
  customName: string;
  cooldown: number;
}

export interface CompressCoreStep extends BaseEventStep {
  kind: 'compressCore';
}

export interface ChangeScreenStep extends BaseEventStep {
  kind: 'changeScreen';
  screen: GameScreen;
}

export interface ChangeBGMStep extends BaseEventStep {
  kind: 'changeBGM';
  bgm: MusicName;
}

export interface ClearChangeBGMStep extends BaseEventStep {
  kind: 'clearChangeBGM';
}

export interface AddGuildApprovalStep extends BaseEventStep {
  kind: 'addGuildApproval';
  guild: string;
  amount: string;
  /**
   * Max rank at which this approval step counts toward promotion. Once the
   * player's rank exceeds this number, the step is suppressed at completion
   * time (the rest of the quest's rewards still drop). The rank is the
   * author's intent for where the mission stops granting favour; setting it
   * on the event step keeps the rule local to the quest definition rather
   * than in some rankQuests lookup (issue #8932).
   */
  maxRank?: number;
}

export interface AdvanceGuildRankStep extends BaseEventStep {
  kind: 'advanceGuildRank';
  guild: string;
}

export interface AdvanceSectRankStep extends BaseEventStep {
  kind: 'advanceSectRank';
  from: SectRank | undefined;
  to: SectRank;
}

export interface OverridePlayerRealmStep extends BaseEventStep {
  kind: 'overridePlayerRealm';
  realm: Realm;
}

export interface SetContentRealmOverrideStep extends BaseEventStep {
  kind: 'setContentRealmOverride';
  realm: Realm;
}

export interface SetAidBreakthroughCooldownStep extends BaseEventStep {
  kind: 'setAidBreakthroughCooldown';
  character: string;
  cooldown: string;
}

/**
 * Grants the player one additional pillar tile slot (increments the `bonusTiles`
 * global flag by 1, capped at 10 by `isPillarAtMaxSize`) and pushes a gold line
 * into the dialogue so the reward is visible even when the player is far from
 * the cap. Prefer this step over a raw `flag` step wherever a story beat
 * increases pillar size. Without the visible message, the player has no
 * feedback that anything changed.
 */
export interface IncreasePillarSlotsStep extends BaseEventStep {
  kind: 'increasePillarSlots';
  amount: string;
}

export interface StoneCuttingStep extends BaseEventStep {
  kind: 'stoneCutting';
  realm: Realm;
  /** Percentage discount to apply to stone cutting costs (0-100), evaluated as expression */
  discountPercentage?: string;
  /** Number of stones the player can cut for free, evaluated as expression */
  freeCount?: string;
  /** Number of stones the player must cut before leaving, evaluated as expression */
  minimumCuts?: string;
}

export interface FormationPuzzleStep extends BaseEventStep {
  kind: 'formationPuzzle';
  isTutorial?: boolean;
  /** Human-readable puzzle title. Required so the puzzle screen can always
   *  show the player which formation they are solving; without it the
   *  player has to hunt through saved layouts to identify the puzzle (see
   *  issue #8594). */
  displayName: string;
  /** Prefix for the per-glyph completion flags. For each glyph type with at
   *  least one activated placement, two flags are written, keyed by the
   *  glyph's single-character `gridSymbol` (the same symbol used in `layout`).
   *  `{flagPrefix}_{gridSymbol}` holds the total power absorbed across
   *  activated placements of that glyph type, and
   *  `{flagPrefix}_{gridSymbol}_count` holds the number of activated (fully
   *  powered) placements of that glyph type. */
  flagPrefix: string;
  /** ASCII grid layout. Each non-empty line is one row (top = y=0).
   *  Tokens: `.` empty cell, `_` off-grid, node gridSymbol for pre-placed
   *  (locked) nodes, `SYM:>` for a rotated pre-placed node. */
  layout: string;
  pool: {
    nodes: { nodeId: FormationNodeId; count: number }[];
    glyphs: { nodeId: FormationGlyphId; count: number }[];
  };
  winCondition: FormationWinCondition[];
  /** Followed when the player presses Seal with the win condition met. */
  success: EventStep[];
  /** Followed when the player presses Give Up. */
  failure: EventStep[];
}

export interface SpawnMapEventStep extends BaseEventStep {
  kind: 'spawnMapEvent';
  location: string;
  cost: { item: string; amount: number };
  success: EventStep[];
  unavailable: EventStep[];
}

export interface GiveItemStep extends BaseEventStep {
  kind: 'giveItem';
  description: Translatable;
  itemNames: string[];
  branches: {
    item: string;
    children: EventStep[];
  }[];
  cancel: EventStep[];
}

/**
 * Prompts the player to pick one equippable item from their inventory and raises its
 * hidden potential (dull stars) by one. Unlike reforge, this adds a new dull star
 * rather than promoting an existing one to gold, raising the item's total potential
 * ceiling. The chosen stack is removed and re-added with hiddenPotential + 1 (re-equipped
 * in place if it was equipped). `costItem`, if set, is consumed on success.
 */
export interface RaiseHiddenPotentialStep extends BaseEventStep {
  kind: 'raiseHiddenPotential';
  description: Translatable;
  /** Cap on augment quality + hiddenPotential. Items at or above this are not eligible. */
  maxStars: number;
  costItem?: { name: string; amount: number };
  /** Steps run after a successful raise. */
  success: EventStep[];
  /** Steps run if the player cancels or no valid item is chosen. */
  cancel: EventStep[];
}

/**
 * Prompts the player to give one piece of equipment to a character to take apart and
 * study. The chosen stack is consumed and the character gains approval scaled by the
 * item's quality tier: max(minApproval, floor(quality * approvalPerQuality)).
 */
export interface StudyItemStep extends BaseEventStep {
  kind: 'studyItem';
  description: Translatable;
  /** Character who gains approval from studying the item. */
  character: string;
  /** Approval gained per quality tier (gold star) of the studied item. */
  approvalPerQuality: number;
  /** Minimum approval granted when a valid item is studied. */
  minApproval: number;
  /** If set, the studied item's quality tier is added to this global flag (cumulative). */
  studyFlag?: string;
  /** Steps run after a successful study. */
  success: EventStep[];
  /** Steps run if the player cancels or no valid item is chosen. */
  cancel: EventStep[];
}

/**
 * Offers the player the choice to install an ore extractor into a freshly
 * reached vein chamber. Resolved by EventOreExtractorComponent, which reads the
 * event's source chamber/location to record the install in the mine state.
 */
export interface OreExtractorStep extends BaseEventStep {
  kind: 'oreExtractor';
  /** Item name of the ore the vein yields. */
  ore: string;
  /** Realm of the vein; extractors of this realm or higher may be installed. */
  realm: Realm;
}

export interface ChangePhysicalStatStep extends BaseEventStep {
  kind: 'changePhysicalStat';
  stat: PhysicalStatistic;
  amount: string;
}

export interface ChangeSocialStatStep extends BaseEventStep {
  kind: 'changeSocialStat';
  stat: SocialStatistic;
  amount: string;
}

export interface StatusStep extends BaseEventStep {
  kind: 'status';
  bars: EventStatusBar[];
  lines?: EventStatusLine[];
}

export interface ClearStatusStep extends BaseEventStep {
  kind: 'clearStatus';
}

export interface EventStatusLine {
  condition: string;
  text: Translatable;
}

export interface EventStatusBar {
  label: Translatable;
  variable: string;
  min: number;
  max: number;
  thresholds: EventStatusThreshold[];
}

export interface EventStatusThreshold {
  at: number;
  colour: string;
  label?: Translatable;
}

export interface IncreaseInstabilityStep {
  kind: 'instability';
  condition?: string;
}

export interface EndExpeditionStep {
  kind: 'endExpedition';
  failed: boolean;
  condition?: string;
}

export interface ExpeditionCompanionEventsStep extends BaseEventStep {
  kind: 'expeditionCompanionEvents';
  phase: 'arrival' | 'success' | 'failure';
}

export interface AddItemsToFoundStep {
  kind: 'addToFound';
  items: { item: ItemDesc; count: number }[];
  condition?: string;
}

export interface AddItemsToExtractedStep {
  kind: 'addToExtracted';
  extractSlots: number;
  cancel: EventStep[];
  condition?: string;
}

