import { describe, expect, test } from 'vitest';
import { statRowDiff } from './renderCombatStats';

describe('statRowDiff - added/removed row highlighting (issue #8826)', () => {
  test('uses the green row without repeating a fully added value', () => {
    const result = statRowDiff(24, 0, true);
    expect(result.show).toBe(true);
    expect(result.rowSx).toBeDefined();
    expect(result.diff).toBe('');
  });

  test('uses the red row and shows the magnitude of a fully removed value', () => {
    const result = statRowDiff(0, 50, true);
    expect(result.show).toBe(true);
    expect(result.rowSx).toBeDefined();
    expect(result.diff).toContain('(-50%)');
  });

  test('still appends an inline diff when both items have the stat and it changed', () => {
    // Regression guard for the unchanged case: a value that goes from 25 to 30
    // on a percentage stat must keep rendering "(+5%)".
    const result = statRowDiff(30, 25, true);
    expect(result.show).toBe(true);
    expect(result.rowSx).toBeUndefined();
    expect(result.diff).toContain('(+5%)');
  });

  test('returns an empty diff when both values are equal', () => {
    // Unchanged stats must not show a "(+0%)" noise suffix.
    const result = statRowDiff(15, 15, true);
    expect(result.show).toBe(true);
    expect(result.diff).toBe('');
  });

  test('returns an empty diff when not comparing (other is undefined)', () => {
    const result = statRowDiff(15, undefined, true);
    expect(result.show).toBe(true);
    expect(result.rowSx).toBeUndefined();
    expect(result.diff).toBe('');
  });
});
