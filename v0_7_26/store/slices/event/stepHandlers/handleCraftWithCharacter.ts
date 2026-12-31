import { RootState } from '../../..';
import { CraftWithCharacterStep } from '../../../../types/event';

export const handleCraftWithCharacter = (state: RootState, nextEvent: CraftWithCharacterStep) => {
  state.gameEvent.character = nextEvent.character;
  state.gameEvent.poseOverrides = undefined;
};
