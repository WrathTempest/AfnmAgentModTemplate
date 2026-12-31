import { calculateOvercrit } from '../util/crit';
import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  calculateProtectionDR,
  calculateBarrierDR,
  calculateEffectiveBarrierDR,
  calculateBarrierMitigation,
  formatCritIndicator,
  getOrCreateEffectTracking,
} from './utils';

// --- calculateProtectionDR ---

describe('calculateProtectionDR', () => {
  it('returns 0 for zero protection', () => {
    expect(calculateProtectionDR(0)).toBe(0);
  });

  it('returns 0 for negative protection', () => {
    expect(calculateProtectionDR(-10)).toBe(0);
  });

  it('returns ~28% DR at 100 protection', () => {
    // 2.847 * sqrt(100) ≈ 28.47
    const dr = calculateProtectionDR(100);
    expect(dr).toBeCloseTo(28.47, 1);
  });

  it('returns ~40% DR at 200 protection', () => {
    // 2.847 * sqrt(200) ≈ 40.26
    const dr = calculateProtectionDR(200);
    expect(dr).toBeCloseTo(40.26, 1);
  });

  it('returns ~49% DR at 300 protection', () => {
    // 2.847 * sqrt(300) ≈ 49.31
    const dr = calculateProtectionDR(300);
    expect(dr).toBeCloseTo(49.31, 1);
  });

  it('approaches 90% cap near 999 protection', () => {
    // 2.847 * sqrt(999) ≈ 89.99
    const dr = calculateProtectionDR(999);
    expect(dr).toBeCloseTo(89.99, 0);
    expect(dr).toBeLessThanOrEqual(90);
  });

  it('is capped at 90% above 999 protection', () => {
    expect(calculateProtectionDR(1500)).toBe(90);
    expect(calculateProtectionDR(10000)).toBe(90);
  });

  it('scales monotonically with protection', () => {
    const values = [10, 50, 100, 200, 400, 800];
    const drs = values.map(calculateProtectionDR);
    for (let i = 1; i < drs.length; i++) {
      expect(drs[i]).toBeGreaterThan(drs[i - 1]);
    }
  });
});

describe('calculateEffectiveBarrierDR', () => {
  it('combines barrier mitigation and resistance multiplicatively', () => {
    expect(calculateEffectiveBarrierDR(87, 10)).toBe(44);
  });

  it('clamps barrier resistance to the effective range', () => {
    expect(calculateEffectiveBarrierDR(0, -10)).toBe(0);
    expect(calculateEffectiveBarrierDR(0, 150)).toBe(100);
  });
});

// --- calculateBarrierDR ---

describe('calculateBarrierDR', () => {
  it('returns 0 at 0 mitigation (baseline)', () => {
    expect(calculateBarrierDR(0)).toBe(0);
  });

  it('returns -50 at -50 mitigation (linear scaling)', () => {
    expect(calculateBarrierDR(-50)).toBe(-50);
  });

  it('returns -100 at -100 mitigation (barrier does nothing)', () => {
    expect(calculateBarrierDR(-100)).toBe(-100);
  });

  it('clamps at -100 below -100 mitigation', () => {
    expect(calculateBarrierDR(-200)).toBe(-100);
  });

  it('returns negative DR below 0 mitigation', () => {
    expect(calculateBarrierDR(-20)).toBeLessThan(0);
    expect(calculateBarrierDR(-1)).toBeLessThan(0);
  });

  it('returns positive DR above 0 mitigation', () => {
    expect(calculateBarrierDR(20)).toBeGreaterThan(0);
    expect(calculateBarrierDR(100)).toBeGreaterThan(0);
  });

  it('reaches 90% cap at exactly 500 mitigation', () => {
    expect(calculateBarrierDR(500)).toBeCloseTo(90, 5);
  });

  it('is capped at 90% beyond 500 mitigation', () => {
    expect(calculateBarrierDR(1000)).toBe(90);
  });

  it('scales monotonically above 0', () => {
    const values = [0, 20, 50, 100, 200, 400, 500];
    const drs = values.map(calculateBarrierDR);
    for (let i = 1; i < drs.length; i++) {
      expect(drs[i]).toBeGreaterThanOrEqual(drs[i - 1]);
    }
  });
});

// --- calculateBarrierMitigation ---

