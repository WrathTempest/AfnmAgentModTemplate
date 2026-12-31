import { RootState } from '../../..';
import { MarkGiftedStep } from '../../../../types/event';
import { setGifted } from '../../charactersSlice';

export const handleMarkGifted = (state: RootState, nextEvent: MarkGiftedStep): boolean => {
  state.characters = { ...state.characters };
  setGifted(state.characters, nextEvent.character, nextEvent.key);
  return true;
};
