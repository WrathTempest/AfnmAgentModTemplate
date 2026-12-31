import Prando from 'prando';
import { realmProgress, realms, type Realm, type RealmProgress } from '../../types/realm';
import type {
  SectCalendarStamp,
  SectDisciple,
  SectDiscipleRank,
  SectDiscipleVisualId,
  SectTechniqueSchool,
} from '../../types/sect';
import { generateChineseName } from '../../util/generateChineseName';

export const SECT_POPULATION_SEED = 'nine-mountain-sect-population-v1';
export const INITIAL_SECT_CALENDAR: SectCalendarStamp = { year: 1066, month: 1, day: 1 };

export const initialSectRankTargetRanges: Record<
  SectDiscipleRank,
  readonly [minimum: number, maximum: number]
> = {
  outerDisciple: [88, 104],
  innerDisciple: [34, 44],
  coreDisciple: [12, 16],
};

const initialTargetRng = new Prando(`${SECT_POPULATION_SEED}:initial-rank-targets`);

/** Total ranked membership targets, including the player and named disciples. */
export const initialSectRankTargets: Record<SectDiscipleRank, number> = {
  outerDisciple: initialTargetRng.nextInt(...initialSectRankTargetRanges.outerDisciple),
  innerDisciple: initialTargetRng.nextInt(...initialSectRankTargetRanges.innerDisciple),
  coreDisciple: initialTargetRng.nextInt(...initialSectRankTargetRanges.coreDisciple),
};

const initialNamedRankCounts: Record<SectDiscipleRank, number> = {
  outerDisciple: 4,
  innerDisciple: 1,
  coreDisciple: 4,
};

export const initialGeneratedSectRankCounts: Record<SectDiscipleRank, number> = {
  outerDisciple: initialSectRankTargets.outerDisciple - initialNamedRankCounts.outerDisciple,
  innerDisciple: initialSectRankTargets.innerDisciple - initialNamedRankCounts.innerDisciple,
  coreDisciple: initialSectRankTargets.coreDisciple - initialNamedRankCounts.coreDisciple,
};

export const initialGeneratedSectPopulationTarget = Object.values(
  initialGeneratedSectRankCounts,
).reduce((total, count) => total + count, 0);

const schoolWeights: readonly { school: SectTechniqueSchool; weight: number }[] = [
  { school: 'fist', weight: 28 },
  { school: 'blossom', weight: 24 },
  { school: 'blood', weight: 12 },
  { school: 'cloud', weight: 12 },
  { school: 'weapon', weight: 12 },
  { school: 'celestial', weight: 12 },
];

const rankRealmPools: Record<SectDiscipleRank, readonly Realm[]> = {
  outerDisciple: ['bodyForging', 'bodyForging', 'bodyForging', 'meridianOpening'],
  innerDisciple: ['meridianOpening', 'meridianOpening', 'qiCondensation'],
  coreDisciple: ['coreFormation', 'pillarCreation', 'pillarCreation'],
};

const rankAgeRanges: Record<SectDiscipleRank, readonly [number, number]> = {
  outerDisciple: [16, 70],
  innerDisciple: [25, 130],
  coreDisciple: [45, 240],
};

const baseProgressMonths: Record<Realm, number> = {
  mundane: 12,
  bodyForging: 14,
  meridianOpening: 28,
  qiCondensation: 52,
  /** In Core Formation this is the time to locate and complete one distinct altar. */
  coreFormation: 54,
  pillarCreation: 240,
  lifeFlourishing: 480,
  worldShaping: 360,
  innerGenesis: 480,
  soulAscension: 600,
};

const chooseSchool = (rng: Prando): SectTechniqueSchool => {
  const totalWeight = schoolWeights.reduce((total, entry) => total + entry.weight, 0);
  const roll = rng.next() * totalWeight;
  let cumulative = 0;

  for (const entry of schoolWeights) {
    cumulative += entry.weight;
    if (roll < cumulative) {
      return entry.school;
    }
  }

  return schoolWeights[schoolWeights.length - 1].school;
};

export const generateSectDiscipleSchool = (id: string): SectTechniqueSchool =>
  chooseSchool(new Prando(`${SECT_POPULATION_SEED}:${id}:school`));

export const getSectProgressMonths = (
  id: string,
  realm: Realm,
  aptitude: number,
  advancementCount: number,
): number => {
  const rng = new Prando(`${SECT_POPULATION_SEED}:${id}:progress:${advancementCount}`);
  const aptitudeMultiplier = 1.25 - aptitude * 0.5;
  const variance = 0.85 + rng.next() * 0.3;
  return Math.max(
    3,
    Math.round(baseProgressMonths[realm] * aptitudeMultiplier * variance),
  );
};

const chooseVisualId = (sex: 'male' | 'female', rng: Prando): SectDiscipleVisualId => {
  const suffixes: readonly ['I', 'II', 'III'] = ['I', 'II', 'III'];
  const suffix = suffixes[rng.nextInt(0, suffixes.length - 1)];
  return `${sex}${suffix}`;
};

const formatDiscipleId = (sequence: number): string =>
  `nine-mountain-disciple-${sequence.toString().padStart(4, '0')}`;

