import { describe, it, expect } from 'vitest';
import {
  getEffectivePerfectionEffect,
  showHarmonyQuantityBonus,
  supportsInstantSublimeCraft,
  supportsSublimeCraft,
} from './recipePerfectionEffect';
import { ItemHarmonyUpgrade, RecipeItem } from '../types';
import {
  slowburnBombIIRecipe,
  slowburnBombIIIRecipe,
  slowburnBombIVRecipe,
  slowburnBombVRecipe,
  slowburnBombVIRecipe,
} from '../data/items/recipes/concoction/slowburnBombRecipe';
import {
  shrapnelBombIIRecipe,
  shrapnelBombIIIRecipe,
  shrapnelBombIVRecipe,
  shrapnelBombVRecipe,
  shrapnelBombVIRecipe,
} from '../data/items/recipes/concoction/shrapnelBombRecipe';
import { healingPillRecipeBodyForging, healingPillRecipeII } from '../data/items/recipes/pill/healingPillRecipe';
import { oreExtractorMapS } from '../data/items/oreExtractor/oreExtractors';
import { speedHarvestersS } from '../data/items/device/speedHarvester';
import {
  ancientShardCorePlus,
  ancientShardCoreS,
} from '../data/items/artefacts/ancientShardCore';
import { barrierSiphonSealMapS } from '../data/items/battleTreasures/barrierSiphonSeal';
import { harmonyStatTables } from '../harmony/statTables';
import { wardStakesRecipeMap } from '../data/items/battleTreasures/wardStakes';
import { myriadCoreRecipe } from '../data/items/recipes/artefact/myriadCoreRecipe';
import {
  speedHarvesterIIIRecipe,
  speedHarvesterIVRecipe,
} from '../data/items/recipes/device/speedHarvesterRecipe';
import { refinedSoulRecipeIII } from '../data/items/recipes/misc/refinedSoulRecipe';
import { naturalElixirRecipeIII } from '../data/items/recipes/misc/naturalElixirRecipe';
import { breakthroughItemRecipeIII } from '../data/items/recipes/misc/breakthroughItemRecipe';
import { getIngredientVariantNames } from './ingredientVariants';

describe('supportsSublimeCraft', () => {
  it.each([
    wardStakesRecipeMap.meridianOpening,
    wardStakesRecipeMap.qiCondensation,
    speedHarvesterIIIRecipe,
  ])('rejects $name without a sublime result', (recipe) => {
    expect(supportsSublimeCraft(recipe)).toBe(false);
  });

  it('allows a perfect item that gains a harmony augment', () => {
    expect(myriadCoreRecipe.sublimeItem).toBeUndefined();
    expect(supportsSublimeCraft(myriadCoreRecipe)).toBe(true);
  });

  it.each([
    { recipe: refinedSoulRecipeIII, base: refinedSoulRecipeIII.baseItem },
    { recipe: naturalElixirRecipeIII, base: naturalElixirRecipeIII.baseItem },
    { recipe: breakthroughItemRecipeIII, base: breakthroughItemRecipeIII.perfectItem },
  ])(
    'produces one named Sublime variant of $base.name',
    ({ recipe, base }) => {
      expect(recipe.sublimeItem?.stacks).toBe(1);
      const [, , sublimeName] = getIngredientVariantNames(base.name);
      expect(recipe.sublimeItem?.name).toBe(sublimeName);
      expect(supportsSublimeCraft(recipe)).toBe(true);
    },
  );

  it.each([wardStakesRecipeMap.coreFormation, speedHarvesterIVRecipe])(
    'allows $name with a sublime result',
    (recipe) => expect(supportsSublimeCraft(recipe)).toBe(true),
  );
});

