import { basePhysicalStats } from '../types/stat';
import { getPhysicalStatValue } from './physicalStatScaling';
/**
 * Tests for item kind colors, technique gradient, flag utilities, and
 * combat-eye/barrier formula functions.
 */
import { describe, it, expect } from 'vitest';
import { itemKinds } from '../types/item';
import { techniqueElements } from '../types/element';
import { getItemBorderCol } from './getItemBorderCol';
import { getTechniqueBackgroundGradient } from './getTechniqueBackgroundGradient';
import { flag, itemFlag } from './flag';
import { getPartyUpFlag } from './getPartyUpFlag';
import { getRelPathFlag } from './getRelPathFlag';
import { getBattlesenseBonus } from './getBattlesenseBonus';

// ---------------------------------------------------------------------------
// getItemBorderCol
// ---------------------------------------------------------------------------

describe('getItemBorderCol', () => {
  it('returns a string for every known item kind', () => {
    for (const kind of itemKinds) {
      const result = getItemBorderCol(kind);
      expect(result, `expected color for kind "${kind}"`).toBeDefined();
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    }
  });

  it('technique returns purple-ish color', () => {
    expect(getItemBorderCol('technique')).toBe('#a36585');
  });

  it('manual shares color with technique', () => {
    expect(getItemBorderCol('manual')).toBe(getItemBorderCol('technique'));
  });

  it('treasure returns gold', () => {
    expect(getItemBorderCol('treasure')).toBe('gold');
  });

  it('clothing returns teal-ish color', () => {
    expect(getItemBorderCol('clothing')).toBe('#6acacc');
  });

  it('talisman returns blue-purple color', () => {
    expect(getItemBorderCol('talisman')).toBe('#5e65b8');
  });

  it('artefact returns red color', () => {
    expect(getItemBorderCol('artefact')).toBe('#bf432a');
  });

  it('pill, concoction and consumable share the same color', () => {
    const pillColor = getItemBorderCol('pill');
    expect(getItemBorderCol('concoction')).toBe(pillColor);
    expect(getItemBorderCol('consumable')).toBe(pillColor);
  });

  it('cauldron returns green color', () => {
    expect(getItemBorderCol('cauldron')).toBe('#32bf50');
  });

  it('flame returns orange color', () => {
    expect(getItemBorderCol('flame')).toBe('#e36307');
  });

  it('breakthrough and pillar_shard share the same gold color', () => {
    const color = getItemBorderCol('breakthrough');
    expect(getItemBorderCol('pillar_shard')).toBe(color);
    expect(color).toBe('#edac07');
  });

  it('mount returns a distinct color', () => {
    expect(getItemBorderCol('mount')).toBe('#a7ccbb');
  });

  it('condensation_art returns cyan', () => {
    expect(getItemBorderCol('condensation_art')).toBe('cyan');
  });

  it('mystical_key returns dark purple', () => {
    expect(getItemBorderCol('mystical_key')).toBe('#400361');
  });

  it('transport_seal returns blue', () => {
    expect(getItemBorderCol('transport_seal')).toBe('#297eb3');
  });
});

// ---------------------------------------------------------------------------
// getTechniqueBackgroundGradient
// ---------------------------------------------------------------------------

describe('getTechniqueBackgroundGradient', () => {
  it('returns special gradient when type is origin', () => {
    const technique = {
      type: 'origin',
    } as Parameters<typeof getTechniqueBackgroundGradient>[0];
    const result = getTechniqueBackgroundGradient(technique);
    expect(result).toBe('radial-gradient(cyan 10%, white 60%, black)');
  });

  it('single-type technique returns elementToColour gradient', () => {
    // Single type only, should return the single-element radial gradient
    const result = getTechniqueBackgroundGradient({
      type: 'fist',
    } as Parameters<typeof getTechniqueBackgroundGradient>[0]);
    expect(result).toContain('gold');
    expect(result).toContain('radial-gradient');
  });

  it('dual-type technique sorts types and builds linear-gradient', () => {
    const result = getTechniqueBackgroundGradient({
      type: ['blood', 'fist'],
    } as Parameters<typeof getTechniqueBackgroundGradient>[0]);
    expect(result).toContain('linear-gradient');
    expect(result).toContain('radial-gradient');
  });

  it('dual-type gradient is the same regardless of type order', () => {
    const a = getTechniqueBackgroundGradient({
      type: ['blood', 'weapon'],
    } as Parameters<typeof getTechniqueBackgroundGradient>[0]);
    const b = getTechniqueBackgroundGradient({
      type: ['weapon', 'blood'],
    } as Parameters<typeof getTechniqueBackgroundGradient>[0]);
    expect(a).toBe(b);
  });

  it('returns a non-empty string for every single element type', () => {
    for (const element of techniqueElements) {
      const result = getTechniqueBackgroundGradient({
        type: element,
      } as Parameters<typeof getTechniqueBackgroundGradient>[0]);
      expect(result, `expected gradient for element "${element}"`).toBeTruthy();
    }
  });
});

