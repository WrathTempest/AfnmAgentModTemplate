// @vitest-environment jsdom
/**
 * Regression test for issue #8949:
 *   "Auto-use Item chain becomes so long it can't be edited"
 *
 * On the stance screen's auto-use row, the right-hand controls (loadout
 * name, loadout switcher, "Use auto-use items" toggle, "Edit auto-use
 * items" button) live in `AutoUseRowControls`. With the default cap of 25
 * items, a long chain filled the flex row and pushed those controls past
 * the right edge of the screen. The "Use auto-use items" checkbox was
 * unreachable, so the player could not edit their loadout.
 *
 * The fix wraps the items in a flex container that clips its own
 * overflow, so a long chain is cut off inside the wrapper instead of
 * claiming the whole row and pushing the controls off-screen. There is
 * intentionally no horizontal scrollbar (Lyeeedar's follow-up feedback).
 *
 * jsdom does not run a layout engine, so this test exercises the fix at
 * the DOM level: it renders `AutoUseRow` with 25 items, then walks the
 * DOM to confirm the items share a single width-constrained wrapper that
 * is distinct from the row root, so the controls on the right stay
 * pinned inside the visible row.
 */
import React from 'react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';

import { rootReducer } from '../../../store';
import { AutoUseRow } from './ManageStances';
import type { AutoUseLoadout } from '../../../types/entity';
import { createPlayerCombatEntity } from '../../../util/createPlayerCombatEntity';

const buildStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });

const ITEM_NAME = 'Armament Enhancement Pill';

const makeLoadout = (slotCount: number): AutoUseLoadout => ({
  id: 'loadout-1',
  name: 'Test Loadout',
  slots: Array.from({ length: slotCount }, (_, i) => ({
    item: `${ITEM_NAME} ${i}`,
    maxCount: 1,
  })),
});

/** The root flex row that holds the label, items, and controls. */
const findRowRoot = (container: HTMLElement): HTMLElement => {
  const labelNode = container.querySelector('p, span');
  for (const node of container.querySelectorAll('p, span')) {
    if (node.textContent === 'Auto-use items') {
      let row: HTMLElement | null = node.parentElement;
      while (row && row.parentElement) {
        // The row root has a label on the left and the checkbox on the
        // right; walk up until we find a Box that contains both.
        if (row.contains(container.querySelector('input[type="checkbox"]'))) {
          return row;
        }
        row = row.parentElement;
      }
    }
  }
  throw new Error('AutoUseRow root box not found');
};

/** The 25 34x34 item icons, in DOM order. */
const findItemIcons = (container: HTMLElement): HTMLElement[] => {
  const icons = Array.from(
    container.querySelectorAll(
      '[aria-label*="stack of"], [aria-label*="stacks of"]',
    ),
  ) as HTMLElement[];
  if (icons.length === 0) {
    throw new Error('item icons not found');
  }
  return icons;
};

afterEach(cleanup);

describe('AutoUseRow layout (issue #8949)', () => {
  it('constrains the 25 items inside a single wrapper that is not the row root, so the controls cannot be pushed off-screen', () => {
    const store = buildStore();
    const player = store.getState().player.player;
    const entity = createPlayerCombatEntity(player, store.getState().breakthrough);

    const { container } = render(
      <Provider store={store}>
        <AutoUseRow
          currentLoadout={makeLoadout(25)}
          storedLoadouts={[makeLoadout(25)]}
          autoUseEnabled
          onOpen={() => {}}
          onChangeLoadout={() => {}}
          onToggleAutoUseEnabled={() => {}}
          combatEntity={entity}
        />
      </Provider>,
    );

    const icons = findItemIcons(container);
    expect(icons.length).toBe(25);

    const rowRoot = findRowRoot(container);
    const first = icons[0];
    const last = icons[icons.length - 1];

    // All 25 icons must share a common ancestor that is strictly inside
    // the row. Before the fix, every icon is a sibling of the label
    // (and therefore a direct child of the row root), which is what
    // allows the chain to claim the whole row.
    const pathFromFirst: HTMLElement[] = [];
    let cursor: HTMLElement | null = first;
    while (cursor && rowRoot.contains(cursor) && cursor !== rowRoot) {
      pathFromFirst.push(cursor);
      cursor = cursor.parentElement;
    }
    const sharedAncestor: HTMLElement | undefined = pathFromFirst[pathFromFirst.length - 1];
    if (!sharedAncestor) {
      throw new Error('could not walk up from first icon');
    }
    expect(sharedAncestor.contains(last)).toBe(true);
    expect(sharedAncestor).not.toBe(rowRoot);

    // The shared ancestor must clamp the chain's width so the controls
    // on the right of the row stay in view. Any overflow-* value on the
    // x axis (auto, scroll, hidden) is sufficient: the chain can grow
    // inside the wrapper without claiming more of the row.
    const wrapperStyle = window.getComputedStyle(sharedAncestor);
    const hasOverflowControl =
      wrapperStyle.overflowX === 'auto' ||
      wrapperStyle.overflowX === 'scroll' ||
      wrapperStyle.overflowX === 'hidden' ||
      wrapperStyle.overflow === 'auto' ||
      wrapperStyle.overflow === 'hidden' ||
      wrapperStyle.overflow === 'scroll';
    expect(hasOverflowControl).toBe(true);
  });
});
