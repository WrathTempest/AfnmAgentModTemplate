import { afterEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import {
  backgroundMap,
  backgrounds,
  registerStartingTreasure,
  startingTreasures,
} from '../data/newGame';
import { TreasurePile } from '../screens/newGame/TreasurePile';
import type { Background } from '../types/background';

const originalCount = startingTreasures.length;
const originalBackgroundCount = backgrounds.length;
const name = 'Test legacy reward bundle';
afterEach(() => {
  startingTreasures.splice(originalCount);
  backgrounds.splice(originalBackgroundCount);
  delete backgroundMap[name];
});

describe('starting treasure collections', () => {
  it('migrates every legacy teen reward into a selectable, resolvable collection', () => {
    const items = [startingTreasures[0].items[0], { ...startingTreasures[1].items[0], stacks: 3 }];
    const legacy: Background = {
      name,
      description: 'Test rewards',
      items,
      spiritStones: 50,
      sectFavour: 10,
      socialStats: { charisma: 5 },
      rawStats: { power: { value: 2, stat: undefined } },
      techniques: ['Test technique'],
      flags: [{ flag: 'test_reward', value: 1 }],
    };
    const treasure = registerStartingTreasure(legacy);
    expect(startingTreasures.at(-1)).toBe(treasure);
    expect(backgroundMap[name]).toBe(treasure);
    expect(treasure).toEqual(legacy);
    expect(treasure.items).not.toBe(items);
  });

  it('retains legacy grants even when there are no physical items', () => {
    const treasure = registerStartingTreasure({ name, description: '', spiritStones: 50 });
    expect(treasure.items).toEqual([]);
    expect(treasure.spiritStones).toBe(50);
  });

  it('renders every collection item and its quantity in the pile', () => {
    const items = startingTreasures.map((treasure) => treasure.items[0]);
    items[1] = { ...items[1], stacks: 3 };
    const html = renderToStaticMarkup(createElement(TreasurePile, { items }));
    expect(html.match(/<img /g)).toHaveLength(items.length);
    for (const item of items) expect(html).toContain(item.icon);
    expect(html).toContain('×3');
  });
});
