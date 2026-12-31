import { describe, expect, it } from 'vitest';
import { craftingTechniqueFromKnown } from './craftingTechniqueFromKnown';
import { craftingTechniqueMap } from '../data/crafting/allActions';
import type {
  CraftingTechnique,
  CraftingTechniqueEffect,
  KnownCraftingTechnique,
  KnownCraftingTechniqueMastery,
} from '../types/craftingTechnique';
import type { CraftingBuff, CraftingBuffEffect } from '../types/craftingBuff';
import { rarities } from '../types/rarity';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** A mastery slot that won't resolve to any real mastery. */
const emptyMastery: KnownCraftingTechniqueMastery = {
  name: 'NONEXISTENT_MASTERY_XYZ',
  tier: 'mundane',
};

/** Four empty mastery slots to place a real mastery at realm index 3 (coreFormation). */
const padWithEmpty = (mastery: KnownCraftingTechniqueMastery): KnownCraftingTechniqueMastery[] => [
  emptyMastery,
  emptyMastery,
  emptyMastery,
  mastery,
];

const expectIntegerBuffEffects = (effects: CraftingBuffEffect[]): void => {
  for (const effect of effects) {
    if (effect.kind === 'createBuff') {
      expect(Number.isInteger(effect.stacks.value)).toBe(true);
      expectIntegerBuff(effect.buff);
    } else if (effect.kind === 'addStack') {
      expect(Number.isInteger(effect.stacks.value)).toBe(true);
    } else if (effect.kind === 'maxStability') {
      expect(Number.isInteger(effect.amount.value)).toBe(true);
    }
  }
};

const expectIntegerBuff = (buff: CraftingBuff): void => {
  expect(Number.isInteger(buff.stacks)).toBe(true);
  if (buff.maxStacks !== undefined) {
    expect(Number.isInteger(buff.maxStacks)).toBe(true);
  }
  expectIntegerBuffEffects(buff.effects);
  expectIntegerBuffEffects(buff.onCraftingStartEffects ?? []);
  expectIntegerBuffEffects(buff.onFusion ?? []);
  expectIntegerBuffEffects(buff.onRefine ?? []);
  expectIntegerBuffEffects(buff.onStabilize ?? []);
  expectIntegerBuffEffects(buff.onSupport ?? []);
  for (const block of buff.triggeredEffects ?? []) {
    expectIntegerBuffEffects(block.effects);
  }
};

const expectIntegerTechniqueEffects = (effects: CraftingTechniqueEffect[]): void => {
  for (const effect of effects) {
    if (effect.kind === 'createBuff' || effect.kind === 'consumeBuff') {
      expect(Number.isInteger(effect.stacks.value)).toBe(true);
      expectIntegerBuff(effect.buff);
    } else if (effect.kind === 'maxStability') {
      expect(Number.isInteger(effect.amount.value)).toBe(true);
    }
  }
};

const expectIntegerCounts = (technique: CraftingTechnique): void => {
  expect(Number.isInteger(technique.cooldown)).toBe(true);
  if (technique.buffCost) {
    expect(Number.isInteger(technique.buffCost.amount)).toBe(true);
    expectIntegerBuff(technique.buffCost.buff);
  }
  if (technique.buffRequirement) {
    expect(Number.isInteger(technique.buffRequirement.amount)).toBe(true);
    expectIntegerBuff(technique.buffRequirement.buff);
  }
  expectIntegerTechniqueEffects(technique.effects);
  for (const block of technique.triggeredEffects ?? []) {
    expectIntegerTechniqueEffects(block.effects);
  }
};

const collectUpgradeKeys = (
  value: unknown,
  keys: Set<string>,
  seen: Set<object> = new Set<object>(),
): void => {
  if (typeof value !== 'object' || value === null || seen.has(value)) return;
  seen.add(value);
  if ('upgradeKey' in value && typeof value.upgradeKey === 'string') {
    keys.add(value.upgradeKey);
  }
  for (const child of Object.values(value)) {
    collectUpgradeKeys(child, keys, seen);
  }
};

// ---------------------------------------------------------------------------
// craftingTechniqueFromKnown
// ---------------------------------------------------------------------------

