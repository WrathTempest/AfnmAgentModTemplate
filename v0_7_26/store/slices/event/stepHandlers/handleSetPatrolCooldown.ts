import { RootState } from '../../..';
import { SetPatrolCooldownStep } from '../../../../types/event';
import { setPatrolCooldownOnState } from '../../charactersSlice';

export const handleSetPatrolCooldown = (
  state: RootState,
  nextEvent: SetPatrolCooldownStep,
): boolean => {
  state.characters = { ...state.characters };
  setPatrolCooldownOnState(state.characters, nextEvent.character, nextEvent.cooldown);
  return true;
};
