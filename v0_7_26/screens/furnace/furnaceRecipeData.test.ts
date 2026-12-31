import { describe, expect, it } from 'vitest';
import {
  basicRecipeType,
  getFurnaceRecipeTypes,
  getFurnaceHarmonyComplexityMultiplier,
  getFurnaceLastTierFlagKey,
  getFurnaceMaxTier,
  getFurnaceScaledStat,
  getFurnaceTierFlagKey,
  getFurnaceWasAtMaxFlagKey,
  getTierMultiplier,
  FurnaceRecipeType,
} from './furnaceRecipeData';
import { harmonyConfigs } from '../../harmony';

describe('furnace preview complexity scaling', () => {
  const formless: FurnaceRecipeType = { id: 'formless', harmonyType: 'formless' };
  const eccentric: FurnaceRecipeType = { id: 'eccentricDecree', harmonyType: 'eccentricDecree' };

  it('resolves each sublime type to its harmony complexity multiplier, and 1 for basic', () => {
    expect(getFurnaceHarmonyComplexityMultiplier(formless)).toBe(
      harmonyConfigs.formless.complexityMultiplier,
    );
    expect(getFurnaceHarmonyComplexityMultiplier(eccentric)).toBe(
      harmonyConfigs.eccentricDecree.complexityMultiplier,
    );
    expect(getFurnaceHarmonyComplexityMultiplier(basicRecipeType)).toBe(1);
  });

  it('scales the previewed complexity by both tier and harmony multiplier, matching the craft', () => {
    const base = 1000;
    const tier = 3;
    // Mirror the craft pipeline: tier-scaled stat is floored (furnace
    // handleChallenge) before the harmony multiplier is applied and rounded
    // (craftingSlice initCrafting).
    const tierScaled = Math.floor(base * getTierMultiplier(tier));

    expect(getFurnaceScaledStat(base, tier, formless)).toBe(
      Math.round(tierScaled * harmonyConfigs.formless.complexityMultiplier),
    );
    expect(getFurnaceScaledStat(base, tier, eccentric)).toBe(
      Math.round(tierScaled * harmonyConfigs.eccentricDecree.complexityMultiplier),
    );
  });

  it('demands more from a steeper harmony than a gentler one at the same tier', () => {
    // The bug: Formless Way (1.5x) and Eccentric Decree (1.0x) previewed the
    // same complexity. They must differ, since Formless Way is the harder craft.
    const base = 1000;
    const tier = 2;
    expect(getFurnaceScaledStat(base, tier, formless)).toBeGreaterThan(
      getFurnaceScaledStat(base, tier, eccentric),
    );
  });

  it('leaves standard (non-harmony) crafting at the tier-scaled base', () => {
    const base = 1000;
    const tier = 2;
    expect(getFurnaceScaledStat(base, tier, basicRecipeType)).toBe(
      Math.floor(base * getTierMultiplier(tier)),
    );
  });
});

describe('furnace tier skipping (issue #8748)', () => {
  it('exposes helpers for the per-recipe last-tier and was-at-max flag keys', () => {
    expect(getFurnaceLastTierFlagKey('basic')).toBe('furnace-basic-lastTier');
    expect(getFurnaceWasAtMaxFlagKey('basic')).toBe('furnace-basic-wasAtMax');
  });

  it('returns a cap well above the next un-beaten tier so the player can skip', () => {
    // The bug: the furnace tier selector was clamped to `beaten + 1`, so once
    // a recipe type reached tier 3 the arrows and click-to-edit input refused
    // to go to 4, 5, ... even though every other training screen (puppets)
    // lets the player jump to any tier.
    const beaten = 3;
    const nextUnBeaten = beaten + 1;
    expect(getFurnaceMaxTier()).toBeGreaterThan(nextUnBeaten);
  });

  it('uses the same flag root as the existing tier-progress flag', () => {
    // Sanity: the new lastTier/wasAtMax keys must share the same recipe-type
    // root so they line up with the tier progress flag and read flags
    // consistently.
    const root = 'furnace-basic';
    expect(getFurnaceLastTierFlagKey('basic').startsWith(root)).toBe(true);
    expect(getFurnaceWasAtMaxFlagKey('basic').startsWith(root)).toBe(true);
    expect(getFurnaceTierFlagKey('basic').startsWith(root)).toBe(true);
  });
});

it('offers harmony practice only after learning it (#13748)', () => {
  expect(getFurnaceRecipeTypes({})).toEqual([basicRecipeType]);
  expect(getFurnaceRecipeTypes({ [harmonyConfigs.formless.unlockFlag]: 1 })).toEqual([
    basicRecipeType,
    { id: 'formless', harmonyType: 'formless' },
  ]);
});
