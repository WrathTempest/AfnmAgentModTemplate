/**
 * Returns the number of days of meditation needed to advance the calendar from
 * the given current day to day 1 of the following month.
 *
 * The calendar rolls over whenever the day count exceeds 30 (see
 * `store/slices/calendarSlice.ts#advanceDays`), so adding `31 - currentDay`
 * days from any day in the 1..30 range lands the player on day 1 of the next
 * month and triggers the month-end events.
 *
 * Returns 0 for days outside the 1..30 range as a defensive guard - the
 * calendar should never display such a day, but callers can use the result to
 * disable UI that depends on it being meaningful.
 */
export const getDaysToNextMonth = (currentDay: number): number => {
  if (currentDay < 1 || currentDay > 30) {
    return 0;
  }
  return 31 - currentDay;
};
