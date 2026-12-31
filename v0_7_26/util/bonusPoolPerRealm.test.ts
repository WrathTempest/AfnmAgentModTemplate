import { describe, it, expect } from 'vitest';
import { bonusPoolPerReam, getCraftingEquipmentStats } from './bonusPoolPerRealm';

// ---------------------------------------------------------------------------
// bonusPoolPerReam constant
// ---------------------------------------------------------------------------

describe('bonusPoolPerReam', () => {
  it('mundane has zero pool for both cauldron and flame', () => {
    expect(bonusPoolPerReam.mundane.cauldron).toBe(0);
    expect(bonusPoolPerReam.mundane.flame).toBe(0);
  });

  it('bodyForging has cauldron=20, flame=5', () => {
    expect(bonusPoolPerReam.bodyForging.cauldron).toBe(20);
    expect(bonusPoolPerReam.bodyForging.flame).toBe(5);
  });

  it('cauldron pool increases by 20 each realm', () => {
    expect(bonusPoolPerReam.meridianOpening.cauldron).toBe(40);
    expect(bonusPoolPerReam.qiCondensation.cauldron).toBe(60);
    expect(bonusPoolPerReam.coreFormation.cauldron).toBe(80);
    expect(bonusPoolPerReam.pillarCreation.cauldron).toBe(100);
    expect(bonusPoolPerReam.lifeFlourishing.cauldron).toBe(120);
    expect(bonusPoolPerReam.worldShaping.cauldron).toBe(140);
    expect(bonusPoolPerReam.innerGenesis.cauldron).toBe(160);
    expect(bonusPoolPerReam.soulAscension.cauldron).toBe(180);
  });

  it('flame pool increases by 10 each realm starting at 5', () => {
    expect(bonusPoolPerReam.meridianOpening.flame).toBe(20);
    expect(bonusPoolPerReam.qiCondensation.flame).toBe(30);
    expect(bonusPoolPerReam.coreFormation.flame).toBe(40);
    expect(bonusPoolPerReam.pillarCreation.flame).toBe(50);
    expect(bonusPoolPerReam.soulAscension.flame).toBe(90);
  });

  it('cauldron pool is always greater than flame pool for non-mundane realms', () => {
    for (const realm of [
      'bodyForging',
      'meridianOpening',
      'qiCondensation',
      'soulAscension',
    ] as const) {
      expect(bonusPoolPerReam[realm].cauldron).toBeGreaterThan(bonusPoolPerReam[realm].flame);
    }
  });
});

// ---------------------------------------------------------------------------
// getCraftingEquipmentStats
// ---------------------------------------------------------------------------

describe('getCraftingEquipmentStats', () => {
  const unitFactors = { pool: 1, control: 1, intensity: 1 };

  it('returns all zeros for mundane realm (cauldron)', () => {
    const result = getCraftingEquipmentStats('mundane', 'Early', unitFactors, 'cauldron');
    expect(result.maxpool).toBe(0);
    expect(result.control).toBe(0);
    expect(result.intensity).toBe(0);
  });

  it('returns all zeros for mundane realm (flame)', () => {
    const result = getCraftingEquipmentStats('mundane', 'Late', unitFactors, 'flame');
    expect(result.maxpool).toBe(0);
    expect(result.control).toBe(0);
    expect(result.intensity).toBe(0);
  });

  it('bodyForging Early cauldron: maxpool=20', () => {
    const result = getCraftingEquipmentStats('bodyForging', 'Early', unitFactors, 'cauldron');
    expect(result.maxpool).toBe(20);
  });

  it('bodyForging Early cauldron: control and intensity are positive', () => {
    const result = getCraftingEquipmentStats('bodyForging', 'Early', unitFactors, 'cauldron');
    expect(result.control).toBeGreaterThan(0);
    expect(result.intensity).toBeGreaterThan(0);
  });

  it('bodyForging Early flame: maxpool=5', () => {
    const result = getCraftingEquipmentStats('bodyForging', 'Early', unitFactors, 'flame');
    expect(result.maxpool).toBe(5);
  });

  it('control and intensity are equal when factors are symmetric and stats are same', () => {
    // expectedControlPerMeridian = expectedIntensityPerMuscle = 1, so rawControl = rawIntensity
    const result = getCraftingEquipmentStats('bodyForging', 'Early', unitFactors, 'cauldron');
    expect(result.control).toBe(result.intensity);
  });

  it('higher realm gives higher maxpool', () => {
    const body = getCraftingEquipmentStats('bodyForging', 'Early', unitFactors, 'cauldron');
    const meridian = getCraftingEquipmentStats('meridianOpening', 'Early', unitFactors, 'cauldron');
    expect(meridian.maxpool).toBeGreaterThan(body.maxpool!);
  });

  it('higher realm gives higher control', () => {
    const body = getCraftingEquipmentStats('bodyForging', 'Early', unitFactors, 'cauldron');
    const meridian = getCraftingEquipmentStats('meridianOpening', 'Early', unitFactors, 'cauldron');
    expect(meridian.control).toBeGreaterThan(body.control!);
  });

  it('pool factor scales maxpool', () => {
    const result1 = getCraftingEquipmentStats(
      'bodyForging',
      'Early',
      { pool: 1, control: 1, intensity: 1 },
      'cauldron',
    );
    const result2 = getCraftingEquipmentStats(
      'bodyForging',
      'Early',
      { pool: 2, control: 1, intensity: 1 },
      'cauldron',
    );
    expect(result2.maxpool).toBe(result1.maxpool! * 2);
  });

  it('control factor scales control output', () => {
    const result1 = getCraftingEquipmentStats(
      'meridianOpening',
      'Early',
      { pool: 1, control: 1, intensity: 1 },
      'cauldron',
    );
    const result2 = getCraftingEquipmentStats(
      'meridianOpening',
      'Early',
      { pool: 1, control: 2, intensity: 1 },
      'cauldron',
    );
    // control should be doubled (or very close to it due to ceil)
    expect(result2.control!).toBeGreaterThanOrEqual(result1.control! * 2 - 1);
  });

  it('zero control factor gives zero control', () => {
    const result = getCraftingEquipmentStats(
      'soulAscension',
      'Early',
      { pool: 1, control: 0, intensity: 1 },
      'cauldron',
    );
    expect(result.control).toBe(0);
  });

  it('Late progress gives higher control than Early due to progressMult', () => {
    const early = getCraftingEquipmentStats('bodyForging', 'Early', unitFactors, 'cauldron');
    const late = getCraftingEquipmentStats('bodyForging', 'Late', unitFactors, 'cauldron');
    expect(late.control).toBeGreaterThan(early.control!);
  });

  it('soulAscension cauldron maxpool=180 with pool factor=1', () => {
    const result = getCraftingEquipmentStats('soulAscension', 'Early', unitFactors, 'cauldron');
    expect(result.maxpool).toBe(180);
  });
});
