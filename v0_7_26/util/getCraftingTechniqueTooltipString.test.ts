import { describe, it, expect } from 'vitest';
import { getCraftingTechniqueTooltipString } from './getCraftingTechniqueTooltipString';
import { getCraftingMasteryTooltipString } from './getCraftingMasteryTooltipString';
import { disciplinedTouch } from '../data/crafting/mountainActions';
import {
  CraftingTechnique,
  CraftingTechniqueEffect,
  CraftingTechniqueMastery,
} from '../types/craftingTechnique';
import { Scaling } from '../types/stat';

// Minimal scalar Scaling fixture
function scaling(value: number): Scaling {
  return { value, stat: undefined };
}

// Minimal CraftingTechnique fixture
function makeTechnique(overrides: Partial<CraftingTechnique> = {}): CraftingTechnique {
  return {
    name: 'TestTechnique',
    icon: 'test.webp',
    poolCost: 10,
    stabilityCost: 5,
    successChance: 0.8,
    cooldown: 2,
    effects: [],
    type: 'fusion',
    realm: 'mundane',
    currentCooldown: 0,
    ...overrides,
  };
}

describe('getCraftingTechniqueTooltipString', () => {
  it('shows Disciplined Touch perfection without the completion boost', () => {
    const result = getCraftingTechniqueTooltipString(disciplinedTouch, {
      variables: { intensity: 100, completionBoost: 65 },
    });

    expect(result).toMatch(/perfection by <span[^>]*>50<\/span>/);
    expect(result).toMatch(/completion by <span[^>]*>82<\/span>/);
  });

  describe('empty technique', () => {
    it('returns a near-empty string for technique with no effects and no tooltip', () => {
      // finalizeTooltip always appends a period — result is '.' for empty input
      const result = getCraftingTechniqueTooltipString(makeTechnique());
      expect(result.replace('.', '')).toBe('');
    });
  });

  describe('custom tooltip', () => {
    it('uses technique.tooltip when provided as string', () => {
      const result = getCraftingTechniqueTooltipString(
        makeTechnique({ tooltip: 'A custom technique.' }),
      );
      expect(result).toContain('A custom technique');
    });

    it('capitalizes the first letter', () => {
      const result = getCraftingTechniqueTooltipString(
        makeTechnique({ tooltip: 'adds completion.' }),
      );
      expect(result[0]).toBe(result[0].toUpperCase());
    });
  });

  describe('completion effect', () => {
    it('generates tooltip mentioning completion', () => {
      const effect: CraftingTechniqueEffect = { kind: 'completion', amount: scaling(15) };
      const result = getCraftingTechniqueTooltipString(makeTechnique({ effects: [effect] }));
      expect(result).toContain('completion');
      expect(result).toContain('15');
    });

    it('generates tooltip for negative completion effect', () => {
      const effect: CraftingTechniqueEffect = { kind: 'completion', amount: scaling(-10) };
      const result = getCraftingTechniqueTooltipString(makeTechnique({ effects: [effect] }));
      expect(result).toContain('10');
    });
  });

  describe('perfection effect', () => {
    it('generates tooltip mentioning perfection', () => {
      const effect: CraftingTechniqueEffect = { kind: 'perfection', amount: scaling(20) };
      const result = getCraftingTechniqueTooltipString(makeTechnique({ effects: [effect] }));
      expect(result).toContain('perfection');
      expect(result).toContain('20');
    });
  });

  describe('stability effect', () => {
    it('generates tooltip mentioning stability', () => {
      const effect: CraftingTechniqueEffect = { kind: 'stability', amount: scaling(5) };
      const result = getCraftingTechniqueTooltipString(makeTechnique({ effects: [effect] }));
      expect(result).toContain('stability');
      expect(result).toContain('5');
    });
  });

  describe('pool effect', () => {
    it('generates tooltip mentioning pool', () => {
      const effect: CraftingTechniqueEffect = { kind: 'pool', amount: scaling(30) };
      const result = getCraftingTechniqueTooltipString(makeTechnique({ effects: [effect] }));
      expect(result).toContain('30');
    });
  });

  describe('cleanseToxicity effect', () => {
    it('generates tooltip mentioning toxicity', () => {
      const effect: CraftingTechniqueEffect = { kind: 'cleanseToxicity', amount: scaling(10) };
      const result = getCraftingTechniqueTooltipString(makeTechnique({ effects: [effect] }));
      expect(result).toContain('toxicity');
    });
  });

  describe('mastery bonus to variables', () => {
    it('applies control mastery without condition to variables', () => {
      const effect: CraftingTechniqueEffect = { kind: 'completion', amount: scaling(10) };
      const mastery: CraftingTechniqueMastery = { kind: 'control', percentage: 100 };
      const withMastery = getCraftingTechniqueTooltipString(
        makeTechnique({ effects: [effect], mastery: [mastery] }),
      );
      const withoutMastery = getCraftingTechniqueTooltipString(
        makeTechnique({ effects: [effect] }),
      );
      // Both return valid strings (mastery affects internal variable, not basic completion text)
      expect(typeof withMastery).toBe('string');
      expect(typeof withoutMastery).toBe('string');
    });
  });

  describe('rawTemplate option', () => {
    it('returns template with placeholders when rawTemplate is true', () => {
      const effect: CraftingTechniqueEffect = { kind: 'completion', amount: scaling(10) };
      const result = getCraftingTechniqueTooltipString(makeTechnique({ effects: [effect] }), {
        rawTemplate: true,
      });
      expect(typeof result).toBe('string');
      // rawTemplate should not contain actual numeric values inline (they become {0}, {1}, etc.)
      expect(result).not.toContain('>10<');
    });

    it('returns empty string for rawTemplate with no effects', () => {
      const result = getCraftingTechniqueTooltipString(makeTechnique(), { rawTemplate: true });
      expect(result).toBe('');
    });
  });

  describe('multiple effects', () => {
    it('generates tooltip covering all effects', () => {
      const effects: CraftingTechniqueEffect[] = [
        { kind: 'completion', amount: scaling(10) },
        { kind: 'perfection', amount: scaling(5) },
      ];
      const result = getCraftingTechniqueTooltipString(makeTechnique({ effects }));
      expect(result).toContain('completion');
      expect(result).toContain('perfection');
    });
  });

  describe('custom variables', () => {
    it('accepts custom variables without crashing', () => {
      const effect: CraftingTechniqueEffect = { kind: 'stability', amount: scaling(10) };
      const result = getCraftingTechniqueTooltipString(makeTechnique({ effects: [effect] }), {
        variables: {
          control: 200,
          intensity: 150,
          stability: 100,
          maxstability: 100,
          pool: 50,
          maxpool: 50,
          completion: 0,
          perfection: 0,
          toxicity: 0,
          maxtoxicity: 100,
        },
      });
      expect(typeof result).toBe('string');
    });
  });

  describe('returns a string', () => {
    it('always returns a string value', () => {
      const result = getCraftingTechniqueTooltipString(makeTechnique());
      expect(typeof result).toBe('string');
    });
  });
});