describe('calculateBarrierMitigation', () => {
  describe('at 0 mitigation (baseline 1:1 ratio)', () => {
    it('fully absorbs damage when barrier exceeds damage', () => {
      const result = calculateBarrierMitigation(50, 100, 0, 0);
      expect(result.barrierAbsorption).toBe(50);
      expect(result.barrierCost).toBe(50);
    });

    it('absorbs partial damage when barrier is less than damage', () => {
      const result = calculateBarrierMitigation(100, 50, 0, 0);
      expect(result.barrierAbsorption).toBe(50);
      expect(result.barrierCost).toBe(50);
    });

    it('fully absorbs when damage equals barrier', () => {
      const result = calculateBarrierMitigation(100, 100, 0, 0);
      expect(result.barrierAbsorption).toBe(100);
      expect(result.barrierCost).toBe(100);
    });
  });

  describe('below 0 mitigation (barrier less efficient)', () => {
    it('absorbs less damage than barrier consumed at -50 mitigation', () => {
      // At -50 mit: efficiency = 0.5, so 1 barrier absorbs 0.5 damage
      const result = calculateBarrierMitigation(100, 100, -50, 0);
      // maxAbsorption = 100 * 0.5 = 50
      expect(result.barrierAbsorption).toBeCloseTo(50, 0);
      expect(result.barrierCost).toBeCloseTo(100, 0);
    });

    it('barrierCost is greater than barrierAbsorption below 0 mit', () => {
      const result = calculateBarrierMitigation(100, 200, -30, 0);
      expect(result.barrierCost).toBeGreaterThan(result.barrierAbsorption);
    });

    it('absorbs nothing at -100 mitigation', () => {
      const result = calculateBarrierMitigation(100, 100, -100, 0);
      expect(result.barrierAbsorption).toBe(0);
      expect(result.barrierCost).toBe(0);
    });
  });

  describe('above 0 mitigation (barrier more efficient)', () => {
    it('absorbs more damage per barrier point above 0 mit', () => {
      const result = calculateBarrierMitigation(100, 100, 100, 0);
      expect(result.barrierAbsorption).toBe(100);
      expect(result.barrierCost).toBeLessThan(100);
      expect(result.barrierCost).toBeGreaterThan(0);
    });

    it('barrierCost is less than barrierAbsorption above 0 mit', () => {
      const result = calculateBarrierMitigation(50, 100, 200, 0);
      expect(result.barrierCost).toBeLessThan(result.barrierAbsorption);
    });

    it('absorbs all damage when barrier pool is large at 500 mit', () => {
      // At 500 mit: efficiency = 1/(1-0.9) = 10, each barrier = 10 damage
      const result = calculateBarrierMitigation(100, 1000, 500, 0);
      expect(result.barrierAbsorption).toBe(100);
      expect(result.barrierCost).toBeLessThan(100);
    });
  });

  it('returns zero absorption when barrier is zero', () => {
    const result = calculateBarrierMitigation(100, 0, 0, 0);
    expect(result.barrierAbsorption).toBe(0);
    expect(result.barrierCost).toBe(0);
  });

  it('barrierCost never exceeds currentBarrier', () => {
    const currentBarrier = 50;
    const result = calculateBarrierMitigation(1000, currentBarrier, 0, 0);
    expect(result.barrierCost).toBeLessThanOrEqual(currentBarrier);
  });

  it('reduces barrier cost without letting prevented damage reach health', () => {
    const result = calculateBarrierMitigation(100, 100, 0, 25);
    expect(result.barrierAbsorption).toBe(100);
    expect(result.barrierCost).toBe(75);
  });
});

// --- calculateOvercrit ---

