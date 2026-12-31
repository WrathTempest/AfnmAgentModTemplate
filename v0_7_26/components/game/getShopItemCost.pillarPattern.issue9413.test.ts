import { describe, expect, it } from 'vitest';
import { isShopItemSellable } from './getShopItemCost';
import { eldersOfTheNinePattern } from '../../data/items/pillarPatterns/eldersOfTheNinePattern';
import { heavenDefiantSchema } from '../../data/items/pillarPatterns/heavenDefiantSchema';
import { luXiansLadder } from '../../data/items/pillarPatterns/luXiansLadder';
import { torrentSchema } from '../../data/items/pillarPatterns/torrentSchema';

describe('isShopItemSellable (issue #9413 pillar patterns)', () => {
  it('marks Elders of the Nine Pattern as not sellable', () => {
    expect(eldersOfTheNinePattern.kind).toBe('pillar_pattern');
    expect(isShopItemSellable(eldersOfTheNinePattern)).toBe(false);
  });

  it('marks Heaven Defiant Schema as not sellable even though it has valueTier: 1', () => {
    expect(heavenDefiantSchema.kind).toBe('pillar_pattern');
    expect(heavenDefiantSchema.valueTier).toBe(1);
    expect(isShopItemSellable(heavenDefiantSchema)).toBe(false);
  });

  it("marks Lu Xian's Ladder as not sellable", () => {
    expect(luXiansLadder.kind).toBe('pillar_pattern');
    expect(isShopItemSellable(luXiansLadder)).toBe(false);
  });

  it('marks Torrent Schema as not sellable', () => {
    expect(torrentSchema.kind).toBe('pillar_pattern');
    expect(isShopItemSellable(torrentSchema)).toBe(false);
  });
});