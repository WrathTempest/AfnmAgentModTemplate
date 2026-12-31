import Prando from 'prando';
import { thirdMountainName } from '../data/locations/locationNames';
import { strongholdAdditionalAnnualIntake } from '../data/quests/demonicStrongholdFlags';
import { syncAuthoredSectMembers } from '../data/sect/sectAuthoredMembers';
import {
  createInitialSectPopulation,
  createSectDisciple,
  generateSectDiscipleSchool,
  getSectProgressMonths,
  getSectAdvancementCount,
  INITIAL_SECT_CALENDAR,
  initialGeneratedSectPopulationTarget,
  SECT_POPULATION_SEED,
} from '../data/sect/sectPopulation';
import {
  monthsUntilSectPromotion,
  SECT_RESOURCE_DISTRIBUTION_MONTH,
  sectPromotionRules,
  type SectPromotionRule,
} from '../data/sect/sectPromotionSchedule';
import { realmProgress, realms, type Realm, type RealmProgress } from '../types/realm';
import type {
  SectCalendarStamp,
  SectCharacterMember,
  SectDisciple,
  SectBreakthroughQuality,
  SectDiscipleRank,
  SectMissingDisciple,
  SectPopulationEvent,
  SectPromotionProfile,
  SectPromotionTournament,
  SectSimulationContext,
  SectState,
  SectTechniqueSchool,
  SectWorldDiscipleState,
} from '../types/sect';
import { getSectWorldLocationPool } from './sectWorldCharacters';
import { resolveSectServicesForMonth } from './sectServices';

import { recordSectPopulationEvent } from './sectHistoryArchive';

const MAX_PROMOTION_TOURNAMENTS = 20;
const SECT_SIMULATION_VERSION = 1;
const ANNUAL_INTAKE_MONTH = 1;
const REQUIRED_CORE_COMPRESSIONS = 9;
const MAX_VISIBLE_SECT_DISCIPLES_PER_REALM = 4;
const MAX_THIRD_MOUNTAIN_DISCIPLES = 4;
const MAX_TOURNAMENT_MONTH_DISCIPLES = 12;

/** Higher ranks receive more cultivation resources and instruction. */
const rankCultivationRate: Record<SectDiscipleRank, number> = {
  outerDisciple: 1,
  innerDisciple: 1.5,
  coreDisciple: 3,
};

/** Deaths from missions, dangerous gathering, beasts, and other routine sect work. */
const monthlyDutyMortality: Record<SectDiscipleRank, number> = {
  outerDisciple: 0.006,
  innerDisciple: 0.0045,
  coreDisciple: 0.0042,
};

const realmDutyMortalityMultiplier: Record<Realm, number> = {
  mundane: 1.25,
  bodyForging: 1.15,
  meridianOpening: 1.08,
  qiCondensation: 1,
  coreFormation: 0.95,
  pillarCreation: 0.9,
  lifeFlourishing: 0.85,
  worldShaping: 0.8,
  innerGenesis: 0.75,
  soulAscension: 0.7,
};

const yinyingMineDeathShare: Record<SectDiscipleRank, number> = {
  outerDisciple: 0.55,
  innerDisciple: 0.4,
  coreDisciple: 0.25,
};
const presumedMissingShare: Record<NonNullable<SectPopulationEvent['deathCause']>, number> = {
  duty: 0.04,
  yinyingMine: 0.12,
  breakthrough: 0.06,
  mysterious: 0,
};
// Her experiments target lower disciples and add to ordinary duty losses.
const monthlyBetrayalMortality = 0.01;
const missingDiscipleEscapeChance = 0.0125;

const realmBreakthroughMortality: Partial<Record<Realm, number>> = {
  bodyForging: 0.015,
  meridianOpening: 0.03,
  qiCondensation: 0.05,
  coreFormation: 0.08,
  pillarCreation: 0.12,
};

const monthIndex = (stamp: Pick<SectCalendarStamp, 'year' | 'month'>): number =>
  stamp.year * 12 + stamp.month - 1;

const stampFromMonthIndex = (index: number): SectCalendarStamp => ({
  year: Math.floor(index / 12),
  month: (index % 12) + 1,
  day: 1,
});

const previousMonth = (
  stamp: Pick<SectCalendarStamp, 'year' | 'month'>,
): Pick<SectCalendarStamp, 'year' | 'month'> =>
  stamp.month === 1
    ? { year: stamp.year - 1, month: 12 }
    : { year: stamp.year, month: stamp.month - 1 };

const discipleName = (disciple: SectDisciple): string => `${disciple.surname} ${disciple.forename}`;

