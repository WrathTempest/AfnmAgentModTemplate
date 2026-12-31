import { describe, it, expect } from 'vitest';
import {
  getCraftSkillCap,
  isRecipeUnderCap,
  isAtOrAboveCraftSkillCap,
  isRecipeAtOrBelowPlayerRealm,
} from './getCraftSkillCap';

// ---------------------------------------------------------------------------
// getCraftSkillCap
// ---------------------------------------------------------------------------

describe('getCraftSkillCap', () => {
  describe('mundane realm', () => {
    it('Early uses the Body Forging cap', () => {
      expect(getCraftSkillCap('mundane', 'Early')).toBe(60);
    });

    it('Middle uses the Body Forging cap', () => {
      expect(getCraftSkillCap('mundane', 'Middle')).toBe(120);
    });

    it('Late uses the Body Forging cap', () => {
      expect(getCraftSkillCap('mundane', 'Late')).toBe(200);
    });
  });

  describe('bodyForging realm', () => {
    it('Early returns 60', () => {
      expect(getCraftSkillCap('bodyForging', 'Early')).toBe(60);
    });

    it('Middle returns 120', () => {
      expect(getCraftSkillCap('bodyForging', 'Middle')).toBe(120);
    });

    it('Late returns 200', () => {
      expect(getCraftSkillCap('bodyForging', 'Late')).toBe(200);
    });
  });

  describe('meridianOpening realm', () => {
    it('Early returns 260', () => {
      expect(getCraftSkillCap('meridianOpening', 'Early')).toBe(260);
    });

    it('Middle returns 320', () => {
      expect(getCraftSkillCap('meridianOpening', 'Middle')).toBe(320);
    });

    it('Late returns 400', () => {
      expect(getCraftSkillCap('meridianOpening', 'Late')).toBe(400);
    });
  });

  describe('qiCondensation realm', () => {
    // Note: floating-point arithmetic means 200 * (3-1+0.3) = 459.999... → floor 459
    it('Early returns 459 (floating-point floor)', () => {
      expect(getCraftSkillCap('qiCondensation', 'Early')).toBe(459);
    });

    it('Middle returns 520', () => {
      expect(getCraftSkillCap('qiCondensation', 'Middle')).toBe(520);
    });

    it('Late returns 600', () => {
      expect(getCraftSkillCap('qiCondensation', 'Late')).toBe(600);
    });
  });

  describe('higher realms', () => {
    it('coreFormation Early returns 660', () => {
      expect(getCraftSkillCap('coreFormation', 'Early')).toBe(660);
    });

    it('pillarCreation Late returns 1000', () => {
      expect(getCraftSkillCap('pillarCreation', 'Late')).toBe(1000);
    });
  });

  it('cap increases with higher realm', () => {
    expect(getCraftSkillCap('meridianOpening', 'Early')).toBeGreaterThan(
      getCraftSkillCap('bodyForging', 'Late'),
    );
  });

  it('cap increases with later progress within the same realm', () => {
    expect(getCraftSkillCap('bodyForging', 'Late')).toBeGreaterThan(
      getCraftSkillCap('bodyForging', 'Middle'),
    );
    expect(getCraftSkillCap('bodyForging', 'Middle')).toBeGreaterThan(
      getCraftSkillCap('bodyForging', 'Early'),
    );
  });
});

// ---------------------------------------------------------------------------
// isRecipeUnderCap
// ---------------------------------------------------------------------------

