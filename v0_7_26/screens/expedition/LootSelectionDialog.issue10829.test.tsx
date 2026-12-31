// @vitest-environment jsdom
/**
 * Regression test for issue #10829:
 *   "You can put items back but can't re-select them even if you have enough points."
 *
 * The chosen-item click handler used to omit the count argument, so a single
 * click only removed one stack. If the player had selected N > 1 stacks of an
 * item, putting it back left N - 1 stacks in selectedItems. Because
 * `canPlayerSelect` gates on `!isSelected`, the source tile stayed disabled
 * even though the player had refunded enough points to re-pick it.
 *
 * The fix passes `item.count` so one click on a chosen item returns every
 * stack of that variant. The test asserts the source tile becomes selectable
 * again after a single put-back click on a multi-stack selection.
 */
import React, { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer, type RootState } from '../../store';
import { LootSelectionDialog } from './LootSelectionDialog';
import { PlayerEntitiesProvider } from '../../components/contexts/playerEntities/PlayerEntitiesContext';

vi.mock('../../components/game/GameDialog', () => ({
  GameDialog: ({ children }: { children: React.ReactNode }) =>
    createElement('div', null, children),
}));

vi.mock('../../components/mui/GameButton', () => ({
  GameButton: ({
    children,
    onClick,
    disabled,
  }: {
    children?: React.ReactNode;
    onClick?: (event: React.MouseEvent<HTMLElement>) => void;
    disabled?: boolean;
  }) =>
    createElement('button', { type: 'button', disabled: disabled ?? false, onClick }, children),
}));

vi.mock('../../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) =>
    createElement(React.Fragment, null, children),
}));

vi.mock('../../components/tooltip/ItemTooltip', () => ({
  ItemTooltip: () => null,
}));

vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../../util/createPlayerCombatEntity', () => ({
  createPlayerCombatEntity: () => ({}),
 createPlayerCombatTooltipEntity: () => ({})}));

vi.mock('../../util/createPlayerCraftingEntity', () => ({
  createPlayerCraftingEntity: () => ({}),
}));

vi.mock('../../data/items/items', () => ({
  items: [
    {
      name: 'fake_loot_item',
      icon: '',
      rarity: 'empowered',
      kind: 'material',
    },
  ],
  itemMap: {
    fake_loot_item: {
      name: 'fake_loot_item',
      icon: '',
      rarity: 'empowered',
      kind: 'material',
    },
  },
}));

const makeStore = () => {
  const preloadedState = {
    player: {
      player: { forename: 'Test', surname: 'Player', realm: 'qiCondensation' },
    },
    breakthrough: {},
  } as unknown as RootState;
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
};

const availableItems = [{ item: { name: 'fake_loot_item' }, count: 4 }];
const teamPoints = { playerPoints: 5, npcPoints: [] };

const findSourceTile = (container: HTMLElement): HTMLElement | null => {
  const candidates = container.querySelectorAll<HTMLImageElement>('img[alt="fake_loot_item"]');
  for (const img of candidates) {
    const overlay = img.parentElement?.querySelector('p');
    if (overlay && /\d+\/\d+/.test(overlay.textContent ?? '')) {
      return img.parentElement;
    }
  }
  return null;
};

const findChosenTile = (container: HTMLElement): HTMLElement | null => {
  const candidates = container.querySelectorAll<HTMLImageElement>('img[alt="fake_loot_item"]');
  for (const img of candidates) {
    if (img.parentElement && window.getComputedStyle(img).cursor === 'pointer') {
      return img;
    }
  }
  return null;
};

const getComputedCursor = (el: HTMLElement): string => window.getComputedStyle(el).cursor;
const getComputedOpacity = (el: HTMLElement): string => window.getComputedStyle(el).opacity;

beforeEach(() => {
  // jsdom does not implement matchMedia.
  if (!window.matchMedia) {
    window.matchMedia = () =>
      ({
        matches: false,
        media: '',
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
        onchange: null,
      }) as unknown as MediaQueryList;
  }
});

afterEach(cleanup);

describe('LootSelectionDialog (issue #10829)', () => {
  it('allows a single free claim from a stack and refunds zero points when returned', () => {
    const { container, getByText } = render(
      <Provider store={makeStore()}><PlayerEntitiesProvider>
        <LootSelectionDialog availableItems={availableItems} teamPoints={{ ...teamPoints, playerPoints: 0 }}
          failedExpedition={false} onConfirm={vi.fn()} />
      </PlayerEntitiesProvider></Provider>,
    );
    const source = findSourceTile(container);
    if (!source) throw new Error('Missing loot stack');
    fireEvent.click(source);
    const confirm = Array.from(container.querySelectorAll('button')).find((button) => button.textContent?.trim() === 'Confirm');
    if (!confirm) throw new Error('Missing stack confirmation');
    expect(confirm.disabled).toBe(false);
    fireEvent.click(confirm);
    const chosen = findChosenTile(container);
    if (!chosen) throw new Error('Missing chosen item');
    fireEvent.click(chosen);
    expect(getByText('Your Share: 0p')).toBeTruthy();
    expect(getComputedCursor(source)).toBe('pointer');
  });

  it('lets the player re-select a multi-stack item after a single put-back click', () => {
    const { container } = render(
      <Provider store={makeStore()}><PlayerEntitiesProvider>
        <LootSelectionDialog
          availableItems={availableItems}
          teamPoints={teamPoints}
          failedExpedition={false}
          onConfirm={vi.fn()}
        />
      </PlayerEntitiesProvider></Provider>,
    );

    const sourceTile = findSourceTile(container);
    expect(sourceTile, 'expected source tile to render').not.toBeNull();
    expect(getComputedCursor(sourceTile as HTMLElement)).toBe('pointer');
    expect(getComputedOpacity(sourceTile as HTMLElement)).toBe('1');

    act(() => {
      (sourceTile as HTMLElement).click();
    });

    const confirmButtons = Array.from(
      container.querySelectorAll<HTMLButtonElement>('button'),
    ).filter((b) => (b.textContent ?? '').trim() === 'Confirm');
    const stackConfirm = confirmButtons[0];
    expect(stackConfirm, 'expected stack-select confirm button').toBeDefined();
    expect(stackConfirm?.disabled).toBe(false);

    act(() => {
      fireEvent.click(stackConfirm);
    });

    const sourceAfterSelect = findSourceTile(container);
    expect(sourceAfterSelect).not.toBeNull();
    expect(getComputedCursor(sourceAfterSelect as HTMLElement)).toBe('not-allowed');
    expect(getComputedOpacity(sourceAfterSelect as HTMLElement)).toBe('0.6');

    const chosenTile = findChosenTile(container);
    expect(chosenTile, 'expected chosen-item image').not.toBeNull();

    act(() => {
      (chosenTile as HTMLElement).click();
    });

    const sourceAfterPutBack = findSourceTile(container);
    expect(sourceAfterPutBack).not.toBeNull();
    expect(getComputedCursor(sourceAfterPutBack as HTMLElement)).toBe('pointer');
    expect(getComputedOpacity(sourceAfterPutBack as HTMLElement)).toBe('1');
  });
});
