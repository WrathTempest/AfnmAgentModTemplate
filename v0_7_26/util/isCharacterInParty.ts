import { characterMap } from '../data/characters/characters';
import { CharactersState } from '../types/reduxState';

export interface PartyMember {
  character: string;
  remainingMonths: number;
}

/** Returns true if the given character is in the player's current travel party. */
export const isCharacterInParty = (characterName: string, characters: CharactersState): boolean => {
  if (characters.followingCharacter === characterName) {
    return true;
  }
  return (
    characters.additionalFollowingCharacters?.some((e) => e.character === characterName) ?? false
  );
};

/** Returns all characters currently in the party (primary + additional). */
export const getAllPartyMembers = (characters: CharactersState): PartyMember[] => {
  const members: PartyMember[] = [];

  if (characters.followingCharacter) {
    members.push({
      character: characters.followingCharacter,
      remainingMonths: characters.followingRemainingMonths ?? 0,
    });
  }

  for (const extra of characters.additionalFollowingCharacters ?? []) {
    members.push(extra);
  }

  return members;
};

export const ignoresCompanionLimit = (characterName: string): boolean =>
  characterMap[characterName]?.ignoresCompanionLimit === true;

const getActiveMembers = (members: PartyMember[], capacity: number): PartyMember[] => {
  let usedSlots = 0;
  return members.filter((member) => {
    if (ignoresCompanionLimit(member.character)) return true;
    return usedSlots++ < capacity;
  });
};

/** Returns the ordered subset whose aid is active at the current Charisma capacity. */
export const getActivePartyMembers = (
  characters: CharactersState,
  capacity: number,
): PartyMember[] => getActiveMembers(getAllPartyMembers(characters), capacity);

/** Promotes an inactive companion into the final active slot without dismissing anyone. */
export const promotePartyMember = (
  members: PartyMember[],
  characterName: string,
  capacity: number,
): PartyMember[] => {
  const selectedIndex = members.findIndex((member) => member.character === characterName);
  const active = getActiveMembers(members, capacity);
  if (selectedIndex === -1 || capacity < 1 || active.includes(members[selectedIndex]))
    return members;

  const reordered = [...members];
  const [selected] = reordered.splice(selectedIndex, 1);
  const lastActive = active.filter((member) => !ignoresCompanionLimit(member.character)).at(-1);
  const insertionIndex = lastActive ? reordered.indexOf(lastActive) : reordered.length;
  reordered.splice(insertionIndex, 0, selected);
  return reordered;
};

/**
 * Demotes an active companion to the tail of the inactive list without
 * dismissing them. Returns the original array unchanged when the named member
 * is not in the party, is already inactive, or there is no inactive slot to
 * push them into (i.e. every member is currently active).
 */
export const demoteActivePartyMember = (
  members: PartyMember[],
  characterName: string,
  capacity: number,
): PartyMember[] => {
  const selectedIndex = members.findIndex((member) => member.character === characterName);
  const active = getActiveMembers(members, capacity);
  if (
    selectedIndex === -1 ||
    ignoresCompanionLimit(characterName) ||
    !active.includes(members[selectedIndex]) ||
    capacity < 1
  )
    return members;
  // No inactive slot to demote into; keep the current order untouched.
  if (members.length === active.length) return members;

  const reordered = [...members];
  const [demoted] = reordered.splice(selectedIndex, 1);
  reordered.push(demoted);
  return reordered;
};

export const isPartyMemberActive = (
  characterName: string,
  characters: CharactersState,
  capacity: number,
): boolean =>
  getActivePartyMembers(characters, capacity).some((member) => member.character === characterName);
