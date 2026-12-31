import { cloneDeep, isArray, isNumber, isPlainObject } from 'lodash';
import { getFullMasteryPool } from '../data/techniques/mastery/mastery';
import { unknownTechnique } from '../data/techniques/none/unknownTechnique';
import { techniqueMap } from '../data/techniques/techniques';
import { realms } from '../types/realm';
import {
  KnownTechnique,
  OverwriteEffectsTechniqueMastery,
  Technique,
  TechniqueMastery,
  UpgradeTechniqueMastery,
} from '../types/technique';
import { Rarity } from '../types';
import { t } from './translation';
import type { EquipmentAttunement } from '../types/item';
import { getAttunementMastery } from './attunements';
import { getPlayerEntityCacheRevision } from './playerEntityCacheRevision';
import { isDraft } from '@reduxjs/toolkit';

const recursivelyUpgradeObject = (
  obj: object,
  transforms: Map<string, UpgradeTechniqueMastery>,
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
      (key === 'amount' || key === 'value' || key === 'maxStacks' || key === 'count') &&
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

export const techniqueFromKnown = (known: KnownTechnique | undefined): Technique => {
  let actual = known ? techniqueMap[known.name] : { ...unknownTechnique };
  if (!actual) {
    actual = { ...unknownTechnique, name: known?.name ?? unknownTechnique.name };
  }
  actual = cloneDeep(actual);
  actual.enhancement = known?.enhancement ?? 0;

  if (known?.mastery) {
    const upgradeMasteries = new Map<string, UpgradeTechniqueMastery>();
    const overwriteEffectsMasteries: OverwriteEffectsTechniqueMastery[] = [];
    const actualMastery: TechniqueMastery[] = [];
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
      } else if (picked.kind === 'overwriteEffects') {
        overwriteEffectsMasteries.push(picked);
      }
    }
    actual.mastery = actualMastery;

    if (overwriteEffectsMasteries.length > 0) {
      actual.effects = overwriteEffectsMasteries[0].newEffects;
    }

    if (upgradeMasteries.size > 0) {
      recursivelyUpgradeObject(actual, upgradeMasteries, new Set<object>());
    }
  }

  return actual;
};

const previews = new WeakMap<KnownTechnique, { revision: number; technique: Technique }>();

/** Shared read-only UI preview. Simulation callers still receive fresh mutable techniques. */
export function getKnownTechniquePreview(known: KnownTechnique): Technique {
  if (isDraft(known) || !Object.isFrozen(known)) return techniqueFromKnown(known);
  const revision = getPlayerEntityCacheRevision();
  const cached = previews.get(known);
  if (cached?.revision === revision) return cached.technique;
  const technique = techniqueFromKnown(known);
  previews.set(known, { revision, technique });
  return technique;
}

export const applyCoreFormationMastery = (
  technique: Technique,
  masteryKey: string,
  rarity: Rarity,
): Technique => {
  technique = cloneDeep(technique);
  if (technique.upgradeMasteries) {
    const mastery = technique.upgradeMasteries[masteryKey]?.[rarity];

    if (mastery?.kind === 'upgrade') {
      const upgradeMasteries = new Map<string, UpgradeTechniqueMastery>();

      upgradeMasteries.set(mastery.upgradeKey, mastery);
      recursivelyUpgradeObject(technique, upgradeMasteries, new Set<object>());
    }
  }

  return technique;
};

/** Applies the first equipment attunement after normal mastery, leaving registry data untouched.
 * Already-resolved techniques are returned unchanged so hover cannot reapply it. */
export const applyTechniqueAttunements = (
  technique: Technique,
  attunements: EquipmentAttunement[] | undefined,
): Technique => {
  if (!attunements?.length || technique.appliedAttunements?.length) return technique;
  const definition = techniqueMap[technique.name] ?? technique;
  const attunement = attunements.find((entry) => entry.technique === technique.name);
  if (!attunement) return technique;
  const mastery = getAttunementMastery(definition, attunement.mastery);
  if (!mastery) return technique;
  const result = cloneDeep(technique);

  if (mastery.kind === 'overwriteEffects') {
    result.effects = cloneDeep(mastery.newEffects);
    // Replacement effects still receive normal masteries. Costs stay unchanged.
    const normalUpgrades = new Map<string, UpgradeTechniqueMastery>();
    for (const normalMastery of technique.mastery ?? []) {
      if (normalMastery.kind === 'upgrade') {
        normalUpgrades.set(normalMastery.upgradeKey, normalMastery);
      }
    }
    recursivelyUpgradeObject({ effects: result.effects }, normalUpgrades, new Set());
  } else {
    recursivelyUpgradeObject(result, new Map([[mastery.upgradeKey, mastery]]), new Set());
  }
  result.appliedAttunements = [attunement.mastery];
  return result;
};
