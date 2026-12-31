import { describe, expect, it } from 'vitest';
import { getCraftSkillBonus } from './getCraftSkillBonus';
import {
  getCraftSkillCap,
  isAtOrAboveCraftSkillCap,
  isRecipeAtOrBelowPlayerRealm,
  isRecipeUnderCap,
} from './getCraftSkillCap';

// getCraftSkillBonus: segment-based falloff
//   Segment 0-99: rate = 33 * 0.9^0 = 33
//   Segment 100-199: cumulative 33, rate = 33 * 0.9 = 29.7
//   Segment 200-299: cumulative 33+29.7=62.7, rate = 33 * 0.81 = 26.73
//   Return = totalIncrease / 100

describe('getCraftSkillBonus', () => {
  it('returns 0 for non-positive input', () => {
    expect(getCraftSkillBonus(0)).toBe(0);
    expect(getCraftSkillBonus(-1)).toBe(0);
    expect(getCraftSkillBonus(-100)).toBe(0);
  });

  it('returns fractional bonus within segment 0 (craft skill 1-99)', () => {
    // craftSkill=50: totalIncrease = (50/100)*33 = 16.5, bonus = 0.165
    expect(getCraftSkillBonus(50)).toBeCloseTo(0.165);
  });

  it('at boundary 100, accumulates one full segment', () => {
    // craftSkill=100: segment=1, pos=0, cumulative=33, bonus=0.33
    expect(getCraftSkillBonus(100)).toBeCloseTo(0.33);
  });

  it('within segment 1 (100-199) uses falloff rate', () => {
    // craftSkill=150: cumulative=33, partial=(50/100)*29.7=14.85, total=47.85, bonus=0.4785
    expect(getCraftSkillBonus(150)).toBeCloseTo(0.4785);
  });

  it('at boundary 200 accumulates two full segments', () => {
    // craftSkill=200: segment=2, cumulative=33+29.7=62.7, pos=0, bonus=0.627
    expect(getCraftSkillBonus(200)).toBeCloseTo(0.627);
  });

  it('applies falloff so each segment contributes less', () => {
    // bonus at 100 = 0.33 from segment 0
    // bonus at 200 - 0.33 = 0.297 from segment 1 (29.7% contribution)
    // bonus at 300 - 0.627 from segment 2 contribution should be less still
    const segment0 = getCraftSkillBonus(100);
    const seg0to1 = getCraftSkillBonus(200) - getCraftSkillBonus(100);
    const seg1to2 = getCraftSkillBonus(300) - getCraftSkillBonus(200);
    expect(seg0to1).toBeLessThan(segment0);
    expect(seg1to2).toBeLessThan(seg0to1);
  });

  it('bonus grows monotonically', () => {
    const values = [1, 50, 99, 100, 150, 200, 300, 500];
    for (let i = 1; i < values.length; i++) {
      expect(getCraftSkillBonus(values[i])).toBeGreaterThan(getCraftSkillBonus(values[i - 1]));
    }
  });
});

// getCraftSkillCap: floor(200 * (max(realmIndex, 1) - 1 + progressMultiplier))
// mundane shares Body Forging caps: Early=60, Middle=120, Late=200
// bodyForging(1): Early=60, Middle=120, Late=200
// meridianOpening(2): Early=260, Middle=320, Late=400

describe('getCraftSkillCap', () => {
  it('mundane uses Body Forging caps', () => {
    expect(getCraftSkillCap('mundane', 'Early')).toBe(60);
    expect(getCraftSkillCap('mundane', 'Middle')).toBe(120);
    expect(getCraftSkillCap('mundane', 'Late')).toBe(200);
  });

  it('bodyForging caps scale from 60 to 200', () => {
    expect(getCraftSkillCap('bodyForging', 'Early')).toBe(60);
    expect(getCraftSkillCap('bodyForging', 'Middle')).toBe(120);
    expect(getCraftSkillCap('bodyForging', 'Late')).toBe(200);
  });

  it('meridianOpening caps scale from 260 to 400', () => {
    expect(getCraftSkillCap('meridianOpening', 'Early')).toBe(260);
    expect(getCraftSkillCap('meridianOpening', 'Middle')).toBe(320);
    expect(getCraftSkillCap('meridianOpening', 'Late')).toBe(400);
  });

  it('soulAscension Late cap is 1800', () => {
    // realmIndex=9: floor(200*(9-1+1.0)) = floor(200*9) = 1800
    expect(getCraftSkillCap('soulAscension', 'Late')).toBe(1800);
  });

  it('cap strictly increases with realm and progress', () => {
    const bfEarly = getCraftSkillCap('bodyForging', 'Early');
    const bfLate = getCraftSkillCap('bodyForging', 'Late');
    const moEarly = getCraftSkillCap('meridianOpening', 'Early');
    expect(bfLate).toBeGreaterThan(bfEarly);
    expect(moEarly).toBeGreaterThan(bfLate);
  });
});

describe('isRecipeUnderCap', () => {
  it('player below cap earns skill from recipe', () => {
    // bodyForging Early cap = 60, player skill = 0
    expect(isRecipeUnderCap('bodyForging', 'Early', 0)).toBe(true);
  });

  it('player at or above cap does not earn skill', () => {
    // bodyForging Early cap = 60
    expect(isRecipeUnderCap('bodyForging', 'Early', 60)).toBe(false);
    expect(isRecipeUnderCap('bodyForging', 'Early', 100)).toBe(false);
  });

  it('mundane Early recipe can award skill below the Body Forging cap', () => {
    expect(isRecipeUnderCap('mundane', 'Early', 0)).toBe(true);
  });
});

describe('isAtOrAboveCraftSkillCap', () => {
  it('returns true when craft skill equals cap', () => {
    // bodyForging Early cap = 60
    expect(isAtOrAboveCraftSkillCap(60, 'bodyForging', 'Early')).toBe(true);
  });

  it('returns true when above cap', () => {
    expect(isAtOrAboveCraftSkillCap(200, 'bodyForging', 'Early')).toBe(true);
  });

  it('returns false when below cap', () => {
    expect(isAtOrAboveCraftSkillCap(59, 'bodyForging', 'Early')).toBe(false);
  });
});

describe('isRecipeAtOrBelowPlayerRealm', () => {
  it('recipe from same realm/progress is at player realm', () => {
    expect(isRecipeAtOrBelowPlayerRealm('bodyForging', 'Early', 'bodyForging', 'Early')).toBe(true);
  });

  it('recipe from lower realm is below player', () => {
    expect(isRecipeAtOrBelowPlayerRealm('mundane', 'Late', 'bodyForging', 'Early')).toBe(true);
  });

  it('recipe from higher realm is above player', () => {
    expect(isRecipeAtOrBelowPlayerRealm('meridianOpening', 'Early', 'bodyForging', 'Late')).toBe(
      false,
    );
  });

  it('recipe from same realm but later progress is above player', () => {
    expect(isRecipeAtOrBelowPlayerRealm('bodyForging', 'Late', 'bodyForging', 'Early')).toBe(false);
  });
});
