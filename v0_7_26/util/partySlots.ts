import { characterMap } from '../data/characters/characters';
import { FollowCharacterDefinition } from '../types/character';
import { CharactersState } from '../types/reduxState';
import { isPermanentFollow } from './followDuration';
import { getCurrentRelDef } from './getRelationshipArray';
import {
  getAllPartyMembers,
  getActivePartyMembers,
  ignoresCompanionLimit,
} from './isCharacterInParty';

export interface PartyMember {
  character: string;
  remainingMonths: number;
}

export const getActiveFollowDef = (
  characterName: string,
  characters: CharactersState,
): FollowCharacterDefinition | undefined => {
  const character = characterMap[characterName];
  if (!character) return undefined;
  const characterData = characters.characterData[characterName];
  const relationshipFollow = characterData
    ? getCurrentRelDef(character, characterData)?.followCharacter
    : undefined;
  return relationshipFollow ?? character.followInteraction;
};

export const getDismissCooldown = (characterName: string, characters: CharactersState): number => {
  const definition = getActiveFollowDef(characterName, characters);
  if (!definition) return 0;
  return isPermanentFollow(definition.duration) ? 0 : definition.cooldown;
};

export interface PartySlotState {
  members: PartyMember[];
  activeMembers: PartyMember[];
  inactiveMembers: PartyMember[];
  isFull: boolean;
}

export const getPartySlotState = (
  characters: CharactersState,
  capacity: number,
): PartySlotState => {
  const members = getAllPartyMembers(characters);
  const activeMembers = getActivePartyMembers(characters, capacity);
  return {
    members,
    activeMembers,
    inactiveMembers: members.filter(
      (member) => !activeMembers.some((active) => active.character === member.character),
    ),
    isFull: members.filter((member) => !ignoresCompanionLimit(member.character)).length >= capacity,
  };
};

export type JoinPlan = { kind: 'place' } | { kind: 'chooseReplace'; candidates: string[] };

export type PartyJoinPrompt = 'partyFull';

export const getPartyJoinPrompt = (plan: JoinPlan): PartyJoinPrompt | undefined =>
  plan.kind === 'chooseReplace' ? 'partyFull' : undefined;

export const getJoinPlan = (
  characters: CharactersState,
  capacity: number,
  joiningCharacter?: string,
): JoinPlan => {
  if (joiningCharacter && ignoresCompanionLimit(joiningCharacter)) return { kind: 'place' };
  const slots = getPartySlotState(characters, capacity);
  return slots.isFull
    ? {
        kind: 'chooseReplace',
        candidates: slots.members
          .filter((member) => !ignoresCompanionLimit(member.character))
          .map((member) => member.character),
      }
    : { kind: 'place' };
};
