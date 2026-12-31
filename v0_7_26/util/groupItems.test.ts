import { describe, it, expect } from 'vitest';
import {
  compareItem,
  groupItems,
  groupItemsGrid,
  groupTechniquesGrid,
  groupActionsGrid,
  groupRecipes,
} from './groupItems';
import { Item, RecipeItem } from '../types/item';
import { Realm } from '../types/realm';
import type { Technique } from '../types/technique';
import type { CraftingTechnique } from '../types/craftingTechnique';
import { cycleOfNineArt } from '../data/items/condensationArt/cycleOfNineArt';
import { transportSeals } from '../data/items/transportSeals/transportSeals';

// Minimal item builders
const makeTreasure = (name: string, realm: Realm | 'any' = 'bodyForging'): Item =>
  ({
    kind: 'treasure',
    name,
    description: '',
    icon: '',
    stacks: 1,
    rarity: 'mundane',
    realm,
  }) as Item;

const makeTechnique = (
  name: string,
  subKind: 'technique' | 'crystal' | 'shard' | 'enhance',
): Item =>
  ({
    kind: 'technique',
    name,
    description: '',
    icon: '',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
    subKind,
    technique: name,
    element: 'fist',
  }) as unknown as Item;

const makeEnchantment = (name: string, targetKind: 'mount' | 'artefact' | 'talisman'): Item =>
  ({
    kind: 'enchantment',
    name,
    description: '',
    icon: '',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
    targetKind,
    enchantmentKind: 'test',
  }) as Item;

describe('compareItem', () => {
  describe('technique items', () => {
    it('sorts longer subKind before shorter (descending length)', () => {
      const technique = makeTechnique('Aa', 'technique'); // length 9
      const shard = makeTechnique('Bb', 'shard'); // length 5
      // compareItem returns b.subKind.length - a.subKind.length
      // compareItem(technique, shard) = shard.len - technique.len = 5-9 = -4 → technique sorts first
      expect(compareItem(technique, shard)).toBeLessThan(0); // technique before shard
      expect(compareItem(shard, technique)).toBeGreaterThan(0);
    });

    it('falls back to name ordering when subKind lengths are equal', () => {
      const a = makeTechnique('Apple', 'crystal'); // length 7
      const b = makeTechnique('Banana', 'crystal'); // length 7
      expect(compareItem(a, b)).toBeLessThan(0); // Apple < Banana
      expect(compareItem(b, a)).toBeGreaterThan(0);
    });

    it('returns 0 for identical technique items', () => {
      const a = makeTechnique('Fire Strike', 'shard');
      const b = makeTechnique('Fire Strike', 'shard');
      expect(compareItem(a, b)).toBe(0);
    });
  });

  describe('enchantment items', () => {
    it('sorts by targetKind position in itemKinds array', () => {
      // itemKinds: 'clothing'(0), 'talisman'(1), 'artefact'(2), 'mount'(3)
      const mountEnch = makeEnchantment('Aa', 'mount');
      const talismanEnch = makeEnchantment('Bb', 'talisman');
      // mount at index 3, talisman at index 1: diff = 3 - 1 = 2 > 0
      expect(compareItem(mountEnch, talismanEnch)).toBeGreaterThan(0);
      expect(compareItem(talismanEnch, mountEnch)).toBeLessThan(0);
    });

    it('falls back to name ordering when targetKind is equal', () => {
      const a = makeEnchantment('Alpha', 'artefact');
      const b = makeEnchantment('Beta', 'artefact');
      expect(compareItem(a, b)).toBeLessThan(0);
      expect(compareItem(b, a)).toBeGreaterThan(0);
    });
  });

  describe('other item kinds', () => {
    it('sorts by name alphabetically', () => {
      const a = makeTreasure('Apple');
      const b = makeTreasure('Banana');
      expect(compareItem(a, b)).toBeLessThan(0);
      expect(compareItem(b, a)).toBeGreaterThan(0);
    });

    it('returns 0 for same name', () => {
      const a = makeTreasure('Gem');
      const b = makeTreasure('Gem');
      expect(compareItem(a, b)).toBe(0);
    });
  });
});

