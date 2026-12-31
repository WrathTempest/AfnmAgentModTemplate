import type { TechniqueElement } from './element';
import type { ItemDesc } from './item';
import type { Realm, RealmProgress } from './realm';
import type { StoredStyle } from './entity';
import type { KnownTechnique } from './technique';

export const sectRanks = ['outerDisciple', 'innerDisciple', 'coreDisciple', 'elder'] as const;

export type SectRank = (typeof sectRanks)[number];
export const sectDiscipleRanks = ['outerDisciple', 'innerDisciple', 'coreDisciple'] as const;
export type SectDiscipleRank = (typeof sectDiscipleRanks)[number];
export type SectTechniqueSchool = Exclude<TechniqueElement, 'none'>;

export const sectServiceKinds = ['materialRequest', 'reforge', 'commissionCrafting'] as const;
export type SectServiceKind = (typeof sectServiceKinds)[number];

export const sectServiceStatuses = ['active', 'ready', 'collected'] as const;
export type SectServiceStatus = (typeof sectServiceStatuses)[number];

export type SectServiceOutcome = 'success' | 'partial' | 'failure';

export interface SectServiceBase {
  id: string;
  kind: SectServiceKind;
  status: SectServiceStatus;
  cost: number;
  requestedAt: SectCalendarStamp;
  /** Set when a simulated disciple accepts the order. */
  assignedAt?: SectCalendarStamp;
  /** The first month in which the order can be delivered. */
  resolvesAt?: SectCalendarStamp;
  assignedDiscipleId?: string;
  assignedDiscipleName?: string;
  outcome?: SectServiceOutcome;
}

export interface SectMaterialRequestService extends SectServiceBase {
  kind: 'materialRequest';
  itemName: string;
  requestedQuantity: number;
  /** The first search took longer than expected; the next completed search delivers the request. */
  retrievalDelayed?: boolean;
  deliveredQuantity?: number;
}

export interface SectCommissionCraftingService extends SectServiceBase {
  kind: 'commissionCrafting';
  recipeName: string;
  attempts: number;
  ingredientCosts: ItemDesc[];
  resultItems?: ItemDesc[];
}

export interface SectReforgeService extends SectServiceBase {
  kind: 'reforge';
  item: ItemDesc;
  materialCosts: ItemDesc[];
  resultItem?: ItemDesc;
}

export type SectServiceOrder =
  SectMaterialRequestService | SectCommissionCraftingService | SectReforgeService;

export interface SectServiceHistoryEntry {
  id: string;
  serviceId: string;
  kind: SectServiceKind;
  outcome: 'requested' | 'assigned' | 'delivered' | 'collected';
  at: SectCalendarStamp;
  text: string;
}

export const sectMemberRoles = ['disciple', 'elder', 'staff'] as const;
export type SectMemberRole = (typeof sectMemberRoles)[number];
export const sectMemberStatuses = ['active', 'absent', 'departed', 'dead'] as const;
export type SectMemberStatus = (typeof sectMemberStatuses)[number];

export const sectPositions = [
  'Vault Curator',
  'Mine Forewoman',
  'Herb Field Manager',
  'Observatory Manager',
] as const;
export type SectPosition = (typeof sectPositions)[number];

export const sectElderSeats = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
export type SectElderSeat = (typeof sectElderSeats)[number];

export const sectRankProgressions = ['simulated', 'fixed'] as const;
export type SectRankProgression = (typeof sectRankProgressions)[number];

export interface SectStatusCondition {
  condition: string;
  status: SectMemberStatus;
}

/** Character-owned definition used to discover authored sect members. */
export interface SectCharacterMembership {
  rank: SectRank;
  rankProgression: SectRankProgression;
  position?: SectPosition;
  elderSeat?: SectElderSeat;
  initialStatus?: SectMemberStatus;
  /** Evaluated in order; the first matching condition overrides initialStatus. */
  statusConditions?: SectStatusCondition[];
}

export const sectDiscipleVisualIds = [
  'maleI',
  'maleII',
  'maleIII',
  'femaleI',
  'femaleII',
  'femaleIII',
] as const;

