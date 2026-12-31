import { TechniqueElement, techniqueElements } from '../../../types/element';
import { Realm } from '../../../types/realm';
import {
  Technique,
  TechniqueMasteryBonusPool,
  TechniqueMasteryKindMap,
  TechniqueMasteryPool,
  TechniqueMasteryRarityMap,
} from '../../../types/technique';
import { getTechniqueTypes, isOriginTechnique } from '../../../util/techniqueTypes';
import { bloodCrossMasteryPool, bloodMasteryPool } from '../blood/mastery';
import { blossomCrossMasteryPool, blossomMasteryPool } from '../blossom/mastery';
import { celestialCrossMasteryPool, celestialMasteryPool } from '../celestial/mastery';
import { cloudCrossMasteryPool, cloudMasteryPool } from '../cloud/mastery';
import { fistCrossMasteryPool, fistMasteryPool } from '../fist/mastery';
import { weaponCrossMasteryPool, weaponMasteryPool } from '../weapon/mastery';
import { bodyForgingMasteryPool } from './bodyForgingMastery';
import { coreFormationMasteryPool } from './coreFormationMastery';
import { lifeFlourishingMasteryPool } from './lifeFlourishingMastery';
import { meridianOpeningMasteryPool } from './meridianOpeningMastery';
import { pillarCreationMasteryPool } from './pillarCreationMastery';
import { qiCondensationMasteryPool } from './qiCondensationMastery';
import { toFinisherMasteryPool } from './nextRoundMastery';

export const masteryPool: TechniqueMasteryPool = {
  bodyForging: bodyForgingMasteryPool, // flat bonuses
  meridianOpening: meridianOpeningMasteryPool, // short buffs
  qiCondensation: qiCondensationMasteryPool, // chance based resource / round long effects
  coreFormation: coreFormationMasteryPool, // technique upgrades (cost reduction, requirement reduction, power increase)
  pillarCreation: pillarCreationMasteryPool, // non stacking buffs
  lifeFlourishing: lifeFlourishingMasteryPool, // cross element bonuses
  worldShaping: {} as TechniqueMasteryKindMap, // technique upgrades (cost reduction, requirement reduction, power increase)
  innerGenesis: {} as TechniqueMasteryKindMap, // flat bonuses
  soulAscension: {} as TechniqueMasteryKindMap, // flat bonuses
};

const elementMasteryPool: Record<TechniqueElement, TechniqueMasteryBonusPool | undefined> = {
  fist: fistMasteryPool,
  blossom: blossomMasteryPool,
  weapon: weaponMasteryPool,
  cloud: cloudMasteryPool,
  blood: bloodMasteryPool,
  celestial: celestialMasteryPool,
  none: undefined,
};

const crossElementMasteryPool: Record<TechniqueElement, TechniqueMasteryBonusPool | undefined> = {
  fist: fistCrossMasteryPool,
  blossom: blossomCrossMasteryPool,
  weapon: weaponCrossMasteryPool,
  cloud: cloudCrossMasteryPool,
  blood: bloodCrossMasteryPool,
  celestial: celestialCrossMasteryPool,
  none: undefined,
};

// Finisher variants: identical to the pools above, but their pillarCreation
// surges are deferred to the next round (see toFinisherMasteryPool). Finishers
// are always the last technique in a stance, so a same-round surge is wasted.
// Both the shared pool and the per-element school surges (Surge: Fist Boost,
// Surge: Celestial Boost, etc.) need deferring, so every pool is transformed.
export const finisherMasteryPool: TechniqueMasteryPool = toFinisherMasteryPool(masteryPool);

const toFinisherElementPools = (
  source: Record<TechniqueElement, TechniqueMasteryBonusPool | undefined>,
): Record<TechniqueElement, TechniqueMasteryBonusPool | undefined> =>
  Object.fromEntries(
    techniqueElements.map((e) => [e, source[e] ? toFinisherMasteryPool(source[e]!) : undefined]),
  ) as Record<TechniqueElement, TechniqueMasteryBonusPool | undefined>;

export const finisherElementMasteryPool = toFinisherElementPools(elementMasteryPool);
const finisherCrossElementMasteryPool = toFinisherElementPools(crossElementMasteryPool);

