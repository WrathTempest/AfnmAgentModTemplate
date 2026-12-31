import { describe, expect, it } from 'vitest';
import { awakenedHeartFiber } from '../../../data/items/treasure/awakenedHeartFiber';
import { repeatDelveEnemyDrops } from './delveCombatRewards';

describe('repeatDelveEnemyDrops', () => {
  it('keeps an independent authored drop roll for every merged combat copy', () => {
    const drops = [{ item: awakenedHeartFiber, chance: 0.5, amount: 2 }];

    expect(repeatDelveEnemyDrops(drops, 40)).toEqual(Array.from({ length: 40 }, () => drops[0]));
  });

  it('keeps at least one drop roll for an unmerged combat', () => {
    const drops = [{ item: awakenedHeartFiber, chance: 1, amount: 2 }];

    expect(repeatDelveEnemyDrops(drops, 1)).toEqual(drops);
  });
});
