import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Character, CharacterDefinition } from '../types/character';
import type { CharactersState } from '../types/reduxState';
import type { EnemyEntity } from '../types/entity';

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

vi.mock('./evalExpNoFloor', () => ({
  evalExp: vi.fn(),
}));

vi.mock('./getCharacterVisuals', () => ({
  getCharacterCombatVisuals: vi.fn(),
}));

import { evalExp } from './evalExpNoFloor';
import { getCharacterCombatVisuals } from './getCharacterVisuals';
import { getCharacterStats } from './getCharacterStats';

const mockEvalExp = vi.mocked(evalExp);
const mockGetVisuals = vi.mocked(getCharacterCombatVisuals);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const baseVisuals = {
  image: 'char.png',
  portrait: 'char-portrait.png',
  supportImage: { image: 'support.png', scale: 1 },
  defensiveImage: { image: 'defensive.png', scale: 1 },
  utilityImage: undefined,
  aggressiveImage: undefined,
  offensiveImage: undefined,
  hitImage: undefined,
};

const baseStats: Omit<EnemyEntity, 'name' | 'image' | 'imageScale' | 'realm' | 'realmProgress'> = {
  difficulty: 'medium',
  battleLength: 'medium',
  stances: [],
  stanceRotation: [],
  rotationOverrides: [],
  drops: [],
  isCharacter: false,
};

const makeDef = (overrides: Partial<CharacterDefinition> = {}): CharacterDefinition =>
  ({
    kind: 'neutral',
    condition: '1',
    realm: 'bodyForging',
    realmProgress: 'Early',
    stats: [{ condition: '1', stats: baseStats }],
    locations: [],
    encounters: [],
    ...overrides,
  }) as CharacterDefinition;

const makeCharacter = (overrides: Partial<Character> = {}): Character =>
  ({
    name: 'TestChar',
    allegiance: undefined,
    condition: '1',
    definitions: [makeDef()],
    portrait: 'portrait.png',
    image: 'base.png',
    ...overrides,
  }) as Character;