const eventId = (
  kind: SectPopulationEvent['kind'],
  disciple: SectDisciple,
  at: SectCalendarStamp,
): string => `${at.year}-${at.month}-${kind}-${disciple.id}`;

const isSectTechniqueSchool = (value: unknown): value is SectTechniqueSchool =>
  value === 'weapon' ||
  value === 'blood' ||
  value === 'fist' ||
  value === 'celestial' ||
  value === 'cloud' ||
  value === 'blossom';

const getLegacyBuildSchool = (disciple: SectDisciple): SectTechniqueSchool | undefined => {
  const storedDisciple: object = disciple;
  if (!('build' in storedDisciple)) {
    return undefined;
  }
  const build = storedDisciple.build;
  if (typeof build !== 'object' || build === null || !('school' in build)) {
    return undefined;
  }
  return isSectTechniqueSchool(build.school) ? build.school : undefined;
};

const ensurePopulationState = (state: SectState, at: SectCalendarStamp): void => {
  const populationWasMissing = !state.disciples;
  if (populationWasMissing) {
    state.disciples = createInitialSectPopulation(INITIAL_SECT_CALENDAR);
  }
  if (!state.nextDiscipleSequence) {
    state.nextDiscipleSequence = state.disciples.length;
  }
  if (!state.populationEvents) {
    state.populationEvents = [];
  }
  state.promotionTournaments ??= [];
  state.missingDisciples ??= [];
  if (populationWasMissing || !state.lastSimulatedMonth) {
    state.lastSimulatedMonth = {
      year: INITIAL_SECT_CALENDAR.year,
      month: INITIAL_SECT_CALENDAR.month,
    };
  }

  const hasNoSimulationHistory =
    state.populationEvents.length === 0 && state.promotionTournaments.length === 0;
  const wasBootstrappedAfterGameStart =
    monthIndex(state.lastSimulatedMonth) > monthIndex(INITIAL_SECT_CALENDAR);
  if (
    state.simulationVersion !== SECT_SIMULATION_VERSION &&
    hasNoSimulationHistory &&
    wasBootstrappedAfterGameStart &&
    state.disciples.length === initialGeneratedSectPopulationTarget
  ) {
    state.disciples = createInitialSectPopulation(INITIAL_SECT_CALENDAR);
    state.nextDiscipleSequence = state.disciples.length;
    state.lastSimulatedMonth = {
      year: INITIAL_SECT_CALENDAR.year,
      month: INITIAL_SECT_CALENDAR.month,
    };
  }
  state.simulationVersion = SECT_SIMULATION_VERSION;

  for (const disciple of state.disciples) {
    disciple.memberType = 'generated';
    disciple.coreCompressions ??= 0;
    disciple.school ??= getLegacyBuildSchool(disciple) ?? generateSectDiscipleSchool(disciple.id);
  }
  syncAuthoredSectMembers(state, at);
  for (const member of state.authoredMembers) {
    member.statusChangedAt ??= member.joinedAt;
  }
};

const nextRealmPosition = (
  realm: Realm,
  progress: RealmProgress,
): { realm: Realm; progress: RealmProgress } | undefined => {
  const progressIndex = realmProgress.indexOf(progress);
  if (progressIndex < realmProgress.length - 1) {
    return { realm, progress: realmProgress[progressIndex + 1] };
  }

  const nextRealm = realms[realms.indexOf(realm) + 1];
  if (!nextRealm || realms.indexOf(nextRealm) > realms.indexOf('lifeFlourishing')) {
    return undefined;
  }
  return { realm: nextRealm, progress: 'Early' };
};

const applyBreakthroughQuality = (disciple: SectDisciple): SectBreakthroughQuality => {
  const advances = getSectAdvancementCount(disciple.realm, disciple.realmProgress, disciple.coreCompressions);
  disciple.monthsAtProgress = 0;
  disciple.monthsRequiredForProgress = getSectProgressMonths(
    disciple.id,
    disciple.realm,
    disciple.aptitude,
    advances,
  );
  const rng = new Prando(`${SECT_POPULATION_SEED}:breakthrough-quality:${disciple.id}:${advances}`);
  const roll = rng.next() + disciple.aptitude * 0.12;
  return roll < 0.2 ? 'poor' : roll < 0.72 ? 'ordinary' : roll < 1.04 ? 'good' : 'exceptional';
};

