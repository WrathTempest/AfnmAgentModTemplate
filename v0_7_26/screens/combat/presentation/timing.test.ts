import { describe, expect, it } from 'vitest';
import {
  ARENA_MAX_RATE,
  ARENA_MAX_MOVE_SPEED,
  arenaActionRate,
  arenaMovementRate,
  arenaSlowdown,
} from './timing';

describe('combat animation speed limits', () => {
  it('lets high combat speeds produce events without multiplying playback speed', () => {
    for (const speedMult of [1, 0.5, 0, -1]) expect(arenaSlowdown(speedMult)).toBe(1);
    expect(arenaSlowdown(1.5)).toBeCloseTo(2 / 3);
    expect(arenaSlowdown(3)).toBeCloseTo(1 / 3);
  });

  it('caps actual clip progress and keeps short effects readable', () => {
    for (const requested of [0.5, 1, 3, 10, 1000]) {
      for (const [contact, duration] of [
        [0.06, 0.26],
        [0.12, 0.5],
        [0.35, 0.9],
        [1, 2],
      ]) {
        const rate = arenaActionRate(requested, contact, duration);
        expect(rate).toBeLessThanOrEqual(ARENA_MAX_RATE);
        expect(contact / rate).toBeGreaterThanOrEqual(0.14 - 1e-9);
        expect(duration / rate).toBeGreaterThanOrEqual(0.28 - 1e-9);
      }
    }
  });

  it('bounds real movement velocity even on a long off-field horde leap', () => {
    for (const [duration, distance] of [
      [0.18, 320],
      [0.5, 1000],
      [1.3, 1400],
    ]) {
      for (const derivative of [1, 1.5, 2]) {
        const rate = arenaMovementRate(1000, duration, distance, derivative);
        expect(rate).toBeLessThanOrEqual(ARENA_MAX_RATE);
        expect((distance * derivative * rate) / (duration * 0.7)).toBeLessThanOrEqual(
          ARENA_MAX_MOVE_SPEED + 1e-9,
        );
      }
    }
  });
});
