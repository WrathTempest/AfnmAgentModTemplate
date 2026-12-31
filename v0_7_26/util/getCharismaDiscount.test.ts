import { describe, expect, it } from 'vitest';
import { getBreakthroughCharisma } from './getBreakthroughCharisma';
import { getClothingCharisma } from './getClothingCharisma';
import { getCharismaDiscount } from './getCharismaDiscount';

describe('getBreakthroughCharisma', () => {
  it('returns 0 for mundane (mult=0)', () => {
    expect(getBreakthroughCharisma('mundane', 0)).toBe(0);
  });

  it('returns 100 for bodyForging (mult=1)', () => {
    expect(getBreakthroughCharisma('bodyForging', 1)).toBe(100);
  });

  it('returns 200 for meridianOpening (mult=2)', () => {
    expect(getBreakthroughCharisma('meridianOpening', 2)).toBe(200);
  });

  it('returns 300 for qiCondensation (mult=3)', () => {
    expect(getBreakthroughCharisma('qiCondensation', 3)).toBe(300);
  });

  it('floors fractional results', () => {
    // floor(100 * 1.5) = 150
    expect(getBreakthroughCharisma('meridianOpening', 1.5)).toBe(150);
    // floor(100 * 0.9) = 90
    expect(getBreakthroughCharisma('mundane', 0.9)).toBe(90);
  });

  it('scales linearly with mult', () => {
    expect(getBreakthroughCharisma('coreFormation', 4)).toBe(400);
    expect(getBreakthroughCharisma('pillarCreation', 5)).toBe(500);
  });
});

describe('getClothingCharisma', () => {
  it('returns 0 for mundane regardless of mult', () => {
    // realmIndex=0, so result is always 0
    expect(getClothingCharisma('mundane', 1)).toBe(0);
    expect(getClothingCharisma('mundane', 2)).toBe(0);
  });

  it('returns floor(realmIndex * 100 * 1.2 * mult) for bodyForging (realmIndex=1)', () => {
    // floor(1 * 100 * 1.2 * 1) = 120
    expect(getClothingCharisma('bodyForging', 1)).toBe(120);
    // floor(1 * 100 * 1.2 * 2) = 240
    expect(getClothingCharisma('bodyForging', 2)).toBe(240);
  });

  it('returns floor(realmIndex * 100 * 1.2 * mult) for meridianOpening (realmIndex=2)', () => {
    // floor(2 * 100 * 1.2 * 1) = 240
    expect(getClothingCharisma('meridianOpening', 1)).toBe(240);
    // floor(2 * 100 * 1.2 * 2) = 480
    expect(getClothingCharisma('meridianOpening', 2)).toBe(480);
  });

  it('returns floor(realmIndex * 100 * 1.2 * mult) for qiCondensation (realmIndex=3)', () => {
    // floor(3 * 100 * 1.2 * 1) = 360
    expect(getClothingCharisma('qiCondensation', 1)).toBe(360);
  });

  it('scales with realm index', () => {
    // coreFormation realmIndex=4: floor(4 * 100 * 1.2 * 1) = 480
    expect(getClothingCharisma('coreFormation', 1)).toBe(480);
  });
});

describe('getCharismaDiscount', () => {
  // realmCharisma for mundane = max(0 + 0, 100) = 100
  // step = 20, baseline = 80
  it('returns 1 for realm=any (no discount calculation)', () => {
    expect(getCharismaDiscount(0, 'any')).toBe(1);
    expect(getCharismaDiscount(500, 'any')).toBe(1);
  });

  it('returns 1.0 at charisma=baseline (x=0)', () => {
    // mundane: baseline = 80
    expect(getCharismaDiscount(80, 'mundane')).toBe(1);
  });

  it('returns 0.9 at charisma=realmCharisma (x=1)', () => {
    // mundane: realmCharisma = 100
    expect(getCharismaDiscount(100, 'mundane')).toBeCloseTo(0.9, 10);
  });

  it('returns 0.81 at charisma=baseline+2*step (x=2)', () => {
    // mundane: 80 + 2*20 = 120
    expect(getCharismaDiscount(120, 'mundane')).toBeCloseTo(0.81, 10);
  });

  it('returns > 1 when charisma is below baseline', () => {
    // mundane baseline=80; charisma=60 → x=-1, y=0.9^(-1)≈1.111
    const result = getCharismaDiscount(60, 'mundane');
    expect(result).toBeGreaterThan(1);
    expect(result).toBeCloseTo(1 / 0.9, 5);
  });

  it('returns > 1 when charisma is 0', () => {
    // mundane: x=(0-80)/20=-4, 0.9^(-4)≈1.524
    const result = getCharismaDiscount(0, 'mundane');
    expect(result).toBeGreaterThan(1);
    expect(result).toBeCloseTo(1.5241579027587258, 5);
  });

  it('caps at 0.1 for very high charisma', () => {
    // mundane: 0.9^x < 0.1 when x > ~21.85; 520 → x=22 → 0.9^22≈0.0985 → 0.1
    expect(getCharismaDiscount(520, 'mundane')).toBe(0.1);
    expect(getCharismaDiscount(600, 'mundane')).toBe(0.1);
    expect(getCharismaDiscount(9999, 'mundane')).toBe(0.1);
  });

  it('never returns below 0.1', () => {
    for (const realm of ['mundane', 'bodyForging', 'meridianOpening'] as const) {
      expect(getCharismaDiscount(99999, realm)).toBeGreaterThanOrEqual(0.1);
    }
  });

  it('uses realm-scaled realmCharisma for bodyForging', () => {
    // bodyForging: realmCharisma = max(100 + 120, 100) = 220, baseline = 176, step = 44
    expect(getCharismaDiscount(176, 'bodyForging')).toBe(1);
    expect(getCharismaDiscount(220, 'bodyForging')).toBeCloseTo(0.9, 10);
    expect(getCharismaDiscount(264, 'bodyForging')).toBeCloseTo(0.81, 10);
  });

  it('uses realm-scaled realmCharisma for meridianOpening', () => {
    // meridianOpening: realmCharisma = max(200 + 240, 100) = 440, baseline = 352, step = 88
    expect(getCharismaDiscount(352, 'meridianOpening')).toBe(1);
    expect(getCharismaDiscount(440, 'meridianOpening')).toBeCloseTo(0.9, 10);
  });

  it('uses realm-scaled realmCharisma for qiCondensation', () => {
    // qiCondensation: realmCharisma = max(300 + 360, 100) = 660, baseline = 528, step = 132
    expect(getCharismaDiscount(528, 'qiCondensation')).toBe(1);
    expect(getCharismaDiscount(660, 'qiCondensation')).toBeCloseTo(0.9, 10);
  });

  it('discount decreases monotonically as charisma increases', () => {
    const values = [100, 120, 140, 160, 200, 300].map((c) => getCharismaDiscount(c, 'mundane'));
    for (let i = 1; i < values.length; i++) {
      expect(values[i]).toBeLessThanOrEqual(values[i - 1]);
    }
  });

  it('computes the 5-step charisma discount correctly for mundane', () => {
    // charisma=180, mundane: baseline=80, step=20, x=(180-80)/20=5, y=0.9^5≈0.59049
    expect(getCharismaDiscount(180, 'mundane')).toBeCloseTo(Math.pow(0.9, 5), 5);
  });
});
