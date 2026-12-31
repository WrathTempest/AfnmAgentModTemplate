import { describe, expect, it } from 'vitest';
import { getCraftingEquipmentStats } from './bonusPoolPerRealm';
import { getRealmCraftSkillMult } from './deriveRecipeDifficulty';

// ---------------------------------------------------------------------------
// getCraftingEquipmentStats
//
// Formula recap:
//   bonusPool = bonusPoolPerReam[realm][type]
//   rawStat   = getScaledStat(realm, realmProgress, 1) * 10
//             = statNumber * realmScaling * 10   (Early; progressMult=0)
//   poolSteps = bonusPool / 29
//   poolProgress = poolSteps / 7
//   scaledStat = Math.ceil(poolProgress * rawStat * factorN)
//   maxpool    = Math.ceil(bonusPool * factors.pool)
// ---------------------------------------------------------------------------

describe('getCraftingEquipmentStats', () => {
  const unitFactors = { pool: 1, control: 1, intensity: 1 };

  it('returns all zeros for mundane cauldron (bonusPool=0)', () => {
    const result = getCraftingEquipmentStats('mundane', 'Early', unitFactors, 'cauldron');
    expect(result).toEqual({ maxpool: 0, control: 0, intensity: 0 });
  });

  it('returns all zeros for mundane flame (bonusPool=0)', () => {
    const result = getCraftingEquipmentStats('mundane', 'Early', unitFactors, 'flame');
    expect(result).toEqual({ maxpool: 0, control: 0, intensity: 0 });
  });

  it('computes bodyForging Early cauldron correctly', () => {
    // bonusPool=20, rawStat=10*1*1*10=100
    // poolProgress=(20/29)/7=0.098523
    // scaledStat = Math.ceil(9.8523) = 10
    // maxpool = 20
    const result = getCraftingEquipmentStats('bodyForging', 'Early', unitFactors, 'cauldron');
    expect(result.maxpool).toBe(20);
    expect(result.control).toBe(10);
    expect(result.intensity).toBe(10);
  });

  it('computes bodyForging Early flame correctly (smaller bonus pool)', () => {
    // bonusPool=5, rawStat=100
    // poolProgress=(5/29)/7=0.024630
    // scaledStat = Math.ceil(2.463) = 3
    // maxpool = 5
    const result = getCraftingEquipmentStats('bodyForging', 'Early', unitFactors, 'flame');
    expect(result.maxpool).toBe(5);
    expect(result.control).toBe(3);
    expect(result.intensity).toBe(3);
  });

  it('cauldron bonus pool grows by realm', () => {
    const bf = getCraftingEquipmentStats('bodyForging', 'Early', unitFactors, 'cauldron');
    const mo = getCraftingEquipmentStats('meridianOpening', 'Early', unitFactors, 'cauldron');
    const qc = getCraftingEquipmentStats('qiCondensation', 'Early', unitFactors, 'cauldron');
    expect(mo.maxpool).toBeGreaterThan(bf.maxpool!);
    expect(qc.maxpool).toBeGreaterThan(mo.maxpool!);
    expect(mo.control).toBeGreaterThan(bf.control!);
    expect(qc.control).toBeGreaterThan(mo.control!);
  });

  it('soulAscension has largest bonus pool', () => {
    const sa = getCraftingEquipmentStats('soulAscension', 'Early', unitFactors, 'cauldron');
    const mo = getCraftingEquipmentStats('meridianOpening', 'Early', unitFactors, 'cauldron');
    expect(sa.maxpool).toBe(180);
    expect(sa.maxpool).toBeGreaterThan(mo.maxpool!);
    expect(sa.control).toBeGreaterThan(mo.control!);
  });

  it('pool factor scales maxpool linearly', () => {
    const x1 = getCraftingEquipmentStats(
      'bodyForging',
      'Early',
      { pool: 1, control: 1, intensity: 1 },
      'cauldron',
    );
    const x2 = getCraftingEquipmentStats(
      'bodyForging',
      'Early',
      { pool: 2, control: 1, intensity: 1 },
      'cauldron',
    );
    expect(x2.maxpool).toBe(2 * x1.maxpool!);
  });

  it('control/intensity factors scale output', () => {
    const base = getCraftingEquipmentStats(
      'qiCondensation',
      'Early',
      { pool: 1, control: 1, intensity: 1 },
      'cauldron',
    );
    const half = getCraftingEquipmentStats(
      'qiCondensation',
      'Early',
      { pool: 1, control: 0.5, intensity: 0.5 },
      'cauldron',
    );
    // halved factor should reduce control/intensity roughly by half (Math.ceil rounds up)
    expect(half.control).toBeLessThanOrEqual(base.control!);
    expect(half.intensity).toBeLessThanOrEqual(base.intensity!);
  });

  it('higher realmProgress increases control and intensity', () => {
    const early = getCraftingEquipmentStats('meridianOpening', 'Early', unitFactors, 'cauldron');
    const middle = getCraftingEquipmentStats('meridianOpening', 'Middle', unitFactors, 'cauldron');
    const late = getCraftingEquipmentStats('meridianOpening', 'Late', unitFactors, 'cauldron');
    // rawStat grows with progress but bonusPool stays fixed; control/intensity should grow
    expect(middle.control).toBeGreaterThan(early.control!);
    expect(late.control).toBeGreaterThan(middle.control!);
    // maxpool is independent of realmProgress (bonusPool is fixed per realm)
    expect(middle.maxpool).toBe(early.maxpool);
    expect(late.maxpool).toBe(early.maxpool);
  });

  it('cauldron provides larger maxpool than flame for same realm', () => {
    const cauldron = getCraftingEquipmentStats('pillarCreation', 'Early', unitFactors, 'cauldron');
    const flame = getCraftingEquipmentStats('pillarCreation', 'Early', unitFactors, 'flame');
    expect(cauldron.maxpool).toBeGreaterThan(flame.maxpool!);
  });

  it('soulAscension Late cauldron gives correct values', () => {
    // bonusPool=180, statNumber=24(+8 bonus from commit da6f5e32a), realmScaling=40, progressMult(Late)=5*0.5=2.5
    // rawStat = 24 * 1 * (40+2.5) * 10 = 24 * 42.5 * 10 = 10200
    // poolProgress=(180/29)/7=0.88670
    // scaledStat = Math.ceil(0.88670 * 10200) = Math.ceil(9044.4) = 9045
    const result = getCraftingEquipmentStats('soulAscension', 'Late', unitFactors, 'cauldron');
    expect(result.maxpool).toBe(180);
    expect(result.control).toBe(9045);
    expect(result.intensity).toBe(9045);
  });
});

