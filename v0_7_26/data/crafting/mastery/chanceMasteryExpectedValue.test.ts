/**
 * Behavioural regression for issue #11610. Asserts that the 10% chance
 * crafting masteries in the bodyForging pool strictly exceed their
 * guaranteed counterparts in expected value at every rarity.
 */

import { describe, expect, it } from 'vitest';

import { rarities, Rarity } from '../../../types/rarity';
import {
  CraftingTechniqueMastery,
  CraftingTechniqueMasteryRarityMap,
} from '../../../types/craftingTechnique';

import { bodyForgingMasteryPool } from './bodyForgingMasteryPool';

interface AmountSpec {
  value: number;
  stat?: string;
}

interface CraftingEffectLike {
  amount?: AmountSpec;
  condition?: { kind: 'chance'; percentage: number } | undefined;
}

const readAmount = (effect: CraftingEffectLike): number =>
  effect.amount ? effect.amount.value : 0;

const isControlMastery = (
  m: CraftingTechniqueMastery | undefined,
): m is Extract<CraftingTechniqueMastery, { kind: 'control' }> =>
  m !== undefined && m.kind === 'control';

const isIntensityMastery = (
  m: CraftingTechniqueMastery | undefined,
): m is Extract<CraftingTechniqueMastery, { kind: 'intensity' }> =>
  m !== undefined && m.kind === 'intensity';

const isEffectMastery = (
  m: CraftingTechniqueMastery | undefined,
): m is Extract<CraftingTechniqueMastery, { kind: 'effect' }> =>
  m !== undefined && m.kind === 'effect';

const expectedValueFromControl = (
  mastery: Extract<CraftingTechniqueMastery, { kind: 'control' }>,
): number => {
  const chance = mastery.condition?.kind === 'chance' ? mastery.condition.percentage : 100;
  return (mastery.percentage * chance) / 100;
};

const expectedValueFromIntensity = (
  mastery: Extract<CraftingTechniqueMastery, { kind: 'intensity' }>,
): number => {
  const chance = mastery.condition?.kind === 'chance' ? mastery.condition.percentage : 100;
  return (mastery.percentage * chance) / 100;
};

const expectedValueFromEffect = (
  mastery: Extract<CraftingTechniqueMastery, { kind: 'effect' }>,
): number => {
  const conditionChance =
    mastery.condition?.kind === 'chance' ? mastery.condition.percentage : 100;
  return (
    mastery.effects.reduce((sum, eff) => {
      const effectChance =
        'condition' in eff && eff.condition?.kind === 'chance' ? eff.condition.percentage : 100;
      const value = readAmount(eff as CraftingEffectLike);
      return sum + value * (effectChance / 100);
    }, 0) * (conditionChance / 100)
  );
};

const deterministicValueFromEffect = (
  mastery: Extract<CraftingTechniqueMastery, { kind: 'effect' }>,
): number => mastery.effects.reduce((sum, eff) => sum + readAmount(eff as CraftingEffectLike), 0);

const guaranteedValueFromControl = (
  mastery: Extract<CraftingTechniqueMastery, { kind: 'control' }>,
): number => mastery.percentage;

const guaranteedValueFromIntensity = (
  mastery: Extract<CraftingTechniqueMastery, { kind: 'intensity' }>,
): number => mastery.percentage;

const getPoolEntry = (
  pool: typeof bodyForgingMasteryPool,
  kind: string,
  name: string,
): CraftingTechniqueMasteryRarityMap | undefined => pool[kind as keyof typeof pool]?.[name];

const assertChanceExpectedValueBeatsGuaranteed = (
  poolName: string,
  pool: typeof bodyForgingMasteryPool,
  kind: string,
  guaranteedName: string,
  chanceName: string,
  indexLabel: string,
): void => {
  const guaranteedMap = getPoolEntry(pool, kind, guaranteedName);
  const chanceMap = getPoolEntry(pool, kind, chanceName);

  expect(guaranteedMap, `${poolName}.${kind}.${guaranteedName} missing`).toBeDefined();
  expect(chanceMap, `${poolName}.${kind}.${chanceName} missing`).toBeDefined();

  rarities.forEach((rarity: Rarity) => {
    const guaranteed = guaranteedMap?.[rarity];
    const chance = chanceMap?.[rarity];

    if (!guaranteed || !chance) return;

    let guaranteedValue = 0;
    let expectedChanceValue = 0;

    if (isControlMastery(guaranteed) && isControlMastery(chance)) {
      guaranteedValue = guaranteedValueFromControl(guaranteed);
      expectedChanceValue = expectedValueFromControl(chance);
    } else if (isIntensityMastery(guaranteed) && isIntensityMastery(chance)) {
      guaranteedValue = guaranteedValueFromIntensity(guaranteed);
      expectedChanceValue = expectedValueFromIntensity(chance);
    } else if (isEffectMastery(guaranteed) && isEffectMastery(chance)) {
      guaranteedValue = deterministicValueFromEffect(guaranteed);
      expectedChanceValue = expectedValueFromEffect(chance);
    } else {
      throw new Error(
        `${poolName}.${kind}.${indexLabel}: kind mismatch between guaranteed and chance`,
      );
    }

    expect(
      expectedChanceValue > guaranteedValue,
      `${poolName}.${kind}.${indexLabel} ${rarity}: chance mastery expected ${expectedChanceValue} should beat guaranteed ${guaranteedValue}`,
    ).toBe(true);
  });
};

describe('crafting chance-based mastery expected value (issue #11610)', () => {
  describe('bodyForging mastery pool', () => {
    it('control vs critControl', () => {
      assertChanceExpectedValueBeatsGuaranteed(
        'bodyForging',
        bodyForgingMasteryPool,
        'perfection',
        'control',
        'critControl',
        'control',
      );
    });

    it('intensity vs critIntensity', () => {
      assertChanceExpectedValueBeatsGuaranteed(
        'bodyForging',
        bodyForgingMasteryPool,
        'completion',
        'intensity',
        'critIntensity',
        'intensity',
      );
    });

    it('completion vs critCompletion', () => {
      assertChanceExpectedValueBeatsGuaranteed(
        'bodyForging',
        bodyForgingMasteryPool,
        'completion',
        'completion',
        'critCompletion',
        'completion',
      );
    });

    it('perfection vs critPerfection', () => {
      assertChanceExpectedValueBeatsGuaranteed(
        'bodyForging',
        bodyForgingMasteryPool,
        'completion',
        'perfection',
        'critPerfection',
        'perfection',
      );
    });
  });
});