export const getSectAdvancementCount = (
  realm: Realm,
  progress: RealmProgress,
  coreCompressions: number,
): number => {
  const bodyForgingIndex = realms.indexOf('bodyForging');
  const realmIndex = realms.indexOf(realm);
  if (realmIndex <= bodyForgingIndex) {
    return realmIndex === bodyForgingIndex ? realmProgress.indexOf(progress) : 0;
  }

  const coreFormationIndex = realms.indexOf('coreFormation');
  const advancesBeforeRealm = (realmIndex - bodyForgingIndex) * realmProgress.length;
  if (realmIndex === coreFormationIndex) {
    return advancesBeforeRealm + coreCompressions;
  }

  const coreCompressionAdvancementDifference = 7;
  return (
    advancesBeforeRealm +
    realmProgress.indexOf(progress) +
    (realmIndex > coreFormationIndex ? coreCompressionAdvancementDifference : 0)
  );
};

export interface CreateSectDiscipleOptions {
  sequence: number;
  rank: SectDiscipleRank;
  at: SectCalendarStamp;
  usedNames?: ReadonlySet<string>;
}

export const createSectDisciple = ({
  sequence,
  rank,
  at,
  usedNames = new Set<string>(),
}: CreateSectDiscipleOptions): SectDisciple => {
  const id = formatDiscipleId(sequence);
  const rng = new Prando(`${SECT_POPULATION_SEED}:${id}`);
  const sex = rng.next() < 0.5 ? 'male' : 'female';

  let generatedName = generateChineseName(sex, rng);
  let attempts = 0;
  while (usedNames.has(`${generatedName.surname} ${generatedName.forename}`) && attempts < 20) {
    generatedName = generateChineseName(sex, rng);
    attempts += 1;
  }

  const realmPool = rankRealmPools[rank];
  const realm = realmPool[rng.nextInt(0, realmPool.length - 1)];
  const progress: RealmProgress = realmProgress[rng.nextInt(0, realmProgress.length - 1)];
  const coreProgressMinimums: Record<RealmProgress, number> = {
    Early: 0,
    Middle: 3,
    Late: 6,
  };
  const coreCompressions =
    realm === 'pillarCreation'
      ? 9
      : realm === 'coreFormation'
        ? coreProgressMinimums[progress] + rng.nextInt(0, 2)
        : 0;
  const [minimumAge, maximumAge] = rankAgeRanges[rank];
  const ageMonths = rng.nextInt(minimumAge * 12, maximumAge * 12);
  const aptitude =
    0.35 + new Prando(`${SECT_POPULATION_SEED}:${id}:aptitude`).next() * 0.65;
  const school = generateSectDiscipleSchool(id);
  const advancementCount = getSectAdvancementCount(realm, progress, coreCompressions);
  const monthsRequiredForProgress = getSectProgressMonths(
    id,
    realm,
    aptitude,
    advancementCount,
  );

  return {
    memberType: 'generated',
    id,
    forename: generatedName.forename,
    surname: generatedName.surname,
    sex,
    visualId: chooseVisualId(sex, new Prando(`${SECT_POPULATION_SEED}:${id}:visual`)),
    rank,
    realm,
    realmProgress: progress,
    ageMonths,
    aptitude,
    coreCompressions,
    monthsAtProgress: new Prando(`${SECT_POPULATION_SEED}:${id}:starting-progress`).nextInt(
      0,
      monthsRequiredForProgress - 1,
    ),
    monthsRequiredForProgress,
    school,
    inductedAt: { ...at },
    rankedAt: { ...at },
  };
};

export const createInitialSectPopulation = (
  at: SectCalendarStamp = INITIAL_SECT_CALENDAR,
): SectDisciple[] => {
  const profilesByRank: Record<SectDiscipleRank, SectDisciple[]> = {
    outerDisciple: [],
    innerDisciple: [],
    coreDisciple: [],
  };
  const initialRanks: readonly SectDiscipleRank[] = [
    'outerDisciple',
    'innerDisciple',
    'coreDisciple',
  ];
  for (const rank of initialRanks) {
    const usedNames = new Set<string>();
    for (let sequence = 0; sequence < initialGeneratedSectPopulationTarget; sequence += 1) {
      const disciple = createSectDisciple({ sequence, rank, at, usedNames });
      profilesByRank[rank].push(disciple);
      usedNames.add(`${disciple.surname} ${disciple.forename}`);
    }
  }

  const meritScore = (disciple: SectDisciple): number => {
    const realmStage =
      realms.indexOf(disciple.realm) * realmProgress.length +
      realmProgress.indexOf(disciple.realmProgress);
    const variance = new Prando(
      `${SECT_POPULATION_SEED}:initial-merit:${disciple.rank}:${disciple.id}`,
    ).next();
    return (
      disciple.aptitude +
      realmStage * 0.05 +
      variance * 0.25
    );
  };
  const availableIds = new Set(profilesByRank.outerDisciple.map((disciple) => disciple.id));
  const select = (rank: SectDiscipleRank, count: number): SectDisciple[] => {
    const selected = profilesByRank[rank]
      .filter((disciple) => availableIds.has(disciple.id))
      .sort(
        (left, right) =>
          meritScore(right) - meritScore(left) || left.id.localeCompare(right.id),
      )
      .slice(0, count);
    for (const disciple of selected) {
      availableIds.delete(disciple.id);
    }
    return selected.sort((left, right) => left.id.localeCompare(right.id));
  };

  const coreDisciples = select('coreDisciple', initialGeneratedSectRankCounts.coreDisciple);
  const innerDisciples = select('innerDisciple', initialGeneratedSectRankCounts.innerDisciple);
  const outerDisciples = profilesByRank.outerDisciple.filter((disciple) =>
    availableIds.has(disciple.id),
  );
  return [...outerDisciples, ...innerDisciples, ...coreDisciples];
};
