import { cloneDeep, isArray, isNumber, isPlainObject } from 'lodash';
import { realms } from '../types/realm';
import {
  CraftingTechnique,
  CraftingTechniqueMastery,
  KnownCraftingTechnique,
  PoolCostMastery,
  StabilityCostMastery,
  SuccessChanceMastery,
  UpgradeCraftingTechniqueMastery,
} from '../types';
import { getFullMasteryPool } from '../data/crafting/mastery/mastery';
import { unknownAction } from '../data/crafting/unknownAction';
import { craftingTechniqueMap } from '../data/crafting/allActions';
import { t } from './translation';

const recursivelyUpgradeObject = (
  obj: object,
  transforms: Map<string, UpgradeCraftingTechniqueMastery>,
  seenSet: Set<object>,
) => {
  if (seenSet.has(obj)) {
    return;
  }
  seenSet.add(obj);

  const validTransform = transforms.get(obj['upgradeKey'] ?? '');

  for (const [key, value] of Object.entries(obj)) {
    if (isArray(value)) {
      for (const child of value) {
        recursivelyUpgradeObject(child, transforms, seenSet);
      }
    } else if (isPlainObject(value)) {
      recursivelyUpgradeObject(value, transforms, seenSet);
    } else if (
      validTransform &&
      (key === 'amount' || key === 'value' || key === 'cooldown') &&
      isNumber(value)
    ) {
      if (validTransform.shouldMultiply) {
        obj[key] = value + value * validTransform.change;
      } else {
        obj[key] = value + validTransform.change;
      }
    }
  }
};

export const craftingTechniqueFromKnown = (
  known: KnownCraftingTechnique | undefined,
): CraftingTechnique => {
  let actual = known ? craftingTechniqueMap[known.technique] : { ...unknownAction };
  if (!actual) {
    actual = { ...unknownAction, name: known?.technique ?? unknownAction.name };
  }
  actual = cloneDeep(actual);

  if (known?.mastery) {
    const upgradeMasteries = new Map<string, UpgradeCraftingTechniqueMastery>();
    const costMasteries: (PoolCostMastery | StabilityCostMastery | SuccessChanceMastery)[] = [];
    const actualMastery: CraftingTechniqueMastery[] = [];
    for (let i = 0; i < known.mastery.length; i++) {
      const knownMastery = known.mastery[i];
      const realm = realms[i + 1];
      const pool = getFullMasteryPool(actual, realm);
      let picked = pool[knownMastery.name]?.[knownMastery.tier];
      if (!picked) {
        picked = {
          kind: 'effect',
          tooltip: t('Mastery not found.'),
          effects: [],
        };
      }
      picked = { ...picked, rarity: knownMastery.tier };
      actualMastery.push(picked);

      if (picked.kind === 'upgrade') {
        upgradeMasteries.set(picked.upgradeKey, picked);
      } else if (
        picked.kind === 'poolcost' ||
        picked.kind === 'stabilitycost' ||
        picked.kind === 'successchance'
      ) {
        costMasteries.push(picked);
      }
    }
    actual.mastery = actualMastery;

    if (upgradeMasteries.size > 0) {
      recursivelyUpgradeObject(actual, upgradeMasteries, new Set<object>());
    }
    if (costMasteries.length > 0) {
      for (const mastery of costMasteries) {
        if (mastery.kind === 'poolcost') {
          actual.poolCost = Math.ceil(actual.poolCost * (1 - mastery.change));
        } else if (mastery.kind === 'stabilitycost') {
          actual.stabilityCost = Math.ceil(actual.stabilityCost * (1 - mastery.change));
        } else if (mastery.kind === 'successchance') {
          actual.successChance = Math.min(1, actual.successChance + mastery.change);
        }
      }
    }
  }

  return actual;
};

/** Apply to a resolved action after its learned masteries. */
export const applyCraftingAttunement = (actual: CraftingTechnique, attunementKey: string) => {
  const attunement = actual.upgradeMasteries?.[attunementKey]?.incandescent;
  if (attunement && attunement.kind === 'upgrade') {
    recursivelyUpgradeObject(actual, new Map([[attunement.upgradeKey, attunement]]), new Set());
  }
};
