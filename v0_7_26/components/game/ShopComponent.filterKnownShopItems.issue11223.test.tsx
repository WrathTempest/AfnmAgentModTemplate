// @vitest-environment jsdom
/**
 * Regression for issue #11223: the buy list kept showing condensation arts
 * (e.g. The Distilling Furnace Art) that the player already owned in their
 * bag, so they could keep paying for duplicates.
 */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, within } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { ShopComponent } from './ShopComponent';
import type { Item } from '../../types/item';
import { buyItemCostMap, sellItemCostMap } from '../../types/item';
import { attunementGem, craftingAttunementGem } from '../../data/items/attunementGems';
import { fangToken } from '../../data/items/tokens/fangToken';
import { uncutYuMaiShard } from '../../data/items/tokens/uncutYuMaiShard';
import { getItemKey } from '../../util/itemMatching';
import { getShopItemCost } from './getShopItemCost';
import { techniqueItems } from '../../data/items/technique/techniques';
vi.mock('../hooks/usePlayerCombatEntities', () => ({ usePlayerCombatEntities: () => ({ getPlayerCombatEntity: () => ({}) }) }));
vi.mock('../hooks/usePlayerCraftingEntities', () => ({ usePlayerCraftingEntities: () => ({ getPlayerCraftingEntity: () => ({}) }) }));

const mockState = vi.hoisted(() => ({ current: undefined as unknown }));

vi.mock('react-redux', () => ({
  useSelector: (selector: (state: unknown) => unknown) => selector(mockState.current),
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
            <div key={`row-${groupIndex}-${rowIndex}`} data-testid="shop-row">
              {itemContent(rowIndex, groupIndex)}
            </div>
          ))}
        </div>
      ))}
    </>
  ),
}));

