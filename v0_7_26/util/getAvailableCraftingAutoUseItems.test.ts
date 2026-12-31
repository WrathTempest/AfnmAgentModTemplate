import { describe, expect, it, vi } from 'vitest';
import type { CraftingBuff } from '../types/craftingBuff';
import type { CraftingEntity, AutoUseItem, RuleCheck } from '../types/entity';
import type { CraftingPillItem, CraftingReagentItem, Item, ItemDesc } from '../types/item';
import type { CraftingTechniqueEffect } from '../types';
import {
  defaultCraftingEntity,
  defaultProgressState,
  defaultRecipeStats,
} from '../components/tooltip/defaultCraftingState';

// getFullItem reads the real item map; mock it so the availability engine resolves
// against controlled test pills/reagents instead of live game data.
const { TEST_ITEMS } = vi.hoisted(() => {
  const createBuffEffect = (name: string, canStack: boolean): CraftingTechniqueEffect =>
    ({
      kind: 'createBuff',
      buff: { name, canStack, stacks: 1, icon: '', effects: [], displayLocation: 'none' },
    }) as unknown as CraftingTechniqueEffect;

  const pill = (
    name: string,
    toxicity: number,
    effects: CraftingTechniqueEffect[] = [],
  ): CraftingPillItem =>
    ({
      name,
      kind: 'pill',
      pillKind: 'crafting',
      realm: 'qiCondensation',
      rarity: 'mundane',
      toxicity,
      effects,
    }) as unknown as CraftingPillItem;

  const reagent = (
    name: string,
    toxicity = 0,
    maximumRecipeRealm?: CraftingReagentItem['maximumRecipeRealm'],
  ): CraftingReagentItem =>
    ({
      name,
      kind: 'reagent',
      realm: 'qiCondensation',
      rarity: 'mundane',
      toxicity,
      effects: [],
      maximumRecipeRealm,
    }) as unknown as CraftingReagentItem;

  const combatPill = (name: string): Item =>
    ({
      name,
      kind: 'pill',
      pillKind: 'combat',
      realm: 'qiCondensation',
      rarity: 'mundane',
      toxicity: 0,
      effects: [],
    }) as unknown as Item;

  const items: Record<string, Item> = {
    'Tox Pill': pill('Tox Pill', 3),
    'Buff Pill': pill('Buff Pill', 1, [createBuffEffect('StackBuff', false)]),
    'Reagent A': reagent('Reagent A'),
    'Abundant Reagent (I)': reagent('Abundant Reagent (I)', 2, 'bodyForging'),
    'Combat Pill': combatPill('Combat Pill'),
  };
  return { TEST_ITEMS: items };
});

vi.mock('./getFullItem', () => ({
  getFullItem: (desc: { name?: string } | undefined): Item | undefined =>
    TEST_ITEMS[desc?.name ?? ''],
}));

import {
  getAvailableCraftingAutoUseItems,
  getCraftingAutoUsePreview,
} from './getAvailableCraftingAutoUseItems';

const makeEntity = (
  stats: Partial<CraftingEntity['stats']>,
  buffs: CraftingBuff[] = [],
): CraftingEntity => ({
  ...defaultCraftingEntity,
  stats: { ...defaultCraftingEntity.stats, ...stats },
  buffs,
});

const makeBuff = (name: string, stacks: number): CraftingBuff =>
  ({
    name,
    canStack: false,
    stacks,
    icon: '',
    stats: undefined,
    effects: [],
    displayLocation: 'none',
  }) as CraftingBuff;

const inv = (entries: [string, number][]): ItemDesc[] =>
  entries.map(([name, stacks]) => ({ name, stacks }) as ItemDesc);

const alwaysUse = (item: string, maxCount?: number): AutoUseItem => ({ item, maxCount });

const conditionSlot = (
  item: string,
  condition: string,
  check: RuleCheck,
  value: number,
): AutoUseItem => ({
  item,
  blocks: [{ conditions: [{ condition, check, value }] }],
  rootOperator: 'AND',
});

const baseContext = {
  consumedPills: 0,
  pillsPerRound: 2,
  availableToxicity: 100,
  getItemToxicity: (item: CraftingPillItem | CraftingReagentItem) => item.toxicity,
};

const entityStats = { pool: 10, maxpool: 10, toxicity: 0, maxtoxicity: 10 };

