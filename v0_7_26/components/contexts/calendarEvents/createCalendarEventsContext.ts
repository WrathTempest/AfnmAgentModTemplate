import { createContext } from 'react';
import { CalendarEvent } from '../../../types/calendar';

export interface CalendarEventsContextValue {
  /**
   * Returns the calendar events active in the given year, gated by unlocked
   * locations and event conditions. The heavy work (walking the location graph
   * and evaluating every condition) is cached and only re-run when the flags
   * those conditions read, or the dynamic event list, actually change.
   */
  getEventsForYear: (year: number) => CalendarEvent[];
}

export const CalendarEventsContext = createContext<CalendarEventsContextValue | undefined>(
  undefined,
);
