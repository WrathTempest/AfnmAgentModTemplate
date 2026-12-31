import { RootState } from '../../..';
import { StatusStep } from '../../../../types';

export const handleStatus = (state: RootState, nextEvent: StatusStep): boolean => {
  state.gameEvent.statusDisplay = nextEvent;
  return true;
};