export type SectDiscipleVisualId = (typeof sectDiscipleVisualIds)[number];

export interface SectCalendarStamp {
  year: number;
  month: number;
  day: number;
}

export interface SectPromotionProfile {
  realm: Realm;
  realmProgress: RealmProgress;
}

export interface SectSimulationContext {
  /** Absolute opening month, so the holding cannot alter intake before its restoration. */
  strongholdQuartersOpenedMonth?: number;
  strongholdTeachingOpenedMonth?: number;
  authoredPromotionProfiles?: Readonly<Record<string, SectPromotionProfile>>;
  /** Absolute month of the latest unresolved betrayal event. Limits historical catch-up. */
  tidaoFengBetrayalAfterMonth?: number;
}

export interface SectWorldDiscipleState {
  discipleId: string;
  location: string;
  encounterCooldowns: Record<string, number>;
  sparCooldown: number;
}

export interface SectPromotionTournament {
  id: string;
  year: number;
  month: number;
  ruleId: 'outer-to-inner' | 'inner-to-core';
  seed: number;
  /** Ranked NPC field. A participating player takes the final entrant slot. */
  participantIds: string[];
  /** Used only when the player does not enter and the background result resolves. */
  simulatedPromotedMemberIds: string[];
  /** A played card must not be replaced by the unattended monthly result. */
  startedAt?: SectCalendarStamp;
  promotedMemberIds?: string[];
  playerParticipated?: boolean;
  playerPlacement?: number;
  resolvedAt?: SectCalendarStamp;
}

export const sectBreakthroughQualities = ['poor', 'ordinary', 'good', 'exceptional'] as const;
export type SectBreakthroughQuality = (typeof sectBreakthroughQualities)[number];

export interface SectDisciple {
  memberType: 'generated';
  id: string;
  forename: string;
  surname: string;
  sex: 'male' | 'female';
  visualId: SectDiscipleVisualId;
  rank: SectDiscipleRank;
  realm: Realm;
  realmProgress: RealmProgress;
  /** Whole months since birth. Stored as an integer so month simulation is exact. */
  ageMonths: number;
  /** Stable 0-1 cultivation aptitude rolled once when the disciple is created. */
  aptitude: number;
  /** Completed Compression Altars. Every increment represents a different altar. */
  coreCompressions: number;
  monthsAtProgress: number;
  monthsRequiredForProgress: number;
  school: SectTechniqueSchool;
  /** Guidance preserves the disciple's style and growing technique pool until a realm change. */
  guidance?: {
    realm: Realm;
    style: StoredStyle;
    knownTechniques: KnownTechnique[];
    requests: number;
    techniquePoolVersion?: number;
    favourPurchases?: { kind: 'technique' | 'equipment'; name: string; cost: number }[];
    equipment?: {
      clothing?: ItemDesc;
      talismans: ItemDesc[];
      artefacts: ItemDesc[];
      mount?: ItemDesc;
    };
    equipmentPool?: ItemDesc[];
    /** Capacity remains available when a new puzzle starts unequipped. */
    equipmentSlots?: { talismans: number; artefacts: number };
    condensationArt?: ItemDesc;
  };
  /**
   * Explicit access to the qither needed to enter Life Flourishing.
   * Background simulation never grants this randomly.
   */
  qitherAccess?: {
    grantedAt: SectCalendarStamp;
    source: 'authored' | 'player';
  };
  inductedAt: SectCalendarStamp;
  rankedAt: SectCalendarStamp;
}

export interface SectMissingDisciple {
  disciple: SectDisciple;
  missingAt: SectCalendarStamp;
  deathCause?: NonNullable<SectPopulationEvent['deathCause']>;
  fromRealm?: Realm;
  coreCompressions?: number;
}

interface SectAuthoredMemberBase {
  id: string;
  status: SectMemberStatus;
  statusChangedAt: SectCalendarStamp;
  role: SectMemberRole;
  /** Operational responsibility held independently of sect rank or council membership. */
  position?: SectPosition;
  /** Numbered seat on the Nine Mountain Sect's elder council. */
  elderSeat?: SectElderSeat;
  joinedAt: SectCalendarStamp;
  rankedAt?: SectCalendarStamp;
}

