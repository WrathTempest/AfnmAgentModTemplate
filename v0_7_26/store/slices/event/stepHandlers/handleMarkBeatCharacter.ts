import { RootState } from '../../..';
import { characterMap } from '../../../../data/characters/characters';
import { MarkBeatCharacterStep } from '../../../../types/event';
import { markCharacterBeaten } from '../../charactersSlice';

export const handleMarkBeatCharacter = (
  state: RootState,
  nextEvent: MarkBeatCharacterStep,
): boolean => {
  const characterToBeat = characterMap[nextEvent.character];
  const characterToBeatData = state.characters.characterData[characterToBeat.name];
  const characterToBeatDef =
    characterToBeat && characterToBeatData && characterToBeat.definitions.length > 0
      ? characterToBeat.definitions[characterToBeatData.defIndex]
      : undefined;

  if (characterToBeatDef && characterToBeatDef.kind === 'enemy') {
    state.characters = { ...state.characters };
    markCharacterBeaten(
      state.characters,
      nextEvent.character,
      characterToBeatDef.beatenResetMonths,
    );
  }

  return true;
};
