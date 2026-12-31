import { describe, expect, it } from 'vitest';
import { buildUpgradeResultItem } from '../../screens/reforge/equipmentUpgradeUtils';
import { stillwaterMirrorIVS, stillwaterMirrorUV } from './artefacts/stillwaterMirror';
import { thunderpealGongIVS, thunderpealGongUV } from './mount/thunderpealGong';
import { prismaticTideMirrorRecipe } from './recipes/artefact/prismaticTideMirrorRecipe';
import { resonantTempestGongRecipe } from './recipes/mount/resonantTempestGongRecipe';
import { prismaticCrystalCore } from './material/prismaticCrystalCore';
import { resonantCrystalCore } from './material/resonantCrystalCore';
import { researchableMap } from './researchable';
import { items } from './items';
import { recipes } from './recipes/recipes';

describe('tournament gear progression', () => {
  it.each([
    { source: stillwaterMirrorIVS, target: stillwaterMirrorUV },
    { source: thunderpealGongIVS, target: thunderpealGongUV },
  ])(
    'reforges $source.name into its Pillar Creation upgrade with its harmony',
    ({ source, target }) => {
      const upgraded = buildUpgradeResultItem({
        ...source,
        harmonyAugment: { type: 'forge', quality: 8 },
      });
      expect(upgraded?.name).toBe(target.name);
      expect(upgraded?.realm).toBe('pillarCreation');
      expect(upgraded?.harmonyAugment).toEqual({ type: 'forge', quality: 4 });
      expect(upgraded?.hiddenPotential).toBe(4);
      expect(target.upgradeHarmonies).toEqual(source.upgradeHarmonies);
    },
  );

  it.each([
    { material: prismaticCrystalCore, recipe: prismaticTideMirrorRecipe },
    { material: resonantCrystalCore, recipe: resonantTempestGongRecipe },
  ])('unlocks $recipe.name by researching $material.name', ({ material, recipe }) => {
    expect(material.realm).toBe('lifeFlourishing');
    expect(researchableMap[material.name]).toContain(recipe);
    expect(recipes).toContain(recipe);
    for (const item of [recipe.baseItem, recipe.perfectItem, recipe.sublimeItem]) {
      expect(item).toBeDefined();
      expect(items.some((registered) => registered.name === item?.name)).toBe(true);
      expect(item?.realm).toBe('lifeFlourishing');
    }
    for (const { item } of recipe.ingredients) {
      expect(item.realm).toBe('lifeFlourishing');
    }
  });
});
