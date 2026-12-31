import { describe, expect, it } from 'vitest';
import { taiKongExpeditionTiles } from '../expeditions/taiKong/taiKongExpeditionTiles';
import { taiKongExchangeShop } from './taiKongExchange';
import { taiKongMonsters } from '../../monsters/expedition/taiKongMonsters/taiKongMonsters';
import { loneConqueror } from '../../items/trophies/loneConqueror';
import { recipes } from '../../items/recipes/recipes';
import { pillarTilePill } from '../../items/pills/consumablePills/pillarTilePill';
import { artefactPowerPill } from '../../items/pills/consumablePills/artefactPowerPill';
import { maxHPPill } from '../../items/pills/consumablePills/maxHPPill';
import { maxQiPoolPill } from '../../items/pills/consumablePills/maxQiPoolPill';
import { powerPill } from '../../items/pills/consumablePills/powerPill';
import { shiningPill } from '../../items/pills/consumablePills/shiningPill';
import { taiKongReagentMap } from '../../items/pills/craftingReagents/taiKongReagent';
import { explosivePill } from '../../items/pills/craftingPills/explosivePill';
import { ragingPill } from '../../items/pills/craftingPills/ragingPill';
import { emberFlamePill } from '../../items/pills/combatPills/emberflamePill';
import { getFullItem } from '../../../util/getFullItem';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const getRewardNames = (): Set<string> => {
  const names = new Set<string>();
  const visited = new WeakSet<object>();
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) {
      const entries: readonly unknown[] = value;
      entries.forEach(visit);
    } else if (isRecord(value) && !visited.has(value)) {
      visited.add(value);
      if (
        isRecord(value.item) &&
        typeof value.item.name === 'string' &&
        (typeof value.count === 'number' || typeof value.amount === 'number')
      ) {
        names.add(value.item.name);
      }
      Object.values(value).forEach(visit);
    }
  };
  visit([taiKongExpeditionTiles, taiKongMonsters]);
  // This trophy records entering alone and defeating a challenge enemy. It must
  // still be earned through that achievement instead of bought at the exchange.
  names.delete(loneConqueror.name);
  return names;
};

describe('Tai Kong exchange catalogue', () => {
  it('covers every permanent reward while excluding filler from the purchase pool', () => {
    const stock = new Set(
      Object.values(taiKongExchangeShop.tokenCurrency!.tokenStock)
        .flat()
        .map((entry) => entry.item.name),
    );
    const rewards = new Set(
      [...getRewardNames()].filter((name) => {
        const item = getFullItem({ name });
        return (
          item.kind !== 'material' &&
          item.kind !== 'reagent' &&
          item.kind !== 'elixir' &&
          item.kind !== 'concoction' &&
          item.kind !== 'consumable' &&
          item.kind !== 'recuperation' &&
          (item.kind !== 'pill' || item.pillKind === 'consumable')
        );
      }),
    );
    const missing = [...rewards].filter((name) => !stock.has(name)).sort();
    expect(missing).toEqual([]);
    expect([...stock].filter((name) => !rewards.has(name)).sort()).toEqual(
      [
        emberFlamePill.name,
        explosivePill.name,
        ragingPill.name,
        taiKongReagentMap.pillarCreation.name,
      ].sort(),
    );
    expect(stock.size).toBe(
      Object.values(taiKongExchangeShop.tokenCurrency!.tokenStock).flat().length,
    );
    expect(stock.has(loneConqueror.name)).toBe(false);
  });

  it('includes all permanent upgrade pills with one available per offer', () => {
    for (const item of [
      pillarTilePill,
      artefactPowerPill,
      maxHPPill,
      maxQiPoolPill,
      powerPill,
      shiningPill,
    ]) {
      const entry = Object.values(taiKongExchangeShop.tokenCurrency!.tokenStock)
        .flat()
        .find((stock) => stock.item.name === item.name);
      expect(entry?.item.stacks).toBe(1);
      expect(entry?.tokenCost).toBeGreaterThanOrEqual(40);
    }
  });

  it('offers repeatable Tai Kong consumables at premium token prices', () => {
    const stock = Object.values(taiKongExchangeShop.tokenCurrency!.tokenStock).flat();
    const consumables = [
      { item: emberFlamePill, stacks: 5, tokenCost: 10 },
      { item: explosivePill, stacks: 5, tokenCost: 10 },
      { item: ragingPill, stacks: 5, tokenCost: 10 },
      { item: taiKongReagentMap.pillarCreation, stacks: 5, tokenCost: 15 },
    ];

    for (const offer of consumables) {
      const entry = stock.find(({ item }) => item.name === offer.item.name);
      expect(entry?.item.stacks).toBe(offer.stacks);
      expect(entry?.tokenCost).toBe(offer.tokenCost);
    }

    const acceptedForTokens =
      taiKongExchangeShop.tokenSell?.flatMap((sellMap) => Object.keys(sellMap.itemMap)) ?? [];
    expect(acceptedForTokens).not.toEqual(
      expect.arrayContaining(consumables.map(({ item }) => item.name)),
    );
  });

  it('keeps craftable rewards out of token buyback', () => {
    const craftable = new Set(
      recipes
        .flatMap((recipe) => [recipe.baseItem, recipe.perfectItem, recipe.sublimeItem])
        .filter((item) => item !== undefined)
        .map((item) => item.name),
    );
    const accepted =
      taiKongExchangeShop.tokenSell?.flatMap((map) => Object.values(map.itemMap)) ?? [];
    expect(accepted.filter((item) => craftable.has(item.name))).toEqual([]);
  });
});
