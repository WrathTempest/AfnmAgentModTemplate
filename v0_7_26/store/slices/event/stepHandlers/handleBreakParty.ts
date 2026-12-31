import { RootState } from '../../..';
import { getPartyUpFlag } from '../../../../util/getPartyUpFlag';
import { getAllPartyMembers } from '../../../../util/isCharacterInParty';

export const handleBreakParty = (
  state: Pick<RootState, 'characters' | 'gameData'>,
  character?: string,
): boolean => {
  const allMembers = getAllPartyMembers(state.characters);
  const members = character
    ? allMembers.filter((member) => member.character === character)
    : allMembers;

  state.characters.characterData = { ...state.characters.characterData };
  for (const member of members) {
    const characterState = {
      ...(state.characters.characterData[member.character] ?? {}),
    };
    characterState.followCooldown = 0;
    state.characters.characterData[member.character] = characterState;
  }

  const remaining = character ? allMembers.filter((member) => member.character !== character) : [];
  const [primary, ...additional] = remaining;
  state.characters.followingCharacter = primary?.character;
  state.characters.followingRemainingMonths = primary?.remainingMonths;
  state.characters.additionalFollowingCharacters = additional.length > 0 ? additional : undefined;

  // Mirrors the party-up flag clear that the `breakParty` / `breakPartyMember`
  // thunks perform. Without it the flag stays at 1 after the party is broken,
  // which makes triggered events gated on `getPartyUpFlag(character) == 1`
  // (e.g. xidianOutpostTeamUpTrigger) fire even though the character is no
  // longer in the party.
  if (state.gameData.flags) {
    state.gameData.flags = { ...state.gameData.flags };
    for (const member of members) {
      state.gameData.flags[getPartyUpFlag(member.character)] = 0;
    }
  }
  return true;
};