describe('groupItems', () => {
  it('groups every transport seal under the player realm', () => {
    const inventoryGroups = groupItemsGrid(
      transportSeals,
      14,
      'qiCondensation',
      'transport_seal',
    );
    const shopGroups = groupItems(transportSeals, 'coreFormation', 'transport_seal');

    expect(inventoryGroups.groups).toEqual([{ realm: 'qiCondensation', count: 1 }]);
    expect(inventoryGroups.rows.flat().map((item) => item.name).sort()).toEqual(
      transportSeals.map((item) => item.name).sort(),
    );
    expect(shopGroups.groups).toEqual([{ realm: 'coreFormation', count: transportSeals.length }]);
    expect(shopGroups.items.map((item) => item.name).sort()).toEqual(
      transportSeals.map((item) => item.name).sort(),
    );
  });

  it('groups items by realm, highest realm first', () => {
    const bodForging = makeTreasure('B', 'bodyForging');
    const meridian = makeTreasure('M', 'meridianOpening');
    const result = groupItems([bodForging, meridian], 'soulAscension', 'all');
    // Groups should be in descending realm order (meridian before bodyForging)
    expect(result.groups[0].realm).toBe('meridianOpening');
    expect(result.groups[1].realm).toBe('bodyForging');
    expect(result.items[0].name).toBe('M');
    expect(result.items[1].name).toBe('B');
  });

  it('filters by categoryFilter', () => {
    const treasure = makeTreasure('T');
    const technique = makeTechnique('Tk', 'technique');
    const result = groupItems([treasure, technique], 'bodyForging', 'treasure');
    expect(result.items.length).toBe(1);
    expect(result.items[0].name).toBe('T');
  });

  it('maps "any" realm items to the playerRealm group', () => {
    const anyItem = makeTreasure('Any', 'any');
    const bodyItem = makeTreasure('Body', 'bodyForging');
    const result = groupItems([anyItem, bodyItem], 'bodyForging', 'all');
    // Both should appear in the 'bodyForging' group
    const bodyGroup = result.groups.find((g) => g.realm === 'bodyForging');
    expect(bodyGroup).toBeDefined();
    expect(bodyGroup!.count).toBe(2);
  });

  it('excludes "any" items when playerRealm does not match the group realm', () => {
    const anyItem = makeTreasure('Any', 'any');
    const result = groupItems([anyItem], 'meridianOpening', 'all');
    // The 'any' item maps only to meridianOpening group
    const bodyGroup = result.groups.find((g) => g.realm === 'bodyForging');
    expect(bodyGroup).toBeUndefined();
    const meridianGroup = result.groups.find((g) => g.realm === 'meridianOpening');
    expect(meridianGroup).toBeDefined();
    expect(meridianGroup!.count).toBe(1);
  });

  // Regression test for issues #8675 and #9186: condensation arts appear in the
  // Core Formation section of the Sect Favour Exchange shop.
  //
  // Condensation arts (kind: 'condensation_art') are conceptually a
  // qiCondensation mechanic: they are selected during the qiCondensation
  // breakthrough to define how the player's qi droplets form. Their realm
  // metadata keeps them in that section regardless of the player's current realm.
  it('groups condensation arts under qiCondensation regardless of the player realm (issues #8675 and #9186)', () => {
    const result = groupItems([cycleOfNineArt], 'coreFormation', 'all');

    const cfGroup = result.groups.find((g) => g.realm === 'coreFormation');
    const qcGroup = result.groups.find((g) => g.realm === 'qiCondensation');

    // The art must appear in the qiCondensation group (and only there),
    // not in the player's current Core Formation group.
    expect(cfGroup, 'condensation art should not appear under Core Formation').toBeUndefined();
    expect(qcGroup, 'condensation art should appear under Qi Condensation').toBeDefined();
    expect(qcGroup!.count).toBe(1);
    expect(result.items.map((i) => i.name)).toEqual(['Cycle Of Nine Art']);
  });

  it('returns empty groups and items when no items match', () => {
    const result = groupItems([], 'bodyForging', 'all');
    expect(result.groups).toHaveLength(0);
    expect(result.items).toHaveLength(0);
  });

  it('sorts items within a group by name when all else is equal', () => {
    const a = makeTreasure('Alpha');
    const b = makeTreasure('Banana');
    const c = makeTreasure('Cherry');
    const result = groupItems([c, a, b], 'bodyForging', 'all');
    expect(result.items.map((i) => i.name)).toEqual(['Alpha', 'Banana', 'Cherry']);
  });

  it('uses getValue comparator when provided', () => {
    const a = makeTreasure('LowValue');
    const b = makeTreasure('HighValue');
    const getValue = (item: Item) => (item.name === 'HighValue' ? 100 : 1);
    const result = groupItems([a, b], 'bodyForging', 'all', getValue);
    // Higher value should come first within the group
    expect(result.items[0].name).toBe('HighValue');
    expect(result.items[1].name).toBe('LowValue');
  });
});

