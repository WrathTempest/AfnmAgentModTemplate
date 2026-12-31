// @vitest-environment jsdom
// Regression for issue #9575: right-clicking the market Buy button must add
// every stack of the item to the cart (the tooltip advertises this).
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { ShopComponent } from './ShopComponent';
import type { Item } from '../../types/item';
import { buyItemCostMap } from '../../types/item';
import { ControllerProvider } from '../controller/ControllerProvider';
vi.mock('./ControlsComponent', () => ({ ControlsComponent: () => null }));
vi.mock('../hooks/usePlayerCombatEntities', () => ({
  usePlayerCombatEntities: () => ({ getPlayerCombatEntity: () => ({}) }),
}));
vi.mock('../hooks/usePlayerCraftingEntities', () => ({
  usePlayerCraftingEntities: () => ({ getPlayerCraftingEntity: () => ({}) }),
}));

class StubResizeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', StubResizeObserver);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

vi.mock('react-redux', () => ({
  useSelector: (selector: (state: unknown) => unknown) => selector(makeState()),
}));

vi.mock('../hooks/useGameFlags', () => ({
  useGameFlags: () => ({ flags: {}, flagsJSON: '' }),
}));

vi.mock('../audio/usePlaySfx', () => ({
  usePlaySfx: () => vi.fn(),
}));

