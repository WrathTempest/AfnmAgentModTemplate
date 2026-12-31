import { describe, expect, it } from 'vitest';
import {
  canReverseStancePreview,
  hasCrossedStanceDropMidpoint,
  recordStancePreviewMove,
  StanceDragItem,
} from './stanceDrag';

describe('hasCrossedStanceDropMidpoint', () => {
  it('does not immediately reverse a downward adjacent preview', () => {
    expect(hasCrossedStanceDropMidpoint(0, 1, 60, 100)).toBe(true);
    expect(hasCrossedStanceDropMidpoint(1, 0, 60, 100)).toBe(false);
  });

  it('does not immediately reverse an upward adjacent preview', () => {
    expect(hasCrossedStanceDropMidpoint(1, 0, 40, 100)).toBe(true);
    expect(hasCrossedStanceDropMidpoint(0, 1, 40, 100)).toBe(false);
  });
});

describe('stance preview reversal hysteresis', () => {
  it('rejects a DOM-induced reversal beneath a stationary pointer', () => {
    const item: StanceDragItem = { id: 'group', index: 0, count: 5 };
    recordStancePreviewMove(item, 5, 200);

    expect(canReverseStancePreview(item, 0, 200)).toBe(false);
    expect(canReverseStancePreview(item, 0, 195)).toBe(false);
  });

  it('allows reversal after the pointer physically moves back', () => {
    const item: StanceDragItem = { id: 'group', index: 0, count: 5 };
    recordStancePreviewMove(item, 5, 200);

    expect(canReverseStancePreview(item, 0, 188)).toBe(true);
  });
});
