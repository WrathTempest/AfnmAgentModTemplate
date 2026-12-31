import { describe, expect, it } from 'vitest';
import {
  getExpectedPhysicalStat,
  getScaledStat,
  getExpectedHealth,
  getExpectedPower,
  getExpectedDefense,
  getExpectedBarrier,
  getExpectedPool,
} from './entityUtils';
import {
  expectedHpPerFlesh,
  expectedPowerPerMuscle,
  expectedDefensePerSkin,
  expectedBarrierPerDantian,
  expectedPoolPerDantian,
  expectedPoolPerFlesh,
  baseStatNumber,
} from '../types/stat';
import { realmScaling } from '../types/realm';

describe('getExpectedPhysicalStat', () => {
  it('mundane (realmIndex 0): baseStatNumber - 0.75', () => {
    expect(getExpectedPhysicalStat('mundane')).toBe(baseStatNumber + (0 - 1) * 0.75); // 9.25
  });

  it('bodyForging (realmIndex 1): exactly baseStatNumber', () => {
    expect(getExpectedPhysicalStat('bodyForging')).toBe(baseStatNumber); // 10
  });

  it('meridianOpening (realmIndex 2): baseStatNumber + 0.75', () => {
    expect(getExpectedPhysicalStat('meridianOpening')).toBe(baseStatNumber + 0.75); // 10.75
  });

  it('pillarCreation (realmIndex 5): no +7 bonus', () => {
    // pillarCreation realmIndex=5, condition is strictly greater than 5
    expect(getExpectedPhysicalStat('pillarCreation')).toBe(baseStatNumber + 4 * 0.75); // 13
  });

  it('lifeFlourishing (realmIndex 6): first realm to get +8 bonus', () => {
    // realmIndex=6 > 5 => +8 (raised from +7 in commit da6f5e32a "make the game slightly harder")
    expect(getExpectedPhysicalStat('lifeFlourishing')).toBe(baseStatNumber + 5 * 0.75 + 8); // 21.75
  });

  it('soulAscension (realmIndex 9): highest stat with +8 bonus', () => {
    expect(getExpectedPhysicalStat('soulAscension')).toBe(baseStatNumber + 8 * 0.75 + 8); // 24
  });
});

