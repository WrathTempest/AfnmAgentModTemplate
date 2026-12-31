import { describe, it, expect } from 'vitest';
import { formatMasteryPointsRemaining } from './formatMasteryPointsRemaining';

// Reproduces the rounding bug from issue #8012 where the displayed
// "Remaining mastery points" value was 81.63999999999999 instead of a clean
// integer count. The helper now floors the difference.
describe('formatMasteryPointsRemaining', () => {
  it('strips IEEE-754 precision artifacts matching the screenshot value', () => {
    // The player screenshot showed 81.63999999999999. A game computation
    // like `1.5 * 54.42666666666666` reproduces that exact artifact in
    // JavaScript's IEEE-754 arithmetic. The helper must collapse the
    // artifact down to a clean integer.
    const totalPoints = 1.5 * 54.42666666666666;
    const usedPoints = 0;
    expect(totalPoints.toString()).toBe('81.63999999999999');

    expect(formatMasteryPointsRemaining(totalPoints, usedPoints)).toBe('81');
  });

  it('floors any fractional remainder without preserving decimal places', () => {
    expect(formatMasteryPointsRemaining(100.123, 0)).toBe('100');
    expect(formatMasteryPointsRemaining(100.999, 0)).toBe('100');
  });

  it('preserves integer values', () => {
    expect(formatMasteryPointsRemaining(150, 0)).toBe('150');
    expect(formatMasteryPointsRemaining(81.5, 1.5)).toBe('80');
  });

  it('subtracts used points and then floors the result', () => {
    expect(formatMasteryPointsRemaining(200.5, 50.25)).toBe('150');
  });
});
