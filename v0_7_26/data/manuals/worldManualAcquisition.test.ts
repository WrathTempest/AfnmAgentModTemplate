import { describe, expect, it } from 'vitest';
import { auctionItemPool } from '../auction/itemPool';
import { locationMap } from '../locations/locations';
import {
  jadeSerpentSectName,
  liangTiaoVillageName,
  xiDianOutpostName,
} from '../locations/locationNames';
import { xidianOutpostDestroyedFlag } from '../quests/fallenStarDevastation/questFlags';
import { getUpdatedMarketShopState } from '../../store/slices/locationSlice';
import { realms } from '../../types/realm';
import type { CalendarState } from '../../types/reduxState';
import { worldManuals } from './worldManuals';
import { learnedManualFlag } from '../../util/flag';
import { evalExp } from '../../util/evalExpNoFloor';
import { filterKnownShopItems } from '../../components/game/filterKnownShopItems';

const calendar: CalendarState = { year: 1, month: 1, day: 1, events: [], resetFlags: [] };
const manualNames = new Set(worldManuals.map((manual) => manual.name));

describe('world manual acquisition', () => {
  it('gives every manual one reputation-gated market source in its realm', () => {
    for (const realm of realms) {
      const expected = worldManuals.filter((book) => book.realm === realm).map((book) => book.name);
      if (!expected.length) continue;
      const offered: string[] = [];
      for (const location of Object.values(locationMap)) {
        for (const market of location.buildings ?? []) {
          if (market.kind !== 'market') continue;
          const stock = getUpdatedMarketShopState(market, undefined, calendar, realm, true);
          for (const item of stock.items.filter((entry) => expected.includes(entry.name))) {
            expect(item.reputation, item.name).toBeTruthy();
            expect(location.reputationName, location.name).toBeTruthy();
            if (location.name === jadeSerpentSectName) expect(item.tokenCost).toBeGreaterThan(0);
            offered.push(item.name);
          }
        }
      }
      expect(offered.sort()).toEqual(expected.sort());
    }
  });

  it('moves the two Xidian books into Liang Tiao even with cached stock', () => {
    const offers = (location: string) => {
      const market = locationMap[location].buildings?.find(
        (building) => building.kind === 'market',
      );
      if (!market) throw new Error(`Missing market at ${location}`);
      const before = getUpdatedMarketShopState(market, undefined, calendar, 'pillarCreation', true);
      const after = getUpdatedMarketShopState(
        market,
        before,
        calendar,
        'pillarCreation',
        false,
        undefined,
        { [xidianOutpostDestroyedFlag]: 1 },
      );
      return [before, after].map((stock) =>
        stock.items.map((item) => item.name).filter((name) => manualNames.has(name)),
      );
    };
    const [outpost, ruins] = offers(xiDianOutpostName);
    const [village, survivorStock] = offers(liangTiaoVillageName);
    expect(outpost).toHaveLength(2);
    expect(village).toHaveLength(2);
    expect(ruins).toEqual([]);
    expect(survivorStock.sort()).toEqual([...outpost, ...village].sort());
  });

  it('omits learned manuals from regular and token stock, including previously stocked books', () => {
    for (const location of [liangTiaoVillageName, jadeSerpentSectName]) {
      const market = locationMap[location].buildings?.find(
        (building) => building.kind === 'market',
      );
      if (!market) throw new Error(`Missing market at ${location}`);
      const stock = getUpdatedMarketShopState(market, undefined, calendar, 'pillarCreation', true);
      const books = worldManuals.filter((book) =>
        stock.items.some((item) => item.name === book.name),
      );
      expect(books.length).toBeGreaterThan(1);
      const [learned, unread] = books;
      const flags = { [learnedManualFlag(learned.name)]: 1, [unread.name]: 1 };
      const refreshed = getUpdatedMarketShopState(
        market,
        stock,
        calendar,
        'pillarCreation',
        true,
        undefined,
        flags,
      );
      const names = refreshed.items.map((item) => item.name);
      expect(names).not.toContain(learned.name);
      expect(names).toContain(unread.name);

      const empty = new Set<string>();
      const cached = books.map((item) => ({ item, reputation: 0, valueModifier: 1 }));
      const visible = filterKnownShopItems(
        cached,
        'buy',
        'pillarCreation',
        empty,
        empty,
        empty,
        empty,
        new Set([learned.name]),
      );
      expect(visible.map(({ item }) => item.name)).toEqual(books.slice(1).map((book) => book.name));
    }
  });

  it('makes each eligible world book a rare single-copy lot on every applicable floor', () => {
    for (const floor of [
      'qiCondensation',
      'coreFormation',
      'pillarCreation',
      'lifeFlourishing',
    ] as const) {
      const expected = worldManuals.filter(
        (book) => book.realm !== 'any' && realms.indexOf(book.realm) <= realms.indexOf(floor),
      );
      const lots = auctionItemPool[floor].filter((entry) => entry.item.kind === 'manual');
      expect(lots.map((entry) => entry.item.name).sort()).toEqual(
        expected.map((book) => book.name).sort(),
      );
      for (const lot of lots) {
        expect(evalExp(lot.condition, {})).toBeTruthy();
        expect(evalExp(lot.condition, { [learnedManualFlag(lot.item.name)]: 1 })).toBeFalsy();
        expect(lot.chance).toBe(0.1);
        expect(lot.countOverride).toBe(1);
      }
    }
  });
});
