import { describe, expect, test } from 'vitest';
import {
  calculatePower,
  getEnhancementMultiplier,
  applyEnhancementToArtefactPower,
} from './calculatePower';
import type { PowerBuckets } from './calculatePower';

const zeroBuckets = (): PowerBuckets => ({
  basePower: 0,
  enhancement: 0,
  buffPower: 0,
  affinityMult: 0,
  boostMult: 0,
  masteryMult: 0,
});

describe('calculatePower - baseline', () => {
  test('all zero inputs return 0', () => {
    expect(calculatePower(zeroBuckets())).toBe(0);
  });

  test('basePower only, no multipliers or enhancement', () => {
    expect(calculatePower({ ...zeroBuckets(), basePower: 100 })).toBe(100);
  });

  test('buffPower adds directly to base', () => {
    expect(calculatePower({ ...zeroBuckets(), basePower: 100, buffPower: 50 })).toBe(150);
  });
});

describe('calculatePower - enhancement', () => {
  // enhancementStep = 15, enhancementFalloff = 0.8
  // enhancement adds (totalEnhancementMult / 100) * basePower

  test('enhancement = 15 (one full step): +15% of basePower', () => {
    // totalEnhancementMult = 15 * 1 = 15 → extra = 0.15 * 100 = 15 → total = 115
    expect(calculatePower({ ...zeroBuckets(), basePower: 100, enhancement: 15 })).toBe(115);
  });

  test('enhancement = 30 (two full steps): step2 uses 0.8 falloff', () => {
    // step1: 15 * 1.0 = 15, step2: 15 * 0.8 = 12 → totalMult = 27 → extra = 27 → total = 127
    expect(calculatePower({ ...zeroBuckets(), basePower: 100, enhancement: 30 })).toBe(127);
  });

  test('enhancement = 45 (three full steps)', () => {
    // step1: 15, step2: 12, step3: 15 * 0.64 = 9.6 → totalMult = 36.6 → total = 136, floored
    expect(calculatePower({ ...zeroBuckets(), basePower: 100, enhancement: 45 })).toBe(136);
  });

  test('partial enhancement within first step', () => {
    // enhancement = 7.5 → totalMult = 7.5 → extra = 7.5 → total = floor(107.5) = 107
    expect(calculatePower({ ...zeroBuckets(), basePower: 100, enhancement: 7.5 })).toBe(107);
  });

  test('partial enhancement crossing into second step', () => {
    // enhancement = 20: step1 = 15*1 = 15, remaining = 5, step2 = 5*0.8 = 4 → totalMult = 19 → total = 119
    expect(calculatePower({ ...zeroBuckets(), basePower: 100, enhancement: 20 })).toBe(119);
  });

  test('zero basePower with enhancement yields no extra power', () => {
    // enhancement adds a fraction of basePower, so 0 basePower → 0
    expect(calculatePower({ ...zeroBuckets(), enhancement: 100 })).toBe(0);
  });
});

describe('calculatePower - multipliers', () => {
  test('affinityMult adds 100% of current total', () => {
    // basePower=100, affinityMult=1 → 100 * (1+1) = 200
    expect(calculatePower({ ...zeroBuckets(), basePower: 100, affinityMult: 1 })).toBe(200);
  });

  test('boostMult adds 100% of current total', () => {
    expect(calculatePower({ ...zeroBuckets(), basePower: 100, boostMult: 0.5 })).toBe(150);
  });

  test('masteryMult adds 100% of current total', () => {
    expect(calculatePower({ ...zeroBuckets(), basePower: 100, masteryMult: 0.25 })).toBe(125);
  });

  test('all multipliers stack multiplicatively', () => {
    // basePower=100 * (1+1) * (1+0.5) * (1+0.25) = 100 * 2 * 1.5 * 1.25 = 375
    expect(
      calculatePower({
        ...zeroBuckets(),
        basePower: 100,
        affinityMult: 1,
        boostMult: 0.5,
        masteryMult: 0.25,
      }),
    ).toBe(375);
  });

  test('result is floored', () => {
    // basePower=10, boostMult=0.05 → 10 * 1.05 = 10.5 → floor = 10
    expect(calculatePower({ ...zeroBuckets(), basePower: 10, boostMult: 0.05 })).toBe(10);
  });
});

describe('calculatePower - combined', () => {
  test('basePower + buffPower + enhancement + multipliers', () => {
    // base=100, buff=20, enhancement=15 (+15 → effective=135), affinityMult=0.1
    // total = floor(135 * 1.1) = floor(148.5) = 148
    expect(
      calculatePower({
        basePower: 100,
        buffPower: 20,
        enhancement: 15,
        affinityMult: 0.1,
        boostMult: 0,
        masteryMult: 0,
      }),
    ).toBe(148);
  });
});

