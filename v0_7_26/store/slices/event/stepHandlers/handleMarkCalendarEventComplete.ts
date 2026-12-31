import { RootState } from '../../..';
import { MarkCalendarEventCompleteStep } from '../../../../types/event';

export const handleMarkCalendarEventComplete = (
  state: RootState,
  nextEvent: MarkCalendarEventCompleteStep,
): boolean => {
  state.month.completedEvents = [...state.month.completedEvents, nextEvent.event];
  return true;
};
