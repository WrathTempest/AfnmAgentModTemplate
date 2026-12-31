import { AlternativeStart } from '../../types/alternativeStart';
import { newGameEvent, skipFestivalEvent } from '../events/festivalOpening';
import { festivalLocationId } from '../locations/locationNames';

import { tr } from '../../util/translation';

/**
 * The festival opening and its manual-selection skip route.
 */
export const defaultStart: AlternativeStart = {
  name: 'defaultStart',
  displayName: 'Standard Start',
  description:
    'Begin your journey as a villager whose fate is changed by a chance encounter with cultivators.',
  rootEvent: newGameEvent,
  skipOpeningEvent: skipFestivalEvent,
  startCalendar: { year: 1065, month: 12, day: 29 },
  skipOpeningSummary: [
    tr(
      "During the Lu Bu Lin Festival, you disturbed Tidao Feng's formation and survived its discharge. As recompense, she took you to the Nine Mountain Sect and inducted you, under the agreement that you will repay her by performing a certain task when your cultivation progresses far enough.",
    ),
  ],
  startLocation: festivalLocationId,
};

/**
 * Registry of all alternative starts.
 * The default start is always first and always available.
 */
export const alternativeStarts: AlternativeStart[] = [defaultStart];

/**
 * Map for quick lookup of alternative starts by name.
 */
export const alternativeStartMap: Record<string, AlternativeStart> = {
  [defaultStart.name]: defaultStart,
};