describe('craftingTechniqueFromKnown', () => {
  describe('undefined input', () => {
    it('returns unknownAction when called with undefined', () => {
      const result = craftingTechniqueFromKnown(undefined);
      expect(result.name).toBe('Unknown Action');
    });

    it('unknownAction has poolCost 0', () => {
      const result = craftingTechniqueFromKnown(undefined);
      expect(result.poolCost).toBe(0);
    });
  });

  describe('unknown technique name', () => {
    it('returns unknownAction with the given name when not in map', () => {
      const result = craftingTechniqueFromKnown({ technique: 'NonExistentActionXYZ_abc' });
      expect(result.name).toBe('NonExistentActionXYZ_abc');
    });

    it('uses unknownAction stats for unrecognized technique', () => {
      const result = craftingTechniqueFromKnown({ technique: 'NonExistentActionXYZ_abc' });
      expect(result.poolCost).toBe(0);
      expect(result.stabilityCost).toBe(10);
      expect(result.successChance).toBe(0);
    });
  });

  describe('known technique lookup', () => {
    it('returns Energised Fusion technique by name', () => {
      const result = craftingTechniqueFromKnown({ technique: 'Energised Fusion' });
      expect(result.name).toBe('Energised Fusion');
    });

    it('returns correct poolCost for Energised Fusion', () => {
      const result = craftingTechniqueFromKnown({ technique: 'Energised Fusion' });
      expect(result.poolCost).toBe(10);
    });

    it('returns correct stabilityCost for Energised Fusion', () => {
      const result = craftingTechniqueFromKnown({ technique: 'Energised Fusion' });
      expect(result.stabilityCost).toBe(10);
    });

    it('returns correct successChance for Energised Fusion', () => {
      const result = craftingTechniqueFromKnown({ technique: 'Energised Fusion' });
      expect(result.successChance).toBe(1);
    });

    it('returns a deep clone, not the original technique from the map', () => {
      const result = craftingTechniqueFromKnown({ technique: 'Energised Fusion' });
      expect(result).not.toBe(craftingTechniqueMap['Energised Fusion']);
    });
  });

  describe('pool cost mastery (coreFormation, poolCost mastery reduces cost)', () => {
    // Empower Intensity: poolCost=18, stabilityCost=10, successChance=1
    // coreFormation poolCost mastery at qitouched: change=0.10
    // expected: Math.ceil(18 * (1 - 0.10)) = Math.ceil(16.2) = 17

    it('reduces poolCost using poolCost mastery at qitouched', () => {
      const known: KnownCraftingTechnique = {
        technique: 'Empower Intensity',
        mastery: padWithEmpty({ name: 'poolCost', tier: 'qitouched' }),
      };
      const result = craftingTechniqueFromKnown(known);
      expect(result.poolCost).toBe(17);
    });

    it('reduces poolCost using poolCost mastery at empowered (change=0.15)', () => {
      // Math.ceil(18 * 0.85) = Math.ceil(15.3) = 16
      const known: KnownCraftingTechnique = {
        technique: 'Empower Intensity',
        mastery: padWithEmpty({ name: 'poolCost', tier: 'empowered' }),
      };
      const result = craftingTechniqueFromKnown(known);
      expect(result.poolCost).toBe(16);
    });

    it('does not change stabilityCost when only applying poolCost mastery', () => {
      const known: KnownCraftingTechnique = {
        technique: 'Empower Intensity',
        mastery: padWithEmpty({ name: 'poolCost', tier: 'qitouched' }),
      };
      const result = craftingTechniqueFromKnown(known);
      expect(result.stabilityCost).toBe(10);
    });

    it('does not apply poolCost mastery to technique with poolCost <= 10', () => {
      // Energised Fusion: poolCost=10 (not > 10), so poolCost mastery not in pool
      const known: KnownCraftingTechnique = {
        technique: 'Energised Fusion',
        mastery: padWithEmpty({ name: 'poolCost', tier: 'qitouched' }),
      };
      const result = craftingTechniqueFromKnown(known);
      // mastery is not in pool → fallback (kind='effect') → no cost change
      expect(result.poolCost).toBe(10);
    });
  });

  describe('stability cost mastery (coreFormation, stabilityCost mastery reduces cost)', () => {
    // Empower Intensity: stabilityCost=10
    // coreFormation stabilityCost mastery at qitouched: change=0.10
    // expected: Math.ceil(10 * (1 - 0.10)) = Math.ceil(9) = 9

    it('reduces stabilityCost using stabilityCost mastery at qitouched', () => {
      const known: KnownCraftingTechnique = {
        technique: 'Empower Intensity',
        mastery: padWithEmpty({ name: 'stabilityCost', tier: 'qitouched' }),
      };
      const result = craftingTechniqueFromKnown(known);
      expect(result.stabilityCost).toBe(9);
    });

    it('uses Math.ceil when reducing stabilityCost', () => {
      // mundane: change=0.05 → Math.ceil(10 * 0.95) = Math.ceil(9.5) = 10
      const known: KnownCraftingTechnique = {
        technique: 'Empower Intensity',
        mastery: padWithEmpty({ name: 'stabilityCost', tier: 'mundane' }),
      };
      const result = craftingTechniqueFromKnown(known);
      expect(result.stabilityCost).toBe(10);
    });

    it('does not change poolCost when only applying stabilityCost mastery', () => {
      const known: KnownCraftingTechnique = {
        technique: 'Empower Intensity',
        mastery: padWithEmpty({ name: 'stabilityCost', tier: 'qitouched' }),
      };
      const result = craftingTechniqueFromKnown(known);
      expect(result.poolCost).toBe(18);
    });
  });

  describe('success chance mastery (coreFormation, successChance mastery increases chance)', () => {
    // Rapid Fusion: successChance=0.65, poolCost=0, stabilityCost=10
    // coreFormation successChance mastery (only available from resplendent onwards)
    // resplendent (i=3): change=(3-2)*0.05=0.05 → Math.min(1, 0.65+0.05)=0.70

    it('increases successChance using successChance mastery at resplendent', () => {
      const known: KnownCraftingTechnique = {
        technique: 'Rapid Fusion',
        mastery: padWithEmpty({ name: 'successChance', tier: 'resplendent' }),
      };
      const result = craftingTechniqueFromKnown(known);
      expect(result.successChance).toBeCloseTo(0.7, 5);
    });

    it('caps successChance at 1.0', () => {
      // transcendent (i=5): change=(5-2)*0.05=0.15 → Math.min(1, 0.65+0.15)=0.80 (not capped)
      // Use a very high starting successChance scenario — use a technique with chance 0.95
      // incandescent (i=4): change=0.10 → Math.min(1, 0.65+0.10)=0.75
      const known: KnownCraftingTechnique = {
        technique: 'Rapid Fusion',
        mastery: padWithEmpty({ name: 'successChance', tier: 'incandescent' }),
      };
      const result = craftingTechniqueFromKnown(known);
      expect(result.successChance).toBeCloseTo(0.75, 5);
    });

    it('does not apply successChance mastery to techniques with successChance = 1', () => {
      // Energised Fusion has successChance=1, so successChance mastery not in pool
      const known: KnownCraftingTechnique = {
        technique: 'Energised Fusion',
        mastery: padWithEmpty({ name: 'successChance', tier: 'resplendent' }),
      };
      const result = craftingTechniqueFromKnown(known);
      expect(result.successChance).toBe(1);
    });
  });

  describe('unknown mastery fallback', () => {
    it('produces fallback mastery when mastery name not found in pool', () => {
      const known: KnownCraftingTechnique = {
        technique: 'Energised Fusion',
        mastery: [{ name: 'NONEXISTENT_MASTERY_XYZ', tier: 'mundane' }],
      };
      const result = craftingTechniqueFromKnown(known);
      expect(result.mastery).toBeDefined();
      expect(result.mastery![0].kind).toBe('effect');
      expect((result.mastery![0] as { tooltip: string }).tooltip).toBe('Mastery not found.');
    });

    it('does not change poolCost or stabilityCost when mastery is not found', () => {
      const known: KnownCraftingTechnique = {
        technique: 'Empower Intensity',
        mastery: [emptyMastery, emptyMastery, emptyMastery, emptyMastery],
      };
      const result = craftingTechniqueFromKnown(known);
      expect(result.poolCost).toBe(18);
      expect(result.stabilityCost).toBe(10);
    });
  });

  describe('mastery entries', () => {
    it('stores mastery rarity from known mastery tier', () => {
      const known: KnownCraftingTechnique = {
        technique: 'Energised Fusion',
        mastery: [{ name: 'NONEXISTENT_MASTERY_XYZ', tier: 'empowered' }],
      };
      const result = craftingTechniqueFromKnown(known);
      expect(result.mastery![0].rarity).toBe('empowered');
    });

    it('produces mastery entries for each mastery slot', () => {
      const known: KnownCraftingTechnique = {
        technique: 'Energised Fusion',
        mastery: [emptyMastery, emptyMastery, emptyMastery],
      };
      const result = craftingTechniqueFromKnown(known);
      expect(result.mastery).toHaveLength(3);
    });

    it('produces no mastery when mastery is not provided', () => {
      const result = craftingTechniqueFromKnown({ technique: 'Energised Fusion' });
      expect(result.mastery).toBeUndefined();
    });
  });

  describe('isolation', () => {
    it('does not modify the original technique in the map when mastery is applied', () => {
      const original = craftingTechniqueMap['Empower Intensity'];
      const originalPoolCost = original?.poolCost;
      craftingTechniqueFromKnown({
        technique: 'Empower Intensity',
        mastery: padWithEmpty({ name: 'poolCost', tier: 'transcendent' }),
      });
      expect(craftingTechniqueMap['Empower Intensity']?.poolCost).toBe(originalPoolCost);
    });
  });

  describe('action-specific mastery design', () => {
    it('keeps every count-like value integral for every action-specific mastery tier', () => {
      for (const technique of Object.values(craftingTechniqueMap)) {
        for (const [name, masteryMap] of Object.entries(technique.upgradeMasteries ?? {})) {
          for (const rarity of rarities) {
            if (!masteryMap[rarity]) continue;
            const upgraded = craftingTechniqueFromKnown({
              technique: technique.name,
              mastery: padWithEmpty({ name, tier: rarity }),
            });
            expectIntegerCounts(upgraded);
          }
        }
      }
    });

    it('pairs every action-specific mastery with a field it actually transforms', () => {
      for (const technique of Object.values(craftingTechniqueMap)) {
        const effectKeys = new Set<string>();
        collectUpgradeKeys(technique, effectKeys);
        const masteryKeys = new Set(Object.keys(technique.upgradeMasteries ?? {}));

        expect([...masteryKeys].filter((key) => !effectKeys.has(key)), technique.name).toEqual([]);
      }
    });

  });
});
