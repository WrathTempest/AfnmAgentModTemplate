import { describe, expect, it } from 'vitest';
import { EXPAND_BUTTON_PX, GAP_PX, computeBuffSlots } from './computeBuffSlots';

const SIZE = 34;

/**
 * The real px the row occupies with `n` buffs alongside the always-visible
 * expand button and, when unlocked, the droplet indicator. Every item is
 * separated by GAP_PX; the expand button is EXPAND_BUTTON_PX wide, buffs and the
 * droplet are one icon (`size`) wide.
 */
const renderedWidth = (n: number, size: number, dropletsUnlocked: boolean): number => {
  const itemCount = n + 1 + (dropletsUnlocked ? 1 : 0);
  if (itemCount === 0) {
    return 0;
  }
  const iconsWidth = EXPAND_BUTTON_PX + n * size + (dropletsUnlocked ? size : 0);
  return iconsWidth + (itemCount - 1) * GAP_PX;
};

describe('computeBuffSlots', () => {
  it('returns 0 for an unmeasured (zero) width', () => {
    expect(computeBuffSlots(0, SIZE, false)).toBe(0);
    expect(computeBuffSlots(0, SIZE, true)).toBe(0);
  });

  it('never lets a full row exceed the measured width', () => {
    for (const dropletsUnlocked of [false, true]) {
      for (let width = 0; width <= 800; width += 1) {
        const n = computeBuffSlots(width, SIZE, dropletsUnlocked);
        expect(n).toBeGreaterThanOrEqual(0);
        // Whenever any buff is shown, the whole rendered row (button + droplet +
        // n buffs + gaps) fits. Below the button's own width nothing can be shown
        // and the always-visible button unavoidably fills the space, so that
        // degenerate case is not the buff row's concern.
        if (n > 0) {
          expect(renderedWidth(n, SIZE, dropletsUnlocked)).toBeLessThanOrEqual(width);
        }
      }
    }
  });

  it('is maximal: one more buff would overflow', () => {
    for (const dropletsUnlocked of [false, true]) {
      for (let width = 0; width <= 800; width += 1) {
        const n = computeBuffSlots(width, SIZE, dropletsUnlocked);
        if (n > 0) {
          expect(renderedWidth(n + 1, SIZE, dropletsUnlocked)).toBeGreaterThan(width);
        }
      }
    }
  });
});