const recordBreakthroughDeath = (
  state: SectState,
  disciple: SectDisciple,
  at: SectCalendarStamp,
  canBePresumedMissing: boolean,
): 'died' | 'lost' => {
  const deathCause = 'breakthrough';
  const presumedMissing =
    canBePresumedMissing &&
    new Prando(
      `${SECT_POPULATION_SEED}:missing:${monthIndex(at)}:${disciple.id}:breakthrough`,
    ).next() < presumedMissingShare[deathCause];
  const fromRealm = disciple.realm;
  const coreCompressions = disciple.coreCompressions;
  if (presumedMissing) {
    state.missingDisciples ??= [];
    state.missingDisciples.push({
      disciple,
      missingAt: { ...at },
      deathCause,
      fromRealm,
      coreCompressions,
    });
  }
  recordSectPopulationEvent(state, {
    id: eventId(presumedMissing ? 'lost' : 'died', disciple, at),
    kind: presumedMissing ? 'lost' : 'died',
    discipleId: disciple.id,
    discipleName: discipleName(disciple),
    at,
    fromRank: disciple.rank,
    fromRealm,
    fromRealmProgress: disciple.realmProgress,
    toRealm:
      disciple.realm === 'coreFormation' && disciple.coreCompressions < 9
        ? 'coreFormation'
        : nextRealmPosition(disciple.realm, disciple.realmProgress)?.realm,
    deathCause,
    coreCompressions,
  });
  return presumedMissing ? 'lost' : 'died';
};

const recordBreakthroughFailure = (
  state: SectState,
  disciple: SectDisciple,
  at: SectCalendarStamp,
): void => {
  disciple.monthsAtProgress = 0;
  recordSectPopulationEvent(state, {
    id: eventId('breakthroughFailed', disciple, at),
    kind: 'breakthroughFailed',
    discipleId: disciple.id,
    discipleName: discipleName(disciple),
    at,
    fromRank: disciple.rank,
    fromRealm: disciple.realm,
    fromRealmProgress: disciple.realmProgress,
    coreCompressions: disciple.coreCompressions,
  });
};

const attemptDangerousBreakthrough = (
  state: SectState,
  disciple: SectDisciple,
  at: SectCalendarStamp,
  deathChance: number,
  seed: string,
  canBePresumedMissing = true,
): 'succeeded' | 'failed' | 'died' | 'lost' => {
  const totalFailureChance = Math.min(0.95, deathChance * 2);
  const roll = new Prando(seed).next();
  if (roll < deathChance) {
    return recordBreakthroughDeath(state, disciple, at, canBePresumedMissing);
  }
  if (roll < totalFailureChance) {
    recordBreakthroughFailure(state, disciple, at);
    return 'failed';
  }
  return 'succeeded';
};

const attemptCoreCompression = (
  state: SectState,
  disciple: SectDisciple,
  at: SectCalendarStamp,
  canBePresumedMissing: boolean,
): boolean => {
  const attempt = attemptDangerousBreakthrough(
    state,
    disciple,
    at,
    0.07 - disciple.aptitude * 0.035,
    `${SECT_POPULATION_SEED}:compression:${disciple.id}:${disciple.coreCompressions + 1}:${at.year}:${at.month}`,
    canBePresumedMissing,
  );
  if (attempt !== 'succeeded') {
    return attempt !== 'died' && attempt !== 'lost';
  }

  disciple.coreCompressions += 1;
  if (disciple.coreCompressions === 3) {
    disciple.realmProgress = 'Middle';
  } else if (disciple.coreCompressions === 6) {
    disciple.realmProgress = 'Late';
  }
  const breakthroughQuality = applyBreakthroughQuality(disciple);
  recordSectPopulationEvent(state, {
    id: eventId('altarCompressed', disciple, at),
    kind: 'altarCompressed',
    discipleId: disciple.id,
    discipleName: discipleName(disciple),
    at,
    fromRank: disciple.rank,
    fromRealm: disciple.realm,
    toRealm: disciple.realm,
    toRealmProgress: disciple.realmProgress,
    coreCompressions: disciple.coreCompressions,
    breakthroughQuality,
  });
  return true;
};

