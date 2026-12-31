import { describe, expect, it } from 'vitest';
import {
  shouldDisableCraftingQuickAccessItem,
  type CraftingQuickAccessDisableContext,
} from './shouldDisableCraftingQuickAccessItem';
import type { CraftingPillItem, CraftingReagentItem } from '../types/item';

const makePill = (overrides: Partial<CraftingPillItem> = {}): CraftingPillItem =>
  ({
    name: 'Test Pill',
    kind: 'pill',
    pillKind: 'crafting',
    realm: 'bodyForging',
    rarity: 'resplendent',
    stacks: 1,
    toxicity: 0,
    effects: [],
    icon: '',
    description: '',
    displayName: 'Test Pill',
    ...overrides,
  }) as unknown as CraftingPillItem;

const makeReagent = (overrides: Partial<CraftingReagentItem> = {}): CraftingReagentItem =>
  ({
    name: 'Test Reagent',
    kind: 'reagent',
    realm: 'bodyForging',
    rarity: 'resplendent',
    stacks: 1,
    toxicity: 0,
    effects: [],
    icon: '',
    description: '',
    displayName: 'Test Reagent',
    ...overrides,
  }) as unknown as CraftingReagentItem;

const baseContext: CraftingQuickAccessDisableContext = {
  fullItem: makePill(),
  consumedPills: 0,
  pillsPerRound: 2,
  currentToxicity: 0,
  maxToxicity: 100,
  playerRealm: 'bodyForging',
  resistancePercent: 0,
  step: 0,
};

describe('shouldDisableCraftingQuickAccessItem', () => {
  it('disables items with no inventory stacks', () => {
    expect(
      shouldDisableCraftingQuickAccessItem({
        ...baseContext,
        fullItem: makePill({ stacks: 0 }),
      }),
    ).toBe(true);
  });

  it('disables items when the per-round item cap has been reached', () => {
    expect(
      shouldDisableCraftingQuickAccessItem({
        ...baseContext,
        fullItem: makePill({ toxicity: 5 }),
        consumedPills: 2,
        pillsPerRound: 2,
      }),
    ).toBe(true);
  });

  it('disables reagents after the first step', () => {
    expect(
      shouldDisableCraftingQuickAccessItem({
        ...baseContext,
        fullItem: makeReagent({ toxicity: 0 }),
        step: 1,
      }),
    ).toBe(true);
  });

  it('allows a pill within the toxicity budget', () => {
    expect(
      shouldDisableCraftingQuickAccessItem({
        ...baseContext,
        fullItem: makePill({ toxicity: 5 }),
        currentToxicity: 0,
        maxToxicity: 10,
      }),
    ).toBe(false);
  });

  it('disables a pill whose toxicity would exceed the ceiling', () => {
    expect(
      shouldDisableCraftingQuickAccessItem({
        ...baseContext,
        fullItem: makePill({ toxicity: 15 }),
        currentToxicity: 0,
        maxToxicity: 10,
      }),
    ).toBe(true);
  });

  it('disables a pill pushed over by current toxicity', () => {
    expect(
      shouldDisableCraftingQuickAccessItem({
        ...baseContext,
        fullItem: makePill({ toxicity: 5 }),
        currentToxicity: 8,
        maxToxicity: 10,
      }),
    ).toBe(true);
  });

  // Issue #8456: the bug is that the reagent branch bypassed the toxicity
  // gate. The pre-fix control flow dropped into the `disabled = true` block
  // only on step > 0 and never inspected toxicity, so over-toxic reagents
  // stayed clickable. The first test reproduces the exact screenshot
  // (toxicity 17 over a 10 ceiling); the second covers "consumption that
  // would push current toxicity over max from below".
  it('disables a reagent when the player is already past maxToxicity (issue #8456)', () => {
    expect(
      shouldDisableCraftingQuickAccessItem({
        ...baseContext,
        fullItem: makeReagent({ toxicity: 15 }),
        currentToxicity: 17,
        maxToxicity: 10,
      }),
    ).toBe(true);
  });

  it('disables a reagent whose toxicity would push the player over maxToxicity (issue #8456)', () => {
    expect(
      shouldDisableCraftingQuickAccessItem({
        ...baseContext,
        fullItem: makeReagent({ toxicity: 5 }),
        currentToxicity: 8,
        maxToxicity: 10,
      }),
    ).toBe(true);
  });

  it('allows a zero-toxicity reagent on the first step', () => {
    expect(
      shouldDisableCraftingQuickAccessItem({
        ...baseContext,
        fullItem: makeReagent({ toxicity: 0 }),
      }),
    ).toBe(false);
  });

  it('allows a reagent whose toxicity still leaves headroom on step 0', () => {
    expect(
      shouldDisableCraftingQuickAccessItem({
        ...baseContext,
        fullItem: makeReagent({ toxicity: 2 }),
        currentToxicity: 0,
        maxToxicity: 10,
      }),
    ).toBe(false);
  });

  it('disables an abundant reagent above its maximum recipe tier', () => {
    expect(
      shouldDisableCraftingQuickAccessItem({
        ...baseContext,
        fullItem: makeReagent({
          toxicity: 0,
          maximumRecipeRealm: 'bodyForging',
        }),
        recipeRealm: 'meridianOpening',
      }),
    ).toBe(true);
  });
});