// ---------------------------------------------------------------------------
// flag / itemFlag
// ---------------------------------------------------------------------------

describe('flag', () => {
  it('replaces spaces with underscores', () => {
    expect(flag('Aei Ma')).toBe('Aei_Ma');
  });

  it('replaces non-word characters', () => {
    // Hyphens, parentheses, dots → underscores
    expect(flag('Iron (Core)')).toBe('Iron__Core_');
  });

  it('leaves plain alphanumeric strings unchanged', () => {
    expect(flag('fireball')).toBe('fireball');
    expect(flag('Iron')).toBe('Iron');
  });

  it('handles empty string', () => {
    expect(flag('')).toBe('');
  });
});

describe('itemFlag', () => {
  it('produces the same result as flag', () => {
    expect(itemFlag('Iron Pill')).toBe(flag('Iron Pill'));
  });
});

// ---------------------------------------------------------------------------
// getPartyUpFlag
// ---------------------------------------------------------------------------

describe('getPartyUpFlag', () => {
  it('appends party to a character name and encodes as a flag', () => {
    // flag('Aei Maparty') → 'Aei_Maparty'
    expect(getPartyUpFlag('Aei Ma')).toBe('Aei_Maparty');
  });

  it('works for plain single-word names', () => {
    expect(getPartyUpFlag('Beishi')).toBe('Beishiparty');
  });
});

// ---------------------------------------------------------------------------
// getRelPathFlag
// ---------------------------------------------------------------------------

describe('getRelPathFlag', () => {
  it('produces relPath_<name>_<path> format', () => {
    expect(getRelPathFlag('Aei Ma', 'sworn')).toBe('relPath_Aei_Ma_sworn');
  });

  it('encodes character name with flag() replacing spaces', () => {
    expect(getRelPathFlag('Pi Lip', 'rival')).toBe('relPath_Pi_Lip_rival');
  });

  it('works for plain names', () => {
    expect(getRelPathFlag('Beishi', 'companion')).toBe('relPath_Beishi_companion');
  });
});

// ---------------------------------------------------------------------------
// critchance
// ---------------------------------------------------------------------------

describe('physical stat scaling: critchance', () => {
  it('returns 0 at baseline of 10 eyes', () => {
    expect(getPhysicalStatValue('critchance', { ...basePhysicalStats, eyes: 10 })).toBe(0);
  });

  it('increases by 2 per eye above 10', () => {
    expect(getPhysicalStatValue('critchance', { ...basePhysicalStats, eyes: 11 })).toBe(2);
    expect(getPhysicalStatValue('critchance', { ...basePhysicalStats, eyes: 20 })).toBe(20);
  });

  it('decreases by 2 per eye below 10', () => {
    expect(getPhysicalStatValue('critchance', { ...basePhysicalStats, eyes: 9 })).toBe(-2);
    expect(getPhysicalStatValue('critchance', { ...basePhysicalStats, eyes: 5 })).toBe(-10);
  });
});

// ---------------------------------------------------------------------------
// combatCritMultiplier
// ---------------------------------------------------------------------------

describe('physical stat scaling: combatCritMultiplier', () => {
  it('returns 125 at baseline of 10 eyes', () => {
    expect(getPhysicalStatValue('combatCritMultiplier', { ...basePhysicalStats, eyes: 10 })).toBe(
      125,
    );
  });

  it('increases by 10 per eye above 10', () => {
    expect(getPhysicalStatValue('combatCritMultiplier', { ...basePhysicalStats, eyes: 11 })).toBe(
      135,
    );
    expect(getPhysicalStatValue('combatCritMultiplier', { ...basePhysicalStats, eyes: 20 })).toBe(
      225,
    );
  });

  it('decreases by 10 per eye below 10', () => {
    expect(getPhysicalStatValue('combatCritMultiplier', { ...basePhysicalStats, eyes: 9 })).toBe(
      115,
    );
    expect(getPhysicalStatValue('combatCritMultiplier', { ...basePhysicalStats, eyes: 0 })).toBe(
      25,
    );
  });
});