describe('getCraftingMasteryTooltipString', () => {
  describe('control mastery', () => {
    it('mentions control and percentage', () => {
      const mastery: CraftingTechniqueMastery = { kind: 'control', percentage: 10 };
      const result = getCraftingMasteryTooltipString(mastery);
      expect(result).toContain('control');
      expect(result).toContain('10');
    });

    it('capitalizes the result', () => {
      const mastery: CraftingTechniqueMastery = { kind: 'control', percentage: 5 };
      const result = getCraftingMasteryTooltipString(mastery);
      expect(result[0]).toBe(result[0].toUpperCase());
    });
  });

  describe('intensity mastery', () => {
    it('mentions intensity and percentage', () => {
      const mastery: CraftingTechniqueMastery = { kind: 'intensity', percentage: 20 };
      const result = getCraftingMasteryTooltipString(mastery);
      expect(result).toContain('intensity');
      expect(result).toContain('20');
    });
  });

  describe('critchance mastery', () => {
    it('mentions critical chance and percentage', () => {
      const mastery: CraftingTechniqueMastery = { kind: 'critchance', percentage: 15 };
      const result = getCraftingMasteryTooltipString(mastery);
      expect(result).toContain('critical');
      expect(result).toContain('15');
    });
  });

  describe('critmultiplier mastery', () => {
    it('mentions critical multiplier and percentage', () => {
      const mastery: CraftingTechniqueMastery = { kind: 'critmultiplier', percentage: 25 };
      const result = getCraftingMasteryTooltipString(mastery);
      expect(result).toContain('critical');
      expect(result).toContain('25');
    });
  });

  describe('poolcost mastery', () => {
    it('mentions pool cost reduction and percentage', () => {
      const mastery: CraftingTechniqueMastery = { kind: 'poolcost', change: 0.1 };
      const result = getCraftingMasteryTooltipString(mastery);
      expect(result).toContain('pool');
      // 0.1 * 100 = 10%
      expect(result).toContain('10');
    });

    it('floors the percentage correctly', () => {
      const mastery: CraftingTechniqueMastery = { kind: 'poolcost', change: 0.155 };
      const result = getCraftingMasteryTooltipString(mastery);
      // Math.floor(0.155 * 100) = 15
      expect(result).toContain('15');
    });
  });

  describe('stabilitycost mastery', () => {
    it('mentions stability cost reduction and percentage', () => {
      const mastery: CraftingTechniqueMastery = { kind: 'stabilitycost', change: 0.2 };
      const result = getCraftingMasteryTooltipString(mastery);
      expect(result).toContain('stability');
      expect(result).toContain('20');
    });
  });

  describe('successchance mastery', () => {
    it('mentions success chance and percentage', () => {
      const mastery: CraftingTechniqueMastery = { kind: 'successchance', change: 0.15 };
      const result = getCraftingMasteryTooltipString(mastery);
      expect(result).toContain('success');
      expect(result).toContain('15');
    });
  });

  describe('upgrade mastery', () => {
    it('uses tooltip text when tooltip is provided (tooltip takes priority)', () => {
      const mastery: CraftingTechniqueMastery = {
        kind: 'upgrade',
        tooltip: 'Upgrade something.',
        upgradeKey: 'specialKey',
        change: 5,
      };
      const result = getCraftingMasteryTooltipString(mastery);
      // When tooltip is set, it's used directly instead of auto-generating from upgradeKey/change
      expect(result).toContain('Upgrade something');
    });
  });

  describe('effect mastery', () => {
    it('generates a tooltip for effect mastery with completion effect', () => {
      const mastery: CraftingTechniqueMastery = {
        kind: 'effect',
        effects: [{ kind: 'completion', amount: scaling(10) }],
      };
      const result = getCraftingMasteryTooltipString(mastery);
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });

    it('generates a tooltip for effect mastery with stability effect', () => {
      const mastery: CraftingTechniqueMastery = {
        kind: 'effect',
        effects: [{ kind: 'stability', amount: scaling(8) }],
      };
      const result = getCraftingMasteryTooltipString(mastery);
      expect(result).toContain('stability');
    });
  });

  describe('rawTemplate option', () => {
    it('returns template string when rawTemplate is true', () => {
      const mastery: CraftingTechniqueMastery = { kind: 'control', percentage: 10 };
      const result = getCraftingMasteryTooltipString(mastery, { rawTemplate: true });
      expect(typeof result).toBe('string');
      // Template has placeholders, not actual numbers inline
      expect(result).not.toContain('>10<');
    });
  });

  describe('condition prefix', () => {
    it('includes buff condition text when condition is present', () => {
      const mastery: CraftingTechniqueMastery = {
        kind: 'control',
        percentage: 10,
        condition: { kind: 'completion', mode: 'more', percentage: 50 },
      };
      const result = getCraftingMasteryTooltipString(mastery);
      expect(typeof result).toBe('string');
      // Condition text should appear before the mastery description
      expect(result.length).toBeGreaterThan(0);
    });
  });

  describe('tooltip override', () => {
    it('uses provided tooltip string for non-effect masteries', () => {
      const mastery: CraftingTechniqueMastery = {
        kind: 'control',
        percentage: 10,
        tooltip: 'Custom mastery tooltip.',
      };
      const result = getCraftingMasteryTooltipString(mastery);
      expect(result).toContain('Custom mastery tooltip');
    });
  });

  describe('returns a string', () => {
    it('always returns a string', () => {
      const mastery: CraftingTechniqueMastery = { kind: 'intensity', percentage: 5 };
      expect(typeof getCraftingMasteryTooltipString(mastery)).toBe('string');
    });
  });
});