/** Returns false when the disciple dies or goes missing during an advancement attempt. */
const advanceCultivation = (
  state: SectState,
  disciple: SectDisciple,
  at: SectCalendarStamp,
  canBePresumedMissing = true,
): boolean => {
  if (
    disciple.realm === 'coreFormation' &&
    disciple.coreCompressions >= REQUIRED_CORE_COMPRESSIONS
  ) {
    disciple.monthsAtProgress = disciple.monthsRequiredForProgress;
  }

  disciple.monthsAtProgress += rankCultivationRate[disciple.rank];
  if (disciple.monthsAtProgress < disciple.monthsRequiredForProgress) {
    return true;
  }

  if (
    disciple.realm === 'coreFormation' &&
    disciple.coreCompressions < REQUIRED_CORE_COMPRESSIONS
  ) {
    return attemptCoreCompression(state, disciple, at, canBePresumedMissing);
  }

  const next = nextRealmPosition(disciple.realm, disciple.realmProgress);
  if (!next) {
    disciple.monthsAtProgress = disciple.monthsRequiredForProgress;
    return true;
  }

  if (
    disciple.realm === 'pillarCreation' &&
    disciple.realmProgress === 'Late' &&
    next.realm === 'lifeFlourishing' &&
    !disciple.qitherAccess
  ) {
    disciple.monthsAtProgress = disciple.monthsRequiredForProgress;
    return true;
  }

  const changesRealm = next.realm !== disciple.realm;
  if (changesRealm) {
    const attempt = attemptDangerousBreakthrough(
      state,
      disciple,
      at,
      realmBreakthroughMortality[next.realm] ?? 0,
      `${SECT_POPULATION_SEED}:breakthrough:${at.year}:${at.month}:${disciple.id}`,
      canBePresumedMissing,
    );
    if (attempt !== 'succeeded') {
      return attempt !== 'died' && attempt !== 'lost';
    }
  }

  const fromRealm = disciple.realm;
  const fromRealmProgress = disciple.realmProgress;
  disciple.realm = next.realm;
  disciple.realmProgress = next.progress;
  if (changesRealm) disciple.guidance = undefined;
  const breakthroughQuality = applyBreakthroughQuality(disciple);

  recordSectPopulationEvent(state, {
    id: eventId('realmAdvanced', disciple, at),
    kind: 'realmAdvanced',
    discipleId: disciple.id,
    discipleName: discipleName(disciple),
    at,
    fromRealm,
    toRealm: disciple.realm,
    fromRealmProgress,
    toRealmProgress: disciple.realmProgress,
    breakthroughQuality,
  });
  return true;
};

export const getSectMonthlyDutyMortality = (disciple: SectDisciple): number =>
  monthlyDutyMortality[disciple.rank] *
  realmDutyMortalityMultiplier[disciple.realm];

const removeDutyDeaths = (state: SectState, at: SectCalendarStamp): void => {
  const survivors: SectDisciple[] = [];
  const currentMonth = monthIndex(at);

  for (const disciple of state.disciples) {
    const rng = new Prando(`${SECT_POPULATION_SEED}:duty-mortality:${currentMonth}:${disciple.id}`);
    const mortality = getSectMonthlyDutyMortality(disciple);
    if (rng.next() < mortality) {
      const causeRng = new Prando(
        `${SECT_POPULATION_SEED}:duty-cause:${currentMonth}:${disciple.id}`,
      );
      const deathCause =
        causeRng.next() < yinyingMineDeathShare[disciple.rank] ? 'yinyingMine' : 'duty';
      const presumedDead =
        new Prando(`${SECT_POPULATION_SEED}:missing:${currentMonth}:${disciple.id}`).next() <
        presumedMissingShare[deathCause];
      if (presumedDead) {
        state.missingDisciples ??= [];
        state.missingDisciples.push({
          disciple,
          missingAt: { ...at },
          deathCause,
          fromRealm: disciple.realm,
          coreCompressions: disciple.coreCompressions,
        });
        recordSectPopulationEvent(state, {
          id: eventId('lost', disciple, at),
          kind: 'lost',
          discipleId: disciple.id,
          discipleName: discipleName(disciple),
          at,
          fromRank: disciple.rank,
          fromRealm: disciple.realm,
          fromRealmProgress: disciple.realmProgress,
          deathCause,
        });
        continue;
      }
      recordSectPopulationEvent(state, {
        id: eventId('died', disciple, at),
        kind: 'died',
        discipleId: disciple.id,
        discipleName: discipleName(disciple),
        at,
        fromRank: disciple.rank,
        fromRealm: disciple.realm,
        fromRealmProgress: disciple.realmProgress,
        deathCause,
      });
    } else {
      survivors.push(disciple);
    }
  }

  state.disciples = survivors;
};

const removeBetrayalDeaths = (state: SectState, at: SectCalendarStamp): void => {
  state.disciples = state.disciples.filter((disciple) => {
    if (disciple.rank === 'coreDisciple') return true;
    const roll = new Prando(
      `${SECT_POPULATION_SEED}:tidao-feng-mortality:${monthIndex(at)}:${disciple.id}`,
    ).next();
    if (roll >= monthlyBetrayalMortality) return true;
    recordSectPopulationEvent(state, {
      id: eventId('died', disciple, at),
      kind: 'died',
      discipleId: disciple.id,
      discipleName: discipleName(disciple),
      at,
      fromRank: disciple.rank,
      fromRealm: disciple.realm,
      fromRealmProgress: disciple.realmProgress,
      deathCause: 'mysterious',
    });
    return false;
  });
};

