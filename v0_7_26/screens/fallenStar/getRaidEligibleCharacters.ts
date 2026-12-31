import { Character } from '../../types/character';
import { CharactersState } from '../../types/reduxState';
import { getCharacterRelationshipDef } from '../../util/getCharacterRelationshipDef';
import { getActivePartyMembers, isCharacterInParty } from '../../util/isCharacterInParty';

/** Includes local raid allies and travel companions whose aid is currently active. */
export const getRaidEligibleCharacters = (
  locationCharacters: { character: Character }[],
  characters: CharactersState,
  capacity: number,
): { character: Character }[] => {
  const activeNames = new Set(
    getActivePartyMembers(characters, capacity).map((member) => member.character),
  );

  return locationCharacters.filter((entry) => {
    if (
      isCharacterInParty(entry.character.name, characters) &&
      !activeNames.has(entry.character.name)
    ) {
      return false;
    }

    return (
      entry.character.followInteraction !== undefined ||
      getCharacterRelationshipDef(entry.character, characters)?.followCharacter !== undefined
    );
  });
};
