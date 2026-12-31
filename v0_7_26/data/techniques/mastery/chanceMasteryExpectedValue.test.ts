/**
 * Behavioural regression for issue #10209. Asserts the 10% chance
 * mastery expected value strictly exceeds the guaranteed mastery value.
 */

import { describe, expect, it } from 'vitest';

import { rarities, Rarity } from '../../../types/rarity';
import {
  TechniqueMastery,
  TechniqueMasteryRarityMap,
} from '../../../types/technique';

import { bodyForgingMasteryPool } from './bodyForgingMastery';
import { lifeFlourishingMasteryPool } from './lifeFlourishingMastery';

interface AmountSpec {
  value: number;
  stat?: string;
}

interface EffectLike {
  amount?: AmountSpec;
  condition?: { kind: 'chance'; percentage: number } | undefined;
}

const readAmount = (effect: EffectLike): number =>
  effect.amount ? effect.amount.value : 0;

const isEffectMastery = (
  m: TechniqueMastery | undefined,
): m is Extract<TechniqueMastery, { kind: 'effect' }> =>
  m !== undefined && m.kind === 'effect';

const isPowerMastery = (
  m: TechniqueMastery | undefined,
): m is Extract<TechniqueMastery, { kind: 'power' }> =>
  m !== undefined && m.kind === 'power';

const expectedValueFromEffect = (
  mastery: Extract<TechniqueMastery, { kind: 'effect' }>,
): number => {
  const conditionChance =
    mastery.condition?.kind === 'chance' ? mastery.condition.percentage : 100;
  return (
    mastery.effects.reduce((sum, eff) => {
      const effectChance =
        'condition' in eff && eff.condition?.kind === 'chance' ? eff.condition.percentage : 100;
      const value = readAmount(eff as EffectLike);
      return sum + value * (effectChance / 100);
    }, 0) * (conditionChance / 100)
  );
};

const expectedValueFromPower = (
  mastery: Extract<TechniqueMastery, { kind: 'power' }>,
): number => {
  const chance = mastery.condition?.kind === 'chance' ? mastery.condition.percentage : 100;
  return (mastery.percentage * chance) / 100;
};

const deterministicValueFromEffect = (
  mastery: Extract<TechniqueMastery, { kind: 'effect' }>,
): number => mastery.effects.reduce((sum, eff) => sum + readAmount(eff as EffectLike), 0);

const guaranteedValueFromPower = (
  mastery: Extract<TechniqueMastery, { kind: 'power' }>,
): number => mastery.percentage;

const getPoolEntry = (
  pool: typeof bodyForgingMasteryPool,
  kind: string,
  name: string,
): TechniqueMasteryRarityMap | undefined => pool[kind as keyof typeof pool]?.[name];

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

    if (isEffectMastery(guaranteed) && isEffectMastery(chance)) {
      guaranteedValue = deterministicValueFromEffect(guaranteed);
      expectedChanceValue = expectedValueFromEffect(chance);
    } else if (isPowerMastery(guaranteed) && isPowerMastery(chance)) {
      guaranteedValue = guaranteedValueFromPower(guaranteed);
      expectedChanceValue = expectedValueFromPower(chance);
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

describe('chance-based mastery expected value (issue #10209)', () => {
  describe('bodyForging mastery pool', () => {
    it('heal vs critHeal', () => {
      assertChanceExpectedValueBeatsGuaranteed(
        'bodyForging',
        bodyForgingMasteryPool,
        'heal',
        'heal',
        'critHeal',
        'heal',
      );
    });

    it('barrier vs critBarrier', () => {
      assertChanceExpectedValueBeatsGuaranteed(
        'bodyForging',
        bodyForgingMasteryPool,
        'barrier',
        'barrier',
        'critBarrier',
        'barrier',
      );
    });

    it('temporaryHealth vs critTempHealth', () => {
      assertChanceExpectedValueBeatsGuaranteed(
        'bodyForging',
        bodyForgingMasteryPool,
        'temporaryHealth',
        'tempHealth',
        'critTempHealth',
        'temporaryHealth',
      );
    });

    it('power vs critPower', () => {
      assertChanceExpectedValueBeatsGuaranteed(
        'bodyForging',
        bodyForgingMasteryPool,
        'damage',
        'power',
        'critPower',
        'power',
      );
    });
  });

  describe('lifeFlourishing mastery pool', () => {
    it('heal vs critHeal', () => {
      assertChanceExpectedValueBeatsGuaranteed(
        'lifeFlourishing',
        lifeFlourishingMasteryPool,
        'heal',
        'heal',
        'critHeal',
        'heal',
      );
    });

    it('barrier vs critBarrier', () => {
      assertChanceExpectedValueBeatsGuaranteed(
        'lifeFlourishing',
        lifeFlourishingMasteryPool,
        'barrier',
        'barrier',
        'critBarrier',
        'barrier',
      );
    });

    it('temporaryHealth vs critTempHealth', () => {
      assertChanceExpectedValueBeatsGuaranteed(
        'lifeFlourishing',
        lifeFlourishingMasteryPool,
        'temporaryHealth',
        'tempHealth',
        'critTempHealth',
        'temporaryHealth',
      );
    });

    it('power vs critPower', () => {
      assertChanceExpectedValueBeatsGuaranteed(
        'lifeFlourishing',
        lifeFlourishingMasteryPool,
        'damage',
        'power',
        'critPower',
        'power',
      );
    });
  });
});