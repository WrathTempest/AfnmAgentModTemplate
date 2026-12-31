// @vitest-environment jsdom
import React from 'react';
import type { ComponentProps } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { rootReducer, type RootState } from '../store';
import type { ShopComponent } from '../components/game/ShopComponent';
import { heavenlySwordSect } from '../data/locations/pillarCreation/heavenlySwordSect';
import { taiKongExchangeShop } from '../data/locations/pillarCreation/taiKongExchange';
import { taiKongExpeditionToken } from '../data/items/tokens/taiKongExpeditionToken';
import { ashenSunroot } from '../data/items/material/taiKongHerbs';
import { portalEntrance } from '../data/items/pillarShards/pc/channelling/heavenlySword/portalEntrance';
import { changeCurrentLocation, getUpdatedMarketShopState } from '../store/slices/locationSlice';
import { navigateToMarket } from '../store/slices/screenSlice';
import { craftingActionMasteryFlag, learnedManualFlag, techniqueMasteryFlag } from '../util/flag';
import { taiKongCraftingActions } from '../data/crafting/taiKongActions';
import { MarketScreen } from './MarketScreen';

let shopProps: ComponentProps<typeof ShopComponent>;
vi.mock('../components/game/ShopComponent', () => ({
  ShopComponent: (props: ComponentProps<typeof ShopComponent>) => {
    shopProps = props;
    return <div />;
  },
}));
vi.mock('../components/game/GameDialog', () => ({
  GameDialog: ({
    title,
    children,
    onClose,
  }: {
    title: React.ReactNode;
    children: React.ReactNode;
    onClose?: () => void;
  }) => (
    <div>
      <button onClick={onClose}>Close market</button>
      {title}
      {children}
    </div>
  ),
}));
vi.mock('../components/game/PlayerComponent', () => ({ default: () => null }));
vi.mock('../components/mui/BackgroundImage', () => ({ default: () => null }));
vi.mock('../components/hooks/useDiscordPresence', () => ({ useDiscordPresence: () => {} }));
vi.mock('../components/hooks/useGameFlags', () => ({ useGameFlags: () => ({ flags: {} }) }));
vi.mock('../components/audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));

const setup = (saved?: RootState, marketId: string | undefined = taiKongExchangeShop.id) => {
  const initial = rootReducer(undefined, { type: 'test/init' });
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: saved ?? {
      ...initial,
      calendar: { ...initial.calendar, year: 1100, month: 1 },
      player: {
        ...initial.player,
        player: { ...initial.player.player, realm: 'pillarCreation' },
      },
      inventory: {
        ...initial.inventory,
        money: 1234,
        items: [
          { name: taiKongExpeditionToken.name, stacks: 200 },
          { name: ashenSunroot.name, stacks: 999 },
          { name: portalEntrance.name, stacks: 2 },
        ],
      },
    },
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });
  if (!saved) store.dispatch(changeCurrentLocation(heavenlySwordSect.name));
  store.dispatch(navigateToMarket(marketId));
  const view = render(
    <Provider store={store}>
      <MarketScreen />
    </Provider>,
  );
  return { store, view };
};

afterEach(cleanup);

