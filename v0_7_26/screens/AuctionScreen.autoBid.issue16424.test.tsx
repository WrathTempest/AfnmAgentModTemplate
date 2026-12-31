// @vitest-environment jsdom
import React from 'react';
import { configureStore } from '@reduxjs/toolkit';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { auctionElderHao } from '../data/auction/characters/auctionElderHao';
import { carefulInvestmentResource } from '../data/auction/auctionResources';
import { rootReducer } from '../store';
import { AuctionScreen } from './AuctionScreen';

vi.mock('../components/audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../components/hooks/useDiscordPresence', () => ({ useDiscordPresence: () => {} }));
vi.mock('../components/hooks/useGameFlags', () => ({ useGameFlags: () => ({ flags: {} }) }));
vi.mock('../components/mui/BackgroundImage', () => ({ default: () => null }));
vi.mock('../components/game/PlayerComponent', () => ({ default: () => null }));
vi.mock('../components/game/AuctionAbilityComponent', () => ({
  AuctionAbilityComponent: () => null,
}));
vi.mock('../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: React.PropsWithChildren) => children,
}));
vi.mock('../util/hasRegisteredCss', () => ({ registerAnimationProperties: () => {} }));
vi.mock('./auction/CharacterComponent', () => ({ CharacterComponent: () => null }));
vi.mock('./auction/AuctionPlayerComponent', () => ({ AuctionPlayerComponent: () => null }));
vi.mock('./auction/LastBidderIndicator', () => ({ LastBidderIndicator: () => null }));
vi.mock('./auction/CurrentItemDisplay', () => ({ CurrentItemDisplay: () => null }));
vi.mock('./auction/AuctionCompleteDialog', () => ({ AuctionCompleteDialog: () => null }));
vi.mock('./auction/UpcomingItemsSidebar', () => ({
  UpcomingItemsSidebar: ({ onLeave }: { onLeave: () => void }) => (
    <button onClick={onLeave}>Leave</button>
  ),
}));
vi.mock('./auction/LeavePromptDialog', () => ({
  LeavePromptDialog: ({ onClose }: { onClose: () => void }) => (
    <button onClick={onClose}>Cancel</button>
  ),
}));

const advance = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
const button = (name: string | RegExp) => screen.getByRole('button', { name });
let now = Date.now();

function setup({ money = 10000, isPlayerItem = false, freeBid = false } = {}) {
  vi.useFakeTimers({ now });
  const initial = rootReducer(undefined, { type: 'test/init' });
  const item = {
    item: { name: 'TestItem', stacks: 1 },
    fullPrice: 200,
    startPrice: 100,
    currentPrice: 100,
    step: 100,
    isPlayerItem,
  };
  const characters = [1, 2, 3].map((index) => ({
    character: { ...auctionElderHao, name: `Bidder ${index}` },
    startFunds: 10000,
    remainingFunds: 10000,
    bidDesirePenalty: 0,
    abilityDesirePenalty: 0,
  }));
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      ...initial,
      inventory: { ...initial.inventory, money },
      auction: {
        ...initial.auction,
        playerIn: true,
        characterIn: [true, true, true],
        resources: freeBid ? { [carefulInvestmentResource.name]: 1 } : {},
        auction: { characters, items: [item, { ...item }] },
      },
    },
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });
  render(
    <Provider store={store}>
      <AuctionScreen />
    </Provider>,
  );
  return store;
}

afterEach(() => {
  cleanup();
  // Keep the shared GameButton cooldown clock moving forward across tests.
  now = Date.now() + 1000;
  vi.useRealTimers();
});

describe('Auction auto bid', () => {
  it('alternates bids, pays once, and leaves the next item untouched', () => {
    const store = setup();
    fireEvent.click(button('Auto Bid'));
    expect(store.getState().auction.bidPower).toBe(1);
    expect(button(/^Bid/).hasAttribute('disabled')).toBe(true);
    advance(600);
    expect(store.getState().auction.lastBidder).toBeGreaterThan(0);
    advance(300);
    expect(store.getState().auction.bidPower).toBe(2);
    for (let i = 0; i < 20 && !store.getState().auction.wonItems.length; i++) {
      advance(600);
      advance(300);
    }
    const { wonItems } = store.getState().auction;
    expect(wonItems).toHaveLength(1);
    expect(store.getState().inventory.money).toBe(10000 - wonItems[0].currentPrice);
    advance(2000);
    advance(2000);
    expect(store.getState().auction).toMatchObject({ itemIndex: 1, lastBidder: -1 });
    expect(button('Auto Bid').hasAttribute('disabled')).toBe(false);
  });

  it('lets the opponent respond after stopping and returns control to the player', () => {
    const store = setup();
    fireEvent.click(button('Auto Bid'));
    advance(400);
    fireEvent.click(button('Stop Auto Bid'));
    advance(200);
    advance(1000);
    expect(store.getState().auction.lastBidder).toBeGreaterThan(0);
    expect(store.getState().auction.bidPower).toBe(1);
    fireEvent.click(button(/^Bid/));
    expect(store.getState().auction.bidPower).toBe(2);
  });

  it('rechecks the full next price after a free bid expires without skipping the item', () => {
    const store = setup({ money: 300, freeBid: true });
    fireEvent.click(button('Auto Bid'));
    advance(600);
    advance(1000);
    expect(store.getState().auction).toMatchObject({ bidPower: 1, playerIn: true });
    expect(button('Auto Bid').hasAttribute('disabled')).toBe(true);
    expect(button('Skip Item').hasAttribute('disabled')).toBe(false);
  });

  it('cancels a pending bid when the leave prompt opens', () => {
    const store = setup();
    fireEvent.click(button('Auto Bid'));
    advance(600);
    fireEvent.click(button('Leave'));
    advance(1000);
    fireEvent.click(button('Cancel'));
    advance(1000);
    expect(store.getState().auction.bidPower).toBe(1);
    expect(button('Auto Bid').hasAttribute('disabled')).toBe(false);
  });

  it('does not auto bid on the player’s own item', () => {
    setup({ isPlayerItem: true });
    expect(button('Auto Bid').hasAttribute('disabled')).toBe(true);
  });
});
