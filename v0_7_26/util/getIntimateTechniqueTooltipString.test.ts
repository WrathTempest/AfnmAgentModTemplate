import { describe, it, expect } from 'vitest';
import { getIntimateTechniqueTooltipString } from './getIntimateTechniqueTooltipString';
import { IntimateTechnique } from '../types/dualCultivation';

function makeTechnique(overrides: Partial<IntimateTechnique> = {}): IntimateTechnique {
  return {
    name: 'TestTechnique',
    condition: '',
    type: 'tender',
    icon: 'test.webp',
    energyCost: 0,
    effects: [],
    ...overrides,
  };
}

const numSpan = (n: number | string) => `<span class="tooltip-num">${n}</span>`;

describe('getIntimateTechniqueTooltipString', () => {
  describe('no effects, no tooltip', () => {
    it('returns a period for empty technique (finalizeTooltip appends period)', () => {
      const result = getIntimateTechniqueTooltipString(makeTechnique());
      expect(result).toBe('.');
    });
  });

  describe('plain string tooltip', () => {
    it('returns tooltip with period appended', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ tooltip: 'A pleasant technique' }),
      );
      expect(result).toContain('A pleasant technique');
      expect(result.endsWith('.')).toBe(true);
    });

    it('capitalises the first letter', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ tooltip: 'increases harmony' }),
      );
      expect(result[0]).toBe('I');
    });

    it('does not double-append a period when tooltip already ends with one', () => {
      const result = getIntimateTechniqueTooltipString(makeTechnique({ tooltip: 'Already done.' }));
      expect(result.endsWith('..')).toBe(false);
      expect(result.endsWith('.')).toBe(true);
    });
  });

  describe('auto-generated template from effects', () => {
    it('generates gain/satisfaction template for a positive satisfaction effect', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ effects: [{ kind: 'satisfaction', amount: 10 }] }),
      );
      expect(result).toMatch(/gain/i);
      expect(result).toContain(numSpan(10));
      expect(result).toContain('satisfaction');
      expect(result.endsWith('.')).toBe(true);
    });

    it('generates lose/satisfaction template for a negative satisfaction effect', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ effects: [{ kind: 'satisfaction', amount: -5 }] }),
      );
      expect(result).toMatch(/lose/i);
      expect(result).toContain(numSpan(5));
      expect(result).toContain('satisfaction');
    });

    it('capitalises the first word of an auto-generated template', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ effects: [{ kind: 'satisfaction', amount: 8 }] }),
      );
      expect(result[0]).toBe('G'); // "Gain ..."
    });

    it('generates inflict/pain template for positive pain effect', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ effects: [{ kind: 'pain', amount: 15 }] }),
      );
      expect(result).toMatch(/inflict/i);
      expect(result).toContain(numSpan(15));
      expect(result).toContain('pain');
    });

    it('generates remove/pain template for negative pain effect', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ effects: [{ kind: 'pain', amount: -7 }] }),
      );
      expect(result).toMatch(/remove/i);
      expect(result).toContain(numSpan(7));
      expect(result).toContain('pain');
    });

    it('generates gain/harmony template for positive harmony effect', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ effects: [{ kind: 'harmony', amount: 20 }] }),
      );
      expect(result).toMatch(/gain/i);
      expect(result).toContain(numSpan(20));
      expect(result).toContain('harmony');
    });

    it('generates lose/harmony template for negative harmony effect', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ effects: [{ kind: 'harmony', amount: -3 }] }),
      );
      expect(result).toMatch(/lose/i);
      expect(result).toContain(numSpan(3));
      expect(result).toContain('harmony');
    });

    it('generates gain/excitement template for positive excitement effect', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ effects: [{ kind: 'excitement', amount: 12 }] }),
      );
      expect(result).toMatch(/gain/i);
      expect(result).toContain(numSpan(12));
      expect(result).toContain('excitement');
    });

    it('generates gain/rhythm template for positive rhythm effect', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ effects: [{ kind: 'rhythm', amount: 6 }] }),
      );
      expect(result).toMatch(/gain/i);
      expect(result).toContain(numSpan(6));
      expect(result).toContain('rhythm');
    });

    it('joins multiple effects with " and "', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({
          effects: [
            { kind: 'satisfaction', amount: 10 },
            { kind: 'harmony', amount: 5 },
          ],
        }),
      );
      expect(result).toContain(' and ');
      expect(result).toContain('satisfaction');
      expect(result).toContain('harmony');
    });

    it('uses absolute value for amount display', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ effects: [{ kind: 'pain', amount: -25 }] }),
      );
      // Should display 25, not -25
      expect(result).toContain(numSpan(25));
      expect(result).not.toContain('-25');
    });

    it('floors fractional amounts', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ effects: [{ kind: 'satisfaction', amount: 7.9 }] }),
      );
      // Math.floor(Math.abs(7.9)) = 7
      expect(result).toContain(numSpan(7));
    });
  });

  describe('typeMultiplier option', () => {
    it('increases satisfaction amount by typeMultiplier factor', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ effects: [{ kind: 'satisfaction', amount: 10 }] }),
        { typeMultiplier: 0.5 },
      );
      // amount = 10 * (1 + 0.5) = 15
      expect(result).toContain(numSpan(15));
    });

    it('typeMultiplier does not affect non-satisfaction effects', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ effects: [{ kind: 'harmony', amount: 10 }] }),
        { typeMultiplier: 0.5 },
      );
      // harmony is unaffected by typeMultiplier
      expect(result).toContain(numSpan(10));
    });

    it('typeMultiplier defaults to 0 when not provided', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ effects: [{ kind: 'satisfaction', amount: 10 }] }),
      );
      // amount = 10 * (1 + 0) = 10
      expect(result).toContain(numSpan(10));
    });
  });

  describe('satisfactionMultiplier option', () => {
    it('multiplies positive satisfaction gains', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ effects: [{ kind: 'satisfaction', amount: 10 }] }),
        { satisfactionMultiplier: 1.5 },
      );

      expect(result).toContain(numSpan(15));
    });

    it('does not multiply satisfaction losses', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ effects: [{ kind: 'satisfaction', amount: -10 }] }),
        { satisfactionMultiplier: 1.5 },
      );

      expect(result).toContain(numSpan(10));
      expect(result).not.toContain(numSpan(15));
    });
  });

  describe('resources option', () => {
    it('excitement resource boosts satisfaction by 10% per point', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ effects: [{ kind: 'satisfaction', amount: 10 }] }),
        { resources: { pain: 0, harmony: 0, excitement: 2, rhythm: 0 } },
      );
      // base = 10*(1+0) = 10, excitement bonus = 10 * 2 * 0.1 = 2, total = 12
      expect(result).toContain(numSpan(12));
    });

    it('excitement resource does not affect non-satisfaction effects', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ effects: [{ kind: 'harmony', amount: 10 }] }),
        { resources: { pain: 0, harmony: 0, excitement: 5, rhythm: 0 } },
      );
      expect(result).toContain(numSpan(10));
    });

    it('zero excitement has no effect on satisfaction', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ effects: [{ kind: 'satisfaction', amount: 10 }] }),
        { resources: { pain: 0, harmony: 0, excitement: 0, rhythm: 0 } },
      );
      expect(result).toContain(numSpan(10));
    });

    it('combines typeMultiplier and excitement resource for satisfaction', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ effects: [{ kind: 'satisfaction', amount: 10 }] }),
        { typeMultiplier: 1, resources: { pain: 0, harmony: 0, excitement: 1, rhythm: 0 } },
      );
      // base = 10*(1+1) = 20, excitement bonus = 20*1*0.1 = 2, total = 22
      expect(result).toContain(numSpan(22));
    });
  });

  describe('rawTemplate option', () => {
    it('returns the pre-translation template with {N} placeholders when rawTemplate is true', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ effects: [{ kind: 'satisfaction', amount: 10 }] }),
        { rawTemplate: true },
      );
      // Returns template before translation (should have {0} placeholder, not final HTML)
      expect(result).toContain('{0}');
      // Should not contain the final span HTML
      expect(result).not.toContain('<span');
    });

    it('rawTemplate preserves the tooltip text structure', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({ tooltip: 'Gain {amount} harmony', effects: [] }),
        { rawTemplate: true },
      );
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });
  });

  describe('custom tooltip template', () => {
    it('uses the custom tooltip string as a template', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({
          tooltip: '{verb} {amount} {resource} in a rush',
          effects: [{ kind: 'harmony', amount: 8 }],
        }),
      );
      expect(result).toMatch(/gain/i);
      expect(result).toContain(numSpan(8));
      expect(result).toContain('harmony');
      expect(result).toContain('in a rush');
    });

    it('can reference effects by index', () => {
      const result = getIntimateTechniqueTooltipString(
        makeTechnique({
          tooltip: '{[0].verb} {[0].amount} {[0].resource}',
          effects: [{ kind: 'pain', amount: 5 }],
        }),
      );
      expect(result).toMatch(/inflict/i);
      expect(result).toContain(numSpan(5));
      expect(result).toContain('pain');
    });
  });
});