const makeCharactersState = (defIndex?: number): CharactersState => ({
  characterData:
    defIndex !== undefined
      ? {
          TestChar: {
            defIndex,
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
          },
        }
      : {},
  characterNotifications: [],
  globalEncounterCooldown: 0,
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('getCharacterStats', () => {
  beforeEach(() => {
    // resetAllMocks clears call history AND the once-queue; clearAllMocks only clears history
    vi.resetAllMocks();
    mockEvalExp.mockReturnValue(1);
    mockGetVisuals.mockReturnValue(baseVisuals);
  });

  it('uses definition index 0 when character has no saved state', () => {
    const def0 = makeDef({ realm: 'mundane', realmProgress: 'Early' });
    const def1 = makeDef({ realm: 'qiCondensation', realmProgress: 'Middle' });
    const char = makeCharacter({ definitions: [def0, def1] });
    const state = makeCharactersState(); // no entry for TestChar

    const result = getCharacterStats(char, state, {});
    expect(result.realm).toBe('mundane');
    expect(result.realmProgress).toBe('Early');
  });

  it('uses defIndex from characterData when entry exists', () => {
    const def0 = makeDef({ realm: 'mundane', realmProgress: 'Early' });
    const def1 = makeDef({ realm: 'coreFormation', realmProgress: 'Late' });
    const char = makeCharacter({ definitions: [def0, def1] });
    const state = makeCharactersState(1);

    const result = getCharacterStats(char, state, {});
    expect(result.realm).toBe('coreFormation');
    expect(result.realmProgress).toBe('Late');
  });

  it('finds the last stats entry whose condition passes', () => {
    const stats0: typeof baseStats = { ...baseStats, difficulty: 'medium' };
    const stats1: typeof baseStats = { ...baseStats, difficulty: 'hard' };
    const stats2: typeof baseStats = { ...baseStats, difficulty: 'veryhard' };

    // findLast iterates from the end; entry 2 is checked first, then entry 1, etc.
    // entry 2 (Elite) → no match; entry 1 (Hard) → match → picked
    mockEvalExp
      .mockReturnValueOnce(0) // entry 2 checked first — no match
      .mockReturnValueOnce(1); // entry 1 checked second — match

    const def = makeDef({
      stats: [
        { condition: 'always', stats: stats0 },
        { condition: 'sometimes', stats: stats1 },
        { condition: 'never', stats: stats2 },
      ],
    });
    const char = makeCharacter({ definitions: [def] });

    const result = getCharacterStats(char, makeCharactersState(), {});
    expect(result.difficulty).toBe('hard');
  });

  it('picks the last matching entry when all conditions pass', () => {
    const stats0: typeof baseStats = { ...baseStats, difficulty: 'medium' };
    const stats1: typeof baseStats = { ...baseStats, difficulty: 'hard' };
    mockEvalExp.mockReturnValue(1);

    const def = makeDef({
      stats: [
        { condition: '1', stats: stats0 },
        { condition: '1', stats: stats1 },
      ],
    });
    const char = makeCharacter({ definitions: [def] });

    const result = getCharacterStats(char, makeCharactersState(), {});
    expect(result.difficulty).toBe('hard');
  });

  it('sets isCharacter to true', () => {
    const char = makeCharacter();
    const result = getCharacterStats(char, makeCharactersState(), {});
    expect(result.isCharacter).toBe(true);
  });

  it('uses character.name as name', () => {
    const char = makeCharacter({ name: 'Elder Shui' });
    const result = getCharacterStats(char, makeCharactersState(), {});
    expect(result.name).toBe('Elder Shui');
  });

  it('uses character.displayName when provided', () => {
    const char = makeCharacter({ displayName: { en: 'Shui the Elder' } as never });
    const result = getCharacterStats(char, makeCharactersState(), {});
    expect(result.displayName).toEqual({ en: 'Shui the Elder' });
  });

  it('falls back to character.name for displayName when not set', () => {
    const char = makeCharacter({ displayName: undefined });
    const result = getCharacterStats(char, makeCharactersState(), {});
    expect(result.displayName).toBe('TestChar');
  });

  it('uses character.imageScale when set', () => {
    const char = makeCharacter({ imageScale: 2.5 });
    const result = getCharacterStats(char, makeCharactersState(), {});
    expect(result.imageScale).toBe(2.5);
  });

  it('defaults imageScale to 1 when not set', () => {
    const char = makeCharacter({ imageScale: undefined });
    const result = getCharacterStats(char, makeCharactersState(), {});
    expect(result.imageScale).toBe(1);
  });

  it('propagates all visual fields from getCharacterCombatVisuals', () => {
    const visuals = {
      image: 'img.png',
      portrait: 'port.png',
      supportImage: { image: 's.png', scale: 0.8 },
      defensiveImage: { image: 'd.png', scale: 1.2 },
      utilityImage: { image: 'u.png', scale: 1 },
      aggressiveImage: { image: 'a.png', scale: 1 },
      offensiveImage: { image: 'o.png', scale: 1 },
      hitImage: { image: 'h.png', scale: 1 },
    };
    mockGetVisuals.mockReturnValue(visuals);
    const char = makeCharacter();

    const result = getCharacterStats(char, makeCharactersState(), {});
    expect(result.image).toBe(visuals.image);
    expect(result.supportImage).toEqual({ image: 's.png', scale: 0.8 });
    expect(result.defensiveImage).toEqual({ image: 'd.png', scale: 1.2 });
    expect(result.utilityImage).toEqual({ image: 'u.png', scale: 1 });
    expect(result.aggressiveImage).toEqual({ image: 'a.png', scale: 1 });
    expect(result.offensiveImage).toEqual({ image: 'o.png', scale: 1 });
    expect(result.hitImage).toEqual({ image: 'h.png', scale: 1 });
  });

  it('propagates optional visual fields as undefined when not set', () => {
    mockGetVisuals.mockReturnValue({
      image: 'img.png',
      portrait: 'port.png',
      supportImage: undefined,
      defensiveImage: undefined,
      utilityImage: undefined,
      aggressiveImage: undefined,
      offensiveImage: undefined,
      hitImage: undefined,
    });
    const char = makeCharacter();

    const result = getCharacterStats(char, makeCharactersState(), {});
    expect(result.supportImage).toBeUndefined();
    expect(result.defensiveImage).toBeUndefined();
  });

  it('merges stats from chosen entry into result', () => {
    const customStats: typeof baseStats = {
      ...baseStats,
      difficulty: 'veryhard',
      battleLength: 'long',
      qiMult: 1.5,
      shardMult: 2,
    };
    const def = makeDef({ stats: [{ condition: '1', stats: customStats }] });
    const char = makeCharacter({ definitions: [def] });

    const result = getCharacterStats(char, makeCharactersState(), {});
    expect(result.difficulty).toBe('veryhard');
    expect(result.battleLength).toBe('long');
    expect(result.qiMult).toBe(1.5);
    expect(result.shardMult).toBe(2);
  });

  it('passes flags to evalExp for condition evaluation', () => {
    const flags = { powerLevel: 5 };
    const char = makeCharacter();

    getCharacterStats(char, makeCharactersState(), flags);
    expect(mockEvalExp).toHaveBeenCalledWith(expect.any(String), flags);
  });

  it('does not crash when the definition has an empty stats array', () => {
    // Companion characters who do not fight (for example Fei Na Li) declare
    // `stats: []`. Calling getCharacterStats for them must still return a
    // usable EnemyEntity with realm/realmProgress/visuals so raid-buff
    // helpers can read realm without throwing on `chosen.stats`.
    const def = makeDef({
      realm: 'coreFormation',
      realmProgress: 'Middle',
      stats: [],
    });
    const char = makeCharacter({ definitions: [def] });

    const result = getCharacterStats(char, makeCharactersState(), {});
    expect(result.realm).toBe('coreFormation');
    expect(result.realmProgress).toBe('Middle');
    expect(result.isCharacter).toBe(true);
    expect(result.name).toBe('TestChar');
  });

  it('does not crash when no stats entry matches the current flags', () => {
    // If every stats entry's condition evaluates falsy, `findLast` returns
    // undefined. The function must still return a result with realm, visuals
    // and isCharacter so callers do not receive a half-built entity.
    mockEvalExp.mockReturnValue(0);
    const def = makeDef({
      realm: 'pillarCreation',
      realmProgress: 'Late',
      stats: [
        { condition: 'always', stats: baseStats },
      ],
    });
    const char = makeCharacter({ definitions: [def] });

    const result = getCharacterStats(char, makeCharactersState(), {});
    expect(result.realm).toBe('pillarCreation');
    expect(result.realmProgress).toBe('Late');
    expect(result.isCharacter).toBe(true);
  });
});
