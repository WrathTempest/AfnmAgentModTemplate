import { describe, expect, it } from 'vitest';
import {
  bottleneckBreakthroughPillMap,
  bottleneckBreakthroughPillPlusMap,
} from '../data/items/breakthrough/bottleneck';
import { getBottleneckPill } from './getBottleneckPill';

const earlyPill = bottleneckBreakthroughPillMap.bodyForging;
const middlePill = bottleneckBreakthroughPillPlusMap.bodyForging;
const breakthrough = { previous: {} };

describe('automatic bottleneck pill selection', () => {
  it('prefers the ordinary pill for Middle even when the stronger pill appears first', () => {
    const items = [
      { name: middlePill.name, stacks: 1 },
      { name: earlyPill.name, stacks: 2 },
    ];
    expect(getBottleneckPill('bodyForging', 'Middle', items, breakthrough)).toBe(earlyPill);
    expect(items.map((item) => item.stacks)).toEqual([1, 2]);
  });

  it('allows the stronger pill for either bottleneck', () => {
    const items = [{ name: middlePill.name, stacks: 1 }];
    expect(getBottleneckPill('bodyForging', 'Middle', items, breakthrough)).toBe(middlePill);
    expect(getBottleneckPill('bodyForging', 'Late', items, breakthrough)).toBe(middlePill);
  });

  it('does not accept an ordinary pill for Late', () => {
    expect(
      getBottleneckPill('bodyForging', 'Late', [{ name: earlyPill.name, stacks: 1 }], breakthrough),
    ).toBeUndefined();
  });

  it('ignores empty stacks and pills for another realm', () => {
    const items = [
      { name: earlyPill.name, stacks: 0 },
      { name: bottleneckBreakthroughPillMap.meridianOpening.name, stacks: 1 },
    ];
    expect(getBottleneckPill('bodyForging', 'Middle', items, breakthrough)).toBeUndefined();
  });

  it('uses a pill already removed from inventory into an old save slot first', () => {
    const oldSave = {
      previous: {},
      bottleneck: { bodyForging: { Middle: middlePill.name } },
    };
    expect(
      getBottleneckPill('bodyForging', 'Middle', [{ name: earlyPill.name, stacks: 1 }], oldSave),
    ).toBe(middlePill);
    expect(getBottleneckPill('bodyForging', 'Middle', [], oldSave)).toBe(middlePill);
  });
});