const processMissingDisciples = (state: SectState, at: SectCalendarStamp): void => {
  const survivors: SectMissingDisciple[] = [];
  const currentMonth = monthIndex(at);

  for (const missing of state.missingDisciples ?? []) {
    const { disciple } = missing;
    if (monthIndex(missing.missingAt) >= currentMonth) {
      survivors.push(missing);
      continue;
    }
    disciple.ageMonths += 1;
    const escapeRoll = new Prando(
      `${SECT_POPULATION_SEED}:missing-escape:${currentMonth}:${disciple.id}`,
    ).next();
    if (escapeRoll < missingDiscipleEscapeChance) {
      state.disciples.push(disciple);
      recordSectPopulationEvent(state, {
        id: eventId('returned', disciple, at),
        kind: 'returned',
        discipleId: disciple.id,
        discipleName: discipleName(disciple),
        at,
        fromRank: disciple.rank,
        fromRealm: missing.fromRealm ?? disciple.realm,
        fromRealmProgress: disciple.realmProgress,
        deathCause: missing.deathCause ?? 'yinyingMine',
        coreCompressions: missing.coreCompressions,
        presumedDeathRescinded: true,
      });
    } else {
      survivors.push(missing);
    }
  }

  state.missingDisciples = survivors;
};

const fallbackPromotionProfiles: Record<SectDiscipleRank, SectPromotionProfile> = {
  outerDisciple: {
    realm: 'bodyForging',
    realmProgress: 'Early',
  },
  innerDisciple: {
    realm: 'meridianOpening',
    realmProgress: 'Early',
  },
  coreDisciple: {
    realm: 'qiCondensation',
    realmProgress: 'Early',
  },
};

const getPromotionScore = (
  profile: SectPromotionProfile,
  memberId: string,
  year: number,
  fromRank: SectDiscipleRank,
): number => {
  const realmStage = realms.indexOf(profile.realm) * realmProgress.length;
  const progressStage = realmProgress.indexOf(profile.realmProgress);
  const variance = new Prando(
    `${SECT_POPULATION_SEED}:promotion:${year}:${fromRank}:${memberId}`,
  ).next();
  return realmStage + progressStage + variance * 1.25;
};

type PromotionCandidate =
  | { memberType: 'generated'; member: SectDisciple; score: number }
  | { memberType: 'character'; member: SectCharacterMember; score: number };

const promotionTournamentId = (rule: SectPromotionRule, year: number): string =>
  `${rule.id}:${year}`;

const getPromotionCandidates = (
  state: SectState,
  rule: SectPromotionRule,
  year: number,
  context: SectSimulationContext,
): PromotionCandidate[] => {
  const generatedCandidates: PromotionCandidate[] = state.disciples
    .filter((disciple) => disciple.rank === rule.from)
    .map((disciple) => ({
      memberType: 'generated',
      member: disciple,
      score: getPromotionScore(disciple, disciple.id, year, rule.from),
    }));
  const characterCandidates: PromotionCandidate[] = state.authoredMembers
    .filter(
      (member): member is SectCharacterMember =>
        member.memberType === 'character' &&
        member.status === 'active' &&
        member.role === 'disciple' &&
        member.rankProgression === 'simulated' &&
        member.rank === rule.from,
    )
    .map((member) => ({
      memberType: 'character',
      member,
      score: getPromotionScore(
        context.authoredPromotionProfiles?.[member.characterName] ??
          fallbackPromotionProfiles[rule.from],
        member.id,
        year,
        rule.from,
      ),
    }));
  return [...generatedCandidates, ...characterCandidates].sort(
    (left, right) => right.score - left.score,
  );
};

