import { describe, expect, it } from 'vitest';
import type { CraftingReagentItem } from '../types/item';
import { canReagentImproveRecipe } from './craftingReagentRecipeCompatibility';

const makeReagent = (
  maximumRecipeRealm: CraftingReagentItem['maximumRecipeRealm'],
): CraftingReagentItem => ({
  kind: 'reagent',
  name: 'Tier-limited reagent',
  realm: 'bodyForging',
  maximumRecipeRealm,
  rarity: 'resplendent',
  stacks: 1,
  toxicity: 0,
  effects: [],
  icon: '',
  description: 'Test reagent',
});

describe('canReagentImproveRecipe', () => {
  it('allows a reagent to improve recipes at or below its tier', () => {
    const tierSix = makeReagent('lifeFlourishing');

    expect(canReagentImproveRecipe(tierSix, 'bodyForging')).toBe(true);
    expect(canReagentImproveRecipe(tierSix, 'lifeFlourishing')).toBe(true);
  });

  it('does not allow a lower tier reagent to improve a higher tier recipe', () => {
    expect(canReagentImproveRecipe(makeReagent('bodyForging'), 'meridianOpening')).toBe(false);
  });

  it('does not allow tier-limited reagents on mundane recipes', () => {
    const tierOne = makeReagent('bodyForging');

    expect(canReagentImproveRecipe(tierOne, 'mundane')).toBe(false);
  });

  it('uses Body Forging for the realm-agnostic recipe tier', () => {
    const tierOne = makeReagent('bodyForging');

    expect(canReagentImproveRecipe(tierOne, 'any')).toBe(true);
  });

  it('leaves reagents without a tier limit unrestricted', () => {
    expect(canReagentImproveRecipe(makeReagent(undefined), 'soulAscension')).toBe(true);
  });
});
