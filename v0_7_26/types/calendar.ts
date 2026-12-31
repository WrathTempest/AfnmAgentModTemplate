import type { GameEvent } from './event';
import type { Realm } from './realm';

export interface CalendarEvent {
  name: string;
  condition: string;
  year: number;
  month: number;
  event?: GameEvent;
  location?: string;
  recurrenceYears: number;
  realm?: Realm;
  /** If true, event can be re-entered multiple times during its active month */
  reentrant?: boolean;
}