export const preparePromotionTournaments = (
  state: SectState,
  at: SectCalendarStamp,
  context: SectSimulationContext,
): void => {
  state.promotionTournaments ??= [];
  for (const rule of sectPromotionRules) {
    if (monthsUntilSectPromotion(at.year, at.month, rule) !== 0) {
      continue;
    }
    const id = promotionTournamentId(rule, at.year);
    if (state.promotionTournaments.some((tournament) => tournament.id === id)) {
      continue;
    }
    const rankedCandidates = getPromotionCandidates(state, rule, at.year, context);
    // Named disciples enter alongside the generated cohort; entry is not a guaranteed promotion.
    const candidates = [
      ...rankedCandidates.filter((candidate) => candidate.memberType === 'character'),
      ...rankedCandidates.filter((candidate) => candidate.memberType === 'generated'),
    ].slice(0, rule.entrantCount);
    const participantIds = candidates.map((candidate) => candidate.member.id);
    state.promotionTournaments.push({
      id,
      year: at.year,
      month: at.month,
      ruleId: rule.id,
      seed: new Prando(`${SECT_POPULATION_SEED}:tournament:${id}`).nextInt(0, 2_147_483_647),
      participantIds,
      simulatedPromotedMemberIds: [...candidates]
        .sort((left, right) => right.score - left.score)
        .slice(0, rule.maximumPromotions)
        .map((candidate) => candidate.member.id),
    });
  }
  if (state.promotionTournaments.length > MAX_PROMOTION_TOURNAMENTS) {
    state.promotionTournaments.splice(
      0,
      state.promotionTournaments.length - MAX_PROMOTION_TOURNAMENTS,
    );
  }
};

export interface ResolveSectPromotionTournamentOptions {
  promotedMemberIds: readonly string[];
  playerParticipated: boolean;
  playerPlacement?: number;
}

export const resolveSectPromotionTournament = (
  state: SectState,
  tournament: SectPromotionTournament,
  at: SectCalendarStamp,
  options: ResolveSectPromotionTournamentOptions,
): boolean => {
  if (tournament.resolvedAt) {
    return false;
  }
  const rule = sectPromotionRules.find((entry) => entry.id === tournament.ruleId);
  if (!rule) {
    return false;
  }

  const playerEarnedPlace =
    options.playerParticipated &&
    options.playerPlacement !== undefined &&
    options.playerPlacement >= 1 &&
    options.playerPlacement <= rule.maximumPromotions;
  const promotedMemberIds = [...new Set(options.promotedMemberIds)]
    .filter((id) => tournament.participantIds.includes(id))
    .slice(0, rule.maximumPromotions - (playerEarnedPlace ? 1 : 0));
  const advancedMemberIds: string[] = [];
  if (playerEarnedPlace) {
    state.promotionPlacements ??= {};
    state.promotionPlacements[rule.to] = options.playerPlacement;
  }
  for (const [index, memberId] of promotedMemberIds.entries()) {
    // The NPC list is in finishing order with the player removed.
    const npcPlace = index + 1;
    const tournamentPlacement =
      playerEarnedPlace &&
      options.playerPlacement !== undefined &&
      options.playerPlacement <= npcPlace
        ? npcPlace + 1
        : npcPlace;
    const disciple = state.disciples.find((entry) => entry.id === memberId);
    if (disciple?.rank === rule.from) {
      advancedMemberIds.push(memberId);
      const fromRank = disciple.rank;
      disciple.rank = rule.to;
      disciple.rankedAt = { ...at };
      recordSectPopulationEvent(state, {
        id: eventId('rankAdvanced', disciple, at),
        kind: 'rankAdvanced',
        tournamentPlacement,
        discipleId: disciple.id,
        discipleName: discipleName(disciple),
        at,
        fromRank,
        toRank: disciple.rank,
        fromRealm: disciple.realm,
        toRealm: disciple.realm,
        fromRealmProgress: disciple.realmProgress,
        toRealmProgress: disciple.realmProgress,
      });
      continue;
    }

    const member = state.authoredMembers.find(
      (entry): entry is SectCharacterMember =>
        entry.memberType === 'character' && entry.id === memberId,
    );
    if (
      member?.rank === rule.from &&
      member.rankProgression === 'simulated' &&
      member.status === 'active'
    ) {
      advancedMemberIds.push(memberId);
      const fromRank = member.rank;
      member.rank = rule.to;
      member.rankedAt = { ...at };
      recordSectPopulationEvent(state, {
        id: `${at.year}-${at.month}-rankAdvanced-${member.id}`,
        kind: 'rankAdvanced',
        tournamentPlacement,
        discipleId: member.id,
        discipleName: member.characterName,
        at,
        fromRank,
        toRank: member.rank,
      });
    }
  }

  tournament.promotedMemberIds = advancedMemberIds;
  tournament.playerParticipated = options.playerParticipated;
  tournament.playerPlacement = options.playerPlacement;
  tournament.resolvedAt = { ...at };
  return true;
};

const resolveUnattendedPromotionTournaments = (state: SectState, at: SectCalendarStamp): void => {
  if (at.month !== SECT_RESOURCE_DISTRIBUTION_MONTH) {
    return;
  }
  for (const tournament of state.promotionTournaments ?? []) {
    if (tournament.year !== at.year || tournament.resolvedAt || tournament.startedAt) {
      continue;
    }
    resolveSectPromotionTournament(
      state,
      tournament,
      { year: tournament.year, month: tournament.month, day: 30 },
      {
        promotedMemberIds: tournament.simulatedPromotedMemberIds,
        playerParticipated: false,
      },
    );
  }
};

