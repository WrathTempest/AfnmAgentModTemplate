import { hasValidGuidanceEquipment, validGuidanceItem } from '../../data/guidance/guidanceLibrary';
import Prando from 'prando';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { calibrateGuidanceDifficulty, type GuidanceCombatResult } from './guidanceDifficulty';
import { techniques } from '../../data/techniques/techniques';
import { sectDiscipleVisuals } from '../../data/sect/sectDiscipleVisuals';
import { beastPuppetTypes, isBeastPuppetUnlocked } from '../trainingGround/beastPuppetData';
import { advanceRoundBurst, beginRound, initCombat } from '../../combat/combatActions';
import { dropRenderOutput } from '../../combat/dropRenderOutput';
import { setExpressionRandomSource } from '../../util/evalExpNoFloor';
import { createEnemyCombatEntity } from '../../util/createEnemyCombatEntity';
import { createPlayerCombatEntity } from '../../util/createPlayerCombatEntity';
import { getExpectedPhysicalStat } from '../../util/entityUtils';
import { getExpectedBattlesense } from '../../util/getExpectedBattlesense';
import { maxRealmAffinity } from '../../util/maxRealmAffinity';
import type { EnemyEntity, PlayerEntity } from '../../types/entity';
import type { QuestProgressState } from '../../types/quest';
import type { SectDisciple, SectTechniqueSchool } from '../../types/sect';
import type { KnownTechnique, Technique } from '../../types/technique';
import type { PuppetType } from '../../types/trainingGround';
import type { CombatState } from '../../types/reduxState';
import { realms } from '../../types/realm';
import { getGuidanceAssetUrl } from './guidanceImageUrls';
import {
  createGuidanceBuild,
  getGuidanceCondensationArt,
  getGuidanceTalismanSlots,
} from './guidanceBuild';
import type { BreakthroughState } from '../../types/breakthrough';
import { qiVessel } from '../../data/items/breakthrough/qiCondensation';
import { getMaxQiDroplets } from '../../util/getMaxQiDroplets';

type GuidanceProfile = NonNullable<SectDisciple['guidance']>;
export const guidanceTechniquePoolVersion = 9;
export const guidanceCalibrationVersion = 5;

const schoolTechniques = (school: SectTechniqueSchool): Technique[] =>
  techniques.filter((technique) =>
    Array.isArray(technique.type) ? technique.type.includes(school) : technique.type === school,
  );
const schools: SectTechniqueSchool[] = ['blood', 'blossom', 'celestial', 'cloud', 'fist', 'weapon'];

const withBodyForgingTechniques = (
  disciple: SectDisciple,
  knownTechniques: KnownTechnique[],
): KnownTechnique[] => {
  const names = new Set(knownTechniques.map((technique) => technique.name));
  const baseline = schoolTechniques(disciple.school).filter(
    (technique) => technique.realm === 'bodyForging' && !names.has(technique.name),
  );
  return [...knownTechniques, ...baseline.map((technique) => ({ name: technique.name }))];
};

const availableSchoolTechniques = (
  disciple: SectDisciple,
  school: SectTechniqueSchool,
): Technique[] => {
  const seen = new Set<string>();
  return schoolTechniques(school).filter((technique) => {
    if (
      !technique.realm ||
      realms.indexOf(technique.realm) > realms.indexOf(disciple.realm) ||
      seen.has(technique.name)
    )
      return false;
    seen.add(technique.name);
    return true;
  });
};

