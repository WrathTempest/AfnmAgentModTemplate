import { RootState } from '../../..';
import { SetCharacterStep } from '../../../../types/event';

export const handleSetCharacter = (state: RootState, nextEvent: SetCharacterStep): boolean => {
  state.gameEvent.character = nextEvent.character;
  state.gameEvent.poseOverrides = undefined;
  // setCharacter shows exactly one character, so it also exits any
  // multi-character scene (otherwise the other group would linger darkened).
  state.gameEvent.multiCharacters = undefined;
  return true;
};
