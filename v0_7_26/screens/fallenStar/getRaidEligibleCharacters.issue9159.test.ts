import { describe, expect, it } from 'vitest';
import type { Character, CharacterRelationshipDefinition } from '../../types/character';
import type { CharactersState } from '../../types/reduxState';
import { getCharacterRelationshipDef } from '../../util/getCharacterRelationshipDef';
import { getRaidEligibleCharacters } from './getRaidEligibleCharacters';

// Regression test for issue #9159: Charisma snapshotting let inactive
// followers stay draggable into star raids.

const makeCharacter = (name: string, hasFollowInteraction = true): Character =>
  ({
    name,
    displayName: name,
    followInteraction: hasFollowInteraction
      ? ({ duration: 'permanent', cooldown: 0 } as Character['followInteraction'])
      : undefined,
  }) as unknown as Character;

const makeCharactersState = (following: string[]): CharactersState =>
  ({
    followingCharacter: following[0],
    additionalFollowingCharacters: following.slice(1).map((name) => ({
      character: name,
      remainingMonths: 1,
    })),
    characterData: {},
  }) as unknown as CharactersState;

// Copy of the buggy inline filter that lived in RaidConfirmationDialog.
const buggyInlineFilter = (
  locationCharacters: { character: Character }[],
  characters: CharactersState,
): { character: Character }[] =>
  locationCharacters.filter(
    (entry) =>
      entry.character.followInteraction !== undefined ||
      getCharacterRelationshipDef(entry.character, characters)?.followCharacter !== undefined,
  );

describe('star raid eligibility (issue #9159)', () => {
  it('includes local raiders when the player has no travel companions', () => {
    const localRaiders = ['First Raider', 'Second Raider', 'Third Raider'].map((name) => ({
      character: makeCharacter(name),
    }));

    expect(getRaidEligibleCharacters(localRaiders, makeCharactersState([]), 1)).toEqual(
      localRaiders,
    );
  });

  it('includes local raiders alongside active companions while excluding inactive companions', () => {
    const locationCharacters = ['Primary', 'Inactive', 'Local Raider'].map((name) => ({
      character: makeCharacter(name),
    }));
    locationCharacters.push({ character: makeCharacter('Bystander', false) });

    const eligible = getRaidEligibleCharacters(
      locationCharacters,
      makeCharactersState(['Primary', 'Inactive']),
      1,
    );

    expect(eligible.map((entry) => entry.character.name)).toEqual(['Primary', 'Local Raider']);
  });

  it('hides inactive followers recruited under a snapshot to a higher capacity', () => {
    const primary = makeCharacter('Primary');
    const activeFollower = makeCharacter('Active');
    const inactiveFollower = makeCharacter('Inactive');

    const characters = makeCharactersState(['Primary', 'Active', 'Inactive']);
    const locationCharacters = [
      { character: primary },
      { character: activeFollower },
      { character: inactiveFollower },
    ];

    const buggyResult = buggyInlineFilter(locationCharacters, characters);
    expect(buggyResult.map((entry) => entry.character.name)).toEqual([
      'Primary',
      'Active',
      'Inactive',
    ]);

    const fixedResult = getRaidEligibleCharacters(locationCharacters, characters, 1);
    expect(fixedResult.map((entry) => entry.character.name)).toEqual(['Primary']);
  });

  it('includes all followers when capacity covers them all', () => {
    const primary = makeCharacter('Primary');
    const second = makeCharacter('Second');
    const third = makeCharacter('Third');

    const characters = makeCharactersState(['Primary', 'Second', 'Third']);
    const locationCharacters = [
      { character: primary },
      { character: second },
      { character: third },
    ];

    const eligible = getRaidEligibleCharacters(locationCharacters, characters, 3);
    expect(eligible.map((entry) => entry.character.name)).toEqual(['Primary', 'Second', 'Third']);
  });

  it('drops active followers without a follow definition', () => {
    const activeFollower = makeCharacter('Active', true);
    const noFollow = makeCharacter('NoFollow', false);

    const characters = makeCharactersState(['Active', 'NoFollow']);
    const locationCharacters = [{ character: activeFollower }, { character: noFollow }];

    const eligible = getRaidEligibleCharacters(locationCharacters, characters, 2);
    expect(eligible.map((entry) => entry.character.name)).toEqual(['Active']);
  });

  it('admits a follower that follows via relationship rather than followInteraction', () => {
    const relDef = {
      relationshipCategory: 'Friendly',
      followCharacter: { duration: 'permanent', cooldown: 0, buff: {} },
    } as unknown as CharacterRelationshipDefinition;

    const relFollower: Character = {
      name: 'RelFollower',
      displayName: 'RelFollower',
      definitions: [{}],
      relationship: [relDef],
    } as unknown as Character;

    const characters: CharactersState = {
      followingCharacter: 'RelFollower',
      additionalFollowingCharacters: [],
      characterData: {
        RelFollower: { defIndex: 0, relationshipIndex: 0 },
      },
    } as unknown as CharactersState;

    const eligible = getRaidEligibleCharacters([{ character: relFollower }], characters, 1);
    expect(eligible.map((entry) => entry.character.name)).toEqual(['RelFollower']);
  });
});
