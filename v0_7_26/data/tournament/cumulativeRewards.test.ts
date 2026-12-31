import { describe, expect, test } from 'vitest';
import { cumulativeRewardsForRank } from './tournamentStanding';
import { luBuLinRewards } from './festivalRewards';

/* The prizes dialog shows each rung's FULL haul, so the merge has to reproduce exactly what the
 * payout hands over. eventSlice pays every tier the final placement clears:
 *   const earned = current.rewards.filter((tier) => placement <= tier.placementMin);
 * These tests pin the merge to that rule against the real festival ladder. */

const stacksOf = (items: { name: string; stacks?: number }[], name: string) =>
  items.find((i) => i.name === name)?.stacks;

describe('cumulativeRewardsForRank', () => {
  const tiers = luBuLinRewards('coreFormation');

  test('deeper rungs are supersets of shallower ones', () => {
    const ranks = [8, 4, 2, 1];
    for (let i = 1; i < ranks.length; i++) {
      const shallower = cumulativeRewardsForRank(ranks[i - 1], tiers);
      const deeper = cumulativeRewardsForRank(ranks[i], tiers);

      expect(deeper.money).toBeGreaterThan(shallower.money);
      for (const item of shallower.items) {
        const merged = stacksOf(deeper.items, item.name);
        expect({ name: item.name, present: merged !== undefined }).toEqual({
          name: item.name,
          present: true,
        });
        expect(merged).toBeGreaterThanOrEqual(item.stacks ?? 1);
      }
    }
  });

  test('never mutates the authored reward tiers', () => {
    const before = JSON.stringify(tiers);
    const merged = cumulativeRewardsForRank(1, tiers);
    merged.items.forEach((item) => (item.stacks = 999));

    expect(JSON.stringify(tiers)).toBe(before);
  });

  test('a rank below every cutoff earns nothing', () => {
    const result = cumulativeRewardsForRank(9, tiers);

    expect(result.money).toBe(0);
    expect(result.items).toEqual([]);
  });
});
