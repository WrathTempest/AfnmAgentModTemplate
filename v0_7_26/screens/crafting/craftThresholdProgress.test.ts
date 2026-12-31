import { describe, expect, it } from 'vitest';

import { craftThresholdProgress } from './craftThresholdProgress';

/** A craft with a sublime item spends two threshold crossings before the first tier. */
const progress = (guaranteed: number, bonusChance: number, needed: number) =>
  craftThresholdProgress({ guaranteed, bonusChance }, true, needed);

describe('craftThresholdProgress', () => {
  it('spends the first two threshold crossings before any tier is banked', () => {
    expect(progress(0, 0, 3).sure).toBe(0);
    expect(progress(2, 0, 3).sure).toBe(0);
    expect(progress(3, 0, 3).sure).toBe(1);
  });

  it('counts the threshold in reach separately from the ones already crossed', () => {
    const p = progress(4, 0.4, 3);
    expect(p.sure).toBe(2);
    expect(p.possible).toBe(3);
    expect(p.previewPercent!).toBeGreaterThan(p.percent);
  });

  it('leaves the pending tier out entirely when nothing is in reach', () => {
    const p = progress(4, 0, 3);
    expect(p.possible).toBe(p.sure);
    expect(p.previewPercent).toBeUndefined();
  });

  it('calls the mark cleared only on tiers already banked, never on a pending roll', () => {
    // A craft that needs its last threshold to land has not cleared the mark yet, and a
    // bar that said so would tell the player to stop working while it was still short.
    expect(progress(4, 0.9, 3).cleared).toBe(false);
    expect(progress(5, 0, 3).cleared).toBe(true);
  });

  it('fills the bar exactly at the mark', () => {
    expect(progress(5, 0, 3).percent).toBe(100);
    expect(progress(4, 0, 3).percent).toBeCloseTo(66.7, 1);
  });

  it('spills past the bar once the mark is already cleared', () => {
    // Tiers past the mark are worth having, so the bar keeps reading past full the way
    // Completion does rather than sitting capped and telling the player to stop.
    expect(progress(8, 0, 3).percent).toBe(200);
  });

  it('reads one crossing sooner on a craft with no sublime item', () => {
    // Without a sublime item the perfect-to-sublime upgrade never takes its crossing, so
    // the same Perfection is worth a tier more.
    expect(craftThresholdProgress({ guaranteed: 3, bonusChance: 0 }, false, 3).sure).toBe(2);
  });
});