describe('getAvailableCraftingAutoUseItems', () => {
  it('returns an always-use crafting pill that has stacks and headroom', () => {
    const result = getAvailableCraftingAutoUseItems(
      [alwaysUse('Tox Pill')],
      makeEntity(entityStats),
      defaultRecipeStats,
      defaultProgressState,
      inv([['Tox Pill', 2]]),
      baseContext,
    );
    expect(result).toHaveLength(1);
    expect(result[0].item.name).toBe('Tox Pill');
  });

  it('skips a pill with no inventory stacks', () => {
    const result = getAvailableCraftingAutoUseItems(
      [alwaysUse('Tox Pill')],
      makeEntity(entityStats),
      defaultRecipeStats,
      defaultProgressState,
      inv([['Tox Pill', 0]]),
      baseContext,
    );
    expect(result).toHaveLength(0);
  });

  it('ignores combat pills (only crafting pills and reagents are auto-usable)', () => {
    const result = getAvailableCraftingAutoUseItems(
      [alwaysUse('Combat Pill')],
      makeEntity(entityStats),
      defaultRecipeStats,
      defaultProgressState,
      inv([['Combat Pill', 5]]),
      baseContext,
    );
    expect(result).toHaveLength(0);
  });

  it('skips an abundant reagent when its tier is below the selected recipe realm', () => {
    const result = getAvailableCraftingAutoUseItems(
      [alwaysUse('Abundant Reagent (I)')],
      makeEntity(entityStats),
      defaultRecipeStats,
      defaultProgressState,
      inv([['Abundant Reagent (I)', 1]]),
      { ...baseContext, recipeRealm: 'meridianOpening' },
    );

    expect(result).toHaveLength(0);
  });

  it('respects the condition: only fires when toxicity is above the threshold', () => {
    const slot = conditionSlot('Tox Pill', 'Toxicity', '>', 50);
    const below = getAvailableCraftingAutoUseItems(
      [slot],
      makeEntity({ ...entityStats, toxicity: 3 }),
      defaultRecipeStats,
      defaultProgressState,
      inv([['Tox Pill', 5]]),
      baseContext,
    );
    expect(below).toHaveLength(0);

    const above = getAvailableCraftingAutoUseItems(
      [slot],
      makeEntity({ ...entityStats, toxicity: 6 }),
      defaultRecipeStats,
      defaultProgressState,
      inv([['Tox Pill', 5]]),
      baseContext,
    );
    expect(above).toHaveLength(1);
  });

  it('checks Inventory Stacks against the remaining quantity of the selected item', () => {
    const slot = conditionSlot('Tox Pill', 'Inventory Stacks', '>=', 3);
    const enoughStacks = getAvailableCraftingAutoUseItems(
      [slot],
      makeEntity(entityStats),
      defaultRecipeStats,
      defaultProgressState,
      inv([['Tox Pill', 2], ['Tox Pill', 1]]),
      baseContext,
    );
    expect(enoughStacks).toHaveLength(1);

    const tooFewStacks = getAvailableCraftingAutoUseItems(
      [slot],
      makeEntity(entityStats),
      defaultRecipeStats,
      defaultProgressState,
      inv([['Tox Pill', 2]]),
      baseContext,
    );
    expect(tooFewStacks).toHaveLength(0);
  });

  it('updates Inventory Stacks as earlier slots claim the same item', () => {
    const slots = [
      conditionSlot('Tox Pill', 'Inventory Stacks', '>=', 2),
      conditionSlot('Tox Pill', 'Inventory Stacks', '>=', 2),
    ];
    const result = getAvailableCraftingAutoUseItems(
      slots,
      makeEntity(entityStats),
      defaultRecipeStats,
      defaultProgressState,
      inv([['Tox Pill', 2]]),
      baseContext,
    );
    expect(result).toHaveLength(1);
  });

  it('caps returned slots at the remaining per-round item uses', () => {
    const slots = [alwaysUse('Tox Pill'), alwaysUse('Tox Pill')];
    const oneLeft = getAvailableCraftingAutoUseItems(
      slots,
      makeEntity(entityStats),
      defaultRecipeStats,
      defaultProgressState,
      inv([['Tox Pill', 5]]),
      { ...baseContext, pillsPerRound: 1, consumedPills: 0 },
    );
    expect(oneLeft).toHaveLength(1);

    const noneLeft = getAvailableCraftingAutoUseItems(
      slots,
      makeEntity(entityStats),
      defaultRecipeStats,
      defaultProgressState,
      inv([['Tox Pill', 5]]),
      { ...baseContext, pillsPerRound: 1, consumedPills: 1 },
    );
    expect(noneLeft).toHaveLength(0);
  });

  it('skips items that would exceed the remaining toxicity headroom', () => {
    const overCap = getAvailableCraftingAutoUseItems(
      [alwaysUse('Tox Pill')],
      makeEntity(entityStats),
      defaultRecipeStats,
      defaultProgressState,
      inv([['Tox Pill', 5]]),
      { ...baseContext, availableToxicity: 2 },
    );
    expect(overCap).toHaveLength(0);

    const withinCap = getAvailableCraftingAutoUseItems(
      [alwaysUse('Tox Pill')],
      makeEntity(entityStats),
      defaultRecipeStats,
      defaultProgressState,
      inv([['Tox Pill', 5]]),
      { ...baseContext, availableToxicity: 3 },
    );
    expect(withinCap).toHaveLength(1);
  });

  it('only fires reagents on the first step', () => {
    const laterStep = getAvailableCraftingAutoUseItems(
      [alwaysUse('Reagent A')],
      makeEntity(entityStats),
      defaultRecipeStats,
      { ...defaultProgressState, step: 1 },
      inv([['Reagent A', 5]]),
      baseContext,
    );
    expect(laterStep).toHaveLength(0);

    const firstStep = getAvailableCraftingAutoUseItems(
      [alwaysUse('Reagent A')],
      makeEntity(entityStats),
      defaultRecipeStats,
      { ...defaultProgressState, step: 0 },
      inv([['Reagent A', 5]]),
      baseContext,
    );
    expect(firstStep).toHaveLength(1);
  });

  it('skips an item whose non-stacking buff is already active', () => {
    const result = getAvailableCraftingAutoUseItems(
      [alwaysUse('Buff Pill')],
      makeEntity(entityStats, [makeBuff('StackBuff', 1)]),
      defaultRecipeStats,
      defaultProgressState,
      inv([['Buff Pill', 5]]),
      baseContext,
    );
    expect(result).toHaveLength(0);
  });

  it('respects a per-craft maxCount using cumulative pill tracking', () => {
    const capped = getAvailableCraftingAutoUseItems(
      [alwaysUse('Tox Pill', 1)],
      makeEntity(entityStats),
      defaultRecipeStats,
      { ...defaultProgressState, pillTracking: { 'Tox Pill': 1 } },
      inv([['Tox Pill', 5]]),
      baseContext,
    );
    expect(capped).toHaveLength(0);

    const underCap = getAvailableCraftingAutoUseItems(
      [alwaysUse('Tox Pill', 1)],
      makeEntity(entityStats),
      defaultRecipeStats,
      { ...defaultProgressState, pillTracking: {} },
      inv([['Tox Pill', 5]]),
      baseContext,
    );
    expect(underCap).toHaveLength(1);
  });

  it('fires nothing while the crafting auto-use loadout is switched off', () => {
    const fireWith = (enabled?: boolean) =>
      getAvailableCraftingAutoUseItems(
        [alwaysUse('Tox Pill')],
        makeEntity(entityStats),
        defaultRecipeStats,
        defaultProgressState,
        inv([['Tox Pill', 2]]),
        baseContext,
        enabled,
      );

    expect(fireWith(false)).toHaveLength(0);
    expect(fireWith(true)).toHaveLength(1);
    // Callers that predate the toggle keep firing.
    expect(fireWith()).toHaveLength(1);
  });
});

describe('getCraftingAutoUsePreview', () => {
  it('forecasts nothing while the crafting auto-use loadout is switched off', () => {
    const previewWith = (enabled: boolean) =>
      getCraftingAutoUsePreview(
        [alwaysUse('Tox Pill')],
        makeEntity(entityStats),
        defaultRecipeStats,
        defaultProgressState,
        inv([['Tox Pill', 2]]),
        baseContext,
        enabled,
      );

    expect(previewWith(false)).toHaveLength(0);
    expect(previewWith(true).length).toBeGreaterThan(0);
  });
});
