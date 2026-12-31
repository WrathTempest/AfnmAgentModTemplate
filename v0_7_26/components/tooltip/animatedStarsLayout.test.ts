import { describe, expect, it } from 'vitest';
import {
  computeAnimatedStarsLayout,
  resolveFontSizePx,
} from './animatedStarsLayout';

describe('resolveFontSizePx', () => {
  it('treats raw numbers as pixels', () => {
    expect(resolveFontSizePx(24, 16)).toBe(24);
  });

  it('resolves percent values against the parent font size', () => {
    expect(resolveFontSizePx('200%', 16)).toBe(32);
    expect(resolveFontSizePx('140%', 20)).toBe(28);
  });

  it('resolves rem and em values against the parent font size', () => {
    expect(resolveFontSizePx('1.5rem', 16)).toBe(24);
    expect(resolveFontSizePx('1.5em', 16)).toBe(24);
  });

  it('resolves px values absolutely', () => {
    expect(resolveFontSizePx('24px', 16)).toBe(24);
  });

  it('falls back to the parent font size for unrecognised input', () => {
    expect(resolveFontSizePx('medium', 16)).toBe(16);
  });
});

describe('computeAnimatedStarsLayout', () => {
  it('returns a zero-size layout when there are no stars', () => {
    const layout = computeAnimatedStarsLayout({
      count: 0,
      starSizePx: 32,
    });

    expect(layout.usedWidthPx).toBe(0);
    expect(layout.totalHeightPx).toBe(0);
    expect(layout.numRows).toBe(0);
    expect(layout.maxPerRow).toBe(0);
  });

  it('keeps every rendered star inside the container width when the icon is bigger than the legacy 24px footprint', () => {
    const layout = computeAnimatedStarsLayout({
      count: 15,
      starSizePx: 32,
    });

    // First-row capacity is capped at 9 by the default (issue #10293).
    expect(layout.maxPerRow).toBe(9);
    expect(layout.usedWidthPx).toBe((9 - 1) * 16 + 32); // 160
    expect(layout.numRows).toBe(2);
    expect(layout.totalHeightPx).toBe(16 + 32); // 48

    // Every star on the first row sits fully inside the container.
    for (let col = 0; col < layout.maxPerRow; col++) {
      const left = col * layout.overlapPx;
      expect(left + layout.starSizePx).toBeLessThanOrEqual(layout.usedWidthPx);
    }

    // The first row width matches the cap-based row width exactly.
    expect(layout.usedWidthPx).toBe(
      (layout.maxPerRow - 1) * layout.overlapPx + layout.starSizePx,
    );
  });

  it('caps the first row to 9 stars by default (issue #10293)', () => {
    const layout = computeAnimatedStarsLayout({
      count: 11,
      starSizePx: 32,
    });

    expect(layout.maxPerRow).toBe(9);
    expect(layout.numRows).toBe(2);
  });

  it('shrinks the control width when there are fewer stars than the cap', () => {
    const layout = computeAnimatedStarsLayout({
      count: 4,
      starSizePx: 32,
    });

    // Fewer stars than the cap: the band is narrower so it does not reserve
    // space for empty slots.
    expect(layout.maxPerRow).toBe(4);
    expect(layout.numRows).toBe(1);
    expect(layout.usedWidthPx).toBe((4 - 1) * 16 + 32); // 80
  });

  it('lets callers opt into a wider band by raising the cap', () => {
    const layout = computeAnimatedStarsLayout({
      count: 15,
      starSizePx: 32,
      maxStarsPerRowCap: 15,
    });

    expect(layout.maxPerRow).toBe(15);
    expect(layout.numRows).toBe(1);
  });

  it('matches the legacy 24px footprint behaviour when the star is exactly 24px', () => {
    const layout = computeAnimatedStarsLayout({
      count: 15,
      starSizePx: 24,
    });

    expect(layout.maxPerRow).toBe(9);
    expect(layout.usedWidthPx).toBe((9 - 1) * 12 + 24); // 120
    expect(layout.numRows).toBe(2);
    expect(layout.totalHeightPx).toBe(12 + 24); // 36
  });

  it('wraps to a second row when there are more stars than the cap allows', () => {
    const layout = computeAnimatedStarsLayout({
      count: 20,
      starSizePx: 32,
    });

    expect(layout.numRows).toBeGreaterThan(1);
    // Container height is at least one row tall plus the row step.
    expect(layout.totalHeightPx).toBeGreaterThanOrEqual(layout.starSizePx);
  });

  it('handles a single star without producing negative widths', () => {
    const layout = computeAnimatedStarsLayout({
      count: 1,
      starSizePx: 32,
    });

    expect(layout.usedWidthPx).toBe(32);
    expect(layout.totalHeightPx).toBe(32);
  });

  it('keeps the band compact for very large counts by sticking to the cap', () => {
    const layout = computeAnimatedStarsLayout({
      count: 30,
      starSizePx: 32,
    });

    // Cap-driven width, not count-driven.
    expect(layout.maxPerRow).toBe(9);
    expect(layout.usedWidthPx).toBe((9 - 1) * 16 + 32); // 160
    expect(layout.numRows).toBe(Math.ceil(30 / 9));
  });
});
