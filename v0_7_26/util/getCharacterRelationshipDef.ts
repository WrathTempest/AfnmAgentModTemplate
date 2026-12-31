import { Character, CharacterRelationshipDefinition } from '../types';
import { CharactersState } from '../types/reduxState';
import { getCurrentRelDef } from './getRelationshipArray';

export const getCharacterRelationshipDef = (
  character: Character,
  charactersState: CharactersState,
): CharacterRelationshipDefinition | undefined => {
  const data = charactersState.characterData[character.name];
  if (!data || character.definitions.length === 0) {
    return undefined;
  }

  return getCurrentRelDef(character, charactersState);
};
