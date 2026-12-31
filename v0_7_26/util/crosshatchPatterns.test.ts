import { describe, it, expect } from 'vitest';
import {
  CROSSHATCH_PRESETS,
  createGoldenCrosshatch,
  createBreakthroughSlotCrosshatch,
  createGrayCrosshatchPreset,
  createGreenCrosshatchPreset,
  createRedCrosshatchPreset,
  createBlackCrosshatchPreset,
  createRelationshipCrosshatch,
  createGoldenCrosshatchPreset,
  createCrosshatchPseudoElement,
} from './crosshatchPatterns';

describe('createGoldenCrosshatch', () => {
  it('returns a string with two linear gradients by default', () => {
    const result = createGoldenCrosshatch();
    const count = (result.match(/repeating-linear-gradient/g) || []).length;
    expect(count).toBe(2);
  });

  it('includes the default golden color (212, 175, 55) in output', () => {
    const result = createGoldenCrosshatch();
    expect(result).toContain('212, 175, 55');
  });

  it('uses custom steps in the gradient', () => {
    const result = createGoldenCrosshatch({ steps: [2, 3, 6, 7] });
    expect(result).toContain('2px');
    expect(result).toContain('3px');
    expect(result).toContain('6px');
    expect(result).toContain('7px');
  });

  it('uses custom opacity in the gradient', () => {
    const result = createGoldenCrosshatch({ opacity: [0.5, 0.3] });
    expect(result).toContain('0.5');
    expect(result).toContain('0.3');
  });

  it('includes conic gradient when conicGradient is true', () => {
    const result = createGoldenCrosshatch({ conicGradient: true });
    expect(result).toContain('repeating-conic-gradient');
    const count = (result.match(/repeating-linear-gradient/g) || []).length;
    expect(count).toBe(2);
  });

  it('does not include conic gradient by default', () => {
    const result = createGoldenCrosshatch();
    expect(result).not.toContain('repeating-conic-gradient');
  });

  it('uses custom color in the gradient', () => {
    const result = createGoldenCrosshatch({ color: '255, 0, 0' });
    expect(result).toContain('255, 0, 0');
    expect(result).not.toContain('212, 175, 55');
  });

  it('includes both 45deg and -45deg gradients', () => {
    const result = createGoldenCrosshatch();
    expect(result).toContain('45deg');
    expect(result).toContain('-45deg');
  });
});

describe('createBreakthroughSlotCrosshatch', () => {
  it('uses golden color when itemColor is null', () => {
    const result = createBreakthroughSlotCrosshatch(null);
    expect(result).toContain('212, 175, 55');
  });

  it('uses the provided itemColor when given', () => {
    const result = createBreakthroughSlotCrosshatch('100, 200, 150');
    expect(result).toContain('100, 200, 150');
    expect(result).not.toContain('212, 175, 55');
  });

  it('uses steps [3, 4, 7, 8] for the pattern', () => {
    const result = createBreakthroughSlotCrosshatch(null);
    expect(result).toContain('3px');
    expect(result).toContain('4px');
    expect(result).toContain('7px');
    expect(result).toContain('8px');
  });

  it('uses default fallbackOpacity of 0.2', () => {
    const result = createBreakthroughSlotCrosshatch(null);
    expect(result).toContain('0.2');
  });

  it('uses custom fallbackOpacity when provided', () => {
    const result = createBreakthroughSlotCrosshatch(null, 0.5);
    expect(result).toContain('0.5');
  });
});

describe('createGrayCrosshatchPreset', () => {
  it('returns a string with two linear gradients', () => {
    const result = createGrayCrosshatchPreset('button');
    const count = (result.match(/repeating-linear-gradient/g) || []).length;
    expect(count).toBe(2);
  });

  it('uses default primary color (60, 60, 60)', () => {
    const result = createGrayCrosshatchPreset('button');
    expect(result).toContain('60, 60, 60');
  });

  it('uses default secondary color (80, 80, 80)', () => {
    const result = createGrayCrosshatchPreset('button');
    expect(result).toContain('80, 80, 80');
  });

  it('uses custom colors when provided', () => {
    const result = createGrayCrosshatchPreset('button', '10, 20, 30', '40, 50, 60');
    expect(result).toContain('10, 20, 30');
    expect(result).toContain('40, 50, 60');
  });

  it('applies preset steps from CROSSHATCH_PRESETS', () => {
    const result = createGrayCrosshatchPreset('grayCalendar');
    // grayCalendar has steps [6, 8, 14, 16]
    expect(result).toContain('6px');
    expect(result).toContain('8px');
    expect(result).toContain('14px');
    expect(result).toContain('16px');
  });

  it('applies preset opacity from CROSSHATCH_PRESETS', () => {
    const result = createGrayCrosshatchPreset('grayCalendar');
    // grayCalendar has opacity [0.15, 0.12]
    expect(result).toContain('0.15');
    expect(result).toContain('0.12');
  });
});

