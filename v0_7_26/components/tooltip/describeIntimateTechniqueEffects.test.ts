/**
 * Tests for describeIntimateTechniqueEffects.
 *
 * Covers: default template generation, verb selection per effect kind,
 * amount formatting (floor + abs), typeMultiplier on satisfaction,
 * excitement resource boost, custom template substitution, multiple effects.
 */
import { describe, it, expect } from 'vitest';
import { describeIntimateTechniqueEffects } from './describeIntimateTechniqueEffects';
import { IntimateTechniqueEffect, IntimateResource } from '../../types/dualCultivation';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function emptyResources(): Record<IntimateResource, number> {
  return { pain: 0, harmony: 0, excitement: 0, rhythm: 0 };
}

function resources(
  overrides: Partial<Record<IntimateResource, number>>,
): Record<IntimateResource, number> {
  return { ...emptyResources(), ...overrides };
}

const numSpan = (n: number) => `<num>${n}</num>`;

// ---------------------------------------------------------------------------
// Satisfaction effects
// ---------------------------------------------------------------------------

describe('describeIntimateTechniqueEffects — satisfaction', () => {
  it('uses "gain" verb for positive satisfaction amount', () => {
    const result = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'satisfaction', amount: 10 }],
      emptyResources(),
      0,
    );
    expect(result).toContain('gain');
    expect(result).toContain(numSpan(10));
    expect(result).toContain('satisfaction');
  });

  it('uses "lose" verb for negative satisfaction amount', () => {
    const result = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'satisfaction', amount: -10 }],
      emptyResources(),
      0,
    );
    expect(result).toContain('lose');
    expect(result).toContain(numSpan(10));
  });

  it('floors the absolute amount', () => {
    const result = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'satisfaction', amount: 7.9 }],
      emptyResources(),
      0,
    );
    expect(result).toContain(numSpan(7));
    expect(result).not.toContain(numSpan(8));
  });

  it('uses floor of abs for negative fractional amounts', () => {
    const result = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'satisfaction', amount: -7.9 }],
      emptyResources(),
      0,
    );
    expect(result).toContain(numSpan(7));
  });

  it('applies typeMultiplier to satisfaction only', () => {
    const result = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'satisfaction', amount: 10 }],
      emptyResources(),
      0.5, // typeMultiplier: amount = 10 * 1.5 = 15
    );
    expect(result).toContain(numSpan(15));
  });

  it('typeMultiplier of 0 does not change the amount', () => {
    const result = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'satisfaction', amount: 10 }],
      emptyResources(),
      0,
    );
    expect(result).toContain(numSpan(10));
  });

  it('excitement resource boosts satisfaction when positive', () => {
    // amount = 10 * (1+0) = 10; then += 10 * 2 * 0.1 = 2 → 12
    const result = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'satisfaction', amount: 10 }],
      resources({ excitement: 2 }),
      0,
    );
    expect(result).toContain(numSpan(12));
  });

  it('excitement boost applies after typeMultiplier', () => {
    // amount = 10 * 1.5 = 15; then += 15 * 2 * 0.1 = 3 → 18
    const result = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'satisfaction', amount: 10 }],
      resources({ excitement: 2 }),
      0.5,
    );
    expect(result).toContain(numSpan(18));
  });

  it('zero excitement does not boost satisfaction', () => {
    const result = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'satisfaction', amount: 10 }],
      resources({ excitement: 0 }),
      0,
    );
    expect(result).toContain(numSpan(10));
  });

  it('negative excitement does not boost satisfaction', () => {
    const result = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'satisfaction', amount: 10 }],
      resources({ excitement: -1 }),
      0,
    );
    expect(result).toContain(numSpan(10));
  });
});

// ---------------------------------------------------------------------------
// Pain effects
// ---------------------------------------------------------------------------

describe('describeIntimateTechniqueEffects — pain', () => {
  it('uses "inflict" verb for positive pain amount', () => {
    const result = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'pain', amount: 5 }],
      emptyResources(),
      0,
    );
    expect(result).toContain('inflict');
    expect(result).toContain(numSpan(5));
    expect(result).toContain('pain');
  });

  it('uses "remove" verb for negative pain amount', () => {
    const result = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'pain', amount: -5 }],
      emptyResources(),
      0,
    );
    expect(result).toContain('remove');
    expect(result).toContain(numSpan(5));
  });

  it('is not affected by typeMultiplier', () => {
    const resultWith = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'pain', amount: 10 }],
      emptyResources(),
      0.5,
    );
    const resultWithout = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'pain', amount: 10 }],
      emptyResources(),
      0,
    );
    expect(resultWith).toBe(resultWithout);
  });

  it('is not affected by excitement resource', () => {
    const resultWith = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'pain', amount: 10 }],
      resources({ excitement: 5 }),
      0,
    );
    const resultWithout = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'pain', amount: 10 }],
      emptyResources(),
      0,
    );
    expect(resultWith).toBe(resultWithout);
  });
});

// ---------------------------------------------------------------------------
// Other resource effects (harmony, excitement, rhythm)
// ---------------------------------------------------------------------------

describe('describeIntimateTechniqueEffects — harmony', () => {
  it('uses "gain" verb for positive harmony', () => {
    const result = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'harmony', amount: 8 }],
      emptyResources(),
      0,
    );
    expect(result).toContain('gain');
    expect(result).toContain(numSpan(8));
    expect(result).toContain('harmony');
  });

  it('uses "lose" verb for negative harmony', () => {
    const result = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'harmony', amount: -8 }],
      emptyResources(),
      0,
    );
    expect(result).toContain('lose');
  });
});