vi.mock('../tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('../tooltip/GameTooltipBox', () => ({
  GameTooltipBox: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('../../util/createPlayerCombatEntity', () => ({
  createPlayerCombatEntity: () => ({}),
}));

vi.mock('../../util/createPlayerCraftingEntity', () => ({
  createPlayerCraftingEntity: () => ({}),
}));

// Render the virtuoso groups inline: jsdom has no layout so the real
// virtualised list never paints rows, and the Buy button needs to be in the DOM.
vi.mock('../mui/GestureGroupedVirtuoso', () => ({
  default: ({
    groupContent,
    itemContent,
    groupCounts,
  }: {
    groupContent: (groupIndex: number) => React.ReactNode;
    itemContent: (index: number, groupIndex: number) => React.ReactNode;
    groupCounts: number[];
  }) => (
    <>
      {groupCounts.map((count, groupIndex) => (
        <div key={`group-${groupIndex}`}>
          {groupContent(groupIndex)}
          {Array.from({ length: count }).map((_, rowIndex) => (
            <div key={`row-${groupIndex}-${rowIndex}`}>{itemContent(rowIndex, groupIndex)}</div>
          ))}
        </div>
      ))}
    </>
  ),
}));

vi.mock('./ItemComponent', () => ({
  default: React.memo(
    ({ item }: { item: Item }) => (
      <div data-testid="item" data-stacks={item.stacks}>
        {item.name}
      </div>
    ),
    (previous, next) => previous.item === next.item,
  ),
}));

const wrapWithTheme = (child: React.ReactNode): React.ReactElement => (
  <ThemeProvider theme={createTheme()}>{child}</ThemeProvider>
);

function makeState(): unknown {
  return {
    player: {
      player: {
        realm: 'qiCondensation',
        reputation: {},
        affinities: {},
        clothing: undefined,
        talismans: [],
        artefacts: [],
        cauldron: undefined,
        flame: undefined,
        mount: undefined,
        storedEquipmentLoadouts: [],
        craftingTechniques: [],
        knownTechniques: [],
        knownManuals: [],
        socialStats: { lifespan: 100 },
      },
    },
    inventory: {
      money: 100000,
      items: [],
      recipes: [],
      favoritedItems: [],
      storage: [],
    },
    calendar: { day: 1 },
    quests: { quests: [] },
    breakthrough: { qiCondensation: {} },
    characterUiPreferences: {
      recipeFilters: { pinnedRecipes: [] },
      pinnedReforgeItems: [],
    },
  };
}

const STACKED_ITEM: Item = {
  kind: 'material',
  name: 'Test Material',
  displayName: 'Test Material',
  description: '',
  icon: '',
  stacks: 10,
  rarity: 'mundane',
  realm: 'qiCondensation',
  valueTier: 1,
} as Item;

describe('ShopComponent right-click buy all (issue #9575)', () => {
  it.each([
    { money: 11, bought: 10 },
    { money: 6, bought: 5 },
  ])(
    'moves all affordable stacks on right-click and displays remaining stock with $money stones',
    async ({ money, bought }) => {
      let capturedPurchase: { items: Item[]; total: number } | undefined;
      const singleStockItem = {
        ...STACKED_ITEM,
        name: 'Single Test Material',
        displayName: 'Single Test Material',
        stacks: 1,
      };
      const { container } = render(
        wrapWithTheme(
          <ShopComponent
            items={[
              { item: STACKED_ITEM, reputation: 0, valueModifier: 1 },
              { item: singleStockItem, reputation: 0, valueModifier: 1 },
            ]}
            valueMap={buyItemCostMap}
            money={money}
            tokenCostOverrides={{ 'Test Material': 1, 'Single Test Material': 1 }}
            moneyName="Spirit Stones"
            moneyIcon={<span />}
            mode="buy"
            moneyAction="Buy"
            costMultiplier={1}
            charisma={0}
            onPurchase={(items, _costs, total) => {
              capturedPurchase = { items, total };
            }}
            refreshMonths={-1}
            reputation={0}
            reputationGroup=""
          />,
        ),
      );

      const findBuyButton = (itemName: string): HTMLButtonElement | undefined => {
        const item = Array.from(container.querySelectorAll('[data-testid="item"]')).find(
          (entry) => entry.textContent === itemName,
        );
        let ancestor = item?.parentElement;
        while (ancestor) {
          const buttons = ancestor.querySelectorAll('button');
          if (buttons.length === 1) return buttons[0];
          ancestor = ancestor.parentElement;
        }
        return undefined;
      };

      const singleStockBuyButton = findBuyButton('Single Test Material');
      expect(singleStockBuyButton).toBeDefined();
      expect(singleStockBuyButton?.hasAttribute('disabled')).toBe(false);

      act(() => {
        fireEvent.contextMenu(singleStockBuyButton!);
      });

      const stackedBuyButton = findBuyButton('Test Material');
      expect(stackedBuyButton).toBeDefined();

      act(() => {
        fireEvent.contextMenu(stackedBuyButton!);
      });

      const confirmButton = Array.from(container.querySelectorAll('button')).find((btn) =>
        btn.textContent?.includes('Confirm'),
      );
      expect(confirmButton, 'Confirm Buy button should exist').toBeDefined();
      expect(confirmButton?.hasAttribute('disabled')).toBe(false);

      await waitFor(() => {
        fireEvent.click(confirmButton!);
        expect(capturedPurchase).toBeDefined();
      });

      expect(capturedPurchase?.items).toHaveLength(2);
      expect(capturedPurchase?.items.find((item) => item.name === 'Test Material')?.stacks).toBe(
        bought,
      );
      const remaining = container.querySelector(
        '[data-controller-region="shop-stock"] [data-testid="item"]',
      );
      if (bought === STACKED_ITEM.stacks) expect(remaining).toBeNull();
      else
        expect(remaining?.getAttribute('data-stacks')).toBe(String(STACKED_ITEM.stacks - bought));
      expect(
        capturedPurchase?.items.find((item) => item.name === 'Single Test Material')?.stacks,
      ).toBe(1);
    },
  );
});

describe('ShopComponent controller transaction shortcut (issue #13191)', () => {
  let pressed: number[];
  const originalGamepads = Object.getOwnPropertyDescriptor(navigator, 'getGamepads');

  beforeEach(() => {
    vi.useFakeTimers();
    pressed = [];
    vi.spyOn(document, 'hasFocus').mockReturnValue(true);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 0, 1280, 800),
    );
    vi.spyOn(HTMLElement.prototype, 'getClientRects').mockReturnValue(
      Object.assign([new DOMRect(0, 0, 1280, 800)], {
        item: () => new DOMRect(0, 0, 1280, 800),
      }),
    );
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
      window.setTimeout(() => callback(performance.now()), 16),
    );
    vi.stubGlobal('cancelAnimationFrame', (id: number) => window.clearTimeout(id));
    Object.defineProperty(navigator, 'getGamepads', {
      configurable: true,
      value: () => [
        {
          id: 'Xbox test',
          index: 0,
          connected: true,
          mapping: 'standard',
          axes: [0, 0, 0, 0],
          buttons: Array.from({ length: 17 }, (_, index) => ({ pressed: pressed.includes(index) })),
        },
      ],
    });
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
    if (originalGamepads) Object.defineProperty(navigator, 'getGamepads', originalGamepads);
    else Reflect.deleteProperty(navigator, 'getGamepads');
  });

  async function press(button: number) {
    pressed = [button];
    await act(async () => {
      await vi.advanceTimersByTimeAsync(40);
    });
    pressed = [];
    await act(async () => {
      await vi.advanceTimersByTimeAsync(350);
    });
  }

  it.each([
    { mode: 'buy', moneyAction: 'Buy', region: 'shop-stock' },
    { mode: 'sell', moneyAction: 'Sell', region: 'shop-stock' },
    { mode: 'buy', moneyAction: 'Buy', region: 'shop-cart' },
    { mode: 'sell', moneyAction: 'Sell', region: 'shop-cart' },
  ] satisfies { mode: 'buy' | 'sell'; moneyAction: string; region: string }[])(
    'confirms $mode from $region and clears the cart',
    async ({ mode, moneyAction, region }) => {
      const items = ['First', 'Second', 'Third'].map((name) => ({
        item: {
          ...STACKED_ITEM,
          name,
          displayName: name,
          stacks: name === 'First' ? 2 : name === 'Second' ? 3 : 1,
        },
        reputation: 0,
        valueModifier: 1,
      }));
      const onPurchase = vi.fn();
      const view = render(
        wrapWithTheme(
          <ControllerProvider>
            <ShopComponent
              controllerButtons="triggers"
              items={items}
              valueMap={buyItemCostMap}
              tokenCostOverrides={{ First: 7, Second: 11, Third: 13 }}
              money={100000}
              moneyName="Favour"
              moneyIcon={<span />}
              mode={mode}
              moneyAction={moneyAction}
              costMultiplier={1}
              charisma={0}
              onPurchase={onPurchase}
              refreshMonths={-1}
              reputation={0}
              reputationGroup=""
            />
          </ControllerProvider>,
        ),
      );

      // Buy All must keep staging stacks even when the cart already has items.
      await press(12);
      expect(
        view.queryByText(`Confirm ${moneyAction}`, {
          selector: '.controller-hint > span:last-child',
        }),
      ).toBeNull();
      await press(2);
      await press(2);
      expect(
        view.container.querySelectorAll(
          '[data-controller-region="shop-cart"] [data-controller-item]',
        ),
      ).toHaveLength(2);
      expect(onPurchase).not.toHaveBeenCalled();
      expect(
        view.getByText('All stacks', { selector: '.controller-hint > span:last-child' }),
      ).toBeDefined();
      await press(7);
      expect(view.getAllByRole('tab')[1].getAttribute('aria-selected')).toBe('true');
      expect(onPurchase).not.toHaveBeenCalled();

      const target = view.container.querySelector<HTMLElement>(
        `[data-controller-region="${region}"] [data-controller-item]`,
      );
      if (!target) throw new Error(`Missing item in ${region}`);
      act(() => target.focus());
      expect(document.activeElement).toBe(target);
      expect(
        view.getByText(`Confirm ${moneyAction}`, {
          selector: '.controller-hint > span:last-child',
        }),
      ).toBeDefined();

      await press(11);

      expect(onPurchase).toHaveBeenCalledExactlyOnceWith(
        [items[0].item, items[1].item],
        { First: 14, Second: 33 },
        47,
      );
      expect(
        view.container.querySelector('[data-controller-region="shop-cart"] [data-controller-item]'),
      ).toBeNull();
      expect(
        view.getByRole('button', { name: `Confirm ${moneyAction}` }).hasAttribute('disabled'),
      ).toBe(true);
      expect(
        document.activeElement
          ?.closest('[data-controller-region]')
          ?.getAttribute('data-controller-region'),
      ).toBe('shop-stock');
      expect(
        view.queryByText(`Confirm ${moneyAction}`, {
          selector: '.controller-hint > span:last-child',
        }),
      ).toBeNull();
      await press(11);
      expect(onPurchase).toHaveBeenCalledOnce();
    },
  );
});