describe('getEnhancementMultiplier', () => {
  test('no enhancement yields no bonus', () => {
    expect(getEnhancementMultiplier(0)).toBe(0);
  });

  test('one full step is +15%', () => {
    expect(getEnhancementMultiplier(15)).toBeCloseTo(0.15, 10);
  });

  test('two full steps apply the 0.8 falloff (+27%)', () => {
    // 15 * 1 + 15 * 0.8 = 27
    expect(getEnhancementMultiplier(30)).toBeCloseTo(0.27, 10);
  });

  test('matches the fraction calculatePower folds into power', () => {
    // basePower 100 with +30 enhancement → 127, i.e. a 0.27 fraction of basePower.
    const mult = getEnhancementMultiplier(30);
    expect(Math.floor(100 * (1 + mult))).toBe(
      calculatePower({ ...zeroBuckets(), basePower: 100, enhancement: 30 }),
    );
  });
});

describe('applyEnhancementToArtefactPower', () => {
  test('scales artefactpower by the enhancement multiplier (issue #6642)', () => {
    const variables: Record<string, number> = { artefactpower: 1000 };
    applyEnhancementToArtefactPower(variables, 15);
    // +15 enhancement → +15%
    expect(variables.artefactpower).toBeCloseTo(1150, 6);
  });

  test('is a no-op when enhancement is 0 (gear-sourced effects unaffected)', () => {
    const variables: Record<string, number> = { artefactpower: 1000 };
    applyEnhancementToArtefactPower(variables, 0);
    expect(variables.artefactpower).toBe(1000);
  });

  test('does nothing when artefactpower is absent', () => {
    const variables: Record<string, number> = { power: 500 };
    applyEnhancementToArtefactPower(variables, 45);
    expect(variables.artefactpower).toBeUndefined();
    expect(variables.power).toBe(500);
  });
});

/**
 * Added for the Rust port. Case numbers match `self_test` in
 * `rust/combat-sim/src/util/calculate_power.rs`; the cases above are numbered
 * from 101 there.
 *
 * These pin the parts a plausible port gets wrong without failing anything
 * above: which bucket enhancement multiplies, where the single floor lands, and
 * that the falloff is a repeated multiplication rather than a power.
 */
describe('calculatePower: the port block', () => {
  test('enhancement multiplies basePower ONLY, not the buffPower beside it (case 1)', () => {
    // The enhancement term is `enhancementFraction * basePower`, added alongside
    // buffPower rather than applied to the sum of the two.
    expect(
      calculatePower({ ...zeroBuckets(), basePower: 100, buffPower: 100, enhancement: 15 }),
    ).toBe(215);
    // Folding it into the sum instead would give floor(200 * 1.15) = 230.
  });

  test('the floor lands ONCE at the end, not per multiplier (case 2)', () => {
    // 10 * 1.05 * 1.05 = 11.025 -> 11. Flooring each stage gives floor(10.5) = 10,
    // then floor(10 * 1.05) = 10.
    expect(
      calculatePower({ ...zeroBuckets(), basePower: 10, boostMult: 0.05, masteryMult: 0.05 }),
    ).toBe(11);
    // applyTechniqueBoosts, which reads almost identically, floors PER STAGE. The
    // two are not interchangeable.
  });

  test('a negative enhancement is zero, because the loop never runs (case 3)', () => {
    expect(getEnhancementMultiplier(-15)).toBe(0);
    expect(calculatePower({ ...zeroBuckets(), basePower: 100, enhancement: -15 })).toBe(100);
  });

  test('the falloff is repeated multiplication, not a power (case 4)', () => {
    // Each step multiplies the running weight by 0.8. Recomputing it as
    // Math.pow(0.8, step) agrees up to +75 and then parts company in the last
    // bits, so a port that reaches for pow passes every case above and fails here.
    expect(getEnhancementMultiplier(100)).toBe(0.5796064000000001);

    let viaPow = 0;
    let remaining = 100;
    let i = 0;
    while (remaining > 0) {
      viaPow += Math.min(15, remaining) * Math.pow(0.8, i);
      remaining -= 15;
      i++;
    }
    expect(viaPow / 100).toBe(0.5796064);
  });

  test('a partial third step is weighted by that step`s falloff (case 5)', () => {
    // 15 * 1 + 15 * 0.8 + 5 * 0.64 = 30.2. The suite above stops at a partial
    // SECOND step, where the weight is a single 0.8.
    expect(getEnhancementMultiplier(35)).toBe(0.302);
    expect(calculatePower({ ...zeroBuckets(), basePower: 100, enhancement: 35 })).toBe(130);
  });

  test('applyEnhancementToArtefactPower neither floors nor rounds (case 6)', () => {
    // calculatePower floors; this one writes the raw product back.
    const variables: Record<string, number> = { artefactpower: 101 };
    applyEnhancementToArtefactPower(variables, 15);
    expect(variables.artefactpower).toBe(116.14999999999999);
  });

  test('a negative enhancement is a no-op, by the same guard as zero (case 7)', () => {
    const variables: Record<string, number> = { artefactpower: 1000 };
    applyEnhancementToArtefactPower(variables, -15);
    expect(variables.artefactpower).toBe(1000);

    // What this cannot see: removing the `multiplier !== 0` guard writes
    // `artefactpower * 1`, so the record holds 1000 either way. The assertion is
    // on the value because the value is all a plain record exposes. The Rust
    // counterpart returns the write rather than performing it, so its case 7 and
    // 121 assert the guard directly and are the stricter half of the pair.
  });
});
