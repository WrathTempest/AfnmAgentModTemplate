import { useContext } from 'react';
import {
  CalendarEventsContext,
  CalendarEventsContextValue,
} from '../contexts/calendarEvents/createCalendarEventsContext';

export const useCalendarEvents = (): CalendarEventsContextValue => {
  const context = useContext(CalendarEventsContext);
  if (!context) {
    return { getEventsForYear: () => [] };
  }
  return context;
};