// ---------------------------------------------------------------------------
// Additional fixtures for new test suites
// ---------------------------------------------------------------------------

const makeTechniqueEntity = (name: string, realm?: Realm): Technique => ({
  name,
  icon: '',
  type: 'none',
  effects: [],
  realm,
});

const makeCraftingTechnique = (
  name: string,
  type: 'fusion' | 'refine' | 'stabilize' | 'support' = 'refine',
  realm: Realm = 'bodyForging',
): CraftingTechnique => ({
  name,
  icon: '',
  poolCost: 0,
  stabilityCost: 0,
  successChance: 100,
  cooldown: 0,
  effects: [],
  type,
  realm,
  currentCooldown: 0,
});

const makeRecipeItem = (baseItem: Item, realm?: Realm): RecipeItem => ({
  kind: 'recipe',
  name: `Recipe: ${baseItem.name}`,
  description: `Recipe: ${baseItem.name}`,
  icon: '',
  stacks: 1,
  rarity: 'mundane',
  realm: realm ?? (baseItem.realm === 'any' ? 'bodyForging' : (baseItem.realm as Realm)),
  baseItem,
  perfectItem: baseItem,
  realmProgress: 'Early',
  difficulty: 'easy',
  ingredients: [],
});

// ---------------------------------------------------------------------------
// groupItemsGrid
// ---------------------------------------------------------------------------

describe('groupItemsGrid', () => {
  it('returns empty output for empty input', () => {
    const result = groupItemsGrid([], 3, 'bodyForging', 'all');
    expect(result.rows).toHaveLength(0);
    expect(result.groups).toHaveLength(0);
  });

  it('splits items into rows of the given width', () => {
    const items: Item[] = [
      makeTreasure('A'),
      makeTreasure('B'),
      makeTreasure('C'),
      makeTreasure('D'),
      makeTreasure('E'),
    ];
    const result = groupItemsGrid(items, 2, 'bodyForging', 'all');
    // 5 items in rows of 2 → 3 rows: [A,B], [C,D], [E]
    expect(result.rows).toHaveLength(3);
    expect(result.rows[0]).toHaveLength(2);
    expect(result.rows[1]).toHaveLength(2);
    expect(result.rows[2]).toHaveLength(1);
  });

  it('group count equals number of rows for that realm', () => {
    const items: Item[] = [makeTreasure('A'), makeTreasure('B'), makeTreasure('C')];
    const result = groupItemsGrid(items, 2, 'bodyForging', 'all');
    expect(result.groups[0].count).toBe(2); // 3 items at width 2 = 2 rows
  });

  it('places "any" realm items under player realm', () => {
    const anyItem = makeTreasure('Any', 'any');
    const result = groupItemsGrid([anyItem], 3, 'bodyForging', 'all');
    expect(result.groups[0].realm).toBe('bodyForging');
    expect(result.rows[0][0].name).toBe('Any');
  });

  it('filters by category kind', () => {
    const treasure = makeTreasure('T');
    const technique = makeTechnique('Tk', 'technique');
    const result = groupItemsGrid([treasure, technique], 3, 'bodyForging', 'treasure');
    const totalItems = result.rows.reduce((acc, row) => acc + row.length, 0);
    expect(totalItems).toBe(1);
    expect(result.rows[0][0].name).toBe('T');
  });

  it('groups items by realm in descending order', () => {
    const body = makeTreasure('B', 'bodyForging');
    const meridian = makeTreasure('M', 'meridianOpening');
    const result = groupItemsGrid([body, meridian], 3, 'bodyForging', 'all');
    expect(result.groups[0].realm).toBe('meridianOpening');
    expect(result.groups[1].realm).toBe('bodyForging');
  });
});

