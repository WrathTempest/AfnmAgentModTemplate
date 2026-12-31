/**
 * Tests for issue #8195: "Why can I buy this Crafting Action again from
 *  Pi Lip when it's already marked as Known?".
 *
 * Background:
 *   In the in-event shop dialog (e.g. "Tradings with Pi Lip"), the player can
 *   purchase crafting actions like "Siphon Qi". The ItemComponent overlays a
 *   red "Known" badge on any item the player already possesses, but the BUY
 *   button remained enabled for crafting actions that the player already
 *   knows, so the player could keep re-buying them, paying Spirit Stones
 *   each time for no benefit.
 *
 * Root cause:
 *   ShopComponent.tsx hides already-known items from the buy list, but the
 *   filter only handled `kind === 'recipe'`. Crafting actions use
 *   `kind === 'action'` and so bypassed the filter entirely.
 *
 *   This test pins the pure filter helper that ShopComponent now uses, so the
 *   fix cannot silently regress to "recipes only".
 */

import { describe, it, expect } from 'vitest';
import type { Item } from '../../types/item';
import { filterKnownShopItems } from './filterKnownShopItems';

const makeAction = (name: string, stacks = 1): Item =>
  ({
    kind: 'action',
    name,
    technique: name,
    displayName: name,
    description: '',
    icon: '',
    stacks,
    rarity: 'mundane',
    realm: 'bodyForging',
  }) as Item;

const makeRecipe = (name: string, stacks = 1): Item =>
  ({
    kind: 'recipe',
    name,
    baseItem: {} as Item,
    perfectItem: {} as Item,
    displayName: name,
    description: '',
    icon: '',
    stacks,
    rarity: 'mundane',
    realm: 'bodyForging',
  }) as Item;

describe('ShopComponent.filterKnownShopItems (issue #8195)', () => {
  it('hides a crafting action the player already knows (regression for #8195)', () => {
    const siphonQi = makeAction('Siphon Qi');
    const stock = [{ item: siphonQi, reputation: 0, valueModifier: 1 }];

    const filtered = filterKnownShopItems(
      stock,
      'buy',
      'bodyForging',
      new Set(),
      new Set(['Siphon Qi']),
      new Set(),
      new Set(),
    );

    expect(filtered).toHaveLength(0);
  });

  it('keeps a crafting action the player does NOT yet know', () => {
    const siphonQi = makeAction('Siphon Qi');
    const stock = [{ item: siphonQi, reputation: 0, valueModifier: 1 }];

    const filtered = filterKnownShopItems(
      stock,
      'buy',
      'bodyForging',
      new Set(),
      new Set(),
      new Set(),
      new Set(),
    );

    expect(filtered).toHaveLength(1);
    expect(filtered[0].item.name).toBe('Siphon Qi');
  });

  it('continues to hide a recipe the player already knows (existing behaviour)', () => {
    const recipe = makeRecipe('Some Recipe');
    const stock = [{ item: recipe, reputation: 0, valueModifier: 1 }];

    const filtered = filterKnownShopItems(
      stock,
      'buy',
      'bodyForging',
      new Set(['Some Recipe']),
      new Set(),
      new Set(),
      new Set(),
    );

    expect(filtered).toHaveLength(0);
  });

  it('does not filter in sell mode, even for known crafting actions', () => {
    const siphonQi = makeAction('Siphon Qi');
    const stock = [{ item: siphonQi, reputation: 0, valueModifier: 1 }];

    const filtered = filterKnownShopItems(
      stock,
      'sell',
      'bodyForging',
      new Set(),
      new Set(['Siphon Qi']),
      new Set(),
      new Set(),
    );

    expect(filtered).toHaveLength(1);
  });

  it('only hides by exact name match, a differently-named action is unaffected', () => {
    const siphonQi = makeAction('Siphon Qi');
    const harmonise = makeAction('Harmonise');
    const stock = [
      { item: siphonQi, reputation: 0, valueModifier: 1 },
      { item: harmonise, reputation: 0, valueModifier: 1 },
    ];

    const filtered = filterKnownShopItems(
      stock,
      'buy',
      'bodyForging',
      new Set(),
      new Set(['Siphon Qi']),
      new Set(),
      new Set(),
    );

    expect(filtered).toHaveLength(1);
    expect(filtered[0].item.name).toBe('Harmonise');
  });
});