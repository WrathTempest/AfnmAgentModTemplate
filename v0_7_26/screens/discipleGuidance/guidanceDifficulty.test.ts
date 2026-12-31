import { describe, expect, it, vi } from 'vitest';
import {
  calibrateGuidanceDifficulty,
  type GuidanceDifficulty,
  type GuidanceCombatResult,
} from './guidanceDifficulty';

const won = (health: number): GuidanceCombatResult => ({
  won: true,
  playerHealthRemaining: health,
  enemyHealthRemaining: 0,
});
const lost = (health: number): GuidanceCombatResult => ({
  won: false,
  playerHealthRemaining: 0,
  enemyHealthRemaining: health,
});

describe('guidance outcome calibration', () => {
  it('accepts a close win after exactly one fight', () => {
    const simulate = vi.fn(() => won(0.1));
    expect(calibrateGuidanceDifficulty(simulate)).toEqual({ targetTier: 1, weakeningFactor: 1 });
    expect(simulate).toHaveBeenCalledTimes(1);
  });

  it('initially weakens more after a heavy loss than after a near win', () => {
    const adjusted = (remaining: number) => {
      const tried: GuidanceDifficulty[] = [];
      const result = calibrateGuidanceDifficulty((difficulty) => {
        tried.push(difficulty);
        return tried.length === 1 ? lost(remaining) : won(0.9);
      });
      expect(tried.length).toBeGreaterThanOrEqual(2);
      expect(tried).toContainEqual(result);
      return tried[1].weakeningFactor;
    };
    expect(adjusted(0.9)).toBeLessThan(adjusted(0.1));
  });

  it('uses a decisive victory to make a larger tier adjustment', () => {
    const nextTier = (remaining: number) => {
      const tried: GuidanceDifficulty[] = [];
      calibrateGuidanceDifficulty((difficulty) => {
        tried.push(difficulty);
        return tried.length === 1 ? won(remaining) : lost(0.8);
      });
      expect(tried.length).toBeGreaterThanOrEqual(2);
      return tried[1].targetTier;
    };
    expect(nextTier(0.95)).toBeGreaterThan(nextTier(0.4));
  });

  it('retains the tested win when the single correction loses', () => {
    const simulate = vi
      .fn<(difficulty: GuidanceDifficulty) => GuidanceCombatResult>()
      .mockReturnValueOnce(won(0.8))
      .mockReturnValueOnce(lost(0.2));
    expect(calibrateGuidanceDifficulty(simulate)).toEqual({ targetTier: 1, weakeningFactor: 1 });
    expect(simulate).toHaveBeenCalledTimes(2);
  });

  it('makes only one correction after a modest reduction', () => {
    const tried: GuidanceDifficulty[] = [];
    const result = calibrateGuidanceDifficulty((difficulty) => {
      tried.push(difficulty);
      return tried.length === 1 ? lost(0.36) : won(0.95);
    });
    expect(tried).toHaveLength(3);
    expect(tried[2].weakeningFactor).toBeGreaterThan(tried[1].weakeningFactor);
    expect(tried[2].weakeningFactor).toBeLessThan(1);
    expect(result).toEqual(tried[2]);
  });

  it('recovers from excessive weakening even when the first weakened win looks close', () => {
    const result = calibrateGuidanceDifficulty(({ weakeningFactor }) =>
      weakeningFactor <= 0.8 ? won(0.1) : lost(1),
    );
    expect(result?.weakeningFactor).toBeGreaterThan(0.75);
    expect(result?.weakeningFactor).toBeLessThanOrEqual(0.8);
  });

  it('never searches beyond one correction after an initial decisive win', () => {
    const simulate = vi.fn(() => won(1));
    const result = calibrateGuidanceDifficulty(simulate);
    expect(simulate).toHaveBeenCalledTimes(2);
    expect(result?.targetTier).toBeGreaterThan(1);
  });

  it('keeps the original weakened win if its correction is inconclusive', () => {
    const simulate = vi
      .fn<(difficulty: GuidanceDifficulty) => GuidanceCombatResult | undefined>()
      .mockReturnValueOnce(lost(1))
      .mockReturnValueOnce(won(0.9))
      .mockReturnValueOnce(undefined);
    expect(calibrateGuidanceDifficulty(simulate)).toEqual({ targetTier: 1, weakeningFactor: 0.75 });
    expect(simulate).toHaveBeenCalledTimes(3);
  });

  it('tests the minimum factor instead of stepping past it', () => {
    const tried: number[] = [];
    const result = calibrateGuidanceDifficulty(({ weakeningFactor }) => {
      tried.push(weakeningFactor);
      return weakeningFactor === 0.75 ? won(0.8) : lost(1);
    });
    expect(result?.weakeningFactor).toBe(0.75);
    expect(Math.min(...tried)).toBe(0.75);
  });

  it('does not treat an incomplete effect chain as a win or loss', () => {
    const simulate = vi.fn(() => undefined);
    expect(calibrateGuidanceDifficulty(simulate)).toBeUndefined();
    expect(simulate).toHaveBeenCalledTimes(1);
  });

  it('offers the trial at 75% when the reference build still loses', () => {
    const simulate = vi.fn(({ weakeningFactor }: GuidanceDifficulty) =>
      weakeningFactor < 0.75 ? won(1) : lost(1),
    );
    expect(calibrateGuidanceDifficulty(simulate)).toEqual({ targetTier: 1, weakeningFactor: 0.75 });
    expect(simulate.mock.calls.map(([difficulty]) => difficulty.weakeningFactor)).toEqual([
      1, 0.75,
    ]);
  });
});