export interface SectCharacterMember extends SectAuthoredMemberBase {
  memberType: 'character';
  /** Stable key into characterMap and CharactersState.characterData. */
  characterName: string;
  rank?: SectRank;
  /** Whether the background promotion cycle may advance this character's rank. */
  rankProgression: SectRankProgression;
}

export interface SectPlayerMember extends SectAuthoredMemberBase {
  memberType: 'player';
  id: 'player';
  role: 'disciple';
  /** Player rank is read from SectState.rank so it cannot drift between fields. */
  rank?: never;
}

export type SectAuthoredMember = SectCharacterMember | SectPlayerMember;
export type SectRosterMember = SectDisciple | SectAuthoredMember;

export const sectPopulationEventKinds = [
  'inducted',
  'died',
  'lost',
  'returned',
  'realmAdvanced',
  'altarCompressed',
  'breakthroughFailed',
  'rankAdvanced',
  'misc',
] as const;

export type SectPopulationEventKind = (typeof sectPopulationEventKinds)[number];

export interface SectPopulationEvent {
  id: string;
  kind: SectPopulationEventKind;
  discipleId: string;
  discipleName: string;
  at: SectCalendarStamp;
  fromRank?: SectRank;
  toRank?: SectRank;
  fromRealm?: Realm;
  toRealm?: Realm;
  fromRealmProgress?: RealmProgress;
  toRealmProgress?: RealmProgress;
  deathCause?: 'duty' | 'yinyingMine' | 'breakthrough' | 'mysterious';
  presumedDeathRescinded?: boolean;
  breakthroughQuality?: SectBreakthroughQuality;
  coreCompressions?: number;
  tournamentPlacement?: number;
}

export interface SectState {
  rank: SectRank;
  /** Disciples whose current pool could not produce a suitable guidance trial. */
  unavailableGuidance?: { quarter: number; discipleIds: string[] };
  /** Save-migration marker for the background population timeline. */
  simulationVersion?: number;
  promotedAt?: Partial<Record<SectRank, SectCalendarStamp>>;
  promotionPlacements?: Partial<Record<SectRank, number>>;
  /** Active simulated members. Population totals are derived from this array. */
  disciples: SectDisciple[];
  /** Simulated disciples missing after a fatal incident and presumed dead by the sect. */
  missingDisciples?: SectMissingDisciple[];
  /** Named characters and the player. Their detailed state remains in their owning slices. */
  authoredMembers: SectAuthoredMember[];
  nextDiscipleSequence: number;
  /** Prevents the teaching-court recruits being inducted again after deaths or reloads. */
  strongholdExperiencedRecruitsInducted?: boolean;
  lastSimulatedMonth?: Pick<SectCalendarStamp, 'year' | 'month'>;
  populationEvents: SectPopulationEvent[];
  /** Older event blocks, compressed once and unpacked only for history searches. */
  populationEventArchive?: string[];
  /** Entries at the end of the last block still present in populationEvents. */
  populationEventArchiveOverlap?: number;
  /** Promotion cards prepared in tournament month and resolved before Resource Distribution. */
  promotionTournaments?: SectPromotionTournament[];
  /** Active generated disciples currently represented on the world map. */
  worldDisciples?: SectWorldDiscipleState[];
  /** Favour services persist here so monthly catch-up and collection are idempotent. */
  services?: SectServiceOrder[];
  serviceHistory?: SectServiceHistoryEntry[];
  nextServiceSequence?: number;
}

const sectRankSet: ReadonlySet<string> = new Set(sectRanks);

export const isSectRank = (value: unknown): value is SectRank =>
  typeof value === 'string' && sectRankSet.has(value);

export const getNextSectRank = (rank: SectRank | undefined): SectRank | undefined => {
  if (rank === undefined) {
    return sectRanks[0];
  }
  const next = sectRanks[sectRanks.indexOf(rank) + 1];
  return next;
};
