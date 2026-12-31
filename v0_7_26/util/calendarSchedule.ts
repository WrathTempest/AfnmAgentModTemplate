export interface RecurringCalendarSchedule {
  year: number;
  month: number;
  recurrenceYears: number;
}

/** Number of month changes until the next occurrence of a recurring calendar date. */
export const monthsUntilNextOccurrence = (
  year: number,
  month: number,
  schedule: RecurringCalendarSchedule,
): number => {
  const currentAbsoluteMonth = year * 12 + month - 1;
  const firstAbsoluteMonth = schedule.year * 12 + schedule.month - 1;
  const recurrenceMonths = schedule.recurrenceYears * 12;
  const recurrenceCount = Math.max(
    0,
    Math.ceil((currentAbsoluteMonth - firstAbsoluteMonth) / recurrenceMonths),
  );

  return firstAbsoluteMonth + recurrenceCount * recurrenceMonths - currentAbsoluteMonth;
};
