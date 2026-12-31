import { TeamMember } from '../types/expedition';
import { CharactersState } from '../types/reduxState';
import { characterMap } from '../data/characters/characters';
import { getCurrentRelDef } from './getRelationshipArray';

/**
 * Returns true if the team member is the player's own companion rather than a
 * random hireling from the expedition pool.
 *
 * A character is only an expedition-eligible companion when their CURRENT
 * relationship status has a follow definition with `duration: 'permanent'`.
 * - Random hirelings (`expeditionMembers`) have no character data and never
 *   resolve to a current relationship, so they return false.
 * - Companions sitting at a relationship tier with a numeric (temporary)
 *   duration are not eligible, since they cannot stay for the length of the
 *   expedition.
 */
export const isCompanionTeamMember = (
  member: TeamMember,
  charactersData: CharactersState,
): boolean => {
  const character = characterMap[member.name];
  if (!character) return false;

  const relDef = getCurrentRelDef(character, charactersData);
  return relDef?.followCharacter?.duration === 'permanent';
};