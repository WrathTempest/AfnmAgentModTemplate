import { CalendarEvent } from '../../types/calendar';
import { shenHendaCityName } from '../locations/locationNames';

export const auctionCalendarEvent: CalendarEvent = {
  name: 'Chenmai Auction',
  condition: '1',
  year: 1066,
  month: 4,
  recurrenceYears: 1,
  location: shenHendaCityName,
};
