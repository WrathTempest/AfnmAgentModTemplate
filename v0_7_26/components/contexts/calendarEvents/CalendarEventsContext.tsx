import React, { useMemo, useRef } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store';
import { CalendarEvent } from '../../../types/calendar';
import { CalendarEventsCache } from '../../../util/calendarEvents';
import { useGameFlagsGetter } from '../../hooks/useGameFlags';
import { useUnlockedLocations } from '../../hooks/useUnlockedLocations';
import { CalendarEventsContext, CalendarEventsContextValue } from './createCalendarEventsContext';

export const CalendarEventsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Only the dynamic event list affects the result beyond the flags; subscribe
  // to just that so this provider re-renders when it changes, not every tick.
  const events = useSelector((state: RootState) => state.calendar.events);

  // Grab the lazy flags getter, not the flags themselves. The flags are read
  // (and computed, which includes a JSON.stringify of the whole flags object)
  // only when getEventsForYear is actually called, so renders that never ask
  // for events do not trigger that work.
  const getGameFlags = useGameFlagsGetter();

  // Level 2: built on the unlocked-locations cache, so the graph walk is shared
  // and never repeated here.
  const { get: getUnlockedLocations } = useUnlockedLocations();

  // The cache lives across renders; its internal dependency tracking decides
  // what, if anything, to recompute on each call.
  const cacheRef = useRef<CalendarEventsCache | null>(null);
  if (!(cacheRef.current instanceof CalendarEventsCache)) {
    cacheRef.current = new CalendarEventsCache();
  }

  const value = useMemo<CalendarEventsContextValue>(() => {
    const cache = cacheRef.current!;
    return {
      getEventsForYear: (year: number): CalendarEvent[] =>
        cache.getEventsForYear(year, events, getGameFlags().flags, getUnlockedLocations()),
    };
  }, [events, getGameFlags, getUnlockedLocations]);

  return <CalendarEventsContext.Provider value={value}>{children}</CalendarEventsContext.Provider>;
};
