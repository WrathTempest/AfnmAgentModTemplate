import { describe, expect, test } from 'vitest';
import { progenitorSashRecipes } from './clothing/progenitorSashRecipes';
import { progenitorInsigniaRecipes } from './talisman/progenitorInsigniaRecipes';
import { recipes } from './recipes';
import type { Realm } from '../../../types';
import type { RecipeItem } from '../../../types/item';

// Festivals supply the lower realms; progenitor echoes supply realms V and VI.
const craftRealms: Realm[] = [
  'bodyForging',
  'meridianOpening',
  'qiCondensation',
  'coreFormation',
  'pillarCreation',
  'lifeFlourishing',
];
const sublimeRealms: Realm[] = ['coreFormation', 'pillarCreation', 'lifeFlourishing'];
const schools = 6;

describe.each([
  { label: 'progenitor sash recipes', set: progenitorSashRecipes },
  { label: 'progenitor insignia recipes', set: progenitorInsigniaRecipes },
])('$label', ({ set }) => {
  test('covers every school across every craftable realm', () => {
    expect(set).toHaveLength(schools * craftRealms.length);
    for (const realm of craftRealms) {
      expect(set.filter((r) => r.realm === realm)).toHaveLength(schools);
    }
  });

  test('is craftable only from Body Forging to Life Flourishing', () => {
    for (const recipe of set) {
      expect(craftRealms).toContain(recipe.realm);
    }
  });

  test('Core Formation and higher recipes carry a Sublime tier', () => {
    const withSublime = set.filter((r) => r.sublimeItem !== undefined);

    expect(withSublime).toHaveLength(schools * sublimeRealms.length);
    for (const recipe of withSublime) {
      expect(sublimeRealms).toContain(recipe.realm);
    }
    for (const recipe of set.filter((r) => !sublimeRealms.some((realm) => realm === r.realm))) {
      expect(recipe.sublimeItem).toBeUndefined();
    }
  });

  test('every tier the recipe produces is the matching realm item', () => {
    for (const recipe of set) {
      expect(recipe.baseItem.realm).toBe(recipe.realm);
      expect(recipe.perfectItem.realm).toBe(recipe.realm);
      expect(recipe.sublimeItem?.realm ?? recipe.realm).toBe(recipe.realm);
      // Base/Perfect/Sublime must be three distinct items, not the same one
      // referenced three times.
      expect(recipe.perfectItem.name).not.toBe(recipe.baseItem.name);
      if (recipe.sublimeItem) {
        expect(recipe.sublimeItem.name).not.toBe(recipe.perfectItem.name);
      }
    }
  });

  test('every recipe demands a realm-matched blank plus materials', () => {
    for (const recipe of set) {
      expect(recipe.ingredients.length).toBeGreaterThan(1);
      const blank = recipe.ingredients.find((i) => i.item.name.includes('Blank'));
      expect(blank).toBeDefined();
      expect(blank!.item.realm).toBe(recipe.realm);
    }
  });

  test('EVERY ingredient sits at the recipe realm, not above or below it', () => {
    // The first cut of these recipes reused one material across two realms, so
    // Body Forging asked for a Meridian Opening metal it could not reach and
    // Core Formation asked for a two-realm-stale one. Pin every rung.
    for (const recipe of set) {
      for (const ingredient of recipe.ingredients) {
        expect({
          recipe: recipe.name,
          ingredient: ingredient.item.name,
          realm: ingredient.item.realm,
        }).toEqual({
          recipe: recipe.name,
          ingredient: ingredient.item.name,
          realm: recipe.realm,
        });
      }
    }
  });

  test('the material line changes at every realm step', () => {
    // Guards against a tier table that repeats one material across two realms.
    const nonBlank = (recipe: (typeof set)[number]) =>
      recipe.ingredients
        .filter((i) => i.item.kind === 'material' && !i.item.name.includes('Spirit Core'))
        .map((i) => i.item.name);

    const perRealm = craftRealms.map((realm) => nonBlank(set.find((r) => r.realm === realm)!));
    const flattened = perRealm.flat();

    expect(new Set(flattened).size).toBe(flattened.length);
  });

  test('recipe names are unique', () => {
    const names = set.map((r) => r.name);
    expect(new Set(names).size).toBe(names.length);
  });

  test('each demands exactly one realm-matched school technique crystal', () => {
    for (const recipe of set) {
      const crystals = recipe.ingredients.filter((i) => i.item.kind === 'technique');
      expect(crystals).toHaveLength(1);
      expect(crystals[0].item.realm).toBe(recipe.realm);
      expect(crystals[0].quantity).toBeGreaterThan(0);
    }
  });

  test('the six schools at each realm demand six different crystals', () => {
    // Guards the school -> element mapping: a copy-paste slip that pointed every
    // family at one element would collapse this set to a single entry.
    for (const realm of craftRealms) {
      const crystalNames = set
        .filter((r) => r.realm === realm)
        .map((r) => r.ingredients.find((i) => i.item.kind === 'technique')!.item.name);

      expect(new Set(crystalNames).size).toBe(schools);
    }
  });
});

describe('progenitor festival recipes registration', () => {
  const registered = new Set(recipes.map((r: RecipeItem) => r.name));

  test.each([...progenitorSashRecipes, ...progenitorInsigniaRecipes])(
    '$name is registered in the recipe list',
    (recipe) => {
      expect(registered.has(recipe.name)).toBe(true);
    },
  );
});
