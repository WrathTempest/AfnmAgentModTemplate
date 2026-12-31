import { calendar } from '../data/calendar/calendar';
import { CalendarEvent } from '../types/calendar';
import { evalExp, getExpressionDependencies } from './evalExpNoFloor';
import {
  UnlockedLocations,
  buildFlagSnapshot,
  flagDependenciesChanged,
} from './unlockedLocations';

/** Dependency keys of the static calendar event conditions, collected once. */
let staticEventDependencyKeys: string[] | null = null;
let staticEventDependencySource: CalendarEvent[] | null = null;

const getStaticEventDependencyKeys = (): string[] => {
  if (staticEventDependencyKeys && staticEventDependencySource === calendar) {
    return staticEventDependencyKeys;
  }
  const keys = new Set<string>();
  for (const event of calendar) {
    for (const dep of getExpressionDependencies(event.condition)) {
      keys.add(dep);
    }
  }
  staticEventDependencyKeys = [...keys];
  staticEventDependencySource = calendar;
  return staticEventDependencyKeys;
};

/**
 * The flag keys read by any event condition: the static calendar plus the
 * dynamic per-save event list. When a flag outside this set changes, the gated
 * event list cannot change, so it does not need recomputing.
 */
export const getCalendarEventDependencyKeys = (events: CalendarEvent[]): string[] => {
  if (events.length === 0) {
    return getStaticEventDependencyKeys();
  }
  const keys = new Set<string>(getStaticEventDependencyKeys());
  for (const event of events) {
    for (const dep of getExpressionDependencies(event.condition)) {
      keys.add(dep);
    }
  }
  return [...keys];
};

/**
 * Filters events down to those whose location is unlocked and whose condition
 * passes. This is year-independent: the year only decides which of the gated
 * events actually occur (see {@link filterCalendarEventsByYear}), so the result
 * can be cached and reused across the different years callers ask for.
 */
export const gateCalendarEvents = (
  allEvents: CalendarEvent[],
  unlockedNames: Set<string>,
  flags: Record<string, number>,
): CalendarEvent[] => {
  const gated: CalendarEvent[] = [];
  for (const event of allEvents) {
    if (
      !unlockedNames.has(event.event?.location ?? event.location!) ||
      !evalExp(event.condition, flags)
    ) {
      continue;
    }
    gated.push(event);
  }
  return gated;
};

/** Picks the gated events that occur in the given year, honouring recurrence. */
export const filterCalendarEventsByYear = (
  gatedEvents: CalendarEvent[],
  year: number,
): CalendarEvent[] => {
  const output: CalendarEvent[] = [];
  for (const event of gatedEvents) {
    if (event.year === year) {
      output.push(event);
    } else if (event.recurrenceYears > 0 && (year - event.year) % event.recurrenceYears === 0) {
      output.push(event);
    }
  }
  return output;
};

/**
 * Caches the events-for-year computation with fine-grained invalidation, built
 * on top of the already-cached unlocked-locations set.
 *
 * Layers, cheapest first:
 *  1. If the flags, dynamic event list, and unlocked-locations references are
 *     all unchanged, the cached per-year results stand.
 *  2. The gated event list (events whose location is unlocked and condition
 *     passes) is rebuilt only when the unlocked set changed, the event list
 *     changed, or a flag an event condition reads changed. Rebuilding clears
 *     the per-year cache.
 *  3. The per-year filter is cheap and cached per requested year.
 *
 * Because the location walk lives in the unlocked-locations cache and event
 * conditions read few flags, the heavy work runs almost never after the first
 * call even though game flags change constantly.
 */
export class CalendarEventsCache {
  private lastStaticEvents: CalendarEvent[] | null = null;
  private lastEvents: CalendarEvent[] | null = null;
  private lastFlags: Record<string, number> | null = null;
  private lastUnlocked: UnlockedLocations | null = null;

  private gatedEvents: CalendarEvent[] = [];
  private eventDependencyKeys: string[] = [];
  private eventSnapshot: Map<string, number> = new Map();

  private initialised = false;
  private readonly yearCache: Map<number, CalendarEvent[]> = new Map();

  getEventsForYear(
    year: number,
    events: CalendarEvent[],
    flags: Record<string, number>,
    unlocked: UnlockedLocations,
  ): CalendarEvent[] {
    const sameInputs =
      calendar === this.lastStaticEvents &&
      events === this.lastEvents && flags === this.lastFlags && unlocked === this.lastUnlocked;
    if (!sameInputs || !this.initialised) {
      this.refresh(events, flags, unlocked);
    }

    let result = this.yearCache.get(year);
    if (!result) {
      result = filterCalendarEventsByYear(this.gatedEvents, year);
      this.yearCache.set(year, result);
    }
    return result;
  }

  private refresh(
    events: CalendarEvent[],
    flags: Record<string, number>,
    unlocked: UnlockedLocations,
  ): void {
    const eventsChanged = events !== this.lastEvents;
    const staticEventsChanged = calendar !== this.lastStaticEvents;
    const unlockedChanged = unlocked !== this.lastUnlocked;
    const flagsChanged = flags !== this.lastFlags;

    // The dependency set itself shifts when the dynamic event list changes.
    if (!this.initialised || eventsChanged || staticEventsChanged) {
      this.eventDependencyKeys = getCalendarEventDependencyKeys(events);
    }

    // Rebuild the gated list when the unlocked set, the event list, or a flag an
    // event condition reads changed.
    const gatedChanged =
      !this.initialised ||
      staticEventsChanged ||
      eventsChanged ||
      unlockedChanged ||
      (flagsChanged && flagDependenciesChanged(this.eventDependencyKeys, flags, this.eventSnapshot));
    if (gatedChanged) {
      const allEvents = events.length > 0 ? [...calendar, ...events] : calendar;
      this.gatedEvents = gateCalendarEvents(allEvents, unlocked.names, flags);
      this.eventSnapshot = buildFlagSnapshot(this.eventDependencyKeys, flags);
      this.yearCache.clear();
    }

    this.lastEvents = events;
    this.lastStaticEvents = calendar;
    this.lastFlags = flags;
    this.lastUnlocked = unlocked;
    this.initialised = true;
  }
}
