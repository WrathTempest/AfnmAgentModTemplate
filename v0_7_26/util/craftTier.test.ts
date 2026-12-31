import { describe, expect, it } from 'vitest';
import { determineCraftTier, type CraftTier } from './craftTier';
import { RecipeItem } from '../types/item';

const makeRecipe = (overrides: Partial<RecipeItem> = {}): RecipeItem => ({
  kind: 'recipe',
  name: 'Test Recipe',
  description: 'A test recipe.',
  icon: 'test',
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  realmProgress: 'Early',
  difficulty: 'easy',
  baseItem: {
    kind: 'material',
    name: 'Base',
    description: '',
    icon: 'test',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
  },
  perfectItem: {
    kind: 'material',
    name: 'Perfect',
    description: '',
    icon: 'test',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
  },
  ingredients: [],
  ...overrides,
});

describe('determineCraftTier', () => {
  // Regression for issue #7694: sublime crafting of recipes without an explicit
  // `sublimeItem` field (e.g. Myriad Core Recipe, Stormlord Raiment III Recipe)
  // used to be classified as 'perfect' because the craft-result branch was
  // gated on `recipe.sublimeItem` rather than `recipe.isSublimeCraft`. As a
  // result the player's chosen harmony never produced stars or stat boosts.
  it('returns sublime for an isSublimeCraft recipe at high perfection, even without sublimeItem', () => {
    const recipe = makeRecipe({ isSublimeCraft: true });
    expect(recipe.sublimeItem).toBeUndefined();
    const tier: CraftTier = determineCraftTier(2, 3, recipe);
    expect(tier).toBe('sublime');
  });

  it('returns perfect for high perfection when isSublimeCraft is false', () => {
    const recipe = makeRecipe({ isSublimeCraft: false });
    expect(determineCraftTier(2, 3, recipe)).toBe('perfect');
  });

  it('returns perfect for high perfection when isSublimeCraft is undefined', () => {
    const recipe = makeRecipe();
    expect(determineCraftTier(2, 3, recipe)).toBe('perfect');
  });

  it('returns sublime when both first thresholds are crossed on a sublime craft', () => {
    const recipe = makeRecipe({ isSublimeCraft: true });
    expect(determineCraftTier(2, 2, recipe)).toBe('sublime');
  });

  it('returns perfect (not basic) for low perfection', () => {
    const recipe = makeRecipe({ isSublimeCraft: true });
    expect(determineCraftTier(2, 1, recipe)).toBe('perfect');
  });

  it('returns perfect (not basic) for low completion with high perfection', () => {
    const recipe = makeRecipe({ isSublimeCraft: true });
    expect(determineCraftTier(1, 3, recipe)).toBe('perfect');
  });

  it('returns basic when neither threshold is crossed', () => {
    const recipe = makeRecipe({ isSublimeCraft: true });
    expect(determineCraftTier(1, 0, recipe)).toBe('basic');
  });

  it('returns failed for zero completion regardless of perfection', () => {
    const recipe = makeRecipe({ isSublimeCraft: true });
    expect(determineCraftTier(0, 5, recipe)).toBe('failed');
  });

  it('returns sublime for very high perfection (e.g. 700%+ that crosses many thresholds)', () => {
    const recipe = makeRecipe({ isSublimeCraft: true });
    expect(determineCraftTier(5, 5, recipe)).toBe('sublime');
  });
});