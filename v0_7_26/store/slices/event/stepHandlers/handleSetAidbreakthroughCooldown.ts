import { RootState } from '../../..';
import { SetAidBreakthroughCooldownStep } from '../../../../types';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';
import { setAidBreakthroughCooldown } from '../../charactersSlice';

export const handleSetAidbreakthroughCooldown = (
  state: RootState,
  step: SetAidBreakthroughCooldownStep,
  flags: Record<string, number>,
) => {
  state.characters = { ...state.characters };
  setAidBreakthroughCooldown(
    state.characters,
    step.character,
    evalExpWithCatch(step.cooldown, flags, 1),
  );
};
