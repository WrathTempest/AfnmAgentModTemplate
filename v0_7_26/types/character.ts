import type { Translatable } from './translatable';
import type { SvgIconTypeMap } from '@mui/material';
import type { OverridableComponent } from '@mui/material/OverridableComponent';
import type { Buff } from './buff';
import type { EnemyEntity } from './entity';
import type { EventStep } from './event';
import type { Item, ItemDesc, ItemKind, MountItem } from './item';
import type { Realm, RealmProgress } from './realm';
import type { DualCultivationArtOverride, DualCultivationReceivingImages, IntimateTrait } from './dualCultivation';
import type { CraftingBuff } from './craftingBuff';
import type { MemberRole } from './expedition';
import type { SectCharacterMembership } from './sect';
import type { BattleArtLoadout } from './battle';

export type CharacterGender = 'male' | 'female' | 'neutral';
/**
 * A set of auction dialogue lines gated behind a flag condition.
 * Dialogue sets are evaluated in order; the first whose condition passes is used.
 */
export interface CharacterAuctionDialogue {
  /** Flag expression evaluated against game flags. Use '1' for an unconditional fallback. */
  condition: string;
  opener: {
    none: string[];
    low: string[];
    medium: string[];
    high: string[];
  };
  bowOut: string[];
  bid: string[];
}

/**
 * If present on a Character, that character can appear as an auction attendee
 * when their unlock condition is met. Dialogue is selected based on relationship flags.
 */
export interface CharacterAuctionAppearance {
  funds: { min: number; max: number };
  minSpend: number;
  maxSpend: number;
  /** Ordered dialogue sets. First whose condition evaluates truthy is used. */
  dialogue: CharacterAuctionDialogue[];
}

export type SpeechPose =
  | 'afraid'
  | 'angry'
  | 'blushing'
  | 'bowing'
  | 'examining'
  | 'flushed'
  | 'hushing'
  | 'laughing'
  | 'offering'
  | 'pointing'
  | 'sad'
  | 'sensuous'
  | 'serious'
  | 'shouting'
  | 'shrugging'
  | 'smiling'
  | 'smug'
  | 'startled'
  | 'stern'
  | 'thoughtful'
  | 'weary'
  | 'worried';

export type SpeechPoses = Partial<Record<SpeechPose, string>>;

export interface Character {
  name: string;
  /** Generic sparring partners include generated disciples with personal names. */
  isGeneric?: boolean;
  /** Authored army-battle arts, equipped according to the character's current rank or realm. */
  battleLoadout?: BattleArtLoadout;
  /** Always active while following, without occupying a companion slot. */
  ignoresCompanionLimit?: boolean;
  /** Whether this character contributes to expedition entry costs when following. */
  paysExpeditionCost?: boolean;
  /** Raid role defaults and reward rules for fallen-star aid. */
  fallenStarRaid?: {
    defaultCombatAid?: boolean;
    takesLootShare?: boolean;
    canCounterBuffs?: boolean;
  };
  displayName?: Translatable;
  allegiance: string | undefined;
  bio?: string;
  manualDescription?: string;

  /** If present, this character is discovered as an authored sect roster member. */
  sectMembership?: SectCharacterMembership;

  condition: string;

  /**
   * Canonical grammatical gender. Required for both relationship filtering and localization prompts.
   * `neutral` is an explicit authored choice; missing data must never be interpreted as neutral.
   */
  gender: CharacterGender;

  definitions: CharacterDefinition[];
  /** Last matching assignment takes priority over following, relationship events and travel. */
  locationOverrides?: { condition: string; location: string }[];
  relationship?: CharacterRelationshipDefinition[];
  relationshipPaths?: Record<string, CharacterRelationshipDefinition[]>;

  /** If set, this character can appear as an auction bidder when unlocked. */
  auctionAppearance?: CharacterAuctionAppearance;

  followInteraction?: FollowCharacterDefinition;

  portrait: string;
  image: string;
  imageScale?: number;
  /** Full-body art for speech lines. The portrait stays the same. */
  poses?: SpeechPoses;
  /** Combat idle art, independent of state-specific overworld image overrides. */
  combatIdleImage?: string;
  /**
   * Partner art during dual cultivation. The last matching entry takes priority.
   * Conditions read game flags and the live session values energy, maxEnergy,
   * satisfaction, maxSatisfaction, painThreshold, pain, excitement, harmony,
   * rhythm, turn, dualCultivationSucceeded and dualCultivationFailed.
   */
  dualCultivationImageOverrides?: (DualCultivationArtOverride & {
    receivingImages?: DualCultivationReceivingImages;
  })[];
  supportImage?: { image: string; scale: number };
  defensiveImage?: { image: string; scale: number };
  utilityImage?: { image: string; scale: number };
  aggressiveImage?: { image: string; scale: number };
  offensiveImage?: { image: string; scale: number };
  hitImage?: { image: string; scale: number };

