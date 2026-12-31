import { describe, expect, test } from 'vitest';
import { getMineDepth } from './getMineDepth';
import { getMineFlareCost } from './getMineFlareCost';
import { getNumericReward } from './getNumericReward';
import { getMaxToxicity } from './getMaxToxicity';
import { getToxicity } from './getToxicity';
import { getBattlesenseBonus } from './getBattlesenseBonus';
import { getRealmCraftSkillMult } from './deriveRecipeDifficulty';

// realms = ['mundane','bodyForging','meridianOpening','qiCondensation','coreFormation',
//           'pillarCreation','lifeFlourishing','worldShaping','innerGenesis','soulAscension']
// realmProgress = ['Early','Middle','Late'] (length 3)
// realmScaling = { mundane:0.5, bodyForging:1, meridianOpening:2.5, qiCondensation:5,
//                  coreFormation:8.5, pillarCreation:13, lifeFlourishing:18.5,
//                  worldShaping:25, innerGenesis:32.5, soulAscension:40 }

describe('getMineDepth', () => {
  // formula: realms.indexOf(realm) * 3 + realmProgress.indexOf(progress)
  test('mundane Early = 0', () => {
    expect(getMineDepth('mundane', 'Early')).toBe(0);
  });

  test('mundane Middle = 1', () => {
    expect(getMineDepth('mundane', 'Middle')).toBe(1);
  });

  test('mundane Late = 2', () => {
    expect(getMineDepth('mundane', 'Late')).toBe(2);
  });

  test('bodyForging Early = 3', () => {
    expect(getMineDepth('bodyForging', 'Early')).toBe(3);
  });

  test('bodyForging Middle = 4', () => {
    expect(getMineDepth('bodyForging', 'Middle')).toBe(4);
  });

  test('bodyForging Late = 5', () => {
    expect(getMineDepth('bodyForging', 'Late')).toBe(5);
  });

  test('qiCondensation Early = 9', () => {
    // index 3 * 3 + 0 = 9
    expect(getMineDepth('qiCondensation', 'Early')).toBe(9);
  });

  test('qiCondensation Late = 11', () => {
    // index 3 * 3 + 2 = 11
    expect(getMineDepth('qiCondensation', 'Late')).toBe(11);
  });

  test('soulAscension Early = 27', () => {
    // index 9 * 3 + 0 = 27
    expect(getMineDepth('soulAscension', 'Early')).toBe(27);
  });

  test('soulAscension Late = 29 (maximum depth)', () => {
    // index 9 * 3 + 2 = 29
    expect(getMineDepth('soulAscension', 'Late')).toBe(29);
  });

  test('depth increases monotonically with realm', () => {
    expect(getMineDepth('meridianOpening', 'Early')).toBeGreaterThan(
      getMineDepth('bodyForging', 'Late'),
    );
  });

  test('depth increases monotonically with progress within realm', () => {
    expect(getMineDepth('coreFormation', 'Middle')).toBeGreaterThan(
      getMineDepth('coreFormation', 'Early'),
    );
    expect(getMineDepth('coreFormation', 'Late')).toBeGreaterThan(
      getMineDepth('coreFormation', 'Middle'),
    );
  });
});

describe('getMineFlareCost', () => {
  // formula: floor(2 * (currentScaling + diff * progressScaling))
  // where diff = nextRealmScaling - currentScaling
  // progressScaling: Early=0, Middle=0.25, Late=0.5

  test('bodyForging Early: floor(2 * 1) = 2', () => {
    // currentScaling=1, nextScaling=2.5, diff=1.5, progressScaling=0
    // totalScaling = 1 + 1.5*0 = 1
    expect(getMineFlareCost('bodyForging', 'Early')).toBe(2);
  });

  test('bodyForging Middle: floor(2 * 1.375) = 2', () => {
    // totalScaling = 1 + 1.5*0.25 = 1.375, floor(2.75) = 2
    expect(getMineFlareCost('bodyForging', 'Middle')).toBe(2);
  });

  test('bodyForging Late: floor(2 * 1.75) = 3', () => {
    // totalScaling = 1 + 1.5*0.5 = 1.75, floor(3.5) = 3
    expect(getMineFlareCost('bodyForging', 'Late')).toBe(3);
  });

  test('meridianOpening Early: floor(2 * 2.5) = 5', () => {
    // currentScaling=2.5, nextScaling=5, diff=2.5, progressScaling=0
    expect(getMineFlareCost('meridianOpening', 'Early')).toBe(5);
  });

  test('meridianOpening Middle: floor(2 * 3.125) = 6', () => {
    // totalScaling = 2.5 + 2.5*0.25 = 3.125, floor(6.25) = 6
    expect(getMineFlareCost('meridianOpening', 'Middle')).toBe(6);
  });

  test('qiCondensation Early: floor(2 * 5) = 10', () => {
    // currentScaling=5, nextScaling=8.5, diff=3.5, progressScaling=0
    expect(getMineFlareCost('qiCondensation', 'Early')).toBe(10);
  });

  test('cost increases with realm progression', () => {
    expect(getMineFlareCost('coreFormation', 'Early')).toBeGreaterThan(
      getMineFlareCost('qiCondensation', 'Late'),
    );
  });

  test('within same realm: Late >= Middle >= Early', () => {
    expect(getMineFlareCost('pillarCreation', 'Late')).toBeGreaterThanOrEqual(
      getMineFlareCost('pillarCreation', 'Middle'),
    );
    expect(getMineFlareCost('pillarCreation', 'Middle')).toBeGreaterThanOrEqual(
      getMineFlareCost('pillarCreation', 'Early'),
    );
  });
});