// ---------------------------------------------------------------------------
// groupTechniquesGrid
// ---------------------------------------------------------------------------

describe('groupTechniquesGrid', () => {
  it('returns empty output for empty input', () => {
    const result = groupTechniquesGrid([], 3, () => true);
    expect(result.rows).toHaveLength(0);
    expect(result.groups).toHaveLength(0);
  });

  it('applies the filter function', () => {
    const a = makeTechniqueEntity('A', 'bodyForging');
    const b = makeTechniqueEntity('B', 'bodyForging');
    const result = groupTechniquesGrid([a, b], 3, (t) => t.name === 'A');
    const count = result.rows.reduce((acc, row) => acc + row.length, 0);
    expect(count).toBe(1);
    expect(result.rows[0][0].name).toBe('A');
  });

  it('splits techniques into rows of the given width', () => {
    const techs = [
      makeTechniqueEntity('A', 'bodyForging'),
      makeTechniqueEntity('B', 'bodyForging'),
      makeTechniqueEntity('C', 'bodyForging'),
    ];
    const result = groupTechniquesGrid(techs, 2, () => true);
    expect(result.rows[0]).toHaveLength(2);
    expect(result.rows[1]).toHaveLength(1);
  });

  it('techniques without a realm appear under the "mundane" group', () => {
    const t: Technique = { name: 'NoRealm', icon: '', type: 'none', effects: [] };
    const result = groupTechniquesGrid([t], 3, () => true);
    expect(result.groups[0].realm).toBe('mundane');
    expect(result.rows[0][0].name).toBe('NoRealm');
  });

  it('groups techniques by realm in descending order', () => {
    const body = makeTechniqueEntity('BodyTech', 'bodyForging');
    const meridian = makeTechniqueEntity('MeridianTech', 'meridianOpening');
    const result = groupTechniquesGrid([body, meridian], 3, () => true);
    expect(result.groups[0].realm).toBe('meridianOpening');
    expect(result.groups[1].realm).toBe('bodyForging');
  });
});

// ---------------------------------------------------------------------------
// groupActionsGrid
// ---------------------------------------------------------------------------

