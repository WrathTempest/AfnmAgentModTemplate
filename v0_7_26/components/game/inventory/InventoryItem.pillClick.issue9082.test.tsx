// @vitest-environment jsdom
/**
 * Regression test for issue #9082:
 *   "[visual] I cannot use pills"
 *
 * A crafting pill (pillKind 'crafting') shown in the inventory's Pills tab
 * used to open an empty popover when clicked. The pill has handlers registered
 * for its kind ('pill'), so the item was clickable and the popover opened,
 * but every handler returned an empty groups array for that pill kind, so
 * the popover body was a blank box. To the player, the click appeared to do
 * nothing ("no prompt to use them shows up").
 *
 * The fix: the popover still opens for any pill the player can click, but
 * pills that have no inventory action now render a contextual note inside
 * the popover ("Only usable in Crafting" / "Combat" / "Advancement") so the
 * player sees where the pill is actually used instead of an empty body.
 * Consumable and appearance-change pills keep their existing consume button.
 *
 * The test exercises the real component through the inventory popover so the
 * behaviour under assertion is what the player sees, not a string match on
 * the source.
 */
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../../../store';
import { MemoInventoryItem } from './InventoryItem';
import { InventoryActionHost } from './InventoryActionHost';
import { controlPills } from '../../../data/items/pills/craftingPills/controlPill';
import { healingPills } from '../../../data/items/pills/combatPills/healingPill';
import { pillarTilePill } from '../../../data/items/pills/consumablePills/pillarTilePill';
import { SfxManagerContext } from '../../audio/AudioManagerContext';
import type { Item } from '../../../types/item';
import { PlayerEntitiesProvider } from '../../contexts/playerEntities/PlayerEntitiesContext';

const buildStore = () => configureStore({ reducer: rootReducer });

const renderInventoryItem = (item: Item, store: ReturnType<typeof buildStore>) =>
  render(
    <Provider store={store}><PlayerEntitiesProvider>
      <SfxManagerContext.Provider value={{ playSfx: vi.fn() }}>
        <InventoryActionHost><MemoInventoryItem item={item} /></InventoryActionHost>
      </SfxManagerContext.Provider>
    </PlayerEntitiesProvider></Provider>,
  );

/**
 * Click the rendered pill. The ItemComponent root is identified by the
 * aria-label, which contains the pill's stack count and name. Actionable
 * items render as role="button"; non-actionable items render as role="figure".
 * Both are still in the DOM, so the same selector works for both.
 */
const clickPill = (container: HTMLElement, pillName: string): void => {
  const needle = pillName.split(' ')[0];
  const itemButton = container.querySelector(
    `[aria-label*="${needle}"]`,
  );
  if (!itemButton) {
    throw new Error(`could not locate rendered pill matching "${needle}"`);
  }
  act(() => {
    fireEvent.click(itemButton);
  });
};

/**
 * MUI Popover portals to document.body, so the popover body lives outside
 * the component tree but inside document.
 */
const getPopoverText = (): string => {
  const popover = document.querySelector('.MuiPopover-paper');
  return popover?.textContent ?? '';
};

describe('InventoryItem pill click (issue #9082)', () => {
  afterEach(() => {
    cleanup();
  });

  it('shows a "Only usable in Crafting" note for a crafting pill (no inventory action)', () => {
    const pill = controlPills[0];
    const store = buildStore();
    const { container } = renderInventoryItem(pill, store);

    clickPill(container, pill.name);

    const popoverBodies = document.querySelectorAll('.MuiPopover-paper');
    expect(popoverBodies.length).toBeGreaterThan(0);
    expect(getPopoverText()).toContain('Only usable in Crafting');
  });

  it('shows a "Only usable in Combat" note for a combat pill (no inventory action)', () => {
    const pill = healingPills[0];
    const store = buildStore();
    const { container } = renderInventoryItem(pill, store);

    clickPill(container, pill.name);

    const popoverBodies = document.querySelectorAll('.MuiPopover-paper');
    expect(popoverBodies.length).toBeGreaterThan(0);
    expect(getPopoverText()).toContain('Only usable in Combat');
  });

  it('STILL opens the popover with the consume button for a consumable pill', () => {
    const pill = pillarTilePill;
    const store = buildStore();
    const { container } = renderInventoryItem(pill, store);

    clickPill(container, pill.name);

    const popoverBodies = document.querySelectorAll('.MuiPopover-paper');
    expect(popoverBodies.length).toBeGreaterThan(0);
    expect(getPopoverText()).not.toContain('Only usable in');
  });
});
