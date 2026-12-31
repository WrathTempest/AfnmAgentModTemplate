import { describe, it, expect } from 'vitest';
import { getCharacterRelationship } from './getCharacterRelationship';
import { getCharacterRelationshipDef } from './getCharacterRelationshipDef';
import { getRelationshipArray } from './getRelationshipArray';
import type { CharacterDefinition, CharacterRelationshipDefinition } from '../types/character';
import type { Character } from '../types/character';
import type { CharactersState } from '../types/reduxState';

// ---------------------------------------------------------------------------
// Minimal stubs
// ---------------------------------------------------------------------------

const makeEnemyDef = (): CharacterDefinition => ({ kind: 'enemy' }) as CharacterDefinition;
const makeNeutralDef = (): CharacterDefinition => ({ kind: 'neutral' }) as CharacterDefinition;
const makeCompanionDef = (): CharacterDefinition => ({ kind: 'companion' }) as CharacterDefinition;
const makeRelDef = (category: CharacterRelationshipDefinition['relationshipCategory']) =>
  ({ relationshipCategory: category }) as CharacterRelationshipDefinition;

// ---------------------------------------------------------------------------
// getCharacterRelationship
// ---------------------------------------------------------------------------

describe('getCharacterRelationship', () => {
  it('returns Hostile for an enemy definition regardless of relDef', () => {
    expect(getCharacterRelationship(makeEnemyDef(), undefined)).toBe('Hostile');
    expect(getCharacterRelationship(makeEnemyDef(), makeRelDef('Intimate'))).toBe('Hostile');
  });

  it('returns Neutral for a neutral definition regardless of relDef', () => {
    expect(getCharacterRelationship(makeNeutralDef(), undefined)).toBe('Neutral');
    expect(getCharacterRelationship(makeNeutralDef(), makeRelDef('Friendly'))).toBe('Neutral');
  });

  it('returns Friendly for a companion definition with no relDef', () => {
    expect(getCharacterRelationship(makeCompanionDef(), undefined)).toBe('Friendly');
  });

  it('returns relDef.relationshipCategory for a companion when relDef is provided', () => {
    expect(getCharacterRelationship(makeCompanionDef(), makeRelDef('Intimate'))).toBe('Intimate');
    expect(getCharacterRelationship(makeCompanionDef(), makeRelDef('Friendly'))).toBe('Friendly');
    expect(getCharacterRelationship(makeCompanionDef(), makeRelDef('Hostile'))).toBe('Hostile');
  });
});

// ---------------------------------------------------------------------------
// getCharacterRelationshipDef
// ---------------------------------------------------------------------------

// Minimal Character stub — only the fields accessed by the function
const makeCharacter = (
  name: string,
  definitionCount: number,
  relationships: CharacterRelationshipDefinition[],
  relationshipPaths?: Record<string, CharacterRelationshipDefinition[]>,
): Character =>
  ({
    name,
    definitions: Array(definitionCount).fill({}) as CharacterDefinition[],
    relationship: relationships,
    relationshipPaths,
  }) as unknown as Character;

// Minimal CharactersState stub — only characterData is accessed
const makeState = (
  characterName: string,
  relationshipIndex?: number,
  relationshipPath?: string,
): CharactersState =>
  ({
    characterData: {
      [characterName]: {
        defIndex: 0,
        relationshipIndex: relationshipIndex ?? 0,
        relationshipPath,
      },
    },
  }) as unknown as CharactersState;

const relA = makeRelDef('Friendly');
const relB = makeRelDef('Intimate');
const altPathFriendly = makeRelDef('Friendly');
const altPathIntimate = makeRelDef('Intimate');

