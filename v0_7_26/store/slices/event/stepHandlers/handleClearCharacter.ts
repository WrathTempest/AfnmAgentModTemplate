import { RootState } from '../../..';

export const handleClearCharacter = (state: RootState): boolean => {
  state.gameEvent.character = undefined;
  state.gameEvent.poseOverrides = undefined;
  state.gameEvent.multiCharacters = undefined;
  return true;
};