describe('createGreenCrosshatchPreset', () => {
  it('uses default green primary color (40, 80, 40)', () => {
    const result = createGreenCrosshatchPreset('button');
    expect(result).toContain('40, 80, 40');
  });

  it('uses default green secondary color (60, 100, 60)', () => {
    const result = createGreenCrosshatchPreset('button');
    expect(result).toContain('60, 100, 60');
  });

  it('accepts custom green colors', () => {
    const result = createGreenCrosshatchPreset('button', '30, 70, 30', '50, 90, 50');
    expect(result).toContain('30, 70, 30');
    expect(result).toContain('50, 90, 50');
  });
});

describe('createRedCrosshatchPreset', () => {
  it('uses default red primary color (80, 40, 40)', () => {
    const result = createRedCrosshatchPreset('button');
    expect(result).toContain('80, 40, 40');
  });

  it('uses default red secondary color (100, 60, 60)', () => {
    const result = createRedCrosshatchPreset('button');
    expect(result).toContain('100, 60, 60');
  });
});

describe('createBlackCrosshatchPreset', () => {
  it('uses black color (0, 0, 0)', () => {
    const result = createBlackCrosshatchPreset();
    expect(result).toContain('0, 0, 0');
  });

  it('defaults to blackOverlay preset steps (8, 10, 18, 20)', () => {
    const result = createBlackCrosshatchPreset();
    expect(result).toContain('8px');
    expect(result).toContain('10px');
    expect(result).toContain('18px');
    expect(result).toContain('20px');
  });

  it('accepts a custom preset key', () => {
    const result = createBlackCrosshatchPreset('button');
    // button has steps [4, 5, 9, 10]
    expect(result).toContain('4px');
    expect(result).toContain('5px');
  });
});

describe('createRelationshipCrosshatch', () => {
  it('returns a string with two linear gradients', () => {
    const result = createRelationshipCrosshatch('#FF0000');
    const count = (result.match(/repeating-linear-gradient/g) || []).length;
    expect(count).toBe(2);
  });

  it('includes the hex color with opacity suffixes', () => {
    const result = createRelationshipCrosshatch('#FF0000');
    expect(result).toContain('#FF000085');
    expect(result).toContain('#FF000070');
  });

  it('uses steps [3, 4, 7, 8]', () => {
    const result = createRelationshipCrosshatch('#AABBCC');
    expect(result).toContain('3px');
    expect(result).toContain('4px');
    expect(result).toContain('7px');
    expect(result).toContain('8px');
  });

  it('includes both 45deg and -45deg gradients', () => {
    const result = createRelationshipCrosshatch('#112233');
    expect(result).toContain('45deg');
    expect(result).toContain('-45deg');
  });
});

describe('createGoldenCrosshatchPreset', () => {
  it('returns same output as createGoldenCrosshatch with preset config', () => {
    const preset = createGoldenCrosshatchPreset('button');
    const manual = createGoldenCrosshatch(CROSSHATCH_PRESETS.button);
    expect(preset).toBe(manual);
  });

  it('works for largeCircle preset (includes conic gradient)', () => {
    const result = createGoldenCrosshatchPreset('largeCircle');
    expect(result).toContain('repeating-conic-gradient');
  });

  it('works for iconButton preset', () => {
    const result = createGoldenCrosshatchPreset('iconButton');
    expect(result).toContain('3px');
    expect(result).toContain('4px');
  });
});

describe('createCrosshatchPseudoElement', () => {
  it('returns an object with content, position, and background', () => {
    const result = createCrosshatchPseudoElement();
    expect(result.content).toBe('""');
    expect(result.position).toBe('absolute');
    expect(typeof result.background).toBe('string');
  });

  it('uses default borderRadius of 4px', () => {
    const result = createCrosshatchPseudoElement();
    expect(result.borderRadius).toBe('4px');
  });

  it('uses default inset of 0', () => {
    const result = createCrosshatchPseudoElement();
    expect(result.top).toBe('0');
    expect(result.left).toBe('0');
    expect(result.right).toBe('0');
    expect(result.bottom).toBe('0');
  });

  it('uses custom borderRadius when provided', () => {
    const result = createCrosshatchPseudoElement({ borderRadius: '8px' });
    expect(result.borderRadius).toBe('8px');
  });

  it('uses custom inset when provided', () => {
    const result = createCrosshatchPseudoElement({ inset: '2px' });
    expect(result.top).toBe('2px');
    expect(result.left).toBe('2px');
  });

  it('sets mask and WebkitMask when mask is rectangle (default)', () => {
    const result = createCrosshatchPseudoElement({ mask: 'rectangle' });
    expect(result.mask).toContain('linear-gradient');
    expect(result.WebkitMask).toContain('linear-gradient');
    expect(result.maskComposite).toBe('intersect');
    expect(result.WebkitMaskComposite).toBe('source-in');
  });

  it('does not set maskComposite for circle mask', () => {
    const result = createCrosshatchPseudoElement({ mask: 'circle' });
    expect(result.maskComposite).toBeUndefined();
    expect(result.WebkitMaskComposite).toBeUndefined();
  });

  it('sets pointerEvents to none', () => {
    const result = createCrosshatchPseudoElement();
    expect(result.pointerEvents).toBe('none');
  });

  it('accepts a custom mask string', () => {
    const customMask = 'radial-gradient(circle, transparent 50%, black 100%)';
    const result = createCrosshatchPseudoElement({ mask: customMask });
    expect(result.mask).toBe(customMask);
  });
});
