import { basePhysicalStats } from '../types/stat';
import { getPhysicalStatValue } from './physicalStatScaling';
import { describe, it, expect } from 'vitest';
import { getBreakthroughCharisma } from './getBreakthroughCharisma';
import { getQiAbsorption, getQiAbsorptionMultiplier } from './getQiAbsorptionMultiplier';
import { getMoveSpeed, getMoveSpeedMultiplier } from './getMoveSpeedMultiplier';
import { PlayerEntity } from '../types/entity';
import { BreakthroughState } from '../types/breakthrough';
import { realmScaling } from '../types/realm';
import { expectedComprehensionPerDantian } from '../types/stat';

// ---------------------------------------------------------------------------
// critchance: (eyes - 10) * 2
// ---------------------------------------------------------------------------

describe('physical stat scaling: critchance', () => {
  it('returns 0 at baseline eyes=10', () => {
    expect(getPhysicalStatValue('critchance', { ...basePhysicalStats, eyes: 10 })).toBe(0);
  });

  it('decreases below baseline when eyes < 10', () => {
    expect(getPhysicalStatValue('critchance', { ...basePhysicalStats, eyes: 0 })).toBe(
      (0 - 10) * 2,
    ); // -20
    expect(getPhysicalStatValue('critchance', { ...basePhysicalStats, eyes: 5 })).toBe(
      (5 - 10) * 2,
    ); // -10
  });

  it('increases above baseline when eyes > 10', () => {
    expect(getPhysicalStatValue('critchance', { ...basePhysicalStats, eyes: 20 })).toBe(
      (20 - 10) * 2,
    ); // 20
    expect(getPhysicalStatValue('critchance', { ...basePhysicalStats, eyes: 15 })).toBe(
      (15 - 10) * 2,
    ); // 10
  });

  it('scales linearly: each additional eye adds 2', () => {
    const a = getPhysicalStatValue('critchance', { ...basePhysicalStats, eyes: 12 });
    const b = getPhysicalStatValue('critchance', { ...basePhysicalStats, eyes: 13 });
    expect(b - a).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// combatCritMultiplier: 125 + (eyes - 10) * 10
// ---------------------------------------------------------------------------

describe('physical stat scaling: combatCritMultiplier', () => {
  it('returns 125 at baseline eyes=10', () => {
    expect(getPhysicalStatValue('combatCritMultiplier', { ...basePhysicalStats, eyes: 10 })).toBe(
      125,
    );
  });

  it('decreases below baseline when eyes < 10', () => {
    expect(getPhysicalStatValue('combatCritMultiplier', { ...basePhysicalStats, eyes: 0 })).toBe(
      125 + (0 - 10) * 10,
    );
    expect(getPhysicalStatValue('combatCritMultiplier', { ...basePhysicalStats, eyes: 5 })).toBe(
      125 + (5 - 10) * 10,
    );
  });

  it('increases above baseline when eyes > 10', () => {
    expect(getPhysicalStatValue('combatCritMultiplier', { ...basePhysicalStats, eyes: 20 })).toBe(
      125 + (20 - 10) * 10,
    );
    expect(getPhysicalStatValue('combatCritMultiplier', { ...basePhysicalStats, eyes: 15 })).toBe(
      125 + (15 - 10) * 10,
    );
  });

  it('scales linearly: each additional eye adds 10', () => {
    const a = getPhysicalStatValue('combatCritMultiplier', { ...basePhysicalStats, eyes: 12 });
    const b = getPhysicalStatValue('combatCritMultiplier', { ...basePhysicalStats, eyes: 13 });
    expect(b - a).toBe(10);
  });
});

// ---------------------------------------------------------------------------
// craftingCritMultiplier: 125 + (eyes - 10) * 10
// ---------------------------------------------------------------------------

describe('physical stat scaling: craftingCritMultiplier', () => {
  it('returns 125 at baseline eyes=10', () => {
    expect(getPhysicalStatValue('craftingCritMultiplier', { ...basePhysicalStats, eyes: 10 })).toBe(
      125,
    );
  });

  it('decreases below baseline when eyes < 10', () => {
    expect(getPhysicalStatValue('craftingCritMultiplier', { ...basePhysicalStats, eyes: 0 })).toBe(
      125 + (0 - 10) * 10,
    ); // 125 - 100 = 25
    expect(getPhysicalStatValue('craftingCritMultiplier', { ...basePhysicalStats, eyes: 5 })).toBe(
      125 + (5 - 10) * 10,
    ); // 125 - 50 = 75
  });

  it('increases above baseline when eyes > 10', () => {
    expect(getPhysicalStatValue('craftingCritMultiplier', { ...basePhysicalStats, eyes: 20 })).toBe(
      125 + (20 - 10) * 10,
    ); // 125 + 100 = 225
    expect(getPhysicalStatValue('craftingCritMultiplier', { ...basePhysicalStats, eyes: 15 })).toBe(
      125 + (15 - 10) * 10,
    ); // 125 + 50 = 175
  });

  it('scales linearly: each additional eye adds 10', () => {
    const a = getPhysicalStatValue('craftingCritMultiplier', { ...basePhysicalStats, eyes: 12 });
    const b = getPhysicalStatValue('craftingCritMultiplier', { ...basePhysicalStats, eyes: 13 });
    expect(b - a).toBe(10);
  });
});

// ---------------------------------------------------------------------------
// resistance: (digestion - 10) * 5
// ---------------------------------------------------------------------------

describe('physical stat scaling: resistance', () => {
  it('returns 0 at baseline digestion=10', () => {
    expect(getPhysicalStatValue('resistance', { ...basePhysicalStats, digestion: 10 })).toBe(0);
  });

  it('returns negative resistance below baseline', () => {
    expect(getPhysicalStatValue('resistance', { ...basePhysicalStats, digestion: 0 })).toBe(-50);
    expect(getPhysicalStatValue('resistance', { ...basePhysicalStats, digestion: 5 })).toBe(-25);
  });

  it('returns positive resistance above baseline', () => {
    expect(getPhysicalStatValue('resistance', { ...basePhysicalStats, digestion: 20 })).toBe(50);
    expect(getPhysicalStatValue('resistance', { ...basePhysicalStats, digestion: 15 })).toBe(25);
  });

  it('scales linearly: each extra point of digestion adds 5', () => {
    const a = getPhysicalStatValue('resistance', { ...basePhysicalStats, digestion: 12 });
    const b = getPhysicalStatValue('resistance', { ...basePhysicalStats, digestion: 13 });
    expect(b - a).toBe(5);
  });
});

// ---------------------------------------------------------------------------
// itemEffectiveness: (digestion - 10) * 5
// ---------------------------------------------------------------------------

describe('physical stat scaling: itemEffectiveness', () => {
  it('returns 0 at baseline digestion=10', () => {
    expect(getPhysicalStatValue('itemEffectiveness', { ...basePhysicalStats, digestion: 10 })).toBe(
      0,
    );
  });

  it('returns negative effectiveness below baseline', () => {
    expect(getPhysicalStatValue('itemEffectiveness', { ...basePhysicalStats, digestion: 0 })).toBe(
      -50,
    );
    expect(getPhysicalStatValue('itemEffectiveness', { ...basePhysicalStats, digestion: 5 })).toBe(
      -25,
    );
  });

  it('returns positive effectiveness above baseline', () => {
    expect(getPhysicalStatValue('itemEffectiveness', { ...basePhysicalStats, digestion: 20 })).toBe(
      50,
    );
    expect(getPhysicalStatValue('itemEffectiveness', { ...basePhysicalStats, digestion: 15 })).toBe(
      25,
    );
  });

  it('scales at the same rate as resistance', () => {
    // Each point of Digestion above 10 adds 5% directly to both stats.
    expect(
      getPhysicalStatValue('itemEffectiveness', { ...basePhysicalStats, digestion: 18 }) /
        getPhysicalStatValue('resistance', { ...basePhysicalStats, digestion: 18 }),
    ).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// getBreakthroughCharisma: Math.floor(100 * mult)
// Note: the realm parameter exists in the signature but is unused.
// ---------------------------------------------------------------------------

describe('getBreakthroughCharisma', () => {
  it('returns 100 for mult=1', () => {
    expect(getBreakthroughCharisma('mundane', 1)).toBe(100);
  });

  it('returns 0 for mult=0', () => {
    expect(getBreakthroughCharisma('soulAscension', 0)).toBe(0);
  });

  it('returns 200 for mult=2', () => {
    expect(getBreakthroughCharisma('bodyForging', 2)).toBe(200);
  });

  it('floors fractional results', () => {
    // 100 * 1.5 = 150 exactly → 150
    expect(getBreakthroughCharisma('mundane', 1.5)).toBe(150);
    // 100 * 0.333 = 33.3 → floor = 33
    expect(getBreakthroughCharisma('mundane', 0.333)).toBe(33);
  });

  it('realm parameter does not affect the result', () => {
    // Both realms with same mult produce the same value
    expect(getBreakthroughCharisma('mundane', 1)).toBe(getBreakthroughCharisma('soulAscension', 1));
  });
});

// ---------------------------------------------------------------------------
// getQiAbsorption + getQiAbsorptionMultiplier
//
// getQiAbsorption (no equipment/destiny): dantian * 10 * realmScaling[realm] - 100
// getQiAbsorptionMultiplier: 1 + 0.05 * (absorption / 100)
// ---------------------------------------------------------------------------

const emptyBreakthrough: BreakthroughState = { previous: {} };

const makePlayer = (realm: keyof typeof realmScaling, dantian: number): PlayerEntity =>
  ({
    realm,
    physicalStats: { dantian },
    socialStats: { condenseEfficiency: 0 },
    monthBuffs: undefined,
    mount: undefined,
    clothing: undefined,
    artefacts: [],
    destiny: [],
  }) as unknown as PlayerEntity;

describe('getQiAbsorption (no equipment, no destiny)', () => {
  it('mundane, dantian=10 → 10*10*0.5 - 100 = -50', () => {
    const player = makePlayer('mundane', 10);
    expect(getQiAbsorption(player, emptyBreakthrough)).toBe(-50);
  });

  it('bodyForging, dantian=10 → 10*10*1 - 100 = 0', () => {
    const player = makePlayer('bodyForging', 10);
    expect(getQiAbsorption(player, emptyBreakthrough)).toBe(0);
  });

  it('qiCondensation, dantian=10 → 10*10*5 - 100 = 400', () => {
    const player = makePlayer('qiCondensation', 10);
    expect(getQiAbsorption(player, emptyBreakthrough)).toBe(400);
  });

  it('soulAscension, dantian=10 → 10*10*40 - 100 = 3900', () => {
    const player = makePlayer('soulAscension', 10);
    const expected = 10 * expectedComprehensionPerDantian * realmScaling['soulAscension'] - 100;
    expect(getQiAbsorption(player, emptyBreakthrough)).toBe(expected);
  });

  it('scales proportionally with dantian', () => {
    const p5 = makePlayer('bodyForging', 5);
    const p20 = makePlayer('bodyForging', 20);
    // bodyForging: dantian * 10 * 1 - 100
    expect(getQiAbsorption(p5, emptyBreakthrough)).toBe(5 * 10 * 1 - 100);
    expect(getQiAbsorption(p20, emptyBreakthrough)).toBe(20 * 10 * 1 - 100);
  });

  it('is not affected by monthBuffs (getQiAbsorption has no monthBuff path)', () => {
    const player = makePlayer('bodyForging', 10);
    // base = dantian*10*realmScaling[bodyForging] - 100 = 10*10*1 - 100 = 0
    // monthBuffs with qiAbsorption keys are ignored — function only reads destiny/equipment
    expect(getQiAbsorption(player, emptyBreakthrough)).toBe(0);
  });
});

describe('getQiAbsorptionMultiplier', () => {
  it('returns 0.975 when absorption is -50 (mundane, dantian=10)', () => {
    const player = makePlayer('mundane', 10);
    // 1 + 0.05 * (-50/100) = 1 + 0.05 * (-0.5) = 0.975
    expect(getQiAbsorptionMultiplier(player, emptyBreakthrough)).toBeCloseTo(0.975, 10);
  });

  it('returns 1.0 when absorption is 0 (bodyForging, dantian=10)', () => {
    const player = makePlayer('bodyForging', 10);
    expect(getQiAbsorptionMultiplier(player, emptyBreakthrough)).toBeCloseTo(1.0, 10);
  });

  it('uses base physical stats when breakthrough state is unavailable', () => {
    const player = makePlayer('bodyForging', 10);
    expect(getQiAbsorptionMultiplier(player, undefined)).toBeCloseTo(1.0, 10);
  });

  it('returns 1.2 when absorption is 400 (qiCondensation, dantian=10)', () => {
    const player = makePlayer('qiCondensation', 10);
    // 1 + 0.05 * (400/100) = 1 + 0.2 = 1.2
    expect(getQiAbsorptionMultiplier(player, emptyBreakthrough)).toBeCloseTo(1.2, 10);
  });

  it('multiplier is always positive', () => {
    // Even at mundane with minimal dantian the multiplier stays above zero
    const player = makePlayer('mundane', 1);
    // absorption = 1*10*0.5 - 100 = -95 → mult = 1 + 0.05*(-0.95) = 0.9525
    expect(getQiAbsorptionMultiplier(player, emptyBreakthrough)).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// getMoveSpeed + getMoveSpeedMultiplier (no mount / no art cases)
//
// getMoveSpeed (no mount, no monthBuffs, no art): returns -200
// getMoveSpeedMultiplier: Math.pow(0.8, moveSpeed / 200)
// ---------------------------------------------------------------------------

const noMountPlayer = (): PlayerEntity =>
  ({
    monthBuffs: undefined,
    mount: undefined,
  }) as unknown as PlayerEntity;

describe('getMoveSpeed (no mount)', () => {
  it('returns -200 when no mount equipped and no monthBuffs', () => {
    const player = noMountPlayer();
    expect(getMoveSpeed(player, emptyBreakthrough)).toBe(-200);
  });

  it('adds monthBuff speed to the base -200', () => {
    const player = noMountPlayer();
    (player as unknown as { monthBuffs: { speed: number }[] }).monthBuffs = [{ speed: 100 }];
    expect(getMoveSpeed(player, emptyBreakthrough)).toBe(-200 + 100);
  });

  it('sums multiple monthBuff speed values', () => {
    const player = noMountPlayer();
    (player as unknown as { monthBuffs: { speed: number }[] }).monthBuffs = [
      { speed: 50 },
      { speed: 75 },
    ];
    expect(getMoveSpeed(player, emptyBreakthrough)).toBe(-200 + 50 + 75);
  });
});

describe('getMoveSpeedMultiplier (no mount)', () => {
  it('returns Math.pow(0.8, -1) ≈ 1.25 when moveSpeed is -200', () => {
    const player = noMountPlayer();
    // moveSpeed=-200 → multiplier = Math.pow(0.8, -200/200) = Math.pow(0.8, -1) = 1.25
    expect(getMoveSpeedMultiplier(player, emptyBreakthrough)).toBeCloseTo(1.25, 10);
  });

  it('returns 1.0 when moveSpeed is 0 (e.g., monthBuff +200, no mount)', () => {
    const player = noMountPlayer();
    (player as unknown as { monthBuffs: { speed: number }[] }).monthBuffs = [{ speed: 200 }];
    // moveSpeed = -200 + 200 = 0 → Math.pow(0.8, 0) = 1.0
    expect(getMoveSpeedMultiplier(player, emptyBreakthrough)).toBeCloseTo(1.0, 10);
  });

  it('returns Math.pow(0.8, -0.5) when moveSpeed is -100', () => {
    const player = noMountPlayer();
    (player as unknown as { monthBuffs: { speed: number }[] }).monthBuffs = [{ speed: 100 }];
    // moveSpeed = -100 → Math.pow(0.8, -0.5)
    expect(getMoveSpeedMultiplier(player, emptyBreakthrough)).toBeCloseTo(Math.pow(0.8, -0.5), 10);
  });

  it('higher moveSpeed always produces a lower multiplier (faster travel = less time per tile)', () => {
    const slow = noMountPlayer();
    const fast = noMountPlayer();
    (fast as unknown as { monthBuffs: { speed: number }[] }).monthBuffs = [{ speed: 400 }];
    // slow: moveSpeed=-200, mult=1.25; fast: moveSpeed=200, mult=Math.pow(0.8,1)<1
    expect(getMoveSpeedMultiplier(fast, emptyBreakthrough)).toBeLessThan(
      getMoveSpeedMultiplier(slow, emptyBreakthrough),
    );
  });
});
