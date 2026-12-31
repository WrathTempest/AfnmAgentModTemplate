import { Character, MemberRole } from '../types';
import { CharactersState } from '../types/reduxState';
import { getCurrentRelDef } from './getRelationshipArray';

/**
 * Returns the expedition specialty for the given character based on the
 * relationship tier they are currently at. Returns undefined if the character
 * has no active relationship data, no current relationship, or no follow
 * definition on that relationship. The returned MemberRole is the raw
 * `expeditionRole` configured on the follow definition so callers can decide
 * how to interpret it.
 */
export const getExpeditionRoleForFollow = (
  character: Character,
  charactersData: CharactersState,
): MemberRole | undefined => {
  const data = charactersData.characterData[character.name];
  if (!data) return undefined;
  const relDef = getCurrentRelDef(character, data);
  if (!relDef?.followCharacter?.expeditionRole) return undefined;
  return relDef.followCharacter.expeditionRole;
};
