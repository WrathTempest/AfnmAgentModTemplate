import { describe, expect, it } from 'vitest';
import { combatClipTiming } from './combatClipTiming';

describe('combat recording alignment', () => {
  it.each([
    { onset: 0.015, stroke: 0.2, rate: 1 },
    { onset: 0.8, stroke: 0.06, rate: 1 },
    { onset: 0.3, stroke: 0, rate: 1 },
    { onset: 0.15, stroke: 0.03, rate: 0.8 },
    { onset: 0.15, stroke: 0.4, rate: 1.2 },
  ])('aligns onset $onset to stroke $stroke at rate $rate', ({ onset, stroke, rate }) => {
    const timing = combatClipTiming(
      { name: 'spell', file: 'spell.ogg', volume: 1, onset },
      stroke,
      rate,
    );
    expect(timing.delay + (onset - timing.offset) / rate).toBeCloseTo(stroke, 6);
    expect(timing.offset).toBeGreaterThanOrEqual(0);
    expect(timing.offset).toBeLessThanOrEqual(onset);
  });
});