describe('getScaledStat', () => {
  it('bodyForging Early: base realm scaling, no progress mult', () => {
    const stat = getExpectedPhysicalStat('bodyForging'); // 10
    const expected = stat * 1 * realmScaling['bodyForging']; // 10 * 1 * 1.0
    expect(getScaledStat('bodyForging', 'Early', 1)).toBeCloseTo(expected, 10);
  });

  it('bodyForging Middle: diff from meridianOpening - bodyForging (1.5), mult 0.3', () => {
    const stat = getExpectedPhysicalStat('bodyForging'); // 10
    const diff = realmScaling['meridianOpening'] - realmScaling['bodyForging']; // 1.5
    const scale = realmScaling['bodyForging'] + diff * 0.3; // 1.45
    expect(getScaledStat('bodyForging', 'Middle', 1)).toBeCloseTo(stat * scale, 10);
  });

  it('bodyForging Late: diff from meridianOpening - bodyForging (1.5), mult 0.5', () => {
    const stat = getExpectedPhysicalStat('bodyForging'); // 10
    const diff = realmScaling['meridianOpening'] - realmScaling['bodyForging']; // 1.5
    const scale = realmScaling['bodyForging'] + diff * 0.5; // 1.75
    expect(getScaledStat('bodyForging', 'Late', 1)).toBeCloseTo(stat * scale, 10);
  });

  it('mundane Early: lowest scaling (0.5 base, no progress)', () => {
    const stat = getExpectedPhysicalStat('mundane'); // 9.25
    expect(getScaledStat('mundane', 'Early', 1)).toBeCloseTo(stat * 0.5, 10);
  });

  it('mundane Middle: diff from bodyForging - mundane (0.5), mult 0.3', () => {
    const stat = getExpectedPhysicalStat('mundane'); // 9.25
    const diff = realmScaling['bodyForging'] - realmScaling['mundane']; // 0.5
    const scale = realmScaling['mundane'] + diff * 0.3; // 0.65
    expect(getScaledStat('mundane', 'Middle', 1)).toBeCloseTo(stat * scale, 10);
  });

  it('soulAscension Early: no progress mult (diff fixed at 5)', () => {
    const stat = getExpectedPhysicalStat('soulAscension');
    expect(getScaledStat('soulAscension', 'Early', 1)).toBeCloseTo(
      stat * realmScaling['soulAscension'],
      10,
    );
  });

  it('soulAscension Middle: fixed diff 5, mult 0.3', () => {
    const stat = getExpectedPhysicalStat('soulAscension');
    const scale = realmScaling['soulAscension'] + 5 * 0.3; // 41.5
    expect(getScaledStat('soulAscension', 'Middle', 1)).toBeCloseTo(stat * scale, 10);
  });

  it('soulAscension Late: fixed diff 5, mult 0.5', () => {
    const stat = getExpectedPhysicalStat('soulAscension');
    const scale = realmScaling['soulAscension'] + 5 * 0.5; // 42.5
    expect(getScaledStat('soulAscension', 'Late', 1)).toBeCloseTo(stat * scale, 10);
  });

  it('scales linearly with statMultiplier', () => {
    const base = getScaledStat('qiCondensation', 'Middle', 1);
    expect(getScaledStat('qiCondensation', 'Middle', 100)).toBeCloseTo(base * 100, 6);
  });

  it('lifeFlourishing Early: +7 bonus applies but pillarCreation does not', () => {
    const lfStat = getExpectedPhysicalStat('lifeFlourishing');
    const pcStat = getExpectedPhysicalStat('pillarCreation');
    // lifeFlourishing gets +7, so per-realm stat is noticeably higher
    expect(lfStat).toBeGreaterThan(pcStat + 6); // at least 7 more
  });

  it('getExpectedHealth delegates to getScaledStat with expectedHpPerFlesh', () => {
    expect(getExpectedHealth('bodyForging', 'Early')).toBeCloseTo(
      getScaledStat('bodyForging', 'Early', expectedHpPerFlesh),
      6,
    );
  });

  it('getExpectedPower delegates to getScaledStat with expectedPowerPerMuscle', () => {
    expect(getExpectedPower('coreFormation', 'Late')).toBeCloseTo(
      getScaledStat('coreFormation', 'Late', expectedPowerPerMuscle),
      6,
    );
  });

  it('getExpectedDefense delegates to getScaledStat with expectedDefensePerSkin', () => {
    expect(getExpectedDefense('meridianOpening', 'Middle')).toBeCloseTo(
      getScaledStat('meridianOpening', 'Middle', expectedDefensePerSkin),
      6,
    );
  });

  it('getExpectedBarrier delegates to getScaledStat with expectedBarrierPerDantian', () => {
    expect(getExpectedBarrier('worldShaping', 'Early')).toBeCloseTo(
      getScaledStat('worldShaping', 'Early', expectedBarrierPerDantian),
      6,
    );
  });

  it('getExpectedPool delegates to getScaledStat with expectedPoolPerDantian + expectedPoolPerFlesh', () => {
    expect(getExpectedPool('pillarCreation', 'Late')).toBeCloseTo(
      getScaledStat('pillarCreation', 'Late', expectedPoolPerDantian + expectedPoolPerFlesh),
      6,
    );
  });

  it('stat scales monotonically with realm progression', () => {
    const mundane = getScaledStat('mundane', 'Early', 1);
    const bodyForging = getScaledStat('bodyForging', 'Early', 1);
    const soulAscension = getScaledStat('soulAscension', 'Early', 1);
    expect(bodyForging).toBeGreaterThan(mundane);
    expect(soulAscension).toBeGreaterThan(bodyForging);
  });

  it('stat scales monotonically within a realm: Early < Middle < Late', () => {
    const early = getScaledStat('coreFormation', 'Early', 1);
    const middle = getScaledStat('coreFormation', 'Middle', 1);
    const late = getScaledStat('coreFormation', 'Late', 1);
    expect(middle).toBeGreaterThan(early);
    expect(late).toBeGreaterThan(middle);
  });
});
