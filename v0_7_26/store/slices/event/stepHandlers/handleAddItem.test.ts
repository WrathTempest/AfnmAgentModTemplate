import { describe, it, expect } from 'vitest';
import type { RootState } from '../../..';
import type { AddItemStep } from '../../../../types/event';
import { handleAddItem } from './handleAddItem';
import { martyredZealTalisman } from '../../../../data/items/talisman/martyredZealTalisman';

/**
 * Regression test for issue #7647 (exploration items no longer show
 * quality tier on acquisition).
 *
 * Before the sublime-crafting rework, gaining a dropped event item showed
 * its quality tier in the "You gain ..." pop-up. After the rework, the
 * pop-up shows the item without its harmony augment (and therefore
 * without the gold stars / "Quality Tier +N" label that
 * ItemHeaderComponent renders from `item.harmonyAugment?.quality`). The
 * inventory tooltip still reads the resolved augment correctly because
 * doAddItem writes the resolved item into the inventory.
 *
 * The root cause is that handleAddItem pushes the raw `itemToAdd` (which
 * still carries `dropQuality` and no `harmonyAugment`) into textHistory,
 * while doAddItem stores the resolved variant. The event reward
 * animation renders straight from textHistory, so it never sees the
 * resolved augment and the quality tier is dropped on the floor.
 *
 * The fix is to resolve the harmony augment once at the source and push
 * the resolved item to textHistory, so the display and the inventory
 * agree. This test asserts the resolution before/after that change.
 */

const makeState = (): RootState =>
  ({
    player: { player: { knownTechniques: [] } },
    inventory: { items: [], storage: [], recipes: [], money: 0, favour: 0, favoritedItems: [] },
    gameData: {},
    gameEvent: { textHistory: [] },
  }) as unknown as RootState;

describe('handleAddItem - quality tier on event acquisition (issue #7647)', () => {
  it('resolves dropQuality into a harmonyAugment on the item pushed to textHistory', () => {
    const state = makeState();

    const step: AddItemStep = {
      kind: 'addItem',
      amount: '1',
      item: { name: martyredZealTalisman.name, dropQuality: 4 },
    };

    handleAddItem(state, step, {});

    // Sanity: the item should be pushed to textHistory for the event
    // reward animation to render.
    expect(state.gameEvent.textHistory).toHaveLength(1);
    const entry = state.gameEvent.textHistory[0];
    expect(entry.items).toBeDefined();
    expect(entry.items).toHaveLength(1);

    const pushedItem = entry.items![0];

    // Bug repro: the pushed item must carry a resolved harmonyAugment so
    // ItemHeaderComponent renders the gold stars + "Quality Tier +N"
    // label and getFullItem applies the harmony's stat block. Without
    // the fix the augment is undefined and the display reverts to the
    // base item.
    expect(pushedItem.harmonyAugment).toBeDefined();
    expect(pushedItem.harmonyAugment?.quality).toBe(4);
    expect(martyredZealTalisman.dropHarmonies).toContain(pushedItem.harmonyAugment!.type);

    // dropQuality is transient input on the desc: it should be consumed
    // by resolution, not carried into textHistory alongside the augment.
    expect(pushedItem.dropQuality).toBeUndefined();
  });

  it('agrees with the augment stored on the inventory item after the add', () => {
    // The event display and the inventory must show the same harmony. If
    // handleAddItem rolled separately for the two paths the user would
    // see one harmony in the pop-up and another in their inventory,
    // matching the discrepancy the reporter flagged in the screenshots.
    const state = makeState();

    const step: AddItemStep = {
      kind: 'addItem',
      amount: '1',
      item: { name: martyredZealTalisman.name, dropQuality: 5 },
    };

    handleAddItem(state, step, {});

    const pushedItem = state.gameEvent.textHistory[0].items![0];
    const storedItem = state.inventory.items.find((e) => e.name === martyredZealTalisman.name);

    expect(storedItem).toBeDefined();
    expect(storedItem!.harmonyAugment).toBeDefined();
    expect(pushedItem.harmonyAugment).toEqual(storedItem!.harmonyAugment);
  });

  it('keeps an explicit harmonyAugment on the pushed item (no re-roll)', () => {
    // If the step already carries a harmonyAugment, handleAddItem must
    // honour it on the textHistory push. The harmony type and quality
    // should pass through untouched.
    const state = makeState();

    const step: AddItemStep = {
      kind: 'addItem',
      amount: '1',
      item: {
        name: martyredZealTalisman.name,
        harmonyAugment: { type: 'forge', quality: 3 },
      },
    };

    handleAddItem(state, step, {});

    const pushedItem = state.gameEvent.textHistory[0].items![0];
    expect(pushedItem.harmonyAugment).toEqual({ type: 'forge', quality: 3 });
  });
});
