import { RootState } from '../../..';
import { SetTradeCooldownStep } from '../../../../types/event';
import { setTradeCooldownOnState } from '../../charactersSlice';

export const handleSetTradeCooldown = (
  state: RootState,
  nextEvent: SetTradeCooldownStep,
): boolean => {
  state.characters = { ...state.characters };
  setTradeCooldownOnState(state.characters, nextEvent.character, nextEvent.cooldown);
  return true;
};
