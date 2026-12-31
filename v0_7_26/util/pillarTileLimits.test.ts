import { describe, expect, it } from 'vitest';
import { getPillarBonusTileCount } from './pillarTileLimits';

describe('getPillarBonusTileCount', () => {
  it('shows the capped global bonus tile count', () => {
    expect(getPillarBonusTileCount({})).toBe(0);
    expect(getPillarBonusTileCount({ bonusTiles: 4 })).toBe(4);
    expect(getPillarBonusTileCount({ bonusTiles: 10 })).toBe(10);
    expect(getPillarBonusTileCount({ bonusTiles: 12 })).toBe(10);
    expect(getPillarBonusTileCount({ bonusTiles: NaN })).toBe(0);
  });
});