const inductDisciples = (
  state: SectState,
  at: SectCalendarStamp,
  context: SectSimulationContext,
): void => {
  if (at.month !== ANNUAL_INTAKE_MONTH) {
    return;
  }

  const holdingOpen =
    context.strongholdQuartersOpenedMonth !== undefined &&
    monthIndex(at) > context.strongholdQuartersOpenedMonth;
  const holdingTier = holdingOpen
    ? context.strongholdTeachingOpenedMonth !== undefined &&
      monthIndex(at) > context.strongholdTeachingOpenedMonth
      ? 2
      : 1
    : 0;
  const intake =
    new Prando(`${SECT_POPULATION_SEED}:intake:${at.year}`).nextInt(15, 25) +
    holdingTier * strongholdAdditionalAnnualIntake;
  const usedNames = new Set<string>([
    ...state.disciples.map(discipleName),
    ...state.populationEvents.map((event) => event.discipleName),
  ]);

  for (let index = 0; index < intake; index += 1) {
    const disciple = createSectDisciple({
      sequence: state.nextDiscipleSequence,
      rank: 'outerDisciple',
      at,
      usedNames,
    });
    state.nextDiscipleSequence += 1;
    state.disciples.push(disciple);
    usedNames.add(discipleName(disciple));
    recordSectPopulationEvent(state, {
      id: eventId('inducted', disciple, at),
      kind: 'inducted',
      discipleId: disciple.id,
      discipleName: discipleName(disciple),
      at,
      toRank: disciple.rank,
      toRealm: disciple.realm,
      toRealmProgress: disciple.realmProgress,
    });
  }
};

const inductStrongholdTeachers = (
  state: SectState,
  at: SectCalendarStamp,
  context: SectSimulationContext,
): void => {
  if (
    state.strongholdExperiencedRecruitsInducted ||
    context.strongholdTeachingOpenedMonth === undefined ||
    monthIndex(at) <= context.strongholdTeachingOpenedMonth
  )
    return;

  const usedNames = new Set(state.disciples.map(discipleName));
  for (let index = 0; index < 4; index += 1) {
    const disciple = createSectDisciple({
      sequence: state.nextDiscipleSequence++,
      rank: 'innerDisciple',
      at,
      usedNames,
    });
    disciple.realm = 'coreFormation';
    disciple.realmProgress = 'Early';
    disciple.coreCompressions = 0;
    disciple.monthsAtProgress = 0;
    disciple.monthsRequiredForProgress = getSectProgressMonths(
      disciple.id,
      disciple.realm,
      disciple.aptitude,
      getSectAdvancementCount(disciple.realm, disciple.realmProgress, disciple.coreCompressions),
    );
    state.disciples.push(disciple);
    usedNames.add(discipleName(disciple));
    recordSectPopulationEvent(state, {
      id: eventId('inducted', disciple, at),
      kind: 'inducted',
      discipleId: disciple.id,
      discipleName: discipleName(disciple),
      at: { ...at },
      toRank: disciple.rank,
      toRealm: disciple.realm,
      toRealmProgress: disciple.realmProgress,
    });
  }
  state.strongholdExperiencedRecruitsInducted = true;
};

const decrementCooldowns = (cooldowns: Record<string, number>): Record<string, number> => {
  const remaining: Record<string, number> = {};
  for (const [id, cooldown] of Object.entries(cooldowns)) {
    if (cooldown > 1) {
      remaining[id] = cooldown - 1;
    }
  }
  return remaining;
};

const tickWorldDiscipleCooldowns = (state: SectState): void => {
  for (const worldDisciple of state.worldDisciples ?? []) {
    worldDisciple.encounterCooldowns = decrementCooldowns(worldDisciple.encounterCooldowns);
    worldDisciple.sparCooldown = Math.max(0, worldDisciple.sparCooldown - 1);
  }
};