describe('Tai Kong Exchange market', () => {
  it('is a second market with separate stock and no event or character', () => {
    const exchange = heavenlySwordSect.buildings?.find(
      (building) => building.kind === 'market' && building.id === taiKongExchangeShop.id,
    );
    expect(exchange?.kind).toBe('market');
    const { store, view } = setup();
    const buildings = store.getState().location.locations[heavenlySwordSect.name].buildingState;
    expect(buildings.market.kind).toBe('shop');
    expect(buildings.taiKongExchange.kind).toBe('shop');
    expect(buildings.market).not.toEqual(buildings.taiKongExchange);
    expect(view.getByText('Tai Kong Exchange')).toBeTruthy();
    expect(view.getByRole('tab', { name: 'Buy' })).toBeTruthy();
    expect(view.getByRole('tab', { name: 'Sell' })).toBeTruthy();
    expect(shopProps.moneyName).toBe(taiKongExpeditionToken.name);
    expect(shopProps.money).toBe(200);
    expect(shopProps.items).toHaveLength(8);
    expect(Object.keys(shopProps.tokenCostOverrides ?? {})).toHaveLength(shopProps.items.length);
    expect(store.getState().gameEvent.eventStepStack).toEqual([]);
    expect(store.getState().characters.characterData).toEqual({});
  });

  it('fills a short saved rotation with eligible offers and preserves remaining stacks', () => {
    const { store } = setup();
    const calendar = store.getState().calendar;
    const flags = {
      [learnedManualFlag('Ashen Branding')]: 1,
      [techniqueMasteryFlag('Coalesce')]: 0,
      [craftingActionMasteryFlag(taiKongCraftingActions[0].name)]: 0,
    };
    const updated = getUpdatedMarketShopState(
      taiKongExchangeShop,
      {
        kind: 'shop',
        refreshCountdown: 1,
        rotationMonth: calendar.year * 12 + calendar.month - 1,
        items: [{ name: 'Coalesce', stacks: 1 }, { name: portalEntrance.name, stacks: 3 }],
      },
      calendar,
      'pillarCreation',
      true,
      undefined,
      flags,
    );
    const quantities = new Map(updated.items.map((item) => [item.name, item.stacks]));
    expect(quantities.size).toBe(8);
    expect(updated.rotationOffers).toHaveLength(8);
    expect(quantities.get(portalEntrance.name)).toBe(3);
    for (const name of [
      'Ashen Branding',
      'Coalesce',
      taiKongCraftingActions[0].name,
    ]) {
      expect(updated.items.some((item) => item.name === name)).toBe(false);
    }
  });

  it('replaces an offer learned elsewhere without refilling a sold-out slot', () => {
    const { store } = setup();
    const calendar = store.getState().calendar;
    const previous = {
      kind: 'shop' as const,
      rotationMonth: calendar.year * 12 + calendar.month - 1,
      rotationOffers: ['Coalesce', portalEntrance.name],
      items: [{ name: 'Coalesce', stacks: 1 }],
      refreshCountdown: 1,
    };
    const updated = getUpdatedMarketShopState(
      taiKongExchangeShop,
      previous,
      calendar,
      'pillarCreation',
      true,
      undefined,
      { [techniqueMasteryFlag('Coalesce')]: 0 },
    );
    const names = updated.items.map((item) => item.name);
    expect(new Set(names)).toHaveLength(7);
    expect(names).not.toContain('Coalesce');
    expect(names).not.toContain(portalEntrance.name);
    expect(updated.rotationOffers).toContain(portalEntrance.name);
  });

  it('pays tokens for accepted loot and excludes herbs and the currency itself', () => {
    const { store, view } = setup();
    fireEvent.click(view.getByRole('tab', { name: 'Sell' }));
    expect(shopProps.items.map((entry) => entry.item.name)).toEqual([portalEntrance.name]);
    expect(shopProps.tokenCostOverrides?.[portalEntrance.name]).toBe(5);
    act(() =>
      shopProps.onPurchase(
        shopProps.items.map((entry) => entry.item),
        {},
        10,
      ),
    );
    expect(store.getState().inventory.items).toContainEqual(
      expect.objectContaining({ name: taiKongExpeditionToken.name, stacks: 210 }),
    );
    expect(store.getState().inventory.items).toContainEqual(
      expect.objectContaining({ name: ashenSunroot.name, stacks: 999 }),
    );
    expect(store.getState().inventory.items.some((item) => item.name === portalEntrance.name)).toBe(
      false,
    );
    expect(store.getState().inventory.money).toBe(1234);
  });

  it('spends only tokens and preserves purchases across reopening and forced refresh', () => {
    const { store, view } = setup();
    const standardStock = structuredClone(
      store.getState().location.locations[heavenlySwordSect.name].buildingState.market,
    );
    const chosen = shopProps.items[0].item;
    const cost = shopProps.tokenCostOverrides?.[chosen.name];
    if (cost === undefined) throw new Error('Missing token price');
    act(() => shopProps.onPurchase([{ ...chosen, stacks: 1 }], { [chosen.name]: cost }, cost));
    expect(store.getState().inventory.money).toBe(1234);
    expect(store.getState().inventory.items).toContainEqual(
      expect.objectContaining({ name: taiKongExpeditionToken.name, stacks: 200 - cost }),
    );
    const saved = structuredClone(store.getState());
    expect(saved.location.locations[heavenlySwordSect.name].buildingState.market).toEqual(
      standardStock,
    );
    view.unmount();
    const reloaded = setup(saved);
    expect(shopProps.items.find((entry) => entry.item.name === chosen.name)?.item.stacks ?? 0).toBe(
      chosen.stacks - 1,
    );
    const state =
      reloaded.store.getState().location.locations[heavenlySwordSect.name].buildingState
        .taiKongExchange;
    if (state.kind !== 'shop') throw new Error('Expected market stock');
    expect(
      getUpdatedMarketShopState(taiKongExchangeShop, state, saved.calendar, 'pillarCreation', true),
    ).toEqual(state);
    const nextMonth = { ...saved.calendar, month: 2 };
    expect(
      getUpdatedMarketShopState(taiKongExchangeShop, state, nextMonth, 'pillarCreation', false)
        .items,
    ).not.toEqual(state.items);
  });

  it('keeps the ordinary market using spirit stones and its own stock', () => {
    const { store, view } = setup();
    act(() => store.dispatch(navigateToMarket(undefined)));
    expect(shopProps.moneyName).toBe('Spirit Stones');
    expect(shopProps.money).toBe(1234);
    expect(shopProps.tokenCostOverrides).toBeUndefined();
    expect(view.getByRole('tab', { name: 'Sell' })).toBeTruthy();
    const chosen = shopProps.items[0].item;
    const exchangeStock =
      store.getState().location.locations[heavenlySwordSect.name].buildingState.taiKongExchange;
    act(() => shopProps.onPurchase([{ ...chosen, stacks: 1 }], {}, 10));
    expect(store.getState().inventory.money).toBe(1224);
    expect(
      store.getState().location.locations[heavenlySwordSect.name].buildingState.taiKongExchange,
    ).toEqual(exchangeStock);
  });

  it('keeps the selected exchange while its screen transitions closed', () => {
    const { store, view } = setup();

    fireEvent.click(view.getByRole('button', { name: 'Close market' }));

    expect(store.getState().screen.screen).toBe('location');
    expect(view.getByText('Tai Kong Exchange')).toBeTruthy();
    expect(shopProps.moneyName).toBe(taiKongExpeditionToken.name);
  });

  it('creates missing Exchange stock for an existing save without altering the regular market', () => {
    const { store, view } = setup();
    const saved = structuredClone(store.getState());
    delete saved.location.locations[heavenlySwordSect.name].buildingState.taiKongExchange;
    view.unmount();
    const reloaded = setup(saved);
    expect(shopProps.items.length).toBeGreaterThan(0);
    expect(
      reloaded.store.getState().location.locations[heavenlySwordSect.name].buildingState.market,
    ).toEqual(saved.location.locations[heavenlySwordSect.name].buildingState.market);
  });
});
