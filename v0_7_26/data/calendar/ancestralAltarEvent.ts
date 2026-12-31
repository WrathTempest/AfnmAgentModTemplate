import { CalendarEvent } from '../../types/calendar';
import { altarVowOfferSteps } from '../locations/bodyForging/ancestralBarrows';
import { ancestralAltarFound } from '../flags/eventFlags';
import { ancestralBarrowsName } from '../locations/locationNames';

export const ancestralAltarEvent: CalendarEvent = {
  name: 'Ancestral Altar',
  condition: ancestralAltarFound,
  year: 1066,
  month: 12,
  recurrenceYears: 1,
  reentrant: true,
  event: {
    location: ancestralBarrowsName,
    steps: [
      {
        kind: 'text',
        text: 'The qi pushes outward from the altar chamber. You follow it inside. All seven motifs are lit, carved lines running with light, the formation cycling hard.',
      },
      ...altarVowOfferSteps,
    ],
  },
};