describe('getCharacterRelationshipDef', () => {
  it('returns undefined when no character data exists in state', () => {
    const char = makeCharacter('Xu Wei', 1, [relA]);
    const state = makeState('OtherCharacter');
    expect(getCharacterRelationshipDef(char, state)).toBeUndefined();
  });

  it('returns undefined when the character has no definitions', () => {
    const char = makeCharacter('Xu Wei', 0, [relA]);
    const state = makeState('Xu Wei');
    expect(getCharacterRelationshipDef(char, state)).toBeUndefined();
  });

  it('returns the first relationship when relationshipIndex is 0', () => {
    const char = makeCharacter('Xu Wei', 1, [relA, relB]);
    const state = makeState('Xu Wei', 0);
    expect(getCharacterRelationshipDef(char, state)).toBe(relA);
  });

  it('returns the correct relationship when relationshipIndex points to a later entry', () => {
    const char = makeCharacter('Xu Wei', 1, [relA, relB]);
    const state = makeState('Xu Wei', 1);
    expect(getCharacterRelationshipDef(char, state)).toBe(relB);
  });

  it('returns undefined when relationshipIndex is out of range', () => {
    const char = makeCharacter('Xu Wei', 1, [relA]);
    const state = makeState('Xu Wei', 5);
    expect(getCharacterRelationshipDef(char, state)).toBeUndefined();
  });

  it('defaults to index 0 when relationship array has entries', () => {
    // No explicit relationshipIndex in state — defaults to 0
    const char = makeCharacter('Li Na', 1, [relB]);
    const stateNoIndex = {
      characterData: {
        'Li Na': { defIndex: 0 },
      },
    } as unknown as CharactersState;
    expect(getCharacterRelationshipDef(char, stateNoIndex)).toBe(relB);
  });

  it('returns undefined when character has no relationship array', () => {
    const char = { name: 'Lone Wolf', definitions: [{}] } as unknown as Character;
    const state = makeState('Lone Wolf', 0);
    expect(getCharacterRelationshipDef(char, state)).toBeUndefined();
  });

  it('returns from the named path when a relationshipPath is set', () => {
    const char = makeCharacter('Xu Wei', 1, [relA, relB], {
      romantic: [altPathFriendly, altPathIntimate],
    });
    const state = makeState('Xu Wei', 0, 'romantic');
    expect(getCharacterRelationshipDef(char, state)).toBe(altPathFriendly);
  });

  it('returns the correct entry within the named path', () => {
    const char = makeCharacter('Xu Wei', 1, [relA, relB], {
      romantic: [altPathFriendly, altPathIntimate],
    });
    const state = makeState('Xu Wei', 1, 'romantic');
    expect(getCharacterRelationshipDef(char, state)).toBe(altPathIntimate);
  });

  it('falls back to default array when path key does not exist', () => {
    const char = makeCharacter('Xu Wei', 1, [relA, relB], {
      romantic: [altPathFriendly, altPathIntimate],
    });
    const state = makeState('Xu Wei', 0, 'nonexistent');
    expect(getCharacterRelationshipDef(char, state)).toBe(relA);
  });
});

// ---------------------------------------------------------------------------
// getRelationshipArray
// ---------------------------------------------------------------------------

describe('getRelationshipArray', () => {
  it('returns the default relationship array when no path is set', () => {
    const char = makeCharacter('Xu Wei', 1, [relA, relB], {
      romantic: [altPathFriendly, altPathIntimate],
    });
    const state = makeState('Xu Wei', 0);
    expect(getRelationshipArray(char, state)).toEqual([relA, relB]);
  });

  it('returns the named path array when a valid path is set', () => {
    const char = makeCharacter('Xu Wei', 1, [relA, relB], {
      romantic: [altPathFriendly, altPathIntimate],
    });
    const state = makeState('Xu Wei', 0, 'romantic');
    expect(getRelationshipArray(char, state)).toEqual([altPathFriendly, altPathIntimate]);
  });

  it('returns default array when path key is invalid', () => {
    const char = makeCharacter('Xu Wei', 1, [relA, relB], {
      romantic: [altPathFriendly, altPathIntimate],
    });
    const state = makeState('Xu Wei', 0, 'badpath');
    expect(getRelationshipArray(char, state)).toEqual([relA, relB]);
  });

  it('returns empty array when character has no relationships or paths', () => {
    const char = { name: 'Empty', definitions: [{}] } as unknown as Character;
    const state = makeState('Empty', 0);
    expect(getRelationshipArray(char, state)).toEqual([]);
  });
});
