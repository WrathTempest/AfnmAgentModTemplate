import { describe, expect, it } from 'vitest';
import {
  REPEAT_PENALTY_DURATION_MONTHS,
  REPEAT_PENALTY_STRENGTH,
  applyEventRepeatPenalty,
  getEventLastSeenFlag,
} from './eventRepeatPenalty';

describe('applyEventRepeatPenalty', () => {
  it('returns the base chance when the event has never fired', () => {
    const flags: Record<string, number> = { month: 100 };
    expect(applyEventRepeatPenalty(0.5, flags, 'foo')).toBe(0.5);
  });

  it('returns the base chance when the event fired long enough ago to fully decay', () => {
    const flags: Record<string, number> = {
      month: REPEAT_PENALTY_DURATION_MONTHS + 200,
      foo_lastSeen: 50,
    };
    expect(applyEventRepeatPenalty(0.5, flags, 'foo')).toBe(0.5);
  });

  it('returns the base chance when lastSeen is set to 0 (uninitialised)', () => {
    const flags: Record<string, number> = { month: 100, foo_lastSeen: 0 };
    expect(applyEventRepeatPenalty(0.5, flags, 'foo')).toBe(0.5);
  });

  it('reduces the chance by the full penalty strength right after firing', () => {
    const flags: Record<string, number> = { month: 50, foo_lastSeen: 50 };
    const expected = 0.5 * (1 - REPEAT_PENALTY_STRENGTH);
    expect(applyEventRepeatPenalty(0.5, flags, 'foo')).toBeCloseTo(expected);
  });

  it('decays the penalty linearly so half decay yields roughly half the reduction', () => {
    const half = REPEAT_PENALTY_DURATION_MONTHS / 2;
    const flags: Record<string, number> = { month: 100, foo_lastSeen: 100 - half };
    const penaltyFactor = 0.5;
    const expected = 0.4 * (1 - penaltyFactor * REPEAT_PENALTY_STRENGTH);
    expect(applyEventRepeatPenalty(0.4, flags, 'foo')).toBeCloseTo(expected);
  });

  it('returns 0 immediately when baseChance is 0', () => {
    const flags: Record<string, number> = { month: 50, foo_lastSeen: 50 };
    expect(applyEventRepeatPenalty(0, flags, 'foo')).toBe(0);
  });

  it('honours a per-event override of the decay window', () => {
    const flags: Record<string, number> = {
      month: 50,
      foo_lastSeen: 46,
    };
    // 4 months since seen with a 12 month window: ~1/3 of the penalty applied
    const expected = 0.6 * (1 - (1 - 4 / 12) * REPEAT_PENALTY_STRENGTH);
    expect(applyEventRepeatPenalty(0.6, flags, 'foo', 12)).toBeCloseTo(expected);
  });
});

describe('getEventLastSeenFlag', () => {
  it('returns the per-event lastSeen key', () => {
    expect(getEventLastSeenFlag('jiaohuaLinEncounterTrigger')).toBe(
      'jiaohuaLinEncounterTrigger_lastSeen',
    );
  });
});