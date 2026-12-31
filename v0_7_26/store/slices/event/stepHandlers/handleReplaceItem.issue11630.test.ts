/**
 * Regression test for issue #11630: favourite must survive a replaceItem upgrade.
 * True Bifang Flame steps and Twin Vow school swaps use replaceItem; the old
 * handler never touched inventory.favoritedItems.
 */

import { describe, expect, it } from 'vitest';
import type { RootState } from '../../..';
import type { ReplaceItemStep } from '../../../../types/event';
import {
  trueBifangFlameFitful,
  trueBifangFlameSteady,
} from '../../../../data/items/flames/trueBifangFlame';
import { handleReplaceItem } from './handleReplaceItem';
import { getItemKey } from '../../../../util/itemMatching';

const makeState = (): RootState =>
  ({
    inventory: { items: [], storage: [], recipes: [], money: 0, favour: 0, favoritedItems: [] },
    player: {
      player: {
        clothing: undefined,
        cauldron: undefined,
        flame: undefined,
        mount: undefined,
        artefacts: [],
        talismans: [],
      },
    },
    gameEvent: { textHistory: [] },
  }) as unknown as RootState;

describe('handleReplaceItem preserves favourite across upgrade (issue #11630)', () => {
  it('transfers the favourite key from the old item to the upgraded inventory item', () => {
    const state = makeState();
    const oldKey = getItemKey({ name: trueBifangFlameFitful.name, stacks: 1 });
    const newKey = getItemKey({ name: trueBifangFlameSteady.name, stacks: 1 });
    state.inventory.items.push({ name: trueBifangFlameFitful.name, stacks: 1 });
    state.inventory.favoritedItems = [oldKey];

    handleReplaceItem(state, {
      kind: 'replaceItem',
      source: { name: trueBifangFlameFitful.name },
      target: { name: trueBifangFlameSteady.name },
    });

    expect(state.inventory.favoritedItems).toEqual([newKey]);
  });

  it('transfers the favourite key from the old item to the upgraded storage item', () => {
    const state = makeState();
    const oldKey = getItemKey({ name: trueBifangFlameFitful.name, stacks: 1 });
    const newKey = getItemKey({ name: trueBifangFlameSteady.name, stacks: 1 });
    state.inventory.storage.push({ name: trueBifangFlameFitful.name, stacks: 1 });
    state.inventory.favoritedItems = [oldKey];

    handleReplaceItem(state, {
      kind: 'replaceItem',
      source: { name: trueBifangFlameFitful.name },
      target: { name: trueBifangFlameSteady.name },
    });

    expect(state.inventory.favoritedItems).toEqual([newKey]);
  });

  it('transfers the favourite key when the upgraded item is the equipped flame', () => {
    const state = makeState();
    const oldKey = getItemKey({ name: trueBifangFlameFitful.name, stacks: 1 });
    const newKey = getItemKey({ name: trueBifangFlameSteady.name, stacks: 1 });
    state.player.player.flame = { name: trueBifangFlameFitful.name, stacks: 1 };
    state.inventory.favoritedItems = [oldKey];

    handleReplaceItem(state, {
      kind: 'replaceItem',
      source: { name: trueBifangFlameFitful.name },
      target: { name: trueBifangFlameSteady.name },
    });

    expect(state.inventory.favoritedItems).toEqual([newKey]);
    expect(state.player.player.flame?.name).toBe(trueBifangFlameSteady.name);
  });

  it('does not add a new favourite key when the old item was not favourited', () => {
    const state = makeState();
    const oldKey = getItemKey({ name: trueBifangFlameFitful.name, stacks: 1 });
    const newKey = getItemKey({ name: trueBifangFlameSteady.name, stacks: 1 });
    state.inventory.items.push({ name: trueBifangFlameFitful.name, stacks: 1 });
    state.inventory.favoritedItems = ['some-other-key'];

    handleReplaceItem(state, {
      kind: 'replaceItem',
      source: { name: trueBifangFlameFitful.name },
      target: { name: trueBifangFlameSteady.name },
    });

    expect(state.inventory.favoritedItems).not.toContain(oldKey);
    expect(state.inventory.favoritedItems).not.toContain(newKey);
  });

  it('does not double-book when both the old and new keys were already favourited', () => {
    const state = makeState();
    const oldKey = getItemKey({ name: trueBifangFlameFitful.name, stacks: 1 });
    const newKey = getItemKey({ name: trueBifangFlameSteady.name, stacks: 1 });
    state.inventory.items.push({ name: trueBifangFlameFitful.name, stacks: 1 });
    state.inventory.favoritedItems = [oldKey, newKey];

    handleReplaceItem(state, {
      kind: 'replaceItem',
      source: { name: trueBifangFlameFitful.name },
      target: { name: trueBifangFlameSteady.name },
    });

    expect(state.inventory.favoritedItems).toEqual([newKey]);
  });
});