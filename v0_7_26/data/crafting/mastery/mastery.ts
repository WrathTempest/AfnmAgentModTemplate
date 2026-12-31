import {
  CraftingTechniqueMasteryPool,
  CraftingTechnique,
  Realm,
  CraftingTechniqueMasteryRarityMap,
  CraftingTechniqueMasteryBonusPool,
  CraftingTechniqueMasteryKindMap,
  CraftingTechniqueMastery,
  rarities,
  Rarity,
} from '../../../types';
import { bodyForgingMasteryPool } from './bodyForgingMasteryPool';
import {
  coreFormationMasteryPool,
  poolCostMastery,
  stabilityCostMastery,
} from './coreFormationMasteryPool';
import { meridianOpeningMasteryPool } from './meridianOpeningMasteryPool';
import { pillarCreationMasteryPool } from './pillarCreationMasteryPool';
import { qiCondensationMasteryPool } from './qiCondensationMasteryPool';

export const masteryPool: CraftingTechniqueMasteryPool = {
  bodyForging: bodyForgingMasteryPool, // flat bonuses
  meridianOpening: meridianOpeningMasteryPool, // short buffs
  qiCondensation: qiCondensationMasteryPool, // chance based resource / round long effects
  coreFormation: coreFormationMasteryPool, // technique upgrades (cost reduction, requirement reduction, power increase)
  pillarCreation: pillarCreationMasteryPool, // non stacking buffs
  lifeFlourishing: bodyForgingMasteryPool, // cross element bonuses
  worldShaping: {} as CraftingTechniqueMasteryKindMap, // technique upgrades (cost reduction, requirement reduction, power increase)
  innerGenesis: {} as CraftingTechniqueMasteryKindMap, // flat bonuses
  soulAscension: {} as CraftingTechniqueMasteryKindMap, // flat bonuses
};

export const getFullMasteryPool = (
  technique: CraftingTechnique,
  realm: Realm,
): { [key: string]: CraftingTechniqueMasteryRarityMap } => {
  const pools: CraftingTechniqueMasteryBonusPool[] = [masteryPool];

  if (technique.upgradeMasteries) {
    const newPool: CraftingTechniqueMasteryBonusPool = {
      bodyForging: {},
      meridianOpening: {},
      qiCondensation: {},
      coreFormation: {
        completion: technique.upgradeMasteries,
        perfection: technique.upgradeMasteries,
        stability: technique.upgradeMasteries,
        pool: technique.upgradeMasteries,
        createBuff: technique.upgradeMasteries,
        consumeBuff: technique.upgradeMasteries,
        cleanseToxicity: technique.upgradeMasteries,
      },
      pillarCreation: {},
      lifeFlourishing: {},
      worldShaping: {},
      innerGenesis: {},
      soulAscension: {},
    };

    pools.push(newPool as CraftingTechniqueMasteryBonusPool);
  }

  if (technique.poolCost > 10) {
    const newPool: CraftingTechniqueMasteryBonusPool = {
      bodyForging: {},
      meridianOpening: {},
      qiCondensation: {},
      coreFormation: {
        completion: {
          poolCost: poolCostMastery,
        },
        perfection: {
          poolCost: poolCostMastery,
        },
        stability: {
          poolCost: poolCostMastery,
        },
        pool: {
          poolCost: poolCostMastery,
        },
        createBuff: {
          poolCost: poolCostMastery,
        },
        consumeBuff: {
          poolCost: poolCostMastery,
        },
        cleanseToxicity: {
          poolCost: poolCostMastery,
        },
      },
      pillarCreation: {},
      lifeFlourishing: {},
      worldShaping: {},
      innerGenesis: {},
      soulAscension: {},
    };

    pools.push(newPool as CraftingTechniqueMasteryBonusPool);
  }

  if (technique.stabilityCost > 5) {
    const newPool: CraftingTechniqueMasteryBonusPool = {
      bodyForging: {},
      meridianOpening: {},
      qiCondensation: {},
      coreFormation: {
        completion: {
          stabilityCost: stabilityCostMastery,
        },
        perfection: {
          stabilityCost: stabilityCostMastery,
        },
        stability: {
          stabilityCost: stabilityCostMastery,
        },
        pool: {
          stabilityCost: stabilityCostMastery,
        },
        createBuff: {
          stabilityCost: stabilityCostMastery,
        },
        consumeBuff: {
          stabilityCost: stabilityCostMastery,
        },
        cleanseToxicity: {
          stabilityCost: stabilityCostMastery,
        },
      },
      pillarCreation: {},
      lifeFlourishing: {},
      worldShaping: {},
      innerGenesis: {},
      soulAscension: {},
    };

    pools.push(newPool as CraftingTechniqueMasteryBonusPool);
  }

  if (technique.successChance < 1) {
    const successMastery: CraftingTechniqueMasteryRarityMap = {
      rarity: 'resplendent',
      ...(Object.fromEntries(
        rarities
          .map((e, i): [Rarity, CraftingTechniqueMastery] => [
            e,
            {
              kind: 'successchance',
              change: (i - 2) * 0.05,
            },
          ])
          .filter((e, i) => i >= rarities.indexOf('resplendent')),
      ) as Record<Rarity, CraftingTechniqueMastery>),
    };

    const newPool: CraftingTechniqueMasteryBonusPool = {
      bodyForging: {},
      meridianOpening: {},
      qiCondensation: {},
      coreFormation: {
        completion: {
          successChance: successMastery,
        },
        perfection: {
          successChance: successMastery,
        },
        stability: {
          successChance: successMastery,
        },
        pool: {
          successChance: successMastery,
        },
        createBuff: {
          successChance: successMastery,
        },
        consumeBuff: {
          successChance: successMastery,
        },
        cleanseToxicity: {
          successChance: successMastery,
        },
      },
      pillarCreation: {},
      lifeFlourishing: {},
      worldShaping: {},
      innerGenesis: {},
      soulAscension: {},
    };

    pools.push(newPool as CraftingTechniqueMasteryBonusPool);
  }

  const kinds = technique.masteryKindPools ?? technique.effects.map((effect) => effect.kind);

  const output: { [key: string]: CraftingTechniqueMasteryRarityMap } = {};

  for (const map of pools) {
    const realmPool: CraftingTechniqueMasteryKindMap = map[realm];
    if (realmPool) {
      for (const kind of kinds) {
        const kindPool: { [key: string]: CraftingTechniqueMasteryRarityMap } = realmPool[kind];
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
