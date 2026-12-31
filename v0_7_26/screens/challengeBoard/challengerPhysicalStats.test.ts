import { describe, expect, it } from 'vitest';
import { realms, type Realm } from '../../types/realm';
import { physicalStatistics } from '../../types/stat';
import { getChallengerPhysicalStats, getChallengerStatBudget } from './challengerPhysicalStats';

describe('challenge seal stat budgets', () => {
  const lateBudgets: Record<Realm, number> = {
    mundane: 64,
    bodyForging: 70,
    meridianOpening: 75,
    qiCondensation: 91,
    coreFormation: 98,
    pillarCreation: 118,
    lifeFlourishing: 152,
    worldShaping: 154,
    innerGenesis: 156,
    soulAscension: 158,
  };

  it.each(realms)('accounts for all rewards and minor breakthroughs in %s', (realm) => {
    const late = lateBudgets[realm];
    expect(getChallengerStatBudget(realm, 'Late')).toBe(late);
    expect(getChallengerStatBudget(realm, 'Middle')).toBe(late - (realm === 'mundane' ? 0 : 1));
    expect(getChallengerStatBudget(realm, 'Early')).toBe(late - (realm === 'mundane' ? 0 : 2));
  });

  it('apportions whole stat points by ratio without inflating the realm pool', () => {
    const stats = getChallengerPhysicalStats('lifeFlourishing', 'Late', {
      eyes: 0.4,
      muscles: 0.2,
      flesh: 0.1,
      meridians: 0.1,
      dantian: 0.1,
      digestion: 0.1,
    });
    expect(stats).toEqual({
      eyes: 61,
      meridians: 15,
      dantian: 15,
      muscles: 31,
      digestion: 15,
      flesh: 15,
    });
    expect(Object.values(stats).reduce((sum, value) => sum + value, 0)).toBe(152);
  });

  it('uses the full budget for legacy, partial, and empty distributions', () => {
    const distributions: (Record<string, number> | null | undefined)[] = [
      undefined,
      null,
      {},
      { eyes: 1 },
      {
        eyes: 0,
        muscles: 0,
        flesh: 0,
        meridians: 0,
        dantian: 0,
        digestion: 0,
      },
    ];
    for (const ratios of distributions) {
      const stats = getChallengerPhysicalStats('pillarCreation', 'Late', ratios);
      expect(physicalStatistics.every((stat) => Number.isInteger(stats[stat]))).toBe(true);
      expect(Object.values(stats).reduce((sum, value) => sum + value, 0)).toBe(118);
    }
  });
});
