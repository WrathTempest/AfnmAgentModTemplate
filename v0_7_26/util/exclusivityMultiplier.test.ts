import { describe, it, expect } from 'vitest';
import { getEventExclusivityMultiplier } from './exclusivityMultiplier';

// The HIGH_TIERS array is [10, 8, 4, 2], BASE_MULTIPLIER is 1.
// Events are shuffled per-player using hashString(playerName), then odds are assigned.
// Computed expected values were derived by running the same algorithm externally.

describe('getEventExclusivityMultiplier', () => {
  describe('unknown/missing events', () => {
    it('returns 1 for an event not in the list', () => {
      expect(getEventExclusivityMultiplier(['known_evt'], 'unknown_evt', 'Player1')).toBe(1);
    });

    it('returns 1 when the event list is empty', () => {
      expect(getEventExclusivityMultiplier([], 'any_event', 'Player1')).toBe(1);
    });
  });

  describe('single-event list', () => {
    it('always gives the sole event a 10x multiplier regardless of player', () => {
      // With only 1 event, odds = [10], permutation = [0], so multiplier = odds[0] = 10.
      expect(getEventExclusivityMultiplier(['only_event'], 'only_event', 'Player1')).toBe(10);
      expect(getEventExclusivityMultiplier(['only_event'], 'only_event', 'DifferentPlayer')).toBe(
        10,
      );
    });
  });

  describe('two-event list', () => {
    it('distributes 10x and 8x across 2 events (Player1)', () => {
      const events = ['alpha', 'beta'];
      const multAlpha = getEventExclusivityMultiplier(events, 'alpha', 'Player1');
      const multBeta = getEventExclusivityMultiplier(events, 'beta', 'Player1');
      // Each player gets exactly one 10x and one 8x event
      const mults = [multAlpha, multBeta].sort((a, b) => b - a);
      expect(mults).toEqual([10, 8]);
    });

    it('distributes 10x and 8x for Player2 (may differ from Player1)', () => {
      const events = ['alpha', 'beta'];
      const multAlpha = getEventExclusivityMultiplier(events, 'alpha', 'Player2');
      const multBeta = getEventExclusivityMultiplier(events, 'beta', 'Player2');
      const mults = [multAlpha, multBeta].sort((a, b) => b - a);
      expect(mults).toEqual([10, 8]);
    });
  });

  describe('four-event list', () => {
    const events4 = ['evt0', 'evt1', 'evt2', 'evt3'];

    it('distributes all HIGH_TIERS across 4 events for Player1', () => {
      // Permutation for Player1 (hash=28107335): [1, 0, 3, 2]
      // odds=[10,8,4,2], so:
      //   evt0 → odds[perm[0]] = odds[1] = 8
      //   evt1 → odds[perm[1]] = odds[0] = 10
      //   evt2 → odds[perm[2]] = odds[3] = 2
      //   evt3 → odds[perm[3]] = odds[2] = 4
      expect(getEventExclusivityMultiplier(events4, 'evt0', 'Player1')).toBe(8);
      expect(getEventExclusivityMultiplier(events4, 'evt1', 'Player1')).toBe(10);
      expect(getEventExclusivityMultiplier(events4, 'evt2', 'Player1')).toBe(2);
      expect(getEventExclusivityMultiplier(events4, 'evt3', 'Player1')).toBe(4);
    });

    it('distributes all HIGH_TIERS across 4 events for Player2', () => {
      // Permutation for Player2 (hash=28107332): [0, 1, 2, 3] (identity for this hash)
      expect(getEventExclusivityMultiplier(events4, 'evt0', 'Player2')).toBe(10);
      expect(getEventExclusivityMultiplier(events4, 'evt1', 'Player2')).toBe(8);
      expect(getEventExclusivityMultiplier(events4, 'evt2', 'Player2')).toBe(4);
      expect(getEventExclusivityMultiplier(events4, 'evt3', 'Player2')).toBe(2);
    });

    it('total weight across all 4 events equals sum of HIGH_TIERS (10+8+4+2=24)', () => {
      const total = events4.reduce(
        (sum, e) => sum + getEventExclusivityMultiplier(events4, e, 'Player1'),
        0,
      );
      expect(total).toBe(24);
    });
  });

  describe('eight-event list (more events than HIGH_TIERS)', () => {
    const events8 = ['e0', 'e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7'];

    it('gives exactly four HIGH_TIER values and four 1x values for Player1', () => {
      // Computed: [1, 10, 2, 1, 1, 1, 8, 4]
      expect(getEventExclusivityMultiplier(events8, 'e0', 'Player1')).toBe(1);
      expect(getEventExclusivityMultiplier(events8, 'e1', 'Player1')).toBe(10);
      expect(getEventExclusivityMultiplier(events8, 'e2', 'Player1')).toBe(2);
      expect(getEventExclusivityMultiplier(events8, 'e3', 'Player1')).toBe(1);
      expect(getEventExclusivityMultiplier(events8, 'e4', 'Player1')).toBe(1);
      expect(getEventExclusivityMultiplier(events8, 'e5', 'Player1')).toBe(1);
      expect(getEventExclusivityMultiplier(events8, 'e6', 'Player1')).toBe(8);
      expect(getEventExclusivityMultiplier(events8, 'e7', 'Player1')).toBe(4);
    });

    it('total weight for 8 events is 10+8+4+2 + 4*1 = 28', () => {
      const total = events8.reduce(
        (sum, e) => sum + getEventExclusivityMultiplier(events8, e, 'Player1'),
        0,
      );
      expect(total).toBe(28);
    });

    it('every player sees exactly one 10x, one 8x, one 4x, one 2x event', () => {
      for (const player of ['Alice', 'Bob', 'Charlie', 'Player2']) {
        const mults = events8
          .map((e) => getEventExclusivityMultiplier(events8, e, player))
          .sort((a, b) => b - a);
        expect(mults.filter((m) => m === 10).length).toBe(1);
        expect(mults.filter((m) => m === 8).length).toBe(1);
        expect(mults.filter((m) => m === 4).length).toBe(1);
        expect(mults.filter((m) => m === 2).length).toBe(1);
        expect(mults.filter((m) => m === 1).length).toBe(4);
      }
    });
  });

  describe('determinism', () => {
    it('returns the same value on repeated calls with identical arguments', () => {
      const args: [readonly string[], string, string] = [['e1', 'e2', 'e3'], 'e2', 'SomePlayer'];
      const first = getEventExclusivityMultiplier(...args);
      expect(getEventExclusivityMultiplier(...args)).toBe(first);
      expect(getEventExclusivityMultiplier(...args)).toBe(first);
    });
  });

  describe('player uniqueness', () => {
    it('different player names can produce different multipliers for the same event', () => {
      const events = ['evt0', 'evt1', 'evt2', 'evt3'];
      // Player1 gets 8x for evt0, Player2 gets 10x for evt0
      expect(getEventExclusivityMultiplier(events, 'evt0', 'Player1')).not.toBe(
        getEventExclusivityMultiplier(events, 'evt0', 'Player2'),
      );
    });
  });

  describe('property: every player gets a complete distribution', () => {
    it('sum of all multipliers is always the same for the same event count', () => {
      const events = ['a', 'b', 'c', 'd', 'e'];
      // 5 events → HIGH_TIERS cover 4 → 10+8+4+2 + 1*1 = 25
      const expectedSum = 25;
      for (const player of ['Xu Wei', 'Li Na', 'Zhang San']) {
        const total = events.reduce(
          (sum, e) => sum + getEventExclusivityMultiplier(events, e, player),
          0,
        );
        expect(total).toBe(expectedSum);
      }
    });
  });
});
