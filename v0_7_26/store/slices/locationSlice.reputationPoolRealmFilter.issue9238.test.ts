import { describe, expect, it } from 'vitest';
import { getUpdatedMarketShopState } from './locationSlice';
import type { MarketBuilding } from '../../types/location';
import type { CalendarState } from '../../types/reduxState';
import type { Realm } from '../../types/realm';
import { realms } from '../../types/realm';

describe('locationSlice - market reputationPool (issue #9238 + issue #10825)', () => {
  const calendar: CalendarState = { year: 100, month: 1, day: 1, events: [], resetFlags: [] };

  const emptyItemPool: MarketBuilding['itemPool'] = Object.fromEntries(
    realms.map((r) => [r, []]),
  ) as unknown as MarketBuilding['itemPool'];

  // issue #9238 regression: the realm filter must still stop higher-realm
  // items from leaking into the player's stock when the player's realm pool
  // (or a lower one) already has items. The fix in this PR keeps that
  // guarantee by aligning the reputationPool loop with the itemPool loop,
  // which only breaks once items have been found at or past the player's
  // realm.
  const yinyingReputationPool = Object.fromEntries(
    realms.map((r) => [r, []]),
  ) as unknown as NonNullable<MarketBuilding['reputationPool']>;
  yinyingReputationPool.bodyForging = [
    { name: 'Yinying BodyForging Recipe', stacks: 1, reputation: 'friendly' },
  ];
  yinyingReputationPool.meridianOpening = [
    { name: 'Thousand Year Blade Recipe', stacks: 1, reputation: 'friendly' },
    { name: 'Thousand Year Armour Recipe', stacks: 1, reputation: 'friendly' },
  ];
  yinyingReputationPool.coreFormation = [
    { name: 'Corroding Shadow Concoction IV Recipe', stacks: 1, reputation: 'friendly' },
    { name: 'Yinying Delver Talisman IV Recipe', stacks: 1, reputation: 'friendly' },
  ];

  const yinyingMarket: MarketBuilding = {
    kind: 'market',
    itemPool: emptyItemPool,
    reputationPool: yinyingReputationPool,
    costMultiplier: 2,
    refreshMonths: 1,
  };

  const generatedNames = (playerRealm: Realm): string[] =>
    getUpdatedMarketShopState(yinyingMarket, undefined, calendar, playerRealm, true).items.map(
      (e) => e.name,
    );

  // issue #10825: a mundane player at a bodyForging market (e.g. Xidian
  // Outpost) must be able to see bodyForging reputation-gated items. The
  // itemPool loop already allows one realm up when the player's realm pool
  // is empty; the reputationPool now mirrors that behaviour so a mundane
  // player can see bodyForging reputation stock.
  it('a mundane player sees bodyForging reputation items (issue #10825)', () => {
    const names = generatedNames('mundane');
    expect(names).toContain('Yinying BodyForging Recipe');
    expect(names).not.toContain('Thousand Year Blade Recipe');
    expect(names).not.toContain('Thousand Year Armour Recipe');
    expect(names).not.toContain('Corroding Shadow Concoction IV Recipe');
    expect(names).not.toContain('Yinying Delver Talisman IV Recipe');
  });

  // issue #10825 (cont.): once the player reaches bodyForging, bodyForging
  // reputation stock is shown directly and the loop stops there, so
  // meridianOpening stock still does not leak through.
  it('a bodyForging player sees bodyForging reputation items but NOT meridianOpening or higher', () => {
    const names = generatedNames('bodyForging');
    expect(names).toContain('Yinying BodyForging Recipe');
    expect(names).not.toContain('Thousand Year Blade Recipe');
    expect(names).not.toContain('Thousand Year Armour Recipe');
    expect(names).not.toContain('Corroding Shadow Concoction IV Recipe');
    expect(names).not.toContain('Yinying Delver Talisman IV Recipe');
  });

  it('a meridianOpening player sees meridianOpening reputation items but NOT coreFormation ones', () => {
    const names = generatedNames('meridianOpening');
    expect(names).toContain('Yinying BodyForging Recipe');
    expect(names).toContain('Thousand Year Blade Recipe');
    expect(names).toContain('Thousand Year Armour Recipe');
    expect(names).not.toContain('Corroding Shadow Concoction IV Recipe');
    expect(names).not.toContain('Yinying Delver Talisman IV Recipe');
  });

  it('a qiCondensation player sees meridianOpening reputation items but NOT coreFormation ones', () => {
    const names = generatedNames('qiCondensation');
    expect(names).toContain('Yinying BodyForging Recipe');
    expect(names).toContain('Thousand Year Blade Recipe');
    expect(names).toContain('Thousand Year Armour Recipe');
    expect(names).not.toContain('Corroding Shadow Concoction IV Recipe');
    expect(names).not.toContain('Yinying Delver Talisman IV Recipe');
  });

  it('a coreFormation player sees bodyForging, meridianOpening and coreFormation reputation items', () => {
    const names = generatedNames('coreFormation');
    expect(names).toContain('Yinying BodyForging Recipe');
    expect(names).toContain('Thousand Year Blade Recipe');
    expect(names).toContain('Thousand Year Armour Recipe');
    expect(names).toContain('Corroding Shadow Concoction IV Recipe');
    expect(names).toContain('Yinying Delver Talisman IV Recipe');
  });
});
