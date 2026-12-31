/**
 * Tests for getRelationshipArray — returns the correct relationship tier array
 * for a character, respecting relationship path overrides.
 */

import { describe, it, expect } from 'vitest';
import type { Character, CharacterRelationshipDefinition } from '../types/character';
import type { CharactersState } from '../types/reduxState';
import { getRelationshipArray, hasRelationshipProgression } from './getRelationshipArray';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const makeRelDef = (name: string): CharacterRelationshipDefinition => ({
  name,
  requiredApproval: 0,
  relationshipCategory: 'Neutral',
  tooltip: name,
  progressionEvent: {
    name: '',
    tooltip: '',
    event: [],
  },
});

const makeCharacter = (
  overrides: Partial<Pick<Character, 'name' | 'relationship' | 'relationshipPaths'>>,
): Character => ({
  name: 'TestChar',
  gender: 'neutral',
  allegiance: undefined,
  condition: '1',
  definitions: [],
  portrait: '',
  image: '',
  ...overrides,
});

const makeCharactersState = (
  characterData: CharactersState['characterData'] = {},
): CharactersState => ({
  characterData,
  characterNotifications: [],
  globalEncounterCooldown: 0,
});

const makeCharacterData = (
  overrides: { relationshipPath?: string; relationshipIndex?: number } = {},
) => ({
  defIndex: 0,
  locationCycleIndex: 0,
  locationCountdown: 0,
  didEncounter: false,
  beaten: false,
  doneBreakthroughEncounter: false,
  doneBreakthroughInteraction: false,
  encounterCooldowns: {},
  sparCooldown: 0,
  approval: 0,
  relationshipIndex: 0,
  seenRelationshipProgressEvent: false,
  giftedKeys: [],
  challengeCooldown: 0,
  patrolCooldown: 0,
  tradeCooldown: 0,
  followCooldown: 0,
  aidBreakthroughCooldown: 0,
  dualCultivationCooldown: 0,
  customCooldowns: {},
  ...overrides,
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('getRelationshipArray — no character data', () => {
  it('returns relationship when character has no data entry', () => {
    const rel = [makeRelDef('Tier1')];
    const char = makeCharacter({ name: 'Bob', relationship: rel });
    const state = makeCharactersState({}); // no entry for 'Bob'
    expect(getRelationshipArray(char, state)).toBe(rel);
  });

  it('returns empty array when no relationship and no data', () => {
    const char = makeCharacter({ name: 'Bob' });
    const state = makeCharactersState({});
    expect(getRelationshipArray(char, state)).toEqual([]);
  });
});

describe('getRelationshipArray — no relationship path set', () => {
  it('returns default relationship when path is undefined', () => {
    const rel = [makeRelDef('Default')];
    const char = makeCharacter({ name: 'Alice', relationship: rel });
    const state = makeCharactersState({
      Alice: makeCharacterData({ relationshipPath: undefined }),
    });
    expect(getRelationshipArray(char, state)).toBe(rel);
  });

  it('returns empty array when no relationship and path is undefined', () => {
    const char = makeCharacter({ name: 'Alice' });
    const state = makeCharactersState({
      Alice: makeCharacterData({ relationshipPath: undefined }),
    });
    expect(getRelationshipArray(char, state)).toEqual([]);
  });
});

describe('getRelationshipArray — relationship path set', () => {
  it('returns path array when path exists in character', () => {
    const defaultRel = [makeRelDef('Default')];
    const altRel = [makeRelDef('AltTier1'), makeRelDef('AltTier2')];
    const char = makeCharacter({
      name: 'Alice',
      relationship: defaultRel,
      relationshipPaths: { rival: altRel },
    });
    const state = makeCharactersState({
      Alice: makeCharacterData({ relationshipPath: 'rival' }),
    });
    expect(getRelationshipArray(char, state)).toBe(altRel);
  });

  it('returns default relationship when path key is not in character.relationshipPaths', () => {
    const defaultRel = [makeRelDef('Default')];
    const char = makeCharacter({
      name: 'Alice',
      relationship: defaultRel,
      relationshipPaths: { rival: [makeRelDef('Rival')] },
    });
    const state = makeCharactersState({
      Alice: makeCharacterData({ relationshipPath: 'mentor' }), // 'mentor' not in paths
    });
    expect(getRelationshipArray(char, state)).toBe(defaultRel);
  });

  it('returns default relationship when character has no relationshipPaths defined', () => {
    const defaultRel = [makeRelDef('Default')];
    const char = makeCharacter({
      name: 'Alice',
      relationship: defaultRel,
      // no relationshipPaths
    });
    const state = makeCharactersState({
      Alice: makeCharacterData({ relationshipPath: 'rival' }),
    });
    expect(getRelationshipArray(char, state)).toBe(defaultRel);
  });

  it('returns empty array when path not found and no default relationship', () => {
    const char = makeCharacter({
      name: 'Alice',
      relationshipPaths: { rival: [makeRelDef('Rival')] },
    });
    const state = makeCharactersState({
      Alice: makeCharacterData({ relationshipPath: 'mentor' }),
    });
    expect(getRelationshipArray(char, state)).toEqual([]);
  });
});

describe('hasRelationshipProgression', () => {
  it('returns false for a terminal relationship without a progression event', () => {
    const terminalTier: CharacterRelationshipDefinition = {
      name: 'Heart Bound',
      requiredApproval: 25,
      relationshipCategory: 'Intimate',
      tooltip: 'Terminal relationship',
    };
    const character = makeCharacter({
      name: 'Aei Ma',
      relationshipPaths: { lovers: [terminalTier] },
    });
    const data = makeCharacterData({ relationshipPath: 'lovers', relationshipIndex: 0 });

    expect(hasRelationshipProgression(character, data, terminalTier)).toBe(false);
  });

  it('returns true when the current tier has a progression event and a later tier', () => {
    const currentTier: CharacterRelationshipDefinition = {
      ...makeRelDef('Partner'),
      progressionEvent: {
        name: 'Continue',
        tooltip: '',
        event: [{ kind: 'text', text: 'Continue' }],
      },
    };
    const nextTier = makeRelDef('Heart Bound');
    const character = makeCharacter({
      name: 'Aei Ma',
      relationshipPaths: { lovers: [currentTier, nextTier] },
    });
    const data = makeCharacterData({ relationshipPath: 'lovers', relationshipIndex: 0 });

    expect(hasRelationshipProgression(character, data, currentTier)).toBe(true);
  });
});
