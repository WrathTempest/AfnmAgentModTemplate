import { RootState } from '../../..';
import { SetMultiCharacterStep } from '../../../../types/event';

export const handleSetMultiCharacter = (
  state: RootState,
  nextEvent: SetMultiCharacterStep,
): boolean => {
  const left = [...nextEvent.left];
  const right = [...nextEvent.right];
  state.gameEvent.multiCharacters = {
    left,
    right,
    leftShown: left[0],
    rightShown: right[0],
  };
  // Start with everyone darkened until the first speaker is set.
  state.gameEvent.character = undefined;
  state.gameEvent.poseOverrides = undefined;
  return true;
};
