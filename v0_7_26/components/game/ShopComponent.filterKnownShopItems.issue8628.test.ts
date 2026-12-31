/**
 * Tests for issue #8628: "art still appears even if you bought it".
 *
 * Background:
 *   Condensation arts (kind: 'condensation_art', e.g. "The Distilling Furnace Art")
 *   are still buyable in the market for two related reasons:
 *     1) Once a player has selected an art (stored in
 *        `state.breakthrough.qiCondensation.art`), the art remains visible
 *        and purchasable in shops like the Shen Henda City market, even
 *        though the player has no use for a duplicate. The existing
 *        `filterKnownShopItems` only knew about recipes, crafting actions
 *        and combat techniques (#8195, #8570), so condensation arts slipped
 *        through.
 *     2) Once the player has progressed past
 *        coreFormation the arts keep showing in shops even though the
 *        player can no longer benefit from them. The filter must also drop
 *        condensation arts entirely above coreFormation.
 *
 *   This test pins both behaviours through `filterKnownShopItems` so the fix
 *   cannot silently regress to "show every art, always".
 */

import { describe, it, expect } from 'vitest';
import type { Item } from '../../types/item';
import { filterKnownShopItems } from './filterKnownShopItems';

const makeArt = (name: string, stacks = 1): Item =>
  ({
    kind: 'condensation_art',
    artName: name.replace(/ Art$/, ''),
    name,
    patternBg: '',
    patternOpacity: 0,
    maxDroplets: 18,
    statChange: {},
    displayName: name,
    description: '',
    icon: '',
    stacks,
    rarity: 'resplendent',
    realm: 'qiCondensation',
    hideRealmTier: true,
  }) as Item;

describe('ShopComponent.filterKnownShopItems (issue #8628)', () => {
  it('hides a condensation art the player has already selected (regression for #8628)', () => {
    const distilling = makeArt('The Distilling Furnace Art');
    const stock = [{ item: distilling, reputation: 0, valueModifier: 1 }];

    const filtered = filterKnownShopItems(
      stock,
      'buy',
      'qiCondensation',
      new Set(),
      new Set(),
      new Set(),
      new Set(['The Distilling Furnace Art']),
    );

    expect(filtered).toHaveLength(0);
  });

  it('keeps a condensation art the player has NOT yet selected while still in qiCondensation', () => {
    const distilling = makeArt('The Distilling Furnace Art');
    const stock = [{ item: distilling, reputation: 0, valueModifier: 1 }];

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
    expect(filtered[0].item.name).toBe('The Distilling Furnace Art');
  });

  it('keeps a condensation art the player has NOT yet selected while at coreFormation (still useful)', () => {
    const distilling = makeArt('The Distilling Furnace Art');
    const stock = [{ item: distilling, reputation: 0, valueModifier: 1 }];

    const filtered = filterKnownShopItems(
      stock,
      'buy',
      'coreFormation',
      new Set(),
      new Set(),
      new Set(),
      new Set(),
    );

    expect(filtered).toHaveLength(1);
  });

  it('hides every condensation art once the player is above coreFormation (regression for #8628)', () => {
    const distilling = makeArt('The Distilling Furnace Art');
    const stock = [
      { item: distilling, reputation: 0, valueModifier: 1 },
      { item: makeArt('Eternal Immolation Art'), reputation: 0, valueModifier: 1 },
    ];

    const filtered = filterKnownShopItems(
      stock,
      'buy',
      'pillarCreation',
      new Set(),
      new Set(),
      new Set(),
      new Set(),
    );

    expect(filtered).toHaveLength(0);
  });

  it('hides every condensation art at every realm above coreFormation', () => {
    const stock = [
      { item: makeArt('The Distilling Furnace Art'), reputation: 0, valueModifier: 1 },
    ];

    for (const realm of [
      'pillarCreation',
      'lifeFlourishing',
      'worldShaping',
      'innerGenesis',
      'soulAscension',
    ] as const) {
      const filtered = filterKnownShopItems(
        stock,
        'buy',
        realm,
        new Set(),
        new Set(),
        new Set(),
        new Set(),
      );
      expect(filtered, `realm ${realm} should hide the art`).toHaveLength(0);
    }
  });

  it('does not filter condensation arts in sell mode (none should be shown for sell anyway)', () => {
    const distilling = makeArt('The Distilling Furnace Art');
    const stock = [{ item: distilling, reputation: 0, valueModifier: 1 }];

    const filtered = filterKnownShopItems(
      stock,
      'sell',
      'pillarCreation',
      new Set(),
      new Set(),
      new Set(),
      new Set(['The Distilling Furnace Art']),
    );

    // Sell mode passes items through unchanged (existing behaviour for every kind).
    expect(filtered).toHaveLength(1);
  });

  it('continues to hide recipes, crafting actions, and combat techniques the player knows (no regression)', () => {
    const stock = [
      {
        item: {
          kind: 'recipe',
          name: 'A Recipe',
          baseItem: {} as Item,
          perfectItem: {} as Item,
          stacks: 1,
          rarity: 'mundane',
          realm: 'bodyForging',
        } as Item,
        reputation: 0,
        valueModifier: 1,
      },
      {
        item: {
          kind: 'action',
          name: 'An Action',
          technique: 'An Action',
          stacks: 1,
          rarity: 'mundane',
          realm: 'bodyForging',
        } as Item,
        reputation: 0,
        valueModifier: 1,
      },
      {
        item: {
          kind: 'technique',
          subKind: 'technique',
          name: 'A Technique',
          technique: 'A Technique',
          element: 'none',
          stacks: 1,
          rarity: 'mundane',
          realm: 'bodyForging',
        } as Item,
        reputation: 0,
        valueModifier: 1,
      },
    ];

    const filtered = filterKnownShopItems(
      stock,
      'buy',
      'qiCondensation',
      new Set(['A Recipe']),
      new Set(['An Action']),
      new Set(['A Technique']),
      new Set(),
    );

    expect(filtered).toHaveLength(0);
  });
});
