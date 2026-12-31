import { describe, expect, it } from 'vitest';
import { cloneDeep } from 'lodash';
import { battleTreasureRecipes } from '../data/items/recipes/battleTreasureRecipes';
import { battleTreasures } from '../data/items/battleTreasures/battleTreasures';
import { describeBattleTreasure } from '../battle/describeTreasure';
import { realms } from '../types/realm';
import type { RecipeHarmonyType } from '../types/crafting';
import { applyHarmonyAugment, collectItemUpgradeKeys } from './harmonyAugment';
import { battleTreasureEdition } from './battleTreasureVariants';
import { getEffectivePerfectionEffect } from './recipePerfectionEffect';

describe('battle treasure crafting editions', () => {
  it('offers Sublime crafting only from Core Formation onwards', () => {
    expect(battleTreasureRecipes.length).toBeGreaterThan(0);
    for (const recipe of battleTreasureRecipes) {
      if (recipe.realm === 'any') throw new Error('Recipe requires a realm');
      const eligible = realms.indexOf(recipe.realm) >= realms.indexOf('coreFormation');
      expect(!!recipe.sublimeItem, recipe.name).toBe(eligible);
      expect(recipe.perfectionEffectOverride, recipe.name).toBeUndefined();
      expect(getEffectivePerfectionEffect(recipe), recipe.name).toBe('quality');
      expect(recipe.baseItem.upgradeHarmonies, recipe.name).toBeUndefined();
      expect(recipe.perfectItem.upgradeHarmonies, recipe.name).toBeUndefined();
    }
  });

  it('has no Sublime treasure variants below Core Formation', () => {
    for (const item of battleTreasures.filter((treasure) => treasure.rarity === 'incandescent')) {
      if (item.realm === 'any') throw new Error('Treasure requires a realm');
      expect(realms.indexOf(item.realm), item.name).toBeGreaterThanOrEqual(
        realms.indexOf('coreFormation'),
      );
    }
    for (const realm of realms.slice(0, realms.indexOf('coreFormation'))) {
      expect(() => battleTreasureEdition('Test', '', realm, 'sublime')).toThrow(
        'Sublime battle treasures require Core Formation',
      );
    }
  });

  it('gives every crafted Sublime an Incandescent rarity and working, visible upgrades', () => {
    for (const recipe of battleTreasureRecipes) {
      const item = recipe.sublimeItem;
      if (!item) continue;
      if (item.kind !== 'battle_treasure') throw new Error('Expected battle treasure');
      expect(item.rarity, item.name).toBe('incandescent');
      expect(Object.keys(item.upgradeHarmonies ?? {}).length, item.name).toBeGreaterThan(0);
      const keys = collectItemUpgradeKeys(item);
      const harmonies: RecipeHarmonyType[] = [
        'forge',
        'alchemical',
        'inscription',
        'resonance',
        'formless',
        'enhancingEcho',
        'eccentricDecree',
        'captivatingCadence',
        'returningCycle',
      ];
      for (const harmony of harmonies) {
        const upgrade = item.upgradeHarmonies?.[harmony];
        if (!upgrade) continue;
        expect(keys.has(upgrade.upgradeKey), `${item.name}: ${harmony}`).toBe(true);
        const augmented = cloneDeep(item);
        augmented.harmonyAugment = { type: harmony, quality: upgrade.threshold };
        applyHarmonyAugment(augmented);
        expect(describeBattleTreasure(augmented), `${item.name}: ${harmony}`).not.toEqual(
          describeBattleTreasure(item),
        );
      }
    }
  });
});
