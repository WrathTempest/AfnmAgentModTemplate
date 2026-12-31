import { describe, expect, it } from 'vitest';
import {
  getCraftQiMultiplier,
  CRAFT_QI_MULTIPLIERS,
  craftQualityToName,
  type CraftQuality,
} from './craftQiMultipliers';

const allQualities: CraftQuality[] = ['failed', 'basic', 'perfect', 'sublime'];

describe('CRAFT_QI_MULTIPLIERS', () => {
  it('failed and basic share the same multiplier (failed crafts use basic rate)', () => {
    expect(CRAFT_QI_MULTIPLIERS['failed']).toBe(CRAFT_QI_MULTIPLIERS['basic']);
  });

  it('perfect is twice the basic multiplier', () => {
    expect(CRAFT_QI_MULTIPLIERS['perfect']).toBe(CRAFT_QI_MULTIPLIERS['basic'] * 2);
  });

  it('sublime is four times the basic multiplier', () => {
    expect(CRAFT_QI_MULTIPLIERS['sublime']).toBe(CRAFT_QI_MULTIPLIERS['basic'] * 4);
  });

  it('all multipliers are positive', () => {
    for (const quality of allQualities) {
      expect(CRAFT_QI_MULTIPLIERS[quality], quality).toBeGreaterThan(0);
    }
  });
});

describe('getCraftQiMultiplier', () => {
  it('returns the same value as the direct lookup for each quality', () => {
    for (const quality of allQualities) {
      expect(getCraftQiMultiplier(quality)).toBe(CRAFT_QI_MULTIPLIERS[quality]);
    }
  });

  it('failed returns 0.006', () => {
    expect(getCraftQiMultiplier('failed')).toBe(0.006);
  });

  it('basic returns 0.006', () => {
    expect(getCraftQiMultiplier('basic')).toBe(0.006);
  });

  it('perfect returns 0.012', () => {
    expect(getCraftQiMultiplier('perfect')).toBe(0.012);
  });

  it('sublime returns 0.024', () => {
    expect(getCraftQiMultiplier('sublime')).toBe(0.024);
  });
});

describe('craftQualityToName', () => {
  it('maps each quality to its display name', () => {
    expect(craftQualityToName['failed']).toBe('Failed');
    expect(craftQualityToName['basic']).toBe('Basic');
    expect(craftQualityToName['perfect']).toBe('Perfect');
    expect(craftQualityToName['sublime']).toBe('Sublime');
  });
});
