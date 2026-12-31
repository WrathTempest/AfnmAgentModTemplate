import { describe, expect, it } from 'vitest';
import type { QuestProgressState } from '../types/quest';
import { getCalendarMonthIndex, getQuestMonthsRemaining, isQuestExpired } from './questDeadline';

const quest = (deadlineMonth?: number): QuestProgressState => ({
  name: 'Dispatch Test',
  seenUpTo: -1,
  completed: [],
  killTally: {},
  raidsComplete: 0,
  deadlineMonth,
});

describe('quest deadlines', () => {
  it('uses an absolute month index across year boundaries', () => {
    expect(getCalendarMonthIndex({ year: 1068, month: 12 })).toBe(1068 * 12 + 11);
    expect(getCalendarMonthIndex({ year: 1069, month: 1 })).toBe(1069 * 12);
  });

  it('counts down a three-month dispatch window and expires at zero', () => {
    const acceptedMonth = getCalendarMonthIndex({ year: 1068, month: 11 });
    const dispatch = quest(acceptedMonth + 3);

    expect(getQuestMonthsRemaining(dispatch, { year: 1068, month: 11 })).toBe(3);
    expect(getQuestMonthsRemaining(dispatch, { year: 1069, month: 1 })).toBe(1);
    expect(isQuestExpired(dispatch, { year: 1069, month: 1 })).toBe(false);
    expect(isQuestExpired(dispatch, { year: 1069, month: 2 })).toBe(true);
  });

  it('stops the countdown at hand-in, including after the original deadline', () => {
    const calendar = { year: 1069, month: 2 };
    const dispatch = quest(getCalendarMonthIndex(calendar) - 1);
    expect(getQuestMonthsRemaining(dispatch, calendar, 'missionHall')).toBeUndefined();
    expect(isQuestExpired(dispatch, calendar, 'missionHall')).toBe(false);
    expect(isQuestExpired(dispatch, calendar, 'event')).toBe(true);
  });

  it('leaves ordinary quests untimed', () => {
    expect(getQuestMonthsRemaining(quest(), { year: 1068, month: 11 })).toBeUndefined();
    expect(isQuestExpired(quest(), { year: 2000, month: 1 })).toBe(false);
  });
});