describe('supportsInstantSublimeCraft', () => {
  const quantityRecipe: RecipeItem = {
    ...healingPillRecipeII,
    sublimeItem: healingPillRecipeII.perfectItem,
  };
  const sharedUpgrade = barrierSiphonSealMapS.coreFormation.upgradeHarmonies?.resonance;
  if (!sharedUpgrade) throw new Error('Expected the seal to have a resonance upgrade');
  const identicalUpgrades = Object.fromEntries(
    Object.keys(harmonyStatTables).map((harmony) => [harmony, { ...sharedUpgrade }]),
  );
  const seal = {
    ...barrierSiphonSealMapS.coreFormation,
    upgradeHarmonies: identicalUpgrades,
  };
  const sameResultRecipe: RecipeItem = {
    ...quantityRecipe,
    perfectItem: seal,
    sublimeItem: seal,
    perfectionEffectOverride: 'quality',
  };

  it('allows recipes that grant extra stacks', () => {
    expect(supportsInstantSublimeCraft(quantityRecipe)).toBe(true);
  });

  it.each([oreExtractorMapS.bodyForging, speedHarvestersS.bodyForging])(
    'allows $name despite its harmony upgrades',
    (item) => {
      const recipe: RecipeItem = {
        ...quantityRecipe,
        perfectItem: item,
        sublimeItem: item,
      };
      expect(supportsInstantSublimeCraft(recipe)).toBe(true);
    },
  );

  it('rejects equipment with different harmony effects', () => {
    const recipe: RecipeItem = {
      ...quantityRecipe,
      perfectItem: ancientShardCorePlus,
      sublimeItem: ancientShardCoreS,
    };
    expect(supportsInstantSublimeCraft(recipe)).toBe(false);
  });

  it('allows a different item kind when every harmony has the same effect', () => {
    expect(supportsInstantSublimeCraft(sameResultRecipe)).toBe(true);
  });

  it('uses fallback effects for harmonies without their own upgrade', () => {
    expect(
      supportsInstantSublimeCraft({
        ...sameResultRecipe,
        sublimeItem: { ...seal, upgradeHarmonies: { formless: sharedUpgrade } },
      }),
    ).toBe(true);
  });

  it('rejects a device when one harmony produces a different result', () => {
    const device = speedHarvestersS.bodyForging;
    expect(
      supportsInstantSublimeCraft({
        ...sameResultRecipe,
        perfectItem: device,
        sublimeItem: {
          ...device,
          upgradeHarmonies: {
            ...device.upgradeHarmonies,
            returningCycle: sharedUpgrade,
          },
        },
      }),
    ).toBe(false);
  });

  it.each<Partial<ItemHarmonyUpgrade>>([
    { threshold: sharedUpgrade.threshold + 1 },
    { change: sharedUpgrade.change + 0.1 },
    { shouldMultiply: !sharedUpgrade.shouldMultiply },
    { upgradeKey: 'bonus' },
  ])('rejects a different effect on even one harmony: %j', (difference) => {
    expect(
      supportsInstantSublimeCraft({
        ...sameResultRecipe,
        sublimeItem: {
          ...seal,
          upgradeHarmonies: {
            ...identicalUpgrades,
            returningCycle: { ...sharedUpgrade, ...difference },
          },
        },
      }),
    ).toBe(false);
  });

  it('includes generic stat bonuses even when item-specific upgrades match', () => {
    expect(
      supportsInstantSublimeCraft({
        ...sameResultRecipe,
        perfectItem: ancientShardCorePlus,
        sublimeItem: { ...ancientShardCoreS, upgradeHarmonies: identicalUpgrades },
      }),
    ).toBe(false);
  });

  it('allows identical outcomes when no harmony grants a bonus', () => {
    expect(
      supportsInstantSublimeCraft({
        ...quantityRecipe,
        perfectItem: { ...quantityRecipe.perfectItem, stacks: 1 },
      }),
    ).toBe(true);
  });

  it('rejects recipes without a sublime result', () => {
    expect(
      supportsInstantSublimeCraft({ ...quantityRecipe, sublimeItem: undefined }),
    ).toBe(false);
  });
});

// The harmony dialog's "Per ★: +20% Quantity" line is a promise the crafting
// system must keep, so the pre-craft view (showHarmonyQuantityBonus /
// getEffectivePerfectionEffect) must match what a craft actually delivers.
//
// The crafting code (calcPerfectionStacks) grants floor(baseStacks * (1 + n *
// 0.2)) copies. When the perfect item only ever yields ONE copy that floors
// back to 1 at every tier (floor(1 * 1.2) === 1), so no per-star quantity bonus
// is possible and getEffectivePerfectionEffect forces such recipes to 'none'
// (#7617). Once the perfect item yields a batch (stacks > 1) the bonus becomes
// real - floor(3 * 1.4) === 4 - and the dialog should advertise it.
const bombRecipes: Array<[string, RecipeItem]> = [
  ['Slowburn Bomb (II)', slowburnBombIIRecipe],
  ['Slowburn Bomb (III)', slowburnBombIIIRecipe],
  ['Slowburn Bomb (IV)', slowburnBombIVRecipe],
  ['Slowburn Bomb (V)', slowburnBombVRecipe],
  ['Slowburn Bomb (VI)', slowburnBombVIRecipe],
  ['Shrapnel Bomb (II)', shrapnelBombIIRecipe],
  ['Shrapnel Bomb (III)', shrapnelBombIIIRecipe],
  ['Shrapnel Bomb (IV)', shrapnelBombIVRecipe],
  ['Shrapnel Bomb (V)', shrapnelBombVRecipe],
  ['Shrapnel Bomb (VI)', shrapnelBombVIRecipe],
];

describe('getEffectivePerfectionEffect / showHarmonyQuantityBonus', () => {
  describe('single-copy recipes never advertise a quantity bonus (#7617)', () => {
    // Force the perfect item down to a single copy: the guard must kick in
    // regardless of the recipe's kind, so a per-star bonus is never advertised.
    const asSingleCopy = (recipe: RecipeItem): RecipeItem => ({
      ...recipe,
      perfectItem: recipe.perfectItem
        ? { ...recipe.perfectItem, stacks: 1 }
        : recipe.perfectItem,
    });

    it.each(bombRecipes)('%s never advertises a bonus when it yields one copy', (_label, recipe) => {
      const single = asSingleCopy(recipe);
      expect(showHarmonyQuantityBonus(single)).toBe(false);
      expect(getEffectivePerfectionEffect(single)).not.toBe('stacks');
    });
  });

  describe('batch-crafted bombs advertise the quantity bonus they deliver', () => {
    // The bomb recipes now craft in batches (perfect item stacks === 3), so
    // perfection genuinely grants extra copies. The dialog must advertise it.
    it.each(bombRecipes)('%s advertises a quantity bonus', (_label, recipe) => {
      expect(recipe.perfectItem?.stacks).toBeGreaterThan(1);
      expect(showHarmonyQuantityBonus(recipe)).toBe(true);
      expect(getEffectivePerfectionEffect(recipe)).toBe('stacks');
    });
  });

  describe('recipes that genuinely scale stacks with stars', () => {
    // Healing Pills have stacks > 1 and no perfectionEffectOverride, so crafting
    // really does grant extra stacks at higher tiers. The dialog text is
    // accurate here and must keep showing it.
    it('Healing Pill (I) advertises a quantity bonus', () => {
      expect(showHarmonyQuantityBonus(healingPillRecipeBodyForging)).toBe(true);
      expect(getEffectivePerfectionEffect(healingPillRecipeBodyForging)).toBe('stacks');
    });

    it('Healing Pill (II) advertises a quantity bonus', () => {
      expect(showHarmonyQuantityBonus(healingPillRecipeII)).toBe(true);
      expect(getEffectivePerfectionEffect(healingPillRecipeII)).toBe('stacks');
    });
  });
});
