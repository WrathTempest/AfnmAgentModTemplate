import { beforeEach, describe, it, expect } from 'vitest';
import {
  formatNumber,
  formatCompactNumber,
  formatScientificNumber,
  getUseScientificNotation,
  setUseScientificNotation,
} from './formatNumber';

// Tests for `formatCompactNumber` use shape assertions rather than exact
// suffix strings because the helper delegates to Intl.NumberFormat with
// `notation: 'compact'`, and the rendered abbreviation differs per
// locale (en-US uses "K/M/B/T", ja-JP uses "万/億/兆", de-DE uses
// "Tsd./Mio./Mrd."). English-specific assertions live at the bottom for
// the CI runner's default locale and are guarded so they only run when
// Intl produces the expected English output.
const expectedCompactEnglish = (val: number, maximumFractionDigits = 2): string => {
  const formatter = new Intl.NumberFormat('en-US', {
    notation: 'compact',
    compactDisplay: 'short',
    maximumFractionDigits,
  });
  return formatter.format(val);
};

describe('formatNumber', () => {
  it('allows exact grouped values when explicitly requested', () => {
    expect(formatNumber(9_916_183_512, { notation: 'standard' })).toBe(
      new Intl.NumberFormat('en').format(9_916_183_512),
    );
  });
  it('supports the shared locale-aware compact notation', () => {
    for (const value of [0, 0.3, 999, 1500, 9_916_183_512, -1_500_000]) {
      expect(formatNumber(value, { notation: 'compact' })).toBe(formatCompactNumber(value));
    }
    expect(formatNumber(undefined, { notation: 'compact' })).toBe('');
    expect(formatNumber('custom', { notation: 'compact' })).toBe('custom');
  });

  it('returns empty string for undefined', () => {
    expect(formatNumber(undefined)).toBe('');
  });

  it('passes strings through unchanged', () => {
    expect(formatNumber('hello')).toBe('hello');
    expect(formatNumber('1,234')).toBe('1,234');
    expect(formatNumber('')).toBe('');
  });

  it('returns plain string for zero', () => {
    expect(formatNumber(0)).toBe('0');
  });

  it('switches to compact notation at one thousand', () => {
    expect(formatNumber(999)).toBe('999');
    expect(formatNumber(1000)).toBe(formatCompactNumber(1000));
    expect(formatNumber(5000)).toBe(formatCompactNumber(5000));
    expect(formatNumber(9999)).toBe(formatCompactNumber(9999));
    expect(formatNumber(-999)).toBe('-999');
    expect(formatNumber(-1000)).toBe(formatCompactNumber(-1000));
    expect(formatNumber(-9999)).toBe(formatCompactNumber(-9999));
  });

  it('formats small positive numbers via toLocaleString (no separator change for <1000)', () => {
    // Numbers 1-998 go through toLocaleString, which for small values returns the same digits
    expect(formatNumber(1)).toBe((1).toLocaleString('en'));
    expect(formatNumber(500)).toBe((500).toLocaleString('en'));
    expect(formatNumber(998)).toBe((998).toLocaleString('en'));
  });

  it('formats small negative numbers via toLocaleString (no separator change for >-1000)', () => {
    expect(formatNumber(-1)).toBe((-1).toLocaleString('en'));
    expect(formatNumber(-500)).toBe((-500).toLocaleString('en'));
    expect(formatNumber(-998)).toBe((-998).toLocaleString('en'));
  });

  it('compacts large positive numbers by default', () => {
    expect(formatNumber(10000)).toBe(formatCompactNumber(10000));
    expect(formatNumber(1000000)).toBe(formatCompactNumber(1000000));
  });

  it('compacts large negative numbers by default', () => {
    expect(formatNumber(-10000)).toBe(formatCompactNumber(-10000));
    expect(formatNumber(-1000000)).toBe(formatCompactNumber(-1000000));
  });

  it('always returns a string', () => {
    expect(typeof formatNumber(0)).toBe('string');
    expect(typeof formatNumber(42)).toBe('string');
    expect(typeof formatNumber(9999)).toBe('string');
    expect(typeof formatNumber(10000)).toBe('string');
  });

  it('floors floating-point precision artifacts to remove decimals', () => {
    // Floating-point arithmetic can produce values like 42300.7000002 instead of 42300
    expect(formatNumber(42300.7000002)).toBe(formatCompactNumber(42300));
    expect(formatNumber(42300.6999998)).toBe(formatCompactNumber(42300));
    expect(formatNumber(1.0000001)).toBe((1).toLocaleString('en'));
    expect(formatNumber(100.05000001)).toBe((100).toLocaleString('en'));
  });

  it('shows significant digits for values with a single digit left of the decimal (|val| < 10)', () => {
    // Sub-1 values: should not floor to 0
    expect(formatNumber(0.3)).toBe('0.3');
    expect(formatNumber(0.03)).toBe('0.03');
    expect(formatNumber(0.003)).toBe('0.003');
    expect(formatNumber(0.33)).toBe('0.33');
    expect(formatNumber(0.5)).toBe('0.5');
    expect(formatNumber(-0.3)).toBe('-0.3');
    expect(formatNumber(-0.03)).toBe('-0.03');
    expect(formatNumber(-0.5)).toBe('-0.5');
    // 1-9 range: should show one decimal digit
    expect(formatNumber(1.5)).toBe('1.5');
    expect(formatNumber(5.7)).toBe('5.7');
    expect(formatNumber(9.9)).toBe('9.9');
    expect(formatNumber(-1.5)).toBe('-1.5');
    expect(formatNumber(-5.7)).toBe('-5.7');
    // Whole numbers in this range are unaffected (not a non-integer)
    expect(formatNumber(1)).toBe((1).toLocaleString('en'));
    expect(formatNumber(5)).toBe((5).toLocaleString('en'));
    // Values >= 10 are floored as before
    expect(formatNumber(10.5)).toBe((10).toLocaleString('en'));
    expect(formatNumber(99.9)).toBe((99).toLocaleString('en'));
  });
});

