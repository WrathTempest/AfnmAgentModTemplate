/**
 * The enemy's frame art is mirrored and its bars fill from the right, so every
 * gradient drawn inside a fill has to run the other way on that side. When it
 * did not, the barrier and temp-health shading faded outward towards the frame
 * edge instead of inward across the bar, and the enemy's bars read as an
 * un-mirrored copy of the player's inside a mirrored frame.
 */

import { describe, expect, it } from 'vitest';
import {
  barGradientAngle,
  barrierGradient,
  barrierShadeGradient,
  phaseColors,
  phaseHpGradient,
  tempHealthGradient,
} from './phaseBarStyle';

describe('bar gradient direction', () => {
  it('runs left to right for the player and right to left for the enemy', () => {
    expect(barGradientAngle(true)).toBe('90deg');
    expect(barGradientAngle(false)).toBe('270deg');
  });

  it('mirrors every gradient drawn inside a fill', () => {
    const c = phaseColors(0);
    const gradients = [
      (left: boolean) => phaseHpGradient(c, left),
      barrierGradient,
      barrierShadeGradient,
      tempHealthGradient,
    ];

    for (const gradient of gradients) {
      expect(gradient(true)).toContain('90deg');
      expect(gradient(false)).toContain('270deg');
      // Only the direction changes: the colour stops stay identical.
      expect(gradient(false).replace('270deg', '90deg')).toBe(gradient(true));
    }
  });
});
