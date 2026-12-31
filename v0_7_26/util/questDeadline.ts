import type { CalendarState } from '../types/reduxState';
import type { QuestProgressState, QuestStep } from '../types/quest';

export const getCalendarMonthIndex = (calendar: Pick<CalendarState, 'year' | 'month'>): number =>
  calendar.year * 12 + calendar.month - 1;

export const getQuestMonthsRemaining = (
  quest: QuestProgressState,
  calendar: Pick<CalendarState, 'year' | 'month'>,
  stepKind?: QuestStep['kind'],
): number | undefined =>
  quest.deadlineMonth === undefined || stepKind === 'missionHall'
    ? undefined
    : Math.max(0, quest.deadlineMonth - getCalendarMonthIndex(calendar));

export const isQuestExpired = (
  quest: QuestProgressState,
  calendar: Pick<CalendarState, 'year' | 'month'>,
  stepKind?: QuestStep['kind'],
): boolean => getQuestMonthsRemaining(quest, calendar, stepKind) === 0;