describe('groupActionsGrid', () => {
  it('returns empty output for empty input', () => {
    const result = groupActionsGrid([], 3, 'all');
    expect(result.rows).toHaveLength(0);
    expect(result.groups).toHaveLength(0);
  });

  it('filters by type when categoryFilter is not "all"', () => {
    const refine = makeCraftingTechnique('Refine', 'refine');
    const fusion = makeCraftingTechnique('Fusion', 'fusion');
    const result = groupActionsGrid([refine, fusion], 3, 'refine');
    const count = result.rows.reduce((acc, row) => acc + row.length, 0);
    expect(count).toBe(1);
    expect(result.rows[0][0].name).toBe('Refine');
  });

  it('includes all types when categoryFilter is "all"', () => {
    const refine = makeCraftingTechnique('Refine', 'refine');
    const fusion = makeCraftingTechnique('Fusion', 'fusion');
    const result = groupActionsGrid([refine, fusion], 3, 'all');
    const count = result.rows.reduce((acc, row) => acc + row.length, 0);
    expect(count).toBe(2);
  });

  it('groups actions by realm in descending order', () => {
    const body = makeCraftingTechnique('Body', 'refine', 'bodyForging');
    const meridian = makeCraftingTechnique('Meridian', 'refine', 'meridianOpening');
    const result = groupActionsGrid([body, meridian], 3, 'all');
    expect(result.groups[0].realm).toBe('meridianOpening');
    expect(result.groups[1].realm).toBe('bodyForging');
  });

  it('splits into rows of given width', () => {
    const actions = [
      makeCraftingTechnique('A', 'refine'),
      makeCraftingTechnique('B', 'refine'),
      makeCraftingTechnique('C', 'refine'),
    ];
    const result = groupActionsGrid(actions, 2, 'all');
    expect(result.rows[0]).toHaveLength(2);
    expect(result.rows[1]).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// groupRecipes
// ---------------------------------------------------------------------------

describe('groupRecipes', () => {
  it('returns empty output for empty input', () => {
    const result = groupRecipes([], 'bodyForging', 'all');
    expect(result.items).toHaveLength(0);
    expect(result.groups).toHaveLength(0);
  });

  it('groups recipes by realm in descending order', () => {
    const bodyItem = makeTreasure('BodyMat', 'bodyForging');
    const meridianItem = makeTreasure('MeridianMat', 'meridianOpening');
    const recipeA = makeRecipeItem(bodyItem, 'bodyForging');
    const recipeB = makeRecipeItem(meridianItem, 'meridianOpening');
    const result = groupRecipes([recipeA, recipeB], 'bodyForging', 'all');
    expect(result.groups[0].realm).toBe('meridianOpening');
    expect(result.groups[1].realm).toBe('bodyForging');
  });

  it('filters by baseItem kind', () => {
    const treasure = makeTreasure('Tre', 'bodyForging');
    const technique = makeTechnique('Tech', 'technique');
    const recipeA = makeRecipeItem(treasure, 'bodyForging');
    const recipeB = makeRecipeItem(technique, 'bodyForging');
    const result = groupRecipes([recipeA, recipeB], 'bodyForging', 'treasure');
    expect(result.items).toHaveLength(1);
    expect(result.items[0].name).toBe('Recipe: Tre');
  });

  it('pinned filter includes only named recipes', () => {
    const a = makeTreasure('A');
    const b = makeTreasure('B');
    const recipeA = makeRecipeItem(a, 'bodyForging');
    const recipeB = makeRecipeItem(b, 'bodyForging');
    const result = groupRecipes([recipeA, recipeB], 'bodyForging', 'pinned', [recipeA.name]);
    expect(result.items).toHaveLength(1);
    expect(result.items[0].name).toBe(recipeA.name);
  });

  it('all filter returns all recipes', () => {
    const a = makeTreasure('A');
    const b = makeTreasure('B');
    const recipeA = makeRecipeItem(a, 'bodyForging');
    const recipeB = makeRecipeItem(b, 'bodyForging');
    const result = groupRecipes([recipeA, recipeB], 'bodyForging', 'all');
    expect(result.items).toHaveLength(2);
  });

  it('group count reflects items in that group', () => {
    const a = makeTreasure('A');
    const b = makeTreasure('B');
    const c = makeTreasure('C', 'meridianOpening');
    const recipes = [
      makeRecipeItem(a, 'bodyForging'),
      makeRecipeItem(b, 'bodyForging'),
      makeRecipeItem(c, 'meridianOpening'),
    ];
    const result = groupRecipes(recipes, 'bodyForging', 'all');
    const bGroup = result.groups.find((g) => g.realm === 'bodyForging');
    const mGroup = result.groups.find((g) => g.realm === 'meridianOpening');
    expect(bGroup?.count).toBe(2);
    expect(mGroup?.count).toBe(1);
  });

  // Regression test for issue #6549: opening the recipe screen crashed with
  // "Cannot read properties of undefined (reading 'kind')" when a recipe with
  // displayPerfect: true had a missing/undefined perfectItem. groupRecipes
  // dereferenced e.perfectItem.kind unconditionally in the filter and the sort.
  it('does not crash when a displayPerfect recipe has missing perfectItem', () => {
    const treasure = makeTreasure('Tre', 'bodyForging');
    const brokenRecipe: RecipeItem = {
      ...makeRecipeItem(treasure, 'bodyForging'),
      // @ts-expect-error - simulate a corrupt/modded recipe missing perfectItem
      perfectItem: undefined,
      displayPerfect: true,
    };
    expect(() => groupRecipes([brokenRecipe], 'bodyForging', 'all')).not.toThrow();
    expect(() => groupRecipes([brokenRecipe], 'bodyForging', 'treasure')).not.toThrow();
  });

  it('does not crash when sorting recipes with a displayPerfect entry missing perfectItem', () => {
    const treasureA = makeTreasure('A', 'bodyForging');
    const treasureB = makeTreasure('B', 'bodyForging');
    const brokenRecipe: RecipeItem = {
      ...makeRecipeItem(treasureA, 'bodyForging'),
      // @ts-expect-error - simulate a corrupt/modded recipe missing perfectItem
      perfectItem: undefined,
      displayPerfect: true,
    };
    const recipes = [brokenRecipe, makeRecipeItem(treasureB, 'bodyForging')];
    expect(() => groupRecipes(recipes, 'bodyForging', 'all')).not.toThrow();
  });
});