describe('getNumericReward', () => {
  // formula: floor(base * (realmScaling[realm] + progressMult))
  // progressMult: Early=0, Middle=0.2, Late=0.4

  test('mundane Early: floor(100 * 0.5) = 50', () => {
    expect(getNumericReward(100, 'mundane', 'Early')).toBe(50);
  });

  test('mundane Late: floor(100 * 0.9) = 90', () => {
    // 0.5 + 0.4 = 0.9
    expect(getNumericReward(100, 'mundane', 'Late')).toBe(90);
  });

  test('bodyForging Early: floor(100 * 1) = 100', () => {
    expect(getNumericReward(100, 'bodyForging', 'Early')).toBe(100);
  });

  test('bodyForging Middle: floor(100 * 1.2) = 120', () => {
    expect(getNumericReward(100, 'bodyForging', 'Middle')).toBe(120);
  });

  test('bodyForging Late: floor(100 * 1.4) = 140', () => {
    expect(getNumericReward(100, 'bodyForging', 'Late')).toBe(140);
  });

  test('qiCondensation Early: floor(100 * 5) = 500', () => {
    expect(getNumericReward(100, 'qiCondensation', 'Early')).toBe(500);
  });

  test('qiCondensation Late: floor(100 * 5.4) = 540', () => {
    expect(getNumericReward(100, 'qiCondensation', 'Late')).toBe(540);
  });

  test('soulAscension Middle: floor(50 * 40.2) = 2010', () => {
    expect(getNumericReward(50, 'soulAscension', 'Middle')).toBe(2010);
  });

  test('base=0 always returns 0 regardless of realm', () => {
    expect(getNumericReward(0, 'innerGenesis', 'Late')).toBe(0);
  });

  test('reward scales with base', () => {
    expect(getNumericReward(200, 'bodyForging', 'Early')).toBe(200);
    expect(getNumericReward(300, 'bodyForging', 'Early')).toBe(300);
  });

  test('progress middle gives higher reward than early', () => {
    expect(getNumericReward(100, 'coreFormation', 'Middle')).toBeGreaterThan(
      getNumericReward(100, 'coreFormation', 'Early'),
    );
  });

  test('higher realm gives higher reward than lower realm', () => {
    expect(getNumericReward(100, 'soulAscension', 'Early')).toBeGreaterThan(
      getNumericReward(100, 'innerGenesis', 'Late'),
    );
  });
});

describe('getMaxToxicity', () => {
  // formula: 10 * 10 + (realms.indexOf(realm) - 1) * 10 * 9
  //        = 100 + (index - 1) * 90
  // mundane(0): 100 - 90 = 10
  // bodyForging(1): 100
  // meridianOpening(2): 190
  // soulAscension(9): 100 + 8*90 = 820

  test('mundane = 10', () => {
    expect(getMaxToxicity('mundane')).toBe(10);
  });

  test('bodyForging = 100', () => {
    expect(getMaxToxicity('bodyForging')).toBe(100);
  });

  test('meridianOpening = 190', () => {
    expect(getMaxToxicity('meridianOpening')).toBe(190);
  });

  test('qiCondensation = 280', () => {
    // index=3: 100 + (3-1)*90 = 280
    expect(getMaxToxicity('qiCondensation')).toBe(280);
  });

  test('coreFormation = 370', () => {
    // index=4: 100 + 3*90 = 370
    expect(getMaxToxicity('coreFormation')).toBe(370);
  });

  test('soulAscension = 820', () => {
    // index=9: 100 + 8*90 = 820
    expect(getMaxToxicity('soulAscension')).toBe(820);
  });

  test('max toxicity increases with realm', () => {
    expect(getMaxToxicity('innerGenesis')).toBeGreaterThan(getMaxToxicity('worldShaping'));
  });
});