describe('isRecipeUnderCap', () => {
  it('returns true when player craft skill is strictly below the recipe cap', () => {
    // bodyForging Early cap = 60
    expect(isRecipeUnderCap('bodyForging', 'Early', 50)).toBe(true);
  });

  it('returns false when player craft skill equals the recipe cap', () => {
    // bodyForging Early cap = 60
    expect(isRecipeUnderCap('bodyForging', 'Early', 60)).toBe(false);
  });

  it('returns false when player craft skill exceeds the recipe cap', () => {
    // bodyForging Early cap = 60
    expect(isRecipeUnderCap('bodyForging', 'Early', 100)).toBe(false);
  });

  it('returns true for a low-level recipe when player has 0 craft skill', () => {
    // bodyForging Early cap = 60; 0 < 60 → true
    expect(isRecipeUnderCap('bodyForging', 'Early', 0)).toBe(true);
  });

  it('returns true when skill is well below a high-realm recipe cap', () => {
    // meridianOpening Late cap = 400
    expect(isRecipeUnderCap('meridianOpening', 'Late', 300)).toBe(true);
  });

  it('uses the Body Forging cap for a mundane Late recipe', () => {
    expect(isRecipeUnderCap('mundane', 'Late', 199)).toBe(true);
    expect(isRecipeUnderCap('mundane', 'Late', 200)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// isAtOrAboveCraftSkillCap
// ---------------------------------------------------------------------------

describe('isAtOrAboveCraftSkillCap', () => {
  it('does not unlock mundane Early instant crafting at zero skill', () => {
    expect(isAtOrAboveCraftSkillCap(0, 'mundane', 'Early')).toBe(false);
  });

  it('returns true when craft skill equals the cap', () => {
    // bodyForging Early cap = 60
    expect(isAtOrAboveCraftSkillCap(60, 'bodyForging', 'Early')).toBe(true);
  });

  it('returns true when craft skill exceeds the cap', () => {
    // bodyForging Early cap = 60
    expect(isAtOrAboveCraftSkillCap(100, 'bodyForging', 'Early')).toBe(true);
  });

  it('returns false when craft skill is below the cap', () => {
    // bodyForging Early cap = 60
    expect(isAtOrAboveCraftSkillCap(59, 'bodyForging', 'Early')).toBe(false);
  });

  it('returns false for 0 craft skill at bodyForging Early (cap = 60)', () => {
    expect(isAtOrAboveCraftSkillCap(0, 'bodyForging', 'Early')).toBe(false);
  });

  it('returns true at bodyForging Late cap of 200', () => {
    expect(isAtOrAboveCraftSkillCap(200, 'bodyForging', 'Late')).toBe(true);
  });

  it('returns false just below bodyForging Late cap', () => {
    expect(isAtOrAboveCraftSkillCap(199, 'bodyForging', 'Late')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// isRecipeAtOrBelowPlayerRealm
// ---------------------------------------------------------------------------

describe('isRecipeAtOrBelowPlayerRealm', () => {
  it('keeps mundane below Body Forging even when their caps overlap', () => {
    expect(isRecipeAtOrBelowPlayerRealm('mundane', 'Late', 'bodyForging', 'Early')).toBe(true);
    expect(isRecipeAtOrBelowPlayerRealm('bodyForging', 'Early', 'mundane', 'Late')).toBe(false);
  });

  it('returns true when recipe realm is below player realm', () => {
    // bodyForging Early (60) <= meridianOpening Early (260)
    expect(isRecipeAtOrBelowPlayerRealm('bodyForging', 'Early', 'meridianOpening', 'Early')).toBe(
      true,
    );
  });

  it('returns false when recipe realm is above player realm', () => {
    // meridianOpening Early (260) > bodyForging Late (200)
    expect(isRecipeAtOrBelowPlayerRealm('meridianOpening', 'Early', 'bodyForging', 'Late')).toBe(
      false,
    );
  });

  it('returns true when recipe and player are the same realm and progress', () => {
    // bodyForging Early (60) <= bodyForging Early (60)
    expect(isRecipeAtOrBelowPlayerRealm('bodyForging', 'Early', 'bodyForging', 'Early')).toBe(true);
  });

  it('returns false when recipe is later progress in same realm than player', () => {
    // bodyForging Late (200) > bodyForging Early (60)
    expect(isRecipeAtOrBelowPlayerRealm('bodyForging', 'Late', 'bodyForging', 'Early')).toBe(false);
  });

  it('returns true when recipe is earlier progress in same realm than player', () => {
    // bodyForging Early (60) <= bodyForging Late (200)
    expect(isRecipeAtOrBelowPlayerRealm('bodyForging', 'Early', 'bodyForging', 'Late')).toBe(true);
  });

  it('returns true when comparing high-realm recipe to even higher realm player', () => {
    // meridianOpening Late (400) <= qiCondensation Late (600)
    expect(isRecipeAtOrBelowPlayerRealm('meridianOpening', 'Late', 'qiCondensation', 'Late')).toBe(
      true,
    );
  });
});