const shuffle = <T>(values: T[], rng: Prando): T[] => {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = rng.nextInt(0, i);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

const withRealmTechniqueSelection = (
  disciple: SectDisciple,
  knownTechniques: KnownTechnique[],
): KnownTechnique[] => {
  const selected = withBodyForgingTechniques(disciple, knownTechniques);
  const names = new Set(selected.map((technique) => technique.name));
  const pool = availableSchoolTechniques(disciple, disciple.school);
  const currentRealm = realms.indexOf(disciple.realm);
  const rng = new Prando(`guidance-techniques:${disciple.id}:${disciple.realm}`);
  for (let index = currentRealm; index >= realms.indexOf('bodyForging'); index--) {
    const realmPool = pool.filter((technique) => technique.realm === realms[index]);
    const knownCount = realmPool.filter((technique) => names.has(technique.name)).length;
    const needed = Math.max(0, 5 + currentRealm - index - knownCount);
    const additions = shuffle(
      realmPool.filter((technique) => !names.has(technique.name)),
      rng,
    ).slice(0, needed);
    for (const technique of additions) {
      names.add(technique.name);
      selected.push({ name: technique.name });
    }
  }
  return selected;
};

export const guidanceTechniquePool = (disciple: SectDisciple): Technique[] => {
  return [
    ...new Map(
      schools
        .flatMap((school) => availableSchoolTechniques(disciple, school))
        .map((technique) => [technique.name, technique]),
    ).values(),
  ];
};

export function guidanceProfileForRealm(disciple: SectDisciple): GuidanceProfile | undefined {
  const profile = disciple.guidance;
  if (!profile || profile.realm !== disciple.realm) return undefined;
  const { realm, equipment, equipmentPool, equipmentSlots } = profile;
  const talismanSlots = getGuidanceTalismanSlots(
    realm,
    equipmentSlots?.talismans ?? equipment?.talismans.length ?? 1,
  );
  if (
    (!equipmentSlots || equipmentSlots.talismans === talismanSlots) &&
    (equipment?.talismans.length ?? 0) <= talismanSlots &&
    hasValidGuidanceEquipment(realm, equipment) &&
    equipmentPool?.every((item) => validGuidanceItem(realm, item)) !== false
  )
    return profile;
  return {
    ...profile,
    equipmentSlots: equipmentSlots && { ...equipmentSlots, talismans: talismanSlots },
    equipmentPool: equipmentPool?.filter((item) => validGuidanceItem(realm, item)),
    equipment: equipment && {
      clothing:
        equipment.clothing && validGuidanceItem(realm, equipment.clothing, 'clothing')
          ? equipment.clothing
          : undefined,
      mount:
        equipment.mount && validGuidanceItem(realm, equipment.mount, 'mount')
          ? equipment.mount
          : undefined,
      artefacts: equipment.artefacts.filter((item) => validGuidanceItem(realm, item, 'artefact')),
      talismans: equipment.talismans
        .filter((item) => validGuidanceItem(realm, item, 'talisman'))
        .slice(0, talismanSlots),
    },
  };
}

/** New techniques accrue with each request. A realm change discards the old style. */
export const prepareDiscipleGuidance = (
  disciple: SectDisciple,
  { newRequest = true }: { newRequest?: boolean } = {},
): GuidanceProfile => {
  const previous = guidanceProfileForRealm(disciple);
  // A new puzzle replaces the loadout. Only the original learned pool carries over.
  const prior =
    newRequest && previous?.favourPurchases?.length
      ? {
          ...previous,
          knownTechniques: previous.knownTechniques.filter(
            ({ name }) =>
              !previous.favourPurchases?.some(
                (purchase) => purchase.kind === 'technique' && purchase.name === name,
              ),
          ),
          equipment: undefined,
          equipmentPool: undefined,
          style: undefined,
        }
      : previous;
  const requests = prior ? prior.requests + (newRequest ? 1 : 0) : 1;
  const rng = new Prando(`guidance:${disciple.id}:${disciple.realm}:${requests}`);
  const primaryPool = availableSchoolTechniques(disciple, disciple.school);
  const pool = guidanceTechniquePool(disciple);
  const knownNames = new Set(
    withRealmTechniqueSelection(disciple, prior?.knownTechniques ?? []).map(
      (technique) => technique.name,
    ),
  );
  const build =
    prior?.equipment &&
    prior.equipmentPool &&
    prior.techniquePoolVersion === guidanceTechniquePoolVersion
      ? prior
      : createGuidanceBuild(disciple, prior?.equipment);
  const style = prior?.style ?? build.style;
  const equipment = build.equipment;

  for (const stance of style.stances) {
    for (const name of stance.techniques) if (name) knownNames.add(name);
  }
  const baselineCount = primaryPool.filter((technique) => knownNames.has(technique.name)).length;
  const primaryNames = new Set(primaryPool.map((technique) => technique.name));
  const secondaryPool = pool.filter((technique) => !primaryNames.has(technique.name));
  const knownSecondaryCount = secondaryPool.filter((technique) =>
    knownNames.has(technique.name),
  ).length;
  const extraCount = Math.max(prior && newRequest ? 2 : 0, baselineCount * 2 - knownSecondaryCount);
  const extras = shuffle(
    secondaryPool.filter((technique) => !knownNames.has(technique.name)),
    rng,
  ).slice(0, extraCount);
  extras.forEach((technique) => knownNames.add(technique.name));
  const priorTechniques = new Map(
    prior?.knownTechniques.map((technique) => [technique.name, technique]),
  );
  const knownTechniques: KnownTechnique[] = [...knownNames].map(
    (name) => priorTechniques.get(name) ?? { name },
  );
  return {
    realm: disciple.realm,
    style,
    knownTechniques,
    requests,
    techniquePoolVersion: guidanceTechniquePoolVersion,
    favourPurchases: newRequest ? undefined : previous?.favourPurchases,
    equipment,
    equipmentPool: build.equipmentPool,
    equipmentSlots: prior?.equipmentSlots,
    condensationArt: prior?.condensationArt ?? getGuidanceCondensationArt(disciple),
  };
};

export const makeGuidanceBreakthrough = (
  disciple: SectDisciple,
  profile: GuidanceProfile,
): BreakthroughState => {
  const art =
    realms.indexOf(disciple.realm) >= realms.indexOf('coreFormation')
      ? (profile.condensationArt ?? getGuidanceCondensationArt(disciple))
      : undefined;
  return {
    previous: {},
    ...(art && { qiCondensation: { vessel: qiVessel.name, art } }),
  };
};

export const makeGuidanceFighter = (
  disciple: SectDisciple,
  profile: GuidanceProfile,
): PlayerEntity => {
  const physical = Math.floor(getExpectedPhysicalStat(disciple.realm));
  const visuals = sectDiscipleVisuals[disciple.visualId];
  const equipment = profile.equipment ?? createGuidanceBuild(disciple).equipment;
  const schoolAffinityCap = maxRealmAffinity[disciple.realm];
  const otherSchoolAffinity = schoolAffinityCap * 0.6;
  const player: PlayerEntity = {
    imageIndex: 0,
    customImages: {
      idle: getGuidanceAssetUrl(visuals.image),
      hit: getGuidanceAssetUrl(visuals.hitImage),
      aggressive: getGuidanceAssetUrl(visuals.aggressiveImage),
      offensive: getGuidanceAssetUrl(visuals.aggressiveImage),
    },
    realm: disciple.realm,
    realmProgress: 'Late',
    qi: 0,
    hp: Number.MAX_SAFE_INTEGER,
    sex: disciple.sex,
    forename: disciple.forename,
    surname: disciple.surname,
    physicalStats: {
      flesh: physical,
      digestion: physical,
      muscles: physical,
      dantian: physical,
      meridians: physical,
      eyes: physical,
    },
    socialStats: {
      charisma: 0,
      lifespan: 100,
      age: 0,
      battlesense: Math.floor(getExpectedBattlesense(disciple.realm) / 2),
      craftskill: 0,
      artefactslots: profile.equipmentSlots?.artefacts ?? equipment.artefacts.length,
      talismanslots: getGuidanceTalismanSlots(
        disciple.realm,
        profile.equipmentSlots?.talismans ?? equipment.talismans.length,
      ),
      condenseEfficiency: 0,
      pillsPerRound: 0,
      pillReplication: 0,
    },
    affinities: {
      blood: disciple.school === 'blood' ? schoolAffinityCap : otherSchoolAffinity,
      blossom: disciple.school === 'blossom' ? schoolAffinityCap : otherSchoolAffinity,
      celestial: disciple.school === 'celestial' ? schoolAffinityCap : otherSchoolAffinity,
      cloud: disciple.school === 'cloud' ? schoolAffinityCap : otherSchoolAffinity,
      fist: disciple.school === 'fist' ? schoolAffinityCap : otherSchoolAffinity,
      weapon: disciple.school === 'weapon' ? schoolAffinityCap : otherSchoolAffinity,
      none: 0,
    },
    reputation: {},
    stances: profile.style.stances,
    currentStyle: profile.style,
    knownTechniques: profile.knownTechniques,
    clothing: equipment.clothing,
    talismans: equipment.talismans,
    artefacts: equipment.artefacts,
    autoUseEnabled: false,
    cauldron: undefined,
    flame: undefined,
    mount: equipment.mount,
    craftingLoadout: [],
    craftingTechniques: [],
    destiny: [],
    background: [],
  };
  player.qiDroplets = getMaxQiDroplets(player, makeGuidanceBreakthrough(disciple, profile));
  return player;
};

export const makeGuidanceCombat = (
  disciple: SectDisciple,
  profile: GuidanceProfile,
  puppet: PuppetType,
  tier: number,
  flags: Record<string, number>,
  weakeningFactor = 1,
): CombatState => {
  const player = makeGuidanceFighter(disciple, profile);
  const breakthrough = makeGuidanceBreakthrough(disciple, profile);
  const playerState = createPlayerCombatEntity(player, breakthrough, flags);
  const enemy = puppet.createPuppet(tier, player.realm, player.realmProgress);
  const scalePuppet = (phase: EnemyEntity): void => {
    phase.statMultipliers = {
      hp: (phase.statMultipliers?.hp ?? 1) * weakeningFactor,
      power: (phase.statMultipliers?.power ?? 1) * weakeningFactor,
    };
    phase.phases?.forEach(scalePuppet);
  };
  scalePuppet(enemy);
  return {
    player,
    playerState,
    breakthrough,
    enemies: [enemy],
    enemyState: createEnemyCombatEntity(enemy, flags),
    background: '',
    screenEffect: 'dust',
    trainingMode: true,
  };
};

const simulateGuidanceReference = (
  disciple: SectDisciple,
  profile: GuidanceProfile,
  puppet: PuppetType,
  tier: number,
  flags: Record<string, number>,
  weakeningFactor: number,
): GuidanceCombatResult | undefined => {
  const rng = new Prando(`guidance-calibration:${disciple.id}:${puppet.id}:0`);
  const originalRandom = Math.random;
  const seededRandom = () => rng.next();
  const restoreExpressions = setExpressionRandomSource(seededRandom);
  Math.random = seededRandom;
  try {
    let combat = initCombat(
      makeGuidanceCombat(disciple, profile, puppet, tier, flags, weakeningFactor),
      flags,
      [],
    );
    dropRenderOutput(combat);
    for (let round = 0; round < 50 && !combat.combatState; round++) {
      combat = advanceRoundBurst(beginRound(combat), dropRenderOutput, 4096);
      dropRenderOutput(combat);
      // An unfinished effect chain is inconclusive, never evidence of defeat.
      if (combat.roundState?.roundQueue?.length && !combat.combatState) return undefined;
    }
    if (!combat.playerState || !combat.enemyState) return undefined;
    const healthFraction = (entity: NonNullable<typeof combat.playerState>): number => {
      const maximum = getVariablesFromEntity(entity).asRecord().maxhp;
      return Math.max(0, Math.min(1, entity.stats.hp / Math.max(1, maximum)));
    };
    const phases = Math.max(1, combat.allPhases.length);
    const won = combat.combatState === 'victory';
    return {
      won,
      playerHealthRemaining: healthFraction(combat.playerState),
      enemyHealthRemaining: won
        ? 0
        : Math.max(
            0,
            Math.min(
              1,
              (phases - combat.currentPhase - 1 + healthFraction(combat.enemyState)) / phases,
            ),
          ),
    };
  } finally {
    Math.random = originalRandom;
    restoreExpressions();
  }
};

export const getGuidancePuppets = (
  disciple: SectDisciple,
  flags: Record<string, number>,
): PuppetType[] => {
  if (realms.indexOf(disciple.realm) < realms.indexOf('meridianOpening')) return [];
  const eligible = beastPuppetTypes.filter(
    (puppet) =>
      puppet.baseRealm &&
      puppet.baseRealm === disciple.realm &&
      isBeastPuppetUnlocked(puppet, flags),
  );
  return eligible;
};

/** Test the actual reference build. Lock the chosen tier and weakening factor
 * before handing its tools to the player. */
export const createGuidanceTarget = (
  disciple: SectDisciple,
  reference: GuidanceProfile,
  flags: Record<string, number>,
  seed: string,
): QuestProgressState['guidance'] | undefined => {
  const puppet = shuffle(getGuidancePuppets(disciple, flags), new Prando(seed))[0];
  if (!puppet) return undefined;
  const difficulty = calibrateGuidanceDifficulty(({ targetTier, weakeningFactor }) =>
    simulateGuidanceReference(disciple, reference, puppet, targetTier, flags, weakeningFactor),
  );
  if (!difficulty) return undefined;
  return {
    discipleId: disciple.id,
    puppetId: puppet.id,
    ...difficulty,
    calibrationVersion: guidanceCalibrationVersion,
    completed: false,
  };
};
