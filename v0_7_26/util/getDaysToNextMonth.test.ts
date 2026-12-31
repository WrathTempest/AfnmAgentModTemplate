import { describe, expect, it } from 'vitest';
import { getDaysToNextMonth } from './getDaysToNextMonth';

describe('getDaysToNextMonth', () => {
  it('returns 30 days when on day 1 of the month', () => {
    // From day 1, advancing 30 days wraps to day 1 of the next month
    // (state.day = 31 → wraps to 1, month += 1)
    expect(getDaysToNextMonth(1)).toBe(30);
  });

  it('returns 16 days when on day 15', () => {
    // From day 15, advancing 16 days wraps to day 1 of the next month
    expect(getDaysToNextMonth(15)).toBe(16);
  });

  it('returns 1 day when on the last day of the month', () => {
    // From day 30, advancing 1 day wraps to day 1 of the next month
    expect(getDaysToNextMonth(30)).toBe(1);
  });

  it('returns the right value for every day in the 1..30 range', () => {
    for (let day = 1; day <= 30; day++) {
      expect(getDaysToNextMonth(day)).toBe(31 - day);
    }
  });

  it('returns 0 for days outside the 1..30 range', () => {
    expect(getDaysToNextMonth(0)).toBe(0);
    expect(getDaysToNextMonth(31)).toBe(0);
    expect(getDaysToNextMonth(-1)).toBe(0);
  });
});