describe('getToxicity', () => {
  // formula: floor(getMaxToxicity(realm) * multiplier)

  test('bodyForging at multiplier 1 = 100', () => {
    expect(getToxicity('bodyForging', 1)).toBe(100);
  });

  test('bodyForging at multiplier 0.5 = 50', () => {
    expect(getToxicity('bodyForging', 0.5)).toBe(50);
  });

  test('mundane at multiplier 1 = 10', () => {
    expect(getToxicity('mundane', 1)).toBe(10);
  });

  test('qiCondensation at multiplier 0.3: floor(280 * 0.3) = 84', () => {
    expect(getToxicity('qiCondensation', 0.3)).toBe(84);
  });

  test('multiplier 0 always returns 0', () => {
    expect(getToxicity('soulAscension', 0)).toBe(0);
  });

  test('fractional multiplier floors the result', () => {
    // meridianOpening = 190, 190 * (1/3) = 63.33 -> floor = 63
    expect(getToxicity('meridianOpening', 1 / 3)).toBe(63);
  });
});

describe('getBattlesenseBonus', () => {
  // formula: Math.ceil(battlesense / 5)

  test('0 battlesense = 0 bonus', () => {
    expect(getBattlesenseBonus(0)).toBe(0);
  });

  test('5 battlesense = 1 bonus', () => {
    expect(getBattlesenseBonus(5)).toBe(1);
  });

  test('10 battlesense = 2 bonus', () => {
    expect(getBattlesenseBonus(10)).toBe(2);
  });

  test('1 battlesense = 1 (ceil rounds up)', () => {
    expect(getBattlesenseBonus(1)).toBe(1);
  });

  test('4 battlesense = 1 (ceil(0.8) = 1)', () => {
    expect(getBattlesenseBonus(4)).toBe(1);
  });

  test('6 battlesense = 2 (ceil(1.2) = 2)', () => {
    expect(getBattlesenseBonus(6)).toBe(2);
  });

  test('100 battlesense = 20', () => {
    expect(getBattlesenseBonus(100)).toBe(20);
  });

  test('11 battlesense = 3 (ceil(2.2) = 3)', () => {
    expect(getBattlesenseBonus(11)).toBe(3);
  });
});

describe('getRealmCraftSkillMult', () => {
  // formula: 1 + getCraftSkillBonus((realms.indexOf(realm) - 1 + progressMult) * 70)
  // progressMult: Early=0, Middle=0.3, Late=0.7
  // getCraftSkillBonus(<=0) = 0

  test('mundane Early = 1.0 (skill=-70, no bonus)', () => {
    // (0-1+0)*70 = -70
    expect(getRealmCraftSkillMult('mundane', 'Early')).toBeCloseTo(1.0);
  });

  test('bodyForging Early = 1.0 (skill=0, no bonus)', () => {
    // (1-1+0)*70 = 0
    expect(getRealmCraftSkillMult('bodyForging', 'Early')).toBeCloseTo(1.0);
  });

  test('bodyForging Middle > bodyForging Early', () => {
    expect(getRealmCraftSkillMult('bodyForging', 'Middle')).toBeGreaterThan(
      getRealmCraftSkillMult('bodyForging', 'Early'),
    );
  });

  test('meridianOpening Early: skill=70, bonus = 23.1/100 ≈ 0.231', () => {
    // (2-1+0)*70 = 70, getCraftSkillBonus(70): seg=0, (70/100)*33=23.1, /100=0.231
    expect(getRealmCraftSkillMult('meridianOpening', 'Early')).toBeCloseTo(1.231, 2);
  });

  test('increases monotonically with realm', () => {
    expect(getRealmCraftSkillMult('qiCondensation', 'Early')).toBeGreaterThan(
      getRealmCraftSkillMult('meridianOpening', 'Late'),
    );
  });

  test('increases monotonically with progress within realm', () => {
    expect(getRealmCraftSkillMult('coreFormation', 'Late')).toBeGreaterThan(
      getRealmCraftSkillMult('coreFormation', 'Middle'),
    );
    expect(getRealmCraftSkillMult('coreFormation', 'Middle')).toBeGreaterThan(
      getRealmCraftSkillMult('coreFormation', 'Early'),
    );
  });

  test('soulAscension Late has highest multiplier', () => {
    expect(getRealmCraftSkillMult('soulAscension', 'Late')).toBeGreaterThan(
      getRealmCraftSkillMult('innerGenesis', 'Late'),
    );
  });
});