// ---------------------------------------------------------------------------
// getRealmCraftSkillMult
//
// realmProgressMult = { Early:0, Middle:0.3, Late:0.7 }
// craftSkill = (realms.indexOf(realm) - 1 + progressMult) * 70
// result = 1 + getCraftSkillBonus(craftSkill)
// ---------------------------------------------------------------------------

describe('getRealmCraftSkillMult', () => {
  it('returns 1 for mundane Early (craftSkill = -70 → bonus=0)', () => {
    expect(getRealmCraftSkillMult('mundane', 'Early')).toBeCloseTo(1.0);
  });

  it('returns 1 for mundane Middle (craftSkill = -49 → bonus=0)', () => {
    expect(getRealmCraftSkillMult('mundane', 'Middle')).toBeCloseTo(1.0);
  });

  it('returns 1 for mundane Late (craftSkill = -21 → bonus=0)', () => {
    expect(getRealmCraftSkillMult('mundane', 'Late')).toBeCloseTo(1.0);
  });

  it('returns 1 for bodyForging Early (craftSkill = 0 → bonus=0)', () => {
    expect(getRealmCraftSkillMult('bodyForging', 'Early')).toBeCloseTo(1.0);
  });

  it('increases for bodyForging Middle (craftSkill = 21)', () => {
    // getCraftSkillBonus(21) = (21/100)*33 / 100 = 0.0693
    const result = getRealmCraftSkillMult('bodyForging', 'Middle');
    expect(result).toBeGreaterThan(1.0);
    expect(result).toBeCloseTo(1.0693, 3);
  });

  it('increases for bodyForging Late (craftSkill = 49)', () => {
    // getCraftSkillBonus(49) = (49/100)*33 / 100 = 0.1617
    const result = getRealmCraftSkillMult('bodyForging', 'Late');
    expect(result).toBeGreaterThan(getRealmCraftSkillMult('bodyForging', 'Middle'));
    expect(result).toBeCloseTo(1.1617, 3);
  });

  it('increases for meridianOpening Early (craftSkill = 70)', () => {
    // getCraftSkillBonus(70) = (70/100)*33 / 100 = 0.231
    const result = getRealmCraftSkillMult('meridianOpening', 'Early');
    expect(result).toBeCloseTo(1.231, 3);
  });

  it('increases across realm progression', () => {
    const mundane = getRealmCraftSkillMult('mundane', 'Early');
    const bfEarly = getRealmCraftSkillMult('bodyForging', 'Early');
    const bfMid = getRealmCraftSkillMult('bodyForging', 'Middle');
    const moEarly = getRealmCraftSkillMult('meridianOpening', 'Early');
    const qcEarly = getRealmCraftSkillMult('qiCondensation', 'Early');
    const saEarly = getRealmCraftSkillMult('soulAscension', 'Early');

    expect(bfEarly).toBeGreaterThanOrEqual(mundane);
    expect(bfMid).toBeGreaterThan(bfEarly);
    expect(moEarly).toBeGreaterThan(bfMid);
    expect(qcEarly).toBeGreaterThan(moEarly);
    expect(saEarly).toBeGreaterThan(qcEarly);
  });

  it('qiCondensation Early uses two craftSkill segments (craftSkill = 140)', () => {
    // segment=1, position=40
    // totalIncrease = 33 + (40/100)*29.7 = 33 + 11.88 = 44.88
    // bonus = 0.4488
    const result = getRealmCraftSkillMult('qiCondensation', 'Early');
    expect(result).toBeCloseTo(1.4488, 3);
  });

  it('soulAscension Early is significantly above 2.0 (high craftSkill)', () => {
    const result = getRealmCraftSkillMult('soulAscension', 'Early');
    expect(result).toBeGreaterThan(2.0);
  });
});
