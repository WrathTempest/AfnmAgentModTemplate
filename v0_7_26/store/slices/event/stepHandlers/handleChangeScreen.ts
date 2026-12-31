import { RootState } from '../../..';
import { ChangeScreenStep } from '../../../../types/event';

export const handleChangeScreen = (state: RootState, nextEvent: ChangeScreenStep): boolean => {
  state.screen.screen = nextEvent.screen;
  return true;
};
