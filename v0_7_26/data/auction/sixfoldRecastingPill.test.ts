import Prando from 'prando';
import { afterEach, expect, it, vi } from 'vitest';
import auctionReducer, {
  characterBid,
  initAuction,
  initAuctionItem,
  playerBid,
} from '../../store/slices/auctionSlice';
import type { Realm } from '../../types/realm';
import { getItemCost } from '../../util/getItemCost';
import { produceAuction } from '../../util/produceAuction';
import { sixfoldRecastingPill as pill } from '../items/pills/consumablePills/sixfoldRecastingPill';

afterEach(() => {
  vi.restoreAllMocks();
});

function auctionWithRoll(realm: Realm, roll: number) {
  // Keep the seeded price multiplier and NPC budgets intact.
  const next = Prando.prototype.next;
  const spy = vi.spyOn(Prando.prototype, 'next').mockImplementation(function (
    this: Prando,
    min,
    max,
  ) {
    return min === undefined ? roll : next.call(this, min, max);
  });
  const auction = produceAuction(realm, {});
  spy.mockRestore();
  return auction;
}

it('offers the pill as a 3% extra lot only from Core Formation onwards', () => {
  expect(pill.realm).toBe('coreFormation');
  vi.spyOn(Math, 'random').mockReturnValue(0.42);
  const hasPill = (realm: Realm, roll: number) =>
    auctionWithRoll(realm, roll).items.some((lot) => lot.item.name === pill.name);
  expect(hasPill('qiCondensation', 0)).toBe(false);
  for (const realm of ['coreFormation', 'pillarCreation', 'lifeFlourishing'] as const) {
    const items = auctionWithRoll(realm, 0.029).items;
    const lots = items.filter((lot) => lot.item.name === pill.name);
    expect(lots).toHaveLength(1);
    expect(lots[0].item.stacks).toBe(1);
    expect(lots[0].startPrice).toBe(getItemCost(pill));
    expect(items).toHaveLength(auctionWithRoll(realm, 0.03).items.length + 1);
    expect(hasPill(realm, 0.03)).toBe(false);
  }
});

it('closes near 500,000 when the player keeps bidding without abilities', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0.42);
  const auction = auctionWithRoll('coreFormation', 0);
  auction.items = auction.items.filter((lot) => lot.item.name === pill.name);
  let state = auctionReducer(undefined, initAuction({ auction, playerFunds: 1_000_000 }));
  state = auctionReducer(state, initAuctionItem());
  for (let round = 0; round < 20 && state.characterIn.some(Boolean); round++) {
    state = auctionReducer(state, playerBid());
    if (state.characterIn.some(Boolean)) state = auctionReducer(state, characterBid());
  }
  expect(state.lastBidder).toBe(0);
  const price = state.auction?.items[0].currentPrice;
  expect(price).toBeGreaterThan(450_000);
  expect(price).toBeLessThan(550_000);
});
