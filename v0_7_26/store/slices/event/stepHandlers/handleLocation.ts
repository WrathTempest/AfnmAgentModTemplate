import { RootState } from '../../..';
import { ChangeLocationStep } from '../../../../types/event';

export const handleLocation = (state: RootState, nextEvent: ChangeLocationStep): boolean => {
  state.gameEvent.locationOverride = nextEvent.location;

  if (nextEvent.updatePlayerLocation) {
    state.location.current = nextEvent.location;
  }

  return true;
};