export const getFullMasteryPool = (
  technique: Technique,
  realm: Realm,
): { [key: string]: TechniqueMasteryRarityMap } => {
  const isFinisher = technique.stanceRestriction === 'finisher';
  const elementPools = isFinisher ? finisherElementMasteryPool : elementMasteryPool;
  const crossPools = isFinisher ? finisherCrossElementMasteryPool : crossElementMasteryPool;

  const pools: TechniqueMasteryBonusPool[] = [isFinisher ? finisherMasteryPool : masteryPool];

  if (isOriginTechnique(technique)) {
    techniqueElements.forEach((e) => {
      if (elementPools[e]) {
        pools.push(elementPools[e] as TechniqueMasteryBonusPool);
      }
    });
  } else {
    const types = getTechniqueTypes(technique);
    for (const t of types) {
      if (elementPools[t]) {
        pools.push(elementPools[t] as TechniqueMasteryBonusPool);
      }
    }
  }

  const ownTypes = new Set(getTechniqueTypes(technique));
  for (const element of techniqueElements) {
    if (ownTypes.has(element)) {
      continue;
    }

    const pool = crossPools[element];

    if (pool) {
      pools.push(pool);
    }
  }

  if (technique.upgradeMasteries) {
    const newPool: TechniqueMasteryBonusPool = {
      bodyForging: {},
      meridianOpening: {},
      qiCondensation: {},
      coreFormation: {
        buffSelf: technique.upgradeMasteries,
        consumeSelf: technique.upgradeMasteries,
        buffTarget: technique.upgradeMasteries,
        damage: technique.upgradeMasteries,
        barrier: technique.upgradeMasteries,
        heal: technique.upgradeMasteries,
        convertSelf: technique.upgradeMasteries,
        mergeSelf: technique.upgradeMasteries,
        cleanseToxicity: technique.upgradeMasteries,
        restoreDroplets: technique.upgradeMasteries,
        modifyBuffGroup: technique.upgradeMasteries,
        trigger: technique.upgradeMasteries,
      },
      pillarCreation: {},
      lifeFlourishing: {},
      worldShaping: {
        buffSelf: technique.upgradeMasteries,
        consumeSelf: technique.upgradeMasteries,
        buffTarget: technique.upgradeMasteries,
        damage: technique.upgradeMasteries,
        barrier: technique.upgradeMasteries,
        heal: technique.upgradeMasteries,
        convertSelf: technique.upgradeMasteries,
        mergeSelf: technique.upgradeMasteries,
        cleanseToxicity: technique.upgradeMasteries,
        restoreDroplets: technique.upgradeMasteries,
        modifyBuffGroup: technique.upgradeMasteries,
        trigger: technique.upgradeMasteries,
      },
      innerGenesis: {},
      soulAscension: {
        buffSelf: technique.upgradeMasteries,
        consumeSelf: technique.upgradeMasteries,
        buffTarget: technique.upgradeMasteries,
        damage: technique.upgradeMasteries,
        barrier: technique.upgradeMasteries,
        heal: technique.upgradeMasteries,
        convertSelf: technique.upgradeMasteries,
        mergeSelf: technique.upgradeMasteries,
        cleanseToxicity: technique.upgradeMasteries,
        restoreDroplets: technique.upgradeMasteries,
        modifyBuffGroup: technique.upgradeMasteries,
        trigger: technique.upgradeMasteries,
      },
    };

    pools.push(newPool as TechniqueMasteryBonusPool);
  }

  const kinds = technique.masteryKindPools ?? technique.effects.map((e) => e.kind);

  const output: { [key: string]: TechniqueMasteryRarityMap } = {};

  for (const map of pools) {
    const realmPool: TechniqueMasteryKindMap = map[realm];
    if (realmPool) {
      for (const kind of kinds) {
        const kindPool: { [key: string]: TechniqueMasteryRarityMap } = realmPool[kind];
        if (kindPool) {
          for (const entry of Object.entries(kindPool)) {
            output[entry[0]] = entry[1];
          }
        }
      }
    }
  }

  return output;
};