  imageOverride?: {
    image: string;
    portrait: string;
    poses?: SpeechPoses;

    supportImage?: { image: string; scale: number };
    defensiveImage?: { image: string; scale: number };
    utilityImage?: { image: string; scale: number };
    aggressiveImage?: { image: string; scale: number };
    offensiveImage?: { image: string; scale: number };
    hitImage?: { image: string; scale: number };

    condition: string;
  }[];
}

/** A runtime Character view whose identity and mutable data are owned by SectState. */
export interface GeneratedSectCharacter extends Character {
  generatedCharacterKind: 'sectDisciple';
  discipleId: string;
}

export const isGeneratedSectCharacter = (
  character: Character,
): character is GeneratedSectCharacter =>
  'generatedCharacterKind' in character &&
  character.generatedCharacterKind === 'sectDisciple';

export const characterRelationships = [
  'Hostile',
  'Neutral',
  'Friendly',
  'Intimate',
  'Special',
] as const;

export type CharacterRelationship = (typeof characterRelationships)[number];

export const relationshipTextColour: Record<CharacterRelationship, string> = {
  Hostile: 'red',
  Neutral: 'white',
  Friendly: 'palegreen',
  Intimate: 'pink',
  Special: 'gold',
};

export const relationshipBorderColour: Record<CharacterRelationship, string> = {
  Hostile: '#780000',
  Neutral: 'rgb(75,75,75)',
  Friendly: '#19521e',
  Intimate: '#9e007c',
  Special: '#7a5900',
};

export const relationshipTooltip: Record<CharacterRelationship, string> = {
  Hostile: 'You can attack a hostile character, or threaten them to steal their possessions.',
  Neutral: 'Willing to talk and maybe trade with you, but little else.',
  Friendly: '',
  Intimate: '',
  Special: '',
};

export type CharacterLocation = WanderLocation | StaticLocation | RandomLocation | StarLocation;

interface WanderLocation {
  kind: 'wander';
  condition: string;
  route: {
    location: string;
    duration: { min: number; max: number };
  }[];
}

interface RandomLocation {
  kind: 'random';
  condition: string;
  locations: {
    location: string;
    duration: { min: number; max: number };
  }[];
}

interface StaticLocation {
  kind: 'static';
  condition: string;
  location: string;
}

interface StarLocation {
  kind: 'star';
  condition: string;
  mode: 'highest' | 'more' | 'less' | 'lowest';
  fallbackLocation: string;
  percentage?: number; //required for more and less
}

export interface CharacterState {
  defIndex: number;
  locationCycleIndex: number;
  locationCountdown: number;
  boughtShopStock?: Record<string, number>;
  didEncounter: boolean;
  beaten: boolean;
  beatenResetCooldown?: number;
  doneBreakthroughEncounter: boolean;
  doneBreakthroughInteraction: boolean;
  encounterCooldowns: Record<string, number>;
  sparCooldown: number;
  approval: number;
  relationshipIndex: number;
  relationshipPath?: string;
  seenRelationshipProgressEvent: boolean;
  giftedKeys: string[];
  challengeCooldown: number;
  patrolCooldown: number;
  tradeCooldown: number;
  followCooldown: number;
  aidBreakthroughCooldown: number;
  dualCultivationCooldown: number;
  customCooldowns: Record<string, number>;
}

interface BaseCharacterInteraction {
  condition: string;
  notifyCondition?: string;
  locations?: string[];
}

export interface TalkCharacterInteraction extends BaseCharacterInteraction {
  event: EventStep[];
}

export interface ShopCharacterInteraction extends BaseCharacterInteraction {
  stock: { [key in Realm]: (Item & { condition?: string })[] };
  costMultiplier: number;
  introSteps: EventStep[];
  exitSteps: EventStep[];
  tokenCurrency?: {
    currencyItem: Item;
    tokenStock: Array<{ item: Item; tokenCost: number; buyAsStack?: boolean }>;
  };
}

export interface TradeCharacterInteraction extends BaseCharacterInteraction {
  introSteps: EventStep[];
  requestItems: { item: ItemDesc; amount: number }[];
  availableItems: { item: ItemDesc; amount: number }[];
  acceptSteps: EventStep[];
  declineSteps: EventStep[];
  cooldown: number;
}

