import { describe, expect, it } from 'vitest';
import { hollowJadeHeartV, hollowJadeHeartVI } from './hollowJadeHeart';
import type { TalismanItem } from '../../../types/item';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';

describe('Hollow Jade Heart harmony upgrades', () => {
  it.each([
    {
      itemName: 'V',
      heart: hollowJadeHeartV,
      harmony: 'inscription',
      stat: 'power',
      statName: 'base Power',
    },
    {
      itemName: 'VI',
      heart: hollowJadeHeartVI,
      harmony: 'inscription',
      stat: 'power',
      statName: 'base Power',
    },
    {
      itemName: 'V',
      heart: hollowJadeHeartV,
      harmony: 'alchemical',
      stat: 'artefactpower',
      statName: 'Artefact Power',
    },
    {
      itemName: 'VI',
      heart: hollowJadeHeartVI,
      harmony: 'alchemical',
      stat: 'artefactpower',
      statName: 'Artefact Power',
    },
  ] as const)(
    '$itemName $harmony harmony increases $statName at quality 4',
    ({ heart, harmony, stat }) => {
      const augmented: TalismanItem = {
        ...heart,
        combatStats: { ...(heart.combatStats ?? {}) },
        harmonyAugment: { type: harmony, quality: 4 },
      };
      const baseValue = heart.combatStats?.[stat];
      if (baseValue === undefined) {
        throw new Error(`${heart.name} has no ${stat} combat stat`);
      }

      applyHarmonyAugment(augmented);

      expect(augmented.combatStats?.[stat]).toBeCloseTo(baseValue * 1.2);
    },
  );
});