describe('describeIntimateTechniqueEffects — excitement', () => {
  it('uses "gain" verb for positive excitement effect', () => {
    const result = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'excitement', amount: 3 }],
      emptyResources(),
      0,
    );
    expect(result).toContain('gain');
    expect(result).toContain(numSpan(3));
    expect(result).toContain('excitement');
  });

  it('uses "lose" verb for negative excitement effect', () => {
    const result = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'excitement', amount: -3 }],
      emptyResources(),
      0,
    );
    expect(result).toContain('lose');
  });
});

describe('describeIntimateTechniqueEffects — rhythm', () => {
  it('uses "gain" verb for positive rhythm effect', () => {
    const result = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'rhythm', amount: 2 }],
      emptyResources(),
      0,
    );
    expect(result).toContain('gain');
    expect(result).toContain(numSpan(2));
    expect(result).toContain('rhythm');
  });

  it('uses "lose" verb for negative rhythm effect', () => {
    const result = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'rhythm', amount: -2 }],
      emptyResources(),
      0,
    );
    expect(result).toContain('lose');
  });
});

// ---------------------------------------------------------------------------
// Multiple effects
// ---------------------------------------------------------------------------

describe('describeIntimateTechniqueEffects — multiple effects', () => {
  it('joins two effects with " and "', () => {
    const effects: IntimateTechniqueEffect[] = [
      { kind: 'satisfaction', amount: 10 },
      { kind: 'pain', amount: 5 },
    ];
    const result = describeIntimateTechniqueEffects(undefined, effects, emptyResources(), 0);
    expect(result).toContain(' and ');
    expect(result).toContain('satisfaction');
    expect(result).toContain('pain');
  });

  it('three effects use " and " twice', () => {
    const effects: IntimateTechniqueEffect[] = [
      { kind: 'satisfaction', amount: 5 },
      { kind: 'harmony', amount: 3 },
      { kind: 'rhythm', amount: 2 },
    ];
    const result = describeIntimateTechniqueEffects(undefined, effects, emptyResources(), 0);
    const andCount = (result.match(/ and /g) || []).length;
    expect(andCount).toBe(2);
  });

  it('each effect uses its own index placeholder', () => {
    const effects: IntimateTechniqueEffect[] = [
      { kind: 'satisfaction', amount: 10 },
      { kind: 'pain', amount: 5 },
    ];
    const result = describeIntimateTechniqueEffects(undefined, effects, emptyResources(), 0);
    expect(result).toContain(numSpan(10));
    expect(result).toContain(numSpan(5));
  });

  it('empty effects array returns empty string', () => {
    const result = describeIntimateTechniqueEffects(undefined, [], emptyResources(), 0);
    expect(result).toBe('');
  });
});

// ---------------------------------------------------------------------------
// Custom templates
// ---------------------------------------------------------------------------

describe('describeIntimateTechniqueEffects — custom template', () => {
  it('substitutes {verb} and {amount} from custom template', () => {
    const result = describeIntimateTechniqueEffects(
      'You {verb} {amount} satisfaction this turn',
      [{ kind: 'satisfaction', amount: 10 }],
      emptyResources(),
      0,
    );
    expect(result).toContain('gain');
    expect(result).toContain(numSpan(10));
    expect(result).toContain('You');
  });

  it('supports kind-prefixed placeholders like {satisfaction.verb}', () => {
    const result = describeIntimateTechniqueEffects(
      '{satisfaction.verb} {satisfaction.amount} {satisfaction}',
      [{ kind: 'satisfaction', amount: 8 }],
      emptyResources(),
      0,
    );
    expect(result).toContain('gain');
    expect(result).toContain(numSpan(8));
  });

  it('supports index-prefixed placeholders like {[0].verb}', () => {
    const result = describeIntimateTechniqueEffects(
      '{[0].verb} {[0].amount} {[0].resource}',
      [{ kind: 'satisfaction', amount: 5 }],
      emptyResources(),
      0,
    );
    expect(result).toContain('gain');
    expect(result).toContain(numSpan(5));
    expect(result).toContain('satisfaction');
  });

  it('custom template with pain effect uses correct verb', () => {
    const result = describeIntimateTechniqueEffects(
      'inflict or remove: {verb} {amount} {resource}',
      [{ kind: 'pain', amount: 7 }],
      emptyResources(),
      0,
    );
    expect(result).toContain('inflict');
    expect(result).toContain(numSpan(7));
    expect(result).toContain('pain');
  });

  it('custom template still applies typeMultiplier to satisfaction', () => {
    const result = describeIntimateTechniqueEffects(
      '{amount}',
      [{ kind: 'satisfaction', amount: 10 }],
      emptyResources(),
      1.0, // amount = 10 * 2 = 20
    );
    expect(result).toContain(numSpan(20));
  });
});

// ---------------------------------------------------------------------------
// Edge cases
// ---------------------------------------------------------------------------

describe('describeIntimateTechniqueEffects — edge cases', () => {
  it('zero amount rounds to 0', () => {
    const result = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'satisfaction', amount: 0 }],
      emptyResources(),
      0,
    );
    expect(result).toContain(numSpan(0));
  });

  it('satisfaction with zero amount uses "gain" verb (>= 0)', () => {
    const result = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'satisfaction', amount: 0 }],
      emptyResources(),
      0,
    );
    expect(result).toContain('gain');
  });

  it('large typeMultiplier is correctly applied', () => {
    const result = describeIntimateTechniqueEffects(
      undefined,
      [{ kind: 'satisfaction', amount: 10 }],
      emptyResources(),
      2.0, // amount = 10 * 3 = 30
    );
    expect(result).toContain(numSpan(30));
  });
});