export interface SparCharacterInteraction extends BaseCharacterInteraction {
  introSteps: EventStep[];
  victorySteps: EventStep[];
  defeatSteps: EventStep[];
  cooldown: number;
}

export interface GiftCharacterInteraction extends BaseCharacterInteraction {
  key: string;
  introSteps: EventStep[];
  item: string;
  amount: number;
  acceptSteps: EventStep[];
  declineSteps: EventStep[];
  improvedItem?: string;
  /**
   * Additional items that are accepted as improved gifts. The union of
   * `improvedItem` and `improvedItems` is offered to the player whenever any
   * one of them is in the inventory; the first match is consumed.
   */
  improvedItems?: string[];
  improvedAcceptSteps?: EventStep[];
  veryImprovedItem?: string;
  /**
   * Additional items that are accepted as very improved gifts. The union of
   * `veryImprovedItem` and `veryImprovedItems` is offered to the player
   * whenever any one of them is in the inventory; the first match is consumed.
   */
  veryImprovedItems?: string[];
  veryImprovedAcceptSteps?: EventStep[];
}

export interface CraftingCharacterInteraction extends BaseCharacterInteraction {
  itemKinds: ItemKind[];
  craftingPower: string;
  introSteps: EventStep[];
  exitSteps: EventStep[];
}

export interface ChallengeCharacterInteraction extends BaseCharacterInteraction {
  introSteps: EventStep[];
  victorySteps: EventStep[];
  defeatSteps: EventStep[];
}

export interface PatrolCharacterInteraction extends BaseCharacterInteraction {
  introSteps: EventStep[];
  preRepVictorySteps: EventStep[];
  postRepVictorySteps: EventStep[];
  defeatSteps: EventStep[];
}

export interface AidBreakthroughCharacterInteraction extends BaseCharacterInteraction {
  steps: EventStep[];
}

export interface CustomCharacterInteractionBlock {
  condition: string;
  name: string;
  tooltip: Translatable;
  icon: OverridableComponent<SvgIconTypeMap<{}, 'svg'>>;
  interaction: CustomCharacterInteraction;
  cooldown?: number;
  /**
   * When true, opening the interaction does NOT start the cooldown. The interaction's own
   * event must set it (via a setCustomCooldown step keyed on this block's name) so the
   * cooldown only triggers on a real outcome, not when the player cancels out of it.
   */
  cooldownOnComplete?: boolean;
}

export interface CustomCharacterInteraction extends BaseCharacterInteraction {
  disableCondition?: string;
  disableTooltip?: string;
  disableTooltipVariables?: (flags: Record<string, number>) => Record<string, number>;
  event: EventStep[];
}

export interface CharacterEncounter {
  id: string;
  condition: string;
  event: EventStep[];
  cooldown?: { min: number; max: number };
  locations?: string[];
  /**
   * Marks this encounter as part of the global pity pool.
   * Works the same way as `pity` on location events: the encounter's selection
   * weight is multiplied by the global pity counter, and a successful pity
   * encounter resets the counter.
   */
  pity?: true;
  weight?: (flags: Record<string, number>) => number;
}

export type CharacterDefinition =
  NeutralCharacterDefinition | EnemyCharacterDefinition | CompanionCharacterDefinition;

interface BaseCharacterDefinition {
  kind: 'neutral' | 'enemy' | 'companion';

  condition: string;

  realm: Realm;
  realmProgress: RealmProgress;

  stats: {
    condition: string;
    stats: Omit<EnemyEntity, 'name' | 'image' | 'imageScale' | 'realm' | 'realmProgress'>;
  }[];
  locations: CharacterLocation[];

  breakthroughEncounter?: CharacterEncounter & { allowWhenBeaten?: boolean };
  encounters: CharacterEncounter[];

  customInteractions?: CustomCharacterInteractionBlock[];
}

export interface NeutralCharacterDefinition extends BaseCharacterDefinition {
  kind: 'neutral';

  breakthroughInteraction?: TalkCharacterInteraction;
  talkInteraction?: TalkCharacterInteraction[];
  shopInteraction?: ShopCharacterInteraction[];
  tradeInteraction?: TradeCharacterInteraction[];
  sparInteraction?: SparCharacterInteraction[];
  craftingInteraction?: CraftingCharacterInteraction[];
}

export interface EnemyCharacterDefinition extends BaseCharacterDefinition {
  kind: 'enemy';

  attackEvent: TalkCharacterInteraction[];
  beatenResetMonths?: number;
}

export interface CompanionCharacterDefinition extends BaseCharacterDefinition {
  kind: 'companion';

