import { RootState } from '../../..';
import { SetCustomCooldownStep } from '../../../../types/event';
import { setCustomCooldownOnState } from '../../charactersSlice';

export const handleSetCustomCooldown = (
  state: RootState,
  nextEvent: SetCustomCooldownStep,
): boolean => {
  state.characters = { ...state.characters };
  setCustomCooldownOnState(
    state.characters,
    nextEvent.character,
    nextEvent.customName,
    nextEvent.cooldown,
  );
  return true;
};