vi.mock('./ItemComponent', () => ({
  default: ({ item }: { item: { name: string } }) => <div data-testid="item">{item.name}</div>,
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
  vi.unstubAllGlobals();
  cleanup();
});

const wrapWithTheme = (child: React.ReactNode): React.ReactElement => (
  <ThemeProvider theme={createTheme()}>{child}</ThemeProvider>
);

function makeState(
  inventoryItems: Array<{ name: string; stacks: number }>,
  selectedArtName: string | undefined = undefined,
  realm: 'qiCondensation' | 'coreFormation' | 'pillarCreation' = 'coreFormation',
  knownTechniques: { name: string }[] = [],
): unknown {
  return {
    player: {
      player: {
        realm,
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
        knownTechniques,
        knownManuals: [],
        socialStats: { lifespan: 100 },
      },
    },
    inventory: {
      money: 100000,
      items: inventoryItems,
      recipes: [],
      favoritedItems: [],
      storage: [],
    },
    calendar: { day: 1 },
    quests: { quests: [] },
    breakthrough: {
      qiCondensation: selectedArtName
        ? { art: { name: selectedArtName, stacks: 1 } }
        : {},
    },
    characterUiPreferences: {
      recipeFilters: { pinnedRecipes: [] },
      pinnedReforgeItems: [],
    },
  };
}

const FURNACE_ART: Item = {
  kind: 'condensation_art',
  name: 'The Distilling Furnace Art',
  artName: 'The Distilling Furnace',
  patternBg: '',
  patternOpacity: 0,
  maxDroplets: 18,
  statChange: {},
  displayName: 'The Distilling Furnace Art',
  description: '',
  icon: '',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
  hideRealmTier: true,
  valueTier: 0,
} as Item;

const renderShopWithState = (
  state: unknown,
  items: Item[],
  mode: 'buy' | 'sell' = 'buy',
  onPurchase: React.ComponentProps<typeof ShopComponent>['onPurchase'] = () => {},
): { container: HTMLElement } => {
  mockState.current = state;
  return render(
    wrapWithTheme(
      <ShopComponent
        items={items.map((item) => ({ item, reputation: 0, valueModifier: 1 }))}
        valueMap={mode === 'buy' ? buyItemCostMap : sellItemCostMap}
        money={mode === 'buy' ? 100000 : -1}
        moneyName="Spirit Stones"
        moneyIcon={<span />}
        mode={mode}
        moneyAction={mode === 'buy' ? 'Buy' : 'Sell'}
        costMultiplier={1}
        charisma={0}
        onPurchase={onPurchase}
        refreshMonths={-1}
        reputation={0}
        reputationGroup=""
      />,
    ),
  );
};

const findRenderedItem = (container: HTMLElement, name: string): HTMLElement | undefined => {
  const items = Array.from(container.querySelectorAll('[data-testid="item"]'));
  return items.find((el) => el.textContent === name) as HTMLElement | undefined;
};

it('omits unsellable tokens from market sell tabs and rows (issue #15808)', () => {
  const material: Item = {
    kind: 'material',
    name: 'Test Material',
    description: '',
    icon: '',
    stacks: 1,
    rarity: 'mundane',
    realm: 'coreFormation',
  };
  const items = [fangToken, material];
  const { container } = renderShopWithState(makeState(items), items, 'sell');

  expect(Array.from(container.querySelectorAll('[role="tab"]'), (tab) => tab.textContent)).toEqual([
    'All',
    'Materials',
  ]);
  const rows = container.querySelectorAll('[data-testid="shop-row"]');
  expect(rows).toHaveLength(1);
  expect(rows[0].textContent).toContain(material.name);
});

it('sells the selected gem variants and stacked uncut jade for spirit stones (issue #16438)', () => {
  const keep: Item = {
    ...attunementGem,
    attunements: [{ technique: 'Advancing Fist', mastery: 'basePower' }],
  };
  const sell: Item = {
    ...attunementGem,
    attunements: [{ technique: 'Profane Barrage', mastery: 'power' }],
  };
  const jade = { ...uncutYuMaiShard.pillarCreation.empowered, stacks: 72 };
  const items = [keep, sell, craftingAttunementGem, jade, fangToken];
  const onPurchase = vi.fn();
  const { container } = renderShopWithState(
    makeState(items, undefined, 'pillarCreation'),
    items,
    'sell',
    onPurchase,
  );
  const shop = within(container);
  const sellButton = (item: Item) => {
    const row = Array.from(container.querySelectorAll<HTMLElement>('[data-controller-key]')).find(
      (el) => el.dataset.controllerKey === `shop-${getItemKey(item)}`,
    );
    if (!row) throw new Error(`Missing sell row for ${item.name}`);
    return within(row).getByRole('button', { name: 'Sell' });
  };

  expect(findRenderedItem(container, fangToken.name)).toBeUndefined();
  expect(shop.getByRole('tab', { name: 'Tokens' })).toBeDefined();
  fireEvent.contextMenu(sellButton(sell));
  fireEvent.contextMenu(sellButton(craftingAttunementGem));
  fireEvent.contextMenu(sellButton(jade));
  expect(sellButton(keep)).toBeDefined();
  fireEvent.click(shop.getByRole('button', { name: 'Confirm Sell' }));

  const sold = [sell, craftingAttunementGem, jade];
  const total = sold.reduce(
    (sum, item) => sum + getShopItemCost(item, sellItemCostMap, 1, 1, 1) * item.stacks,
    0,
  );
  expect(onPurchase).toHaveBeenCalledWith(sold, expect.anything(), total);
});

describe('ShopComponent hides owned condensation arts (issue #11223)', () => {
  it('hides a condensation art the player has in their inventory (regression for #11223)', () => {
    const { container } = renderShopWithState(
      makeState([{ name: 'The Distilling Furnace Art', stacks: 1 }]),
      [FURNACE_ART],
    );

    expect(findRenderedItem(container, 'The Distilling Furnace Art')).toBeUndefined();
  });

  it('still shows a condensation art the player has not yet bought', () => {
    const { container } = renderShopWithState(makeState([]), [FURNACE_ART]);

    expect(findRenderedItem(container, 'The Distilling Furnace Art')).toBeDefined();
  });

  it('still hides the art once it has been selected for the breakthrough slot', () => {
    const { container } = renderShopWithState(
      makeState([], 'The Distilling Furnace Art'),
      [FURNACE_ART],
    );

    expect(findRenderedItem(container, 'The Distilling Furnace Art')).toBeUndefined();
  });
});
it('explains a Tai Kong rotation containing only known techniques (issue #15097)', () => {
  const names = ['Coalesce', 'Settle The Ash'];
  const offers = techniqueItems.filter((item) => names.includes(item.name));
  expect(offers).toHaveLength(2);
  const { container } = renderShopWithState(
    makeState([], undefined, 'pillarCreation', names.map((name) => ({ name }))),
    offers,
  );
  expect(container.textContent).toContain('None of the current teachings are available to learn.');
  expect(container.querySelector('[data-testid="item"]')).toBeNull();
  expect(Array.from(container.querySelectorAll('[role="tab"]'), (tab) => tab.textContent)).toEqual([
    'All',
  ]);
});
