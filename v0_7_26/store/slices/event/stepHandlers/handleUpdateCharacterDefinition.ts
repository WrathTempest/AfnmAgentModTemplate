import { RootState } from '../../..';
import { UpdateCharacterDefinitionStep } from '../../../../types/event';
import { updateCharacterDefIndex } from '../../charactersSlice';

export const handleUpdateCharacterDefinition = (
  state: RootState,
  nextEvent: UpdateCharacterDefinitionStep,
  flags: Record<string, number>,
): boolean => {
  state.characters = { ...state.characters };
  updateCharacterDefIndex(state.characters, nextEvent.character, flags);
  return true;
};