describe('calculateOvercrit', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns multiplier=1 and no crit when critChance=0', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const result = calculateOvercrit(0, 200);
    expect(result.didCrit).toBe(false);
    expect(result.multiplier).toBe(1);
    expect(result.critCount).toBe(0);
  });

  it('applies crit damage when crit occurs at 100% chance', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0); // 0 < 100% always crits
    const result = calculateOvercrit(100, 200);
    expect(result.didCrit).toBe(true);
    // effectiveCritDamage = 200 (no excess), multiplier = 200/100 = 2
    expect(result.multiplier).toBe(2);
    expect(result.critCount).toBe(1);
  });

  it('converts excess crit chance to bonus crit damage at 1:1.5 ratio when overcrit=0', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0); // always crits
    const result = calculateOvercrit(150, 200);
    expect(result.didCrit).toBe(true);
    expect(result.multiplier).toBeCloseTo(2.75, 5);
  });

  it('caps actual crit roll at 100% regardless of excess', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5); // 0.5 < 1.0 → always crits
    const result200 = calculateOvercrit(200, 200);
    const result100 = calculateOvercrit(100, 200);
    // Both should crit since Math.random() = 0.5 < 1.0
    expect(result200.didCrit).toBe(true);
    expect(result100.didCrit).toBe(true);
  });

  describe('overcrit behavior', () => {
    it('does not re-roll when overcrit=0', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0);
      const result = calculateOvercrit(150, 200, 0);
      expect(result.didCrit).toBe(true);
      expect(result.multiplier).toBeCloseTo(2.75, 5);
      expect(result.critCount).toBe(1);
    });

    it('re-rolls at floor(critChance * overcrit / 100) on a crit', () => {
      // Base: min(100,100)=100, 0 < 100 → crit
      // Re-roll 1: floor(100 * 50/100)=50, 0 < 50 → crit
      // Re-roll 2: floor(50 * 50/100)=25, 0 < 25 → crit
      // Re-roll 3: floor(25 * 50/100)=12, 0 < 12 → crit
      // Re-roll 4: floor(12 * 50/100)=6, 0 < 6 → crit
      // Re-roll 5: floor(6 * 50/100)=3, 0 < 3 → crit
      // Re-roll 6: floor(3 * 50/100)=1, 0 < 1 → crit
      // Re-roll 7: floor(1 * 50/100)=0 → break (currentChance <= 0)
      vi.spyOn(Math, 'random').mockReturnValue(0);
      const result = calculateOvercrit(100, 200, 50);
      expect(result.didCrit).toBe(true);
      expect(result.critCount).toBe(7);
      // Linear stacking: base multiplier = 200/100 = 2
      // 7 crits → multiplier = 2 * 7 = 14
      expect(result.multiplier).toBe(14);
    });

    it('stops re-rolling on the first miss', () => {
      // Base: 0 < 100 → crit
      // Re-roll 1: floor(100 * 50/100)=50, 0.6*100=60 >= 50 → miss, break
      const mockRandom = vi.spyOn(Math, 'random');
      mockRandom.mockReturnValueOnce(0).mockReturnValueOnce(0.6);
      const result = calculateOvercrit(100, 200, 50);
      expect(result.didCrit).toBe(true);
      expect(result.critCount).toBe(1);
      expect(result.multiplier).toBe(2);
    });

    it('caps at 9 additional rolls (critCount max 10)', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0);
      const result = calculateOvercrit(100, 200, 100);
      expect(result.didCrit).toBe(true);
      expect(result.critCount).toBe(10);
      expect(result.multiplier).toBe(22.5);
    });

    it('stops re-rolling when re-roll chance reaches 0', () => {
      // overcrit=1 → floor(1 * 1/100)=0 on first re-roll → immediate break
      vi.spyOn(Math, 'random').mockReturnValue(0);
      const result = calculateOvercrit(1, 200, 1);
      expect(result.critCount).toBe(1);
    });

    it('uses capped critChance (min(critChance, 100)) for re-roll calculation', () => {
      // critChance=200, overcrit=50 → re-roll starts from min(200,100)=100
      // so re-roll 1: floor(100 * 50/100)=50, then floor(50*50/100)=25, ...
      // All succeed with random=0
      vi.spyOn(Math, 'random').mockReturnValue(0);
      const result = calculateOvercrit(200, 200, 50);
      expect(result.didCrit).toBe(true);
      // Excess crit chance above 100% only contributes to bonus crit damage (1:1.5 ratio),
      // not to a longer overcrit chain. Same decay sequence as critChance=100.
      // 50→25→12→6→3→1→0 = 6 additional rolls → critCount=7
      expect(result.critCount).toBe(7);
    });

    it('converts overcrit above 90% to bonus crit multiplier at 1:2.5 ratio', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0);
      const at90 = calculateOvercrit(100, 200, 90);
      expect(at90.didCrit).toBe(true);
      expect(at90.multiplier).toBeCloseTo(2 * 10, 5);

      vi.spyOn(Math, 'random').mockReturnValue(0);
      const at100 = calculateOvercrit(100, 200, 100);
      expect(at100.didCrit).toBe(true);
      expect(at100.multiplier).toBeCloseTo(22.5, 5);

      vi.spyOn(Math, 'random').mockReturnValue(0);
      const at130 = calculateOvercrit(100, 200, 130);
      expect(at130.didCrit).toBe(true);
      expect(at130.multiplier).toBeCloseTo(30, 5);
    });

    it('overcrit excess bonus is earned on every crit in the chain', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0);
      const result = calculateOvercrit(100, 200, 130);
      expect(result.critCount).toBe(10);
      expect(result.multiplier).toBeCloseTo(30, 5);
    });

    it('overcrit excess bonus applies with a long re-roll chain (overcrit=120)', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0);
      const result = calculateOvercrit(100, 200, 120);
      expect(result.critCount).toBe(10);
      expect(result.multiplier).toBeCloseTo(27.5, 5);
    });
  });
});