  breakthroughInteraction?: TalkCharacterInteraction;
  talkInteraction?: TalkCharacterInteraction[];
  shopInteraction?: ShopCharacterInteraction[];
  tradeInteraction?: TradeCharacterInteraction[];
  sparInteraction?: SparCharacterInteraction[];
  giftInteraction?: GiftCharacterInteraction[];
  craftingInteraction?: CraftingCharacterInteraction[];
  challengeInteraction?: ChallengeCharacterInteraction[];
  patrolInteraction?: PatrolCharacterInteraction[];
  aidBreakthroughInteraction?: AidBreakthroughCharacterInteraction[];

  /**
   * Mount the companion rides while following the player. Either a single
   * `MountItem` (always visible) or a `DynamicMountDefinition` that selects a
   * mount at render time based on the current game flags, with the first
   * entry whose condition evaluates truthy winning, ordered from
   * most-specific to least-specific. Used by `getCharacterMount` so
   * companions can swap mounts as they advance in realm or complete
   * character-specific quests (see issue #9058).
   */
  mount?: MountItem | DynamicMountDefinition;
}

/**
 * A mount that resolves at render time from a list of condition/mount pairs.
 * Lets a companion ride different mounts depending on in-game state (e.g.
 * breakthrough realm, quest completion) without splitting the companion into
 * separate definitions per mount.
 */
export interface DynamicMountDefinition {
  kind: 'dynamic';
  /**
   * Evaluated in order against the current flag scope. The first entry whose
   * `condition` is truthy (non-zero) supplies the mount. If none match, the
   * companion is treated as mountless. Conditions follow the same expression
   * syntax as event/character conditions elsewhere in the codebase.
   */
  mounts: { condition: string; mount: MountItem }[];
}

export interface CharacterRelationshipDefinition {
  requiredApproval: number;
  relationshipCategory: CharacterRelationship;
  name: string;
  tooltip: Translatable;

  followCharacter?: FollowCharacterDefinition;
  dualCultivation?: DualCultivationDefinition;

  progressionEvent?: {
    name: string;
    tooltip: Translatable;
    event: EventStep[];
    locationOverride?: string;
    requirement?: {
      condition: string;
      tooltip: Translatable;
      /** Encounters offered by the relationship button while this requirement is unmet. */
      encounters?: CharacterEncounter[];
      encounterLocations?: string[];
      encounterCooldown?: number;
      /**
       * Optional progress display for the requirement. When set, the UI
       * shows "<num>{current}</num> / <num>{target}</num>" in the disabled
       * tooltip so the player can see how close they are to meeting it.
       */
      progress?: {
        current: (flags: Record<string, number>) => number;
        target: number;
      };
    };
  };

  /**
   * Alternative progression event used when the player's sexuality setting
   * does not match this character's gender. The event should lead naturally
   * to a platonic/sworn path without any romantic overtures from the character.
   * Uses the same name, tooltip, and requirement as progressionEvent.
   */
  platonicProgressionEvent?: {
    event: EventStep[];
    locationOverride?: string;
  };
}

export interface FollowCharacterDefinition {
  formParty: EventStep[];
  /** Use the player's current realm and progress while this character follows. */
  realmFollowsPlayer?: boolean;
  /** Mount the companion uses while following the player. */
  mount?: MountItem;
  /**
   * How long the team-up lasts. A number is the count of months before it
   * expires automatically. 'permanent' means it never expires and the companion
   * stays in the party until manually dismissed (used by partner tiers so
   * committed partners remain at your side indefinitely).
   */
  duration: number | 'permanent';
  buff: Omit<Buff, 'name' | 'icon'>;
  craftingBuff?: Omit<CraftingBuff, 'name' | 'icon'>;
  cooldown: number;
  dissolveParty: EventStep[];
  supportsJoiningParty?: boolean;
  /**
   * Optional specialty the companion brings when joining an expedition party.
   * When set, the companion fills one of the expedition team slots with this
   * role and rarity, so the player does not need a generic hireling to cover
   * it. The companion is also exempted from the standard party-break on
   * expedition entry, because they are coming along.
   */
  expeditionRole?: MemberRole;
  /** Content hooks for this companion, run only when they belong to the expedition team. */
  expeditionEvents?: Partial<Record<'arrival' | 'success' | 'failure', EventStep[]>>;
  grantsApproval?: boolean;
}

export interface DualCultivationDefinition {
  condition: string;
  traits: IntimateTrait[];
  intro: EventStep[];
  success: EventStep[];
  failure: EventStep[];
}
