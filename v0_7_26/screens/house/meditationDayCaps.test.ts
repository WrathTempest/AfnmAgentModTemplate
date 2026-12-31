/**
 * Regression test for issue #9122:
 * "[0.7.9] Max Qi button can still exceed 1 year ---> meditation days (1 year) to (>1 year)?"
 *
 * The Meditation dialog exposes three buttons that all set the day count:
 *  - "Next Month" jumps to the next calendar rollover.
 *  - "Max Qi" jumps to the days required to fully refill the qi pool.
 *  - The slider itself goes up to one year (360 days).
 *
 * The slider is hard-capped at DEFAULT_MAX_DAYS so a player cannot queue more
 * than a year of meditation in a single click. The Max Qi button must stay
 * within that same range - previously it was computed as
 * `Math.min(daysToMaxQi, maxAffordableDays)` with no yearly cap, so any player
 * with a low qiPerDay and a deep qi pool would be told to meditate for more
 * than a year. That value is also fed straight back into the slider's
 * `value={meditateDays}`, so the rendered value could exceed the slider's
 * `max`.
 */

import { describe, expect, it } from 'vitest';
import {
  computeMeditationDayCaps,
  DAYS_PER_YEAR,
  DEFAULT_MAX_DAYS,
} from './meditationDayCaps';

describe('computeMeditationDayCaps', () => {
  it('caps the slider at exactly one year (regression #9122)', () => {
    const caps = computeMeditationDayCaps({
      qiPerDay: 1,
      costPerDay: 0,
      playerQi: 0,
      maxQi: 10_000,
      money: 0,
    });

    // The slider's hard upper bound must never exceed one year regardless of
    // how large the qi pool or wallet is.
    expect(caps.maxSlider).toBe(DAYS_PER_YEAR);
    expect(caps.maxSlider).toBe(DEFAULT_MAX_DAYS);
  });

  it('caps the Max Qi button at one year even when the qi pool needs far longer (issue #9122)', () => {
    // Worst case: low qi-per-day with a deep pool, plus enough money to
    // afford years of meditation. Before the fix `maxDays` was 1000 - the
    // player would click "Max Qi" and be queued for almost three years of
    // meditation, even though the slider only renders up to 360.
    const caps = computeMeditationDayCaps({
      qiPerDay: 1,
      costPerDay: 1,
      playerQi: 0,
      maxQi: 1000,
      money: 10_000,
    });

    expect(caps.daysToMaxQi).toBe(1000);
    expect(caps.maxAffordableDays).toBe(10_000);
    // The Max Qi button must NOT exceed the slider's range.
    expect(caps.maxDays).toBeLessThanOrEqual(DEFAULT_MAX_DAYS);
    expect(caps.maxDays).toBe(DEFAULT_MAX_DAYS);
  });

  it('caps the Max Qi button at one year when meditation is free and qi-per-day is zero', () => {
    // qiPerDay <= 0 falls back to 30 days, but the cap still applies on top of
    // everything else.
    const caps = computeMeditationDayCaps({
      qiPerDay: 0,
      costPerDay: 0,
      playerQi: 0,
      maxQi: 1000,
      money: 0,
    });

    expect(caps.daysToMaxQi).toBe(30);
    expect(caps.maxDays).toBeLessThanOrEqual(DEFAULT_MAX_DAYS);
  });

  it('keeps the Max Qi button under one year when the player can barely afford anything', () => {
    // costPerDay = 10, money = 100 -> 10 affordable days, well below the cap.
    const caps = computeMeditationDayCaps({
      qiPerDay: 1,
      costPerDay: 10,
      playerQi: 0,
      maxQi: 10_000,
      money: 100,
    });

    expect(caps.maxAffordableDays).toBe(10);
    expect(caps.maxDays).toBe(10);
    expect(caps.maxDays).toBeLessThanOrEqual(DEFAULT_MAX_DAYS);
  });

  it('keeps the Max Qi button under one year when the player is already near full', () => {
    // Only 5 qi missing -> 5 days to max qi, also well below the cap.
    const caps = computeMeditationDayCaps({
      qiPerDay: 1,
      costPerDay: 1,
      playerQi: 995,
      maxQi: 1000,
      money: 100_000,
    });

    expect(caps.daysToMaxQi).toBe(5);
    expect(caps.maxDays).toBe(5);
    expect(caps.maxDays).toBeLessThanOrEqual(DEFAULT_MAX_DAYS);
  });
});