// --- formatCritIndicator ---

describe('formatCritIndicator', () => {
  it('returns empty string for 0 crits', () => {
    expect(formatCritIndicator(0)).toBe('');
  });

  it('returns ! for 1 crit', () => {
    expect(formatCritIndicator(1)).toBe('!');
  });

  it('returns !! for 2 crits', () => {
    expect(formatCritIndicator(2)).toBe('!!');
  });

  it('returns !!! for 3 crits', () => {
    expect(formatCritIndicator(3)).toBe('!!!');
  });
});

// --- getOrCreateEffectTracking ---

describe('getOrCreateEffectTracking', () => {
  const makeEntity = (effectTracking?: Record<string, Record<string, unknown>>) =>
    ({
      effectTracking,
    }) as unknown as import('../types').CombatEntity;

  it('creates effectTracking object on entity if missing', () => {
    const entity = makeEntity(undefined);
    const result = getOrCreateEffectTracking('Fireball', entity, 'icon.png', '#ff0000');
    expect(entity.effectTracking).toBeDefined();
    expect(entity.effectTracking['Fireball']).toBeDefined();
    expect(result).toBe(entity.effectTracking['Fireball']);
  });

  it('returns existing tracking object without resetting it', () => {
    const entity = makeEntity({
      Fireball: {
        icon: 'icon.png',
        background: '#ff0000',
        damage: 500,
        damageToHealth: 0,
        healing: 0,
        barrier: 0,
        damageTaken: 0,
      },
    });
    const result = getOrCreateEffectTracking('Fireball', entity, 'other.png', '#000');
    expect(result.damage).toBe(500); // preserved
    expect(result.icon).toBe('icon.png'); // original icon kept
  });

  it('initialises all tracking fields to zero for new effects', () => {
    const entity = makeEntity({});
    const result = getOrCreateEffectTracking('NewEffect', entity, 'x.png', '#abc');
    expect(result.damage).toBe(0);
    expect(result.healing).toBe(0);
    expect(result.barrier).toBe(0);
    expect(result.damageTaken).toBe(0);
  });

  it('tracks multiple distinct effects independently', () => {
    const entity = makeEntity({});
    const r1 = getOrCreateEffectTracking('A', entity, 'a.png', '#aaa');
    const r2 = getOrCreateEffectTracking('B', entity, 'b.png', '#bbb');
    expect(r1).not.toBe(r2);
    expect(entity.effectTracking['A']).toBeDefined();
    expect(entity.effectTracking['B']).toBeDefined();
  });
});

describe('Worldpiercing Eyes overcrit chains', () => {
  afterEach(() => vi.restoreAllMocks());
  it('compounds each additional contribution after the first without boosting the initial crit', () => {
    vi.spyOn(Math, 'random')
      .mockReturnValue(0.99)
      .mockReturnValueOnce(0)
      .mockReturnValueOnce(0)
      .mockReturnValueOnce(0)
      .mockReturnValueOnce(0);
    const result = calculateOvercrit(100, 200, 90, 0, 10);
    expect(result.critCount).toBe(4);
    expect(result.multiplier).toBeCloseTo(2 * (1 + 1 + 1.1 + 1.21));
  });
  it('keeps a single additional overcrit unchanged at every major tier', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99).mockReturnValueOnce(0).mockReturnValueOnce(0);
    expect(calculateOvercrit(100, 200, 90, 0, 30).multiplier).toBe(4);
  });
  it('raises the cap while retaining overflow conversion and clamps it at 99%', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.95);
    expect(calculateOvercrit(100, 200, 100, 0).critCount).toBe(1);
    expect(calculateOvercrit(100, 200, 100, 9).critCount).toBe(5);
    expect(calculateOvercrit(100, 200, 100, 99)).toEqual(calculateOvercrit(100, 200, 100, 9));
    expect(calculateOvercrit(100, 200, 100, 9).multiplier).toBe(11.25);
  });
});