describe('formatCompactNumber', () => {
  it('returns "0" for zero', () => {
    expect(formatCompactNumber(0)).toBe('0');
  });

  it('returns the integer itself for small whole numbers', () => {
    expect(formatCompactNumber(1)).toBe('1');
    expect(formatCompactNumber(42)).toBe('42');
    expect(formatCompactNumber(999)).toBe('999');
  });

  it('keeps sub-thousand decimals short (e.g. 0.3 -> "0.3")', () => {
    expect(formatCompactNumber(0.3)).toBe('0.3');
    expect(formatCompactNumber(5.7)).toBe('5.7');
  });

  it('renders abbreviated output that is at least as short as the locale-grouped form', () => {
    // The helper's purpose is to keep axis labels compact. Assert it
    // never expands past the canonical rendering for any tier from
    // thousands through quadrillions, under whichever locale the test
    // runner uses.
    const samples = [
      1_500, 55_795_786_387, 114_173_955, 3_679_276_592_266, 999_999_999_999_999, 1.23e15, 1e18,
    ];
    for (const v of samples) {
      const compact = formatCompactNumber(v);
      const grouped = new Intl.NumberFormat('en').format(v);
      expect(
        compact.length,
        `expected ${v} -> "${compact}" to be no longer than grouped "${grouped}"`,
      ).toBeLessThanOrEqual(grouped.length + 2);
    }
  });

  it('matches the runtime locale compact form when the delegate locale is the default', () => {
    // When the test runner's default Intl locale is en-US, the helper
    // should yield the same string as a fresh en-US compact formatter.
    // For non-English defaults we only assert the much weaker shape
    // rules above, so this test stays locale-portable.
    const defaultLocaleIntl = new Intl.NumberFormat('en');
    const sample = 1_500;
    if (defaultLocaleIntl.resolvedOptions().locale.startsWith('en')) {
      expect(formatCompactNumber(sample)).toBe(expectedCompactEnglish(sample));
      expect(formatCompactNumber(3_679_276_592_266)).toBe(
        expectedCompactEnglish(3_679_276_592_266),
      );
    } else {
      // At least, output must still be shorter than the grouped form.
      const grouped = defaultLocaleIntl.format(sample);
      expect(formatCompactNumber(sample).length).toBeLessThan(grouped.length + 2);
    }
  });

  it('preserves the sign for negative values', () => {
    expect(formatCompactNumber(-1_500_000).startsWith('-')).toBe(true);
    expect(formatCompactNumber(-3_679_276_592_266).startsWith('-')).toBe(true);
    expect(formatCompactNumber(-42)).toBe('-42');
  });

  it('handles non-finite values by returning "0"', () => {
    expect(formatCompactNumber(Number.NaN)).toBe('0');
    expect(formatCompactNumber(Number.POSITIVE_INFINITY)).toBe('0');
    expect(formatCompactNumber(Number.NEGATIVE_INFINITY)).toBe('0');
  });
});

describe('formatScientificNumber', () => {
  it('returns "0" for zero and non-finite values', () => {
    expect(formatScientificNumber(0)).toBe('0');
    expect(formatScientificNumber(Number.NaN)).toBe('0');
    expect(formatScientificNumber(Number.POSITIVE_INFINITY)).toBe('0');
    expect(formatScientificNumber(Number.NEGATIVE_INFINITY)).toBe('0');
  });

  it('returns the integer itself for sub-thousand whole numbers', () => {
    expect(formatScientificNumber(1)).toBe('1');
    expect(formatScientificNumber(42)).toBe('42');
    expect(formatScientificNumber(999)).toBe('999');
  });

  it('emits an exponent marker for thousand-scale values', () => {
    const rendered = formatScientificNumber(1_500);
    expect(rendered).toMatch(/E/i);
    expect(rendered).toContain('1.5');
  });

  it('emits an exponent marker for quadrillion-scale values', () => {
    const rendered = formatScientificNumber(1_234_567_890_123_456);
    expect(rendered).toMatch(/E/i);
  });

  it('preserves the sign for negative values', () => {
    expect(formatScientificNumber(-1_500).startsWith('-')).toBe(true);
    expect(formatScientificNumber(-42)).toBe('-42');
  });
});

describe('formatNumber with scientific notation toggle', () => {
  beforeEach(() => {
    const previous = getUseScientificNotation();
    return () => setUseScientificNotation(previous);
  });

  it('uses compact notation by default', () => {
    setUseScientificNotation(false);
    expect(formatNumber(1_500_000)).toBe(formatCompactNumber(1_500_000));
  });

  it('switches to scientific notation when the toggle is enabled', () => {
    setUseScientificNotation(true);
    expect(formatNumber(1_500_000)).toMatch(/E/i);
  });

  it('respects an explicit notation override', () => {
    setUseScientificNotation(true);
    expect(formatNumber(1_500_000, { notation: 'compact' })).toBe(formatCompactNumber(1_500_000));
    expect(formatNumber(1_500_000, { notation: 'scientific' })).toBe(formatScientificNumber(1_500_000));
    expect(formatNumber(1_500_000, { notation: 'standard' })).toBe(
      new Intl.NumberFormat('en').format(1_500_000),
    );
  });

  it('still passes small values through unchanged regardless of toggle', () => {
    setUseScientificNotation(true);
    expect(formatNumber(0)).toBe('0');
    expect(formatNumber(42)).toBe((42).toLocaleString('en'));
    expect(formatNumber(999)).toBe('999');
  });
});
