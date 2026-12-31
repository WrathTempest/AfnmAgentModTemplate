import { describe, expect, it } from 'vitest';
import { mountainGuardianName } from '../data/characters/mountainGuardian';
import type { CharactersState } from '../types/reduxState';
import { getJoinPlan, getPartyJoinPrompt, getPartySlotState } from './partySlots';
import {
  getActivePartyMembers,
  demoteActivePartyMember,
  promotePartyMember,
} from './isCharacterInParty';

const makeCharacters = (...names: string[]): CharactersState => ({
  characterData: {},
  characterNotifications: [],
  globalEncounterCooldown: 0,
  followingCharacter: names[0],
  followingRemainingMonths: names[0] ? 5 : undefined,
  additionalFollowingCharacters: names.slice(1).map((character) => ({
    character,
    remainingMonths: 5,
  })),
});

describe('Charisma companion slots', () => {
  it('allows any companion to occupy any unlocked slot', () => {
    expect(getJoinPlan(makeCharacters('A'), 2)).toEqual({ kind: 'place' });
  });

  it('asks the player to replace a companion once active capacity is full', () => {
    const plan = getJoinPlan(makeCharacters('A', 'B'), 2);
    expect(plan).toEqual({ kind: 'chooseReplace', candidates: ['A', 'B'] });
    expect(getPartyJoinPrompt(plan)).toBe('partyFull');
  });

  it('keeps overflow companions inactive instead of removing them', () => {
    const state = getPartySlotState(makeCharacters('A', 'B', 'C', 'D'), 2);
    expect(state.activeMembers.map((member) => member.character)).toEqual(['A', 'B']);
    expect(state.inactiveMembers.map((member) => member.character)).toEqual(['C', 'D']);
  });

  it('supports a fourth unlocked slot', () => {
    expect(getJoinPlan(makeCharacters('A', 'B', 'C'), 4)).toEqual({ kind: 'place' });
  });

  it('promotes a selected inactive companion into the final active slot', () => {
    const members = getPartySlotState(makeCharacters('A', 'B', 'C'), 2).members;
    expect(promotePartyMember(members, 'C', 2).map((member) => member.character)).toEqual([
      'A',
      'C',
      'B',
    ]);
  });

  it('demotes the primary to the tail when at least one companion is inactive', () => {
    const members = getPartySlotState(makeCharacters('A', 'B', 'C'), 2).members;
    expect(demoteActivePartyMember(members, 'A', 2).map((member) => member.character)).toEqual([
      'B',
      'C',
      'A',
    ]);
  });

  it('demotes a non-primary active companion and shifts the primary forward', () => {
    const members = getPartySlotState(makeCharacters('A', 'B', 'C', 'D'), 2).members;
    expect(demoteActivePartyMember(members, 'B', 2).map((member) => member.character)).toEqual([
      'A',
      'C',
      'D',
      'B',
    ]);
  });

  it('preserves the demoted companion remainingMonths', () => {
    const members = getPartySlotState(makeCharacters('A', 'B', 'C'), 2).members;
    const demoted = demoteActivePartyMember(members, 'A', 2);
    const tail = demoted[demoted.length - 1];
    expect(tail.character).toBe('A');
    expect(tail.remainingMonths).toBe(members[0].remainingMonths);
  });

  it('returns the original array when there is no inactive slot to demote into', () => {
    const members = getPartySlotState(makeCharacters('A', 'B'), 2).members;
    expect(demoteActivePartyMember(members, 'A', 2)).toBe(members);
  });

  it('returns the original array when the named member is already inactive', () => {
    const members = getPartySlotState(makeCharacters('A', 'B', 'C'), 2).members;
    expect(demoteActivePartyMember(members, 'C', 2)).toBe(members);
  });

  it('returns the original array when the named member is not in the party', () => {
    const members = getPartySlotState(makeCharacters('A', 'B', 'C'), 2).members;
    expect(demoteActivePartyMember(members, 'Z', 2)).toBe(members);
  });

  it('round-trips with promotePartyMember when demoting the same promoted member', () => {
    const members = getPartySlotState(makeCharacters('A', 'B', 'C'), 2).members;
    const promoted = promotePartyMember(members, 'C', 2);
    // Demoting the member we just promoted should restore the original order.
    const demoted = demoteActivePartyMember(promoted, 'C', 2);
    expect(demoted.map((member) => member.character)).toEqual(
      members.map((member) => member.character),
    );
  });
});

describe('companions exempt from the slot limit', () => {
  it('keeps the guardian active without displacing a normal companion in any position', () => {
    for (const names of [
      [mountainGuardianName, 'A', 'B'],
      ['A', mountainGuardianName, 'B'],
      ['A', 'B', mountainGuardianName],
    ]) {
      const characters = makeCharacters(...names);
      const slots = getPartySlotState(characters, 1);
      expect(getActivePartyMembers(characters, 1).map((member) => member.character)).toEqual(
        names.filter((name) => name !== 'B'),
      );
      expect(slots.inactiveMembers.map((member) => member.character)).toEqual(['B']);
      expect(getJoinPlan(characters, 1)).toEqual({ kind: 'chooseReplace', candidates: ['A', 'B'] });
    }
  });
  it('can summon into a full party and leaves normal slots available when summoned first', () => {
    expect(getJoinPlan(makeCharacters('A'), 1, mountainGuardianName)).toEqual({ kind: 'place' });
    expect(getJoinPlan(makeCharacters(mountainGuardianName), 1, 'A')).toEqual({ kind: 'place' });
  });
  it('preserves the guardian while switching active normal companions', () => {
    const members = getPartySlotState(makeCharacters(mountainGuardianName, 'A', 'B'), 1).members;
    expect(promotePartyMember(members, 'B', 1).map((member) => member.character)).toEqual([
      mountainGuardianName,
      'B',
      'A',
    ]);
    expect(demoteActivePartyMember(members, 'A', 1).map((member) => member.character)).toEqual([
      mountainGuardianName,
      'B',
      'A',
    ]);
    expect(demoteActivePartyMember(members, mountainGuardianName, 1)).toBe(members);
  });
});