/** Rotates map disciples quarterly and assigns their destinations monthly. */
export const syncSectWorldDisciples = (
  state: SectState,
  at: Pick<SectCalendarStamp, 'year' | 'month'>,
): void => {
  const rotation = `${at.year}:${Math.floor((at.month - 1) / 3)}`;
  const selected = realms.flatMap((realm) =>
    realm === 'pillarCreation'
      ? []
      : state.disciples
          .filter((disciple) => disciple.realm === realm)
          .map((disciple) => ({
            disciple,
            tieBreaker: new Prando(
              `${SECT_POPULATION_SEED}:world-selection:${rotation}:${disciple.id}`,
            ).next(),
          }))
          .sort((left, right) => left.tieBreaker - right.tieBreaker)
          .slice(0, MAX_VISIBLE_SECT_DISCIPLES_PER_REALM)
          .map(({ disciple }) => disciple),
  );
  // Draw from all realms together so the first realms don't take every slot.
  const tournamentMonth = sectPromotionRules.some(
    (rule) => monthsUntilSectPromotion(at.year, at.month, rule) === 0,
  );
  const mountainLimit = tournamentMonth
    ? MAX_TOURNAMENT_MONTH_DISCIPLES
    : MAX_THIRD_MOUNTAIN_DISCIPLES;
  const candidates = [...selected];
  const mountainRng = new Prando(`${SECT_POPULATION_SEED}:third-mountain:${at.year}:${at.month}`);
  const onMountain = new Set<string>();
  while (candidates.length && onMountain.size < mountainLimit) {
    const [disciple] = candidates.splice(mountainRng.nextInt(0, candidates.length - 1), 1);
    onMountain.add(disciple.id);
  }
  const existing: Map<string, SectWorldDiscipleState> = new Map(
    (state.worldDisciples ?? []).map((entry): [string, SectWorldDiscipleState] => [
      entry.discipleId,
      entry,
    ]),
  );
  state.worldDisciples = selected.map((disciple) => {
    const current = existing.get(disciple.id);
    const locations = getSectWorldLocationPool(disciple).filter(
      (location) => location !== thirdMountainName,
    );
    const locationRng = new Prando(
      `${SECT_POPULATION_SEED}:world-location:${at.year}:${at.month}:${disciple.id}`,
    );
    return {
      discipleId: disciple.id,
      location: onMountain.has(disciple.id)
        ? thirdMountainName
        : (locations[locationRng.nextInt(0, locations.length - 1)] ?? ''),
      encounterCooldowns: current?.encounterCooldowns ?? {},
      sparCooldown: current?.sparCooldown ?? 0,
    };
  });
};

const simulateSingleMonth = (
  state: SectState,
  at: SectCalendarStamp,
  context: SectSimulationContext,
): void => {
  tickWorldDiscipleCooldowns(state);
  resolveUnattendedPromotionTournaments(state, at);
  const cultivationSurvivors: SectDisciple[] = [];
  for (const disciple of state.disciples) {
    disciple.ageMonths += 1;
    if (advanceCultivation(state, disciple, at)) {
      cultivationSurvivors.push(disciple);
    }
  }
  state.disciples = cultivationSurvivors;
  removeDutyDeaths(state, at);
  if (
    context.tidaoFengBetrayalAfterMonth !== undefined &&
    monthIndex(at) > context.tidaoFengBetrayalAfterMonth
  ) {
    removeBetrayalDeaths(state, at);
  }
  processMissingDisciples(state, at);
  preparePromotionTournaments(state, at, context);
  inductStrongholdTeachers(state, at, context);
  inductDisciples(state, at, context);
  resolveSectServicesForMonth(state, at);
  // A separate random stream leaves cultivation, deaths, and intake unchanged.
  const chronicleRng = new Prando(`${SECT_POPULATION_SEED}:chronicle:${at.year}:${at.month}`);
  if (chronicleRng.next() < 0.4) {
    recordSectPopulationEvent(state, {
      id: `${at.year}-${at.month}-misc`,
      kind: 'misc',
      discipleId: 'sect',
      discipleName: 'Nine Mountain Sect',
      at: { ...at },
    });
  }
  syncSectWorldDisciples(state, at);
};

/**
 * Advances the background sect population to the supplied calendar month.
 * Each month and each disciple draw from the same fixed root seed. The saved
 * lastSimulatedMonth marker makes repeated dispatches idempotent. Authored
 * characters are deliberately outside this simulation.
 */
export const simulateSectPopulationToMonth = (
  state: SectState,
  at: Pick<SectCalendarStamp, 'year' | 'month'>,
  context: SectSimulationContext = {},
): void => {
  const targetStamp: SectCalendarStamp = { ...at, day: 1 };
  ensurePopulationState(state, targetStamp);

  const lastMonth = monthIndex(state.lastSimulatedMonth ?? previousMonth(at));
  const targetMonth = monthIndex(at);
  if (targetMonth <= lastMonth) {
    syncSectWorldDisciples(state, at);
    return;
  }

  for (let current = lastMonth + 1; current <= targetMonth; current += 1) {
    simulateSingleMonth(state, stampFromMonthIndex(current), context);
  }
  state.lastSimulatedMonth = { year: at.year, month: at.month };
};
