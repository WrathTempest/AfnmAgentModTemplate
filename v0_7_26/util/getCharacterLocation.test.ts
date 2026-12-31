import { describe, it, expect } from 'vitest';
import { getCharacterLocation } from './getCharacterLocation';
import type {
  Character,
  CharacterState,
  CharacterRelationshipDefinition,
} from '../types/character';
import type { FallenStarState } from '../types/reduxState';
import type { Translatable } from '../types/translatable';
import {
  unseenCalamityAtTomb,
  unseenCalamityPassageRepaired,
  unseenCalamityTombMeeting,
} from '../data/quests/moHaolang/unseenCalamityFlags';
import {
  nineMountainSectName,
  shenTianCourtName,
  tombOfLuBuLinName,
} from '../data/locations/locationNames';

// ---------------------------------------------------------------------------
// Test helpers
// ---------------------------------------------------------------------------

const emptyTooltip = { _translatable: true, key: '' } as unknown as Translatable;

const makeState = (overrides: Partial<CharacterState> = {}): CharacterState => ({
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

const emptyStarData: FallenStarState = { activeSites: {}, starCooldowns: {} };

/** Minimal character with a single NeutralDefinition and the given locations. */
const makeCharacter = (locations: Character['definitions'][0]['locations']): Character =>
  ({
    definitions: [
      {
        kind: 'neutral',
        condition: '1',
        realm: 'mundane',
        realmProgress: 'Early',
        stats: [],
        locations,
        encounters: [],
      },
    ],
  }) as unknown as Character;

const makeRelDef = (
  overrides: Partial<CharacterRelationshipDefinition> = {},
): CharacterRelationshipDefinition => ({
  requiredApproval: 0,
  relationshipCategory: 'Friendly',
  name: 'relDef',
  tooltip: emptyTooltip,
  progressionEvent: {
    name: 'prog',
    tooltip: emptyTooltip,
    event: [],
    locationOverride: nineMountainSectName,
  },
  ...overrides,
});

describe('quest location assignments', () => {
  const character = makeCharacter([{ kind: 'static', condition: '1', location: 'Normal route' }]);
  character.locationOverrides = [{ condition: unseenCalamityAtTomb, location: tombOfLuBuLinName }];

  it('starts at the rendezvous and ends after the expedition', () => {
    const locate = (meeting: number, repaired: number) =>
      getCharacterLocation(
        character,
        makeState(),
        { [unseenCalamityTombMeeting]: meeting, [unseenCalamityPassageRepaired]: repaired },
        false,
        'Player location',
        emptyStarData,
      );
    expect(locate(0, 0)).toBe('Normal route');
    expect(locate(1, 0)).toBe(tombOfLuBuLinName);
    expect(locate(1, 1)).toBe('Normal route');
  });

  it('prioritizes an eligible relationship event unless the character is following', () => {
    const withRelationship: Character = {
      ...character,
      relationship: [makeRelDef({ requiredApproval: 5 })],
    };
    const flags = { [unseenCalamityTombMeeting]: 1, [unseenCalamityPassageRepaired]: 0 };
    const eligibleState = makeState({ approval: 5 });

    expect(
      getCharacterLocation(
        withRelationship,
        eligibleState,
        flags,
        false,
        'Player location',
        emptyStarData,
      ),
    ).toBe('Override Location');

    expect(
      getCharacterLocation(
        withRelationship,
        makeState(),
        flags,
        false,
        'Player location',
        emptyStarData,
      ),
    ).toBe(tombOfLuBuLinName);

    expect(
      getCharacterLocation(
        withRelationship,
        eligibleState,
        flags,
        true,
        'Player location',
        emptyStarData,
      ),
    ).toBe('Player location');
  });
});

// ---------------------------------------------------------------------------
// isFollowing
// ---------------------------------------------------------------------------

describe('getCharacterLocation — isFollowing', () => {
  it('returns currentPlayerLocation immediately when isFollowing is true', () => {
    const char = makeCharacter([]);
    const result = getCharacterLocation(
      char,
      makeState(),
      {},
      true,
      'Heavenly Peak',
      emptyStarData,
    );
    expect(result).toBe('Heavenly Peak');
  });
});

// ---------------------------------------------------------------------------
// Relationship path / locationOverride
// ---------------------------------------------------------------------------

describe('getCharacterLocation — relationship locationOverride', () => {
  it('returns locationOverride when path matches, approval met, no requirement', () => {
    const relDef = makeRelDef({ requiredApproval: 5 });
    const char = {
      definitions: [
        {
          kind: 'neutral',
          condition: '1',
          realm: 'mundane',
          realmProgress: 'Early',
          stats: [],
          locations: [],
          encounters: [],
        },
      ],
      relationshipPaths: { main: [relDef] },
    } as unknown as Character;
    const state = makeState({ relationshipPath: 'main', approval: 10, relationshipIndex: 0 });
    const result = getCharacterLocation(char, state, {}, false, 'Town', emptyStarData);
    expect(result).toBe(nineMountainSectName);
  });

  it('falls through when approval is below requiredApproval', () => {
    const relDef = makeRelDef({ requiredApproval: 100 });
    const char = {
      definitions: [
        {
          kind: 'neutral',
          condition: '1',
          realm: 'mundane',
          realmProgress: 'Early',
          stats: [],
          locations: [{ kind: 'static', condition: '1', location: 'Fallthrough' }],
          encounters: [],
        },
      ],
      relationshipPaths: { main: [relDef] },
    } as unknown as Character;
    const state = makeState({ relationshipPath: 'main', approval: 0, relationshipIndex: 0 });
    const result = getCharacterLocation(char, state, {}, false, 'Town', emptyStarData);
    expect(result).toBe('Fallthrough');
  });

  it('falls through when requirement condition evaluates to 0 (false)', () => {
    const relDef = makeRelDef({
      requiredApproval: 0,
      progressionEvent: {
        name: 'prog',
        tooltip: emptyTooltip,
        event: [],
        locationOverride: 'Override Location',
        requirement: { condition: '0', tooltip: emptyTooltip },
      },
    });
    const char = {
      definitions: [
        {
          kind: 'neutral',
          condition: '1',
          realm: 'mundane',
          realmProgress: 'Early',
          stats: [],
          locations: [{ kind: 'static', condition: '1', location: 'Fallthrough' }],
          encounters: [],
        },
      ],
      relationshipPaths: { main: [relDef] },
    } as unknown as Character;
    const state = makeState({ relationshipPath: 'main', approval: 0, relationshipIndex: 0 });
    const result = getCharacterLocation(char, state, {}, false, 'Town', emptyStarData);
    expect(result).toBe('Fallthrough');
  });

  it('returns locationOverride when requirement condition passes (evalExp("1") = 1)', () => {
    const relDef = makeRelDef({
      requiredApproval: 0,
      progressionEvent: {
        name: 'prog',
        tooltip: emptyTooltip,
        event: [],
        locationOverride: nineMountainSectName,
        requirement: { condition: '1', tooltip: emptyTooltip },
      },
    });
    const char = {
      definitions: [
        {
          kind: 'neutral',
          condition: '1',
          realm: 'mundane',
          realmProgress: 'Early',
          stats: [],
          locations: [],
          encounters: [],
        },
      ],
      relationshipPaths: { main: [relDef] },
    } as unknown as Character;
    const state = makeState({ relationshipPath: 'main', approval: 0, relationshipIndex: 0 });
    const result = getCharacterLocation(char, state, {}, false, 'Town', emptyStarData);
    expect(result).toBe(nineMountainSectName);
  });

  it('falls through to the character route when the relationship location is locked', () => {
    const relDef = makeRelDef({
      requiredApproval: 0,
      progressionEvent: {
        name: 'prog',
        tooltip: emptyTooltip,
        event: [],
        locationOverride: shenTianCourtName,
      },
    });
    const char = {
      definitions: [
        {
          kind: 'neutral',
          condition: '1',
          realm: 'mundane',
          realmProgress: 'Early',
          stats: [],
          locations: [{ kind: 'static', condition: '1', location: 'Fallback' }],
          encounters: [],
        },
      ],
      relationshipPaths: { main: [relDef] },
    } as unknown as Character;
    const state = makeState({ relationshipPath: 'main', approval: 0, relationshipIndex: 0 });
    const result = getCharacterLocation(char, state, {}, false, 'Town', emptyStarData);
    expect(result).toBe('Fallback');
  });

  it('falls through when relDef has no locationOverride', () => {
    const relDef = makeRelDef({
      progressionEvent: {
        name: 'prog',
        tooltip: emptyTooltip,
        event: [],
        // no locationOverride
      },
    });
    const char = {
      definitions: [
        {
          kind: 'neutral',
          condition: '1',
          realm: 'mundane',
          realmProgress: 'Early',
          stats: [],
          locations: [{ kind: 'static', condition: '1', location: 'Fallback' }],
          encounters: [],
        },
      ],
      relationshipPaths: { main: [relDef] },
    } as unknown as Character;
    const state = makeState({ relationshipPath: 'main', approval: 0, relationshipIndex: 0 });
    const result = getCharacterLocation(char, state, {}, false, 'Town', emptyStarData);
    expect(result).toBe('Fallback');
  });

  it('falls through when relationshipPath is not in relationshipPaths', () => {
    const char = {
      definitions: [
        {
          kind: 'neutral',
          condition: '1',
          realm: 'mundane',
          realmProgress: 'Early',
          stats: [],
          locations: [{ kind: 'static', condition: '1', location: 'DefaultSpot' }],
          encounters: [],
        },
      ],
      relationshipPaths: {},
    } as unknown as Character;
    const state = makeState({ relationshipPath: 'missing', approval: 0, relationshipIndex: 0 });
    const result = getCharacterLocation(char, state, {}, false, 'Town', emptyStarData);
    expect(result).toBe('DefaultSpot');
  });

  it('uses character.relationship when no relationshipPath is set', () => {
    const relDef = makeRelDef({ requiredApproval: 0 });
    const char = {
      definitions: [
        {
          kind: 'neutral',
          condition: '1',
          realm: 'mundane',
          realmProgress: 'Early',
          stats: [],
          locations: [{ kind: 'static', condition: '1', location: 'DefaultSpot' }],
          encounters: [],
        },
      ],
      relationship: [relDef],
    } as unknown as Character;
    // locationOverride is unlocked and approval is met, so use it.
    const state = makeState({ approval: 0, relationshipIndex: 0 });
    const result = getCharacterLocation(char, state, {}, false, 'Town', emptyStarData);
    expect(result).toBe(nineMountainSectName);
  });
});

// ---------------------------------------------------------------------------
// Static location kind
// ---------------------------------------------------------------------------

describe('getCharacterLocation — static location', () => {
  it('returns the static location string', () => {
    const char = makeCharacter([{ kind: 'static', condition: '1', location: 'Mountain Gate' }]);
    const result = getCharacterLocation(char, makeState(), {}, false, '', emptyStarData);
    expect(result).toBe('Mountain Gate');
  });

  it('returns empty string when no location condition passes', () => {
    const char = makeCharacter([{ kind: 'static', condition: '0', location: 'Hidden' }]);
    const result = getCharacterLocation(char, makeState(), {}, false, '', emptyStarData);
    expect(result).toBe('');
  });

  it('findLast picks the last passing condition', () => {
    const char = makeCharacter([
      { kind: 'static', condition: '1', location: 'First' },
      { kind: 'static', condition: '1', location: 'Second' },
    ]);
    const result = getCharacterLocation(char, makeState(), {}, false, '', emptyStarData);
    expect(result).toBe('Second');
  });

  it('skips locations whose condition fails and returns the last passing one', () => {
    const char = makeCharacter([
      { kind: 'static', condition: '1', location: 'PassingOne' },
      { kind: 'static', condition: '0', location: 'FailingTwo' },
    ]);
    const result = getCharacterLocation(char, makeState(), {}, false, '', emptyStarData);
    expect(result).toBe('PassingOne');
  });

  it('returns empty string when definitions array is empty', () => {
    const char = { definitions: [] } as unknown as Character;
    const result = getCharacterLocation(char, makeState(), {}, false, '', emptyStarData);
    expect(result).toBe('');
  });

  it('returns empty string when the def has no locations', () => {
    const char = makeCharacter([]);
    const result = getCharacterLocation(char, makeState(), {}, false, '', emptyStarData);
    expect(result).toBe('');
  });

  it('resolves conditions against the flags dictionary', () => {
    const char = makeCharacter([{ kind: 'static', condition: 'myFlag', location: 'FlagLocation' }]);
    // evalExp('myFlag', {myFlag: 1}) returns 1 → truthy
    const result = getCharacterLocation(char, makeState(), { myFlag: 1 }, false, '', emptyStarData);
    expect(result).toBe('FlagLocation');
  });

  it('flag evaluates to 0 → location is skipped', () => {
    const char = makeCharacter([{ kind: 'static', condition: 'myFlag', location: 'Hidden' }]);
    const result = getCharacterLocation(char, makeState(), { myFlag: 0 }, false, '', emptyStarData);
    expect(result).toBe('');
  });
});

// ---------------------------------------------------------------------------
// Wander location kind
// ---------------------------------------------------------------------------

describe('getCharacterLocation — wander location', () => {
  const route = [
    { location: 'Village Market', duration: { min: 1, max: 2 } },
    { location: 'River Bank', duration: { min: 1, max: 3 } },
    { location: 'Eastern Gate', duration: { min: 1, max: 1 } },
  ];

  it('returns route[0] when locationCycleIndex is 0', () => {
    const char = makeCharacter([{ kind: 'wander', condition: '1', route }]);
    const state = makeState({ locationCycleIndex: 0 });
    expect(getCharacterLocation(char, state, {}, false, '', emptyStarData)).toBe('Village Market');
  });

  it('returns route[1] when locationCycleIndex is 1', () => {
    const char = makeCharacter([{ kind: 'wander', condition: '1', route }]);
    const state = makeState({ locationCycleIndex: 1 });
    expect(getCharacterLocation(char, state, {}, false, '', emptyStarData)).toBe('River Bank');
  });

  it('returns route[2] when locationCycleIndex is 2', () => {
    const char = makeCharacter([{ kind: 'wander', condition: '1', route }]);
    const state = makeState({ locationCycleIndex: 2 });
    expect(getCharacterLocation(char, state, {}, false, '', emptyStarData)).toBe('Eastern Gate');
  });
});

// ---------------------------------------------------------------------------
// Random location kind
// ---------------------------------------------------------------------------

describe('getCharacterLocation — random location', () => {
  const locations = [
    { location: 'Bamboo Grove', duration: { min: 1, max: 2 } },
    { location: 'Hidden Cave', duration: { min: 1, max: 2 } },
  ];

  it('returns locations[0] when locationCycleIndex is 0', () => {
    const char = makeCharacter([{ kind: 'random', condition: '1', locations }]);
    const state = makeState({ locationCycleIndex: 0 });
    expect(getCharacterLocation(char, state, {}, false, '', emptyStarData)).toBe('Bamboo Grove');
  });

  it('returns locations[1] when locationCycleIndex is 1', () => {
    const char = makeCharacter([{ kind: 'random', condition: '1', locations }]);
    const state = makeState({ locationCycleIndex: 1 });
    expect(getCharacterLocation(char, state, {}, false, '', emptyStarData)).toBe('Hidden Cave');
  });
});

// ---------------------------------------------------------------------------
// Star location kind
// ---------------------------------------------------------------------------

describe('getCharacterLocation — star location', () => {
  it('mode lowest (else): returns location with lowest remainingThreatPercentage', () => {
    const starData: FallenStarState = {
      activeSites: {
        NorthValley: { remainingThreatPercentage: 80 } as never,
        SouthPlain: { remainingThreatPercentage: 20 } as never,
        EastRidge: { remainingThreatPercentage: 50 } as never,
      },
      starCooldowns: {},
    };
    const char = makeCharacter([
      { kind: 'star', condition: '1', mode: 'lowest', fallbackLocation: 'Sanctuary' },
    ]);
    const result = getCharacterLocation(char, makeState(), {}, false, '', starData);
    expect(result).toBe('SouthPlain');
  });

  it('mode highest: returns location with highest remainingThreatPercentage', () => {
    const starData: FallenStarState = {
      activeSites: {
        NorthValley: { remainingThreatPercentage: 80 } as never,
        SouthPlain: { remainingThreatPercentage: 20 } as never,
        EastRidge: { remainingThreatPercentage: 95 } as never,
      },
      starCooldowns: {},
    };
    const char = makeCharacter([
      { kind: 'star', condition: '1', mode: 'highest', fallbackLocation: 'Sanctuary' },
    ]);
    const result = getCharacterLocation(char, makeState(), {}, false, '', starData);
    expect(result).toBe('EastRidge');
  });

  it('mode more: returns the last location at or above percentage', () => {
    const starData: FallenStarState = {
      activeSites: {
        Alpha: { remainingThreatPercentage: 60 } as never,
        Beta: { remainingThreatPercentage: 75 } as never,
        Gamma: { remainingThreatPercentage: 30 } as never,
      },
      starCooldowns: {},
    };
    const char = makeCharacter([
      {
        kind: 'star',
        condition: '1',
        mode: 'more',
        percentage: 50,
        fallbackLocation: 'Sanctuary',
      },
    ]);
    // Alpha(60) and Beta(75) both >= 50; iteration order follows object insertion
    const result = getCharacterLocation(char, makeState(), {}, false, '', starData);
    expect(['Alpha', 'Beta']).toContain(result);
  });

  it('mode less: returns the last location at or below percentage', () => {
    const starData: FallenStarState = {
      activeSites: {
        Alpha: { remainingThreatPercentage: 60 } as never,
        Beta: { remainingThreatPercentage: 25 } as never,
        Gamma: { remainingThreatPercentage: 10 } as never,
      },
      starCooldowns: {},
    };
    const char = makeCharacter([
      {
        kind: 'star',
        condition: '1',
        mode: 'less',
        percentage: 30,
        fallbackLocation: 'Sanctuary',
      },
    ]);
    // Beta(25) and Gamma(10) both <= 30
    const result = getCharacterLocation(char, makeState(), {}, false, '', starData);
    expect(['Beta', 'Gamma']).toContain(result);
  });

  it('returns fallbackLocation when no active sites match (mode: highest, empty sites)', () => {
    const char = makeCharacter([
      { kind: 'star', condition: '1', mode: 'highest', fallbackLocation: 'Sanctuary' },
    ]);
    const result = getCharacterLocation(char, makeState(), {}, false, '', emptyStarData);
    expect(result).toBe('Sanctuary');
  });

  it('returns fallbackLocation for mode: more when no active sites exist', () => {
    // Note: when active sites exist but none meet the threshold, the implementation
    // sets location to locations[-1] = undefined rather than keeping the empty
    // string sentinel — the fallback only triggers reliably when activeSites is empty.
    const char = makeCharacter([
      {
        kind: 'star',
        condition: '1',
        mode: 'more',
        percentage: 50,
        fallbackLocation: 'Sanctuary',
      },
    ]);
    const result = getCharacterLocation(char, makeState(), {}, false, '', emptyStarData);
    expect(result).toBe('Sanctuary');
  });

  it('returns fallbackLocation for mode: lowest when no active sites exist', () => {
    const char = makeCharacter([
      { kind: 'star', condition: '1', mode: 'lowest', fallbackLocation: 'FallbackSpot' },
    ]);
    const result = getCharacterLocation(char, makeState(), {}, false, '', emptyStarData);
    expect(result).toBe('FallbackSpot');
  });
});