// ---------------------------------------------------------------------------
// craftingCritMultiplier
// ---------------------------------------------------------------------------

describe('physical stat scaling: craftingCritMultiplier', () => {
  it('returns 125 at baseline of 10 eyes', () => {
    expect(getPhysicalStatValue('craftingCritMultiplier', { ...basePhysicalStats, eyes: 10 })).toBe(
      125,
    );
  });

  it('increases by 10 per eye above 10', () => {
    expect(getPhysicalStatValue('craftingCritMultiplier', { ...basePhysicalStats, eyes: 11 })).toBe(
      135,
    );
    expect(getPhysicalStatValue('craftingCritMultiplier', { ...basePhysicalStats, eyes: 20 })).toBe(
      225,
    );
  });

  it('decreases by 10 per eye below 10', () => {
    expect(getPhysicalStatValue('craftingCritMultiplier', { ...basePhysicalStats, eyes: 9 })).toBe(
      115,
    );
    expect(getPhysicalStatValue('craftingCritMultiplier', { ...basePhysicalStats, eyes: 0 })).toBe(
      25,
    );
  });
});

// ---------------------------------------------------------------------------
// getBattlesenseBonus
// ---------------------------------------------------------------------------

describe('getBattlesenseBonus', () => {
  it('returns 0 for 0 battlesense', () => {
    expect(getBattlesenseBonus(0)).toBe(0);
  });

  it('returns Math.ceil(battlesense / 5)', () => {
    expect(getBattlesenseBonus(5)).toBe(1);
    expect(getBattlesenseBonus(10)).toBe(2);
    expect(getBattlesenseBonus(1)).toBe(1); // ceil(0.2) = 1
    expect(getBattlesenseBonus(4)).toBe(1); // ceil(0.8) = 1
    expect(getBattlesenseBonus(6)).toBe(2); // ceil(1.2) = 2
  });
});

// ---------------------------------------------------------------------------
// maxbarrier
// ---------------------------------------------------------------------------

describe('physical stat scaling: maxbarrier', () => {
  it('returns the signed value for zero dantian', () => {
    expect(
      Math.floor(getPhysicalStatValue('maxbarrier', { ...basePhysicalStats, dantian: 0 }) * 1),
    ).toBe(-12500);
  });

  it('returns the dantian-scaled barrier value', () => {
    // 10 dantian, scaling 1.0 → 10000
    expect(
      Math.floor(getPhysicalStatValue('maxbarrier', { ...basePhysicalStats, dantian: 10 }) * 1),
    ).toBe(10000);
    // 10 dantian, scaling 0.5 → 5000
    expect(
      Math.floor(getPhysicalStatValue('maxbarrier', { ...basePhysicalStats, dantian: 10 }) * 0.5),
    ).toBe(5000);
  });

  it('floors the result', () => {
    // 1 dantian gives -10250, then scaling 0.0015 → floor(-15.375) = -16
    expect(
      Math.floor(getPhysicalStatValue('maxbarrier', { ...basePhysicalStats, dantian: 1 }) * 0.0015),
    ).toBe(-16);
    // 2 dantian gives -8000, then scaling 0.0005 → -4
    expect(
      Math.floor(getPhysicalStatValue('maxbarrier', { ...basePhysicalStats, dantian: 2 }) * 0.0005),
    ).toBe(-4);
  });

  it('scales linearly with dantian', () => {
    const base = Math.floor(
      getPhysicalStatValue('maxbarrier', { ...basePhysicalStats, dantian: 10 }) * 1,
    );
    expect(
      Math.floor(getPhysicalStatValue('maxbarrier', { ...basePhysicalStats, dantian: 20 }) * 1),
    ).toBe(base * 3.25);
    expect(
      Math.floor(getPhysicalStatValue('maxbarrier', { ...basePhysicalStats, dantian: 30 }) * 1),
    ).toBe(base * 5.5);
  });
});
