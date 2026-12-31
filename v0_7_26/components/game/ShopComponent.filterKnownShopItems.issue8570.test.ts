/**
 * Tests for issue #8570: "既然已经买了，就让他们消失吧". Combat techniques the
 * player already knows still appear in guild shops like the Celadon Flame
 * Alchemy Guild with the red "Known" badge and an enabled Buy button. The
 * buy-side filter in `filterKnownShopItems` was extended in #8195 to cover
 * recipes and crafting actions, but combat techniques (`kind === 'technique'`,
 * `subKind === 'technique'`) were missed, so the player can keep paying for
 * techniques they already own.
 *
 * Root cause:
 *   ShopComponent.tsx hides already-known items from the buy list via
 *   `filterKnownShopItems`. The helper only consulted
 *   `knownRecipeNames` (`state.inventory.recipes`) and
 *   `knownCraftingTechniqueNames` (`state.player.craftingTechniques`).
 *   Combat techniques are stored separately on
 *   `state.player.knownTechniques` (keyed by `name`), so the filter never
 *   saw them and they stayed buyable.
 */

import { describe, it, expect } from 'vitest';
import type { Item } from '../../types/item';
import { filterKnownShopItems } from './filterKnownShopItems';

const makeTechnique = (name: string, stacks = 1): Item =>
  ({
    kind: 'technique',
    subKind: 'technique',
    technique: name,
    name,
    element: 'none',
    displayName: name,
    description: '',
    icon: '',
    stacks,
    rarity: 'mundane',
    realm: 'qiCondensation',
  }) as Item;

describe('ShopComponent.filterKnownShopItems (issue #8570)', () => {
  it('hides a combat technique the player already knows (regression for #8570)', () => {
    const alchemicalBurst = makeTechnique('Alchemical Burst');
    const stock = [{ item: alchemicalBurst, reputation: 0, valueModifier: 1 }];

    const filtered = filterKnownShopItems(
      stock,
      'buy',
      'qiCondensation',
      new Set(),
      new Set(),
      new Set(['Alchemical Burst']),
      new Set(),
    );

    expect(filtered).toHaveLength(0);
  });

  it('keeps a combat technique the player does NOT yet know', () => {
    const alchemicalBurst = makeTechnique('Alchemical Burst');
    const stock = [{ item: alchemicalBurst, reputation: 0, valueModifier: 1 }];

    const filtered = filterKnownShopItems(
      stock,
      'buy',
      'qiCondensation',
      new Set(),
      new Set(),
      new Set(),
      new Set(),
    );

    expect(filtered).toHaveLength(1);
    expect(filtered[0].item.name).toBe('Alchemical Burst');
  });

  it('does not filter combat techniques in sell mode', () => {
    const alchemicalBurst = makeTechnique('Alchemical Burst');
    const stock = [{ item: alchemicalBurst, reputation: 0, valueModifier: 1 }];

    const filtered = filterKnownShopItems(
      stock,
      'sell',
      'qiCondensation',
      new Set(),
      new Set(),
      new Set(['Alchemical Burst']),
      new Set(),
    );

    expect(filtered).toHaveLength(1);
  });
});