// @vitest-environment node
/**
 * Regression test for issue #8524: "Alchemy tournament lets you bring your
 * companions to help you".
 *
 * Crafting tournaments must be solo only. The player stands at their own
 * bench against a single opponent, so the companions who follow the player
 * everywhere else cannot join the craft. The existing `noCompanionBuff`
 * option on `createPlayerCraftingEntity` is the seam; the tournament
 * crafting flow must pass it. This test pins the function's contract: with
 * `noCompanionBuff: true`, no party member contributes a companion buff to
 * the resulting crafting entity, regardless of what the (mocked) party
 * relationship says.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { PlayerEntity } from '../types/entity';
import type { BreakthroughState } from '../types';

// `vi.mock` factories are hoisted above the imports, so any state they close
// over must be declared via `vi.hoisted` rather than plain `const` bindings.
// The mocks here return one fully-fledged crafting companion; the assertion
// below verifies that the `noCompanionBuff: true` option suppresses them.
// `buildPlayerEntitySkeletons` imports `rehydratePersistentBuff`, which
// transitively pulls in `mineConfigs` → `injectVeins` → `getFullItem` at
// module-load time, so a stable ref for the getFullItem mock is hoisted
// alongside the party/relationship mocks.
const { mockGetFullItemRef, mockGetAllPartyMembers, mockGetCurrentRelDef } = vi.hoisted(() => {
  const companionCraftingBuff = {
    name: 'Companion Buff',
    stats: { control: 1 },
    displayLocation: 'companion' as const,
  };
  return {
    mockGetFullItemRef: {
      current: (() => ({ name: '', displayName: undefined })) as (desc: unknown) => unknown,
    },
    mockGetAllPartyMembers: vi.fn(() => [{ character: 'test-companion', slot: 'member1' }]),
    mockGetCurrentRelDef: vi.fn(() => ({
      followCharacter: { craftingBuff: companionCraftingBuff },
    })),
  };
});

vi.mock('./getEffectivePhysicalStats', () => ({
  getEffectivePhysicalStats: vi.fn((phys: PlayerEntity['physicalStats']) => phys),
  getFirmamentBreachCraftingBuff: vi.fn(() => undefined),
}));
vi.mock('./getPlayerRealmScaling', () => ({ getPlayerRealmScaling: vi.fn(() => 1.0) }));
vi.mock('./getCraftSkillBonus', () => ({ getCraftSkillBonus: vi.fn(() => 0) }));
vi.mock('./getPlayerImages', () => ({
  getActivePlayerPosePack: vi.fn(() => ({
    idle: 'player-img.png',
    support: 'support.png',
    defensive: 'defensive.png',
    utility: 'utility.png',
    offensive: 'offensive.png',
    aggressive: 'aggressive.png',
    hit: 'hit.png',
    craftingSupport: 'support.png',
    craftingStabilize: 'defensive.png',
    craftingRefine: 'utility.png',
    craftingFusion: 'aggressive.png',
  })),
}));
vi.mock('./getMaxToxicity', () => ({ getMaxToxicity: vi.fn(() => 100) }));
vi.mock('./getMaxQiDroplets', () => ({ getMaxQiDroplets: vi.fn(() => 0) }));
vi.mock('./getDestinies', () => ({ getDestinies: vi.fn(() => []) }));
vi.mock('./getBackgrounds', () => ({ getBackgrounds: vi.fn(() => []) }));
vi.mock('./getConsumedStatPills', () => ({ getConsumedStatPills: vi.fn(() => []) }));
vi.mock('./getPillarCreationStats', () => ({
  getPillarCreationStats: vi.fn(() => ({
    stats: { eyes: 0, meridians: 0, dantian: 0, muscles: 0, digestion: 0, flesh: 0 },
    socialStats: {},
    combatBuffs: [],
    craftingBuffs: [],
    dropletRegen: 0,
    maxDroplets: 0,
    stability: 0,
    positiveStability: 0,
    negativeStability: 0,
  })),
}));
vi.mock('./getCoreFormationAltarStats', () => ({
  getCoreFormationAltarStats: vi.fn(() => ({ craftingStats: {} })),
  resolveAltarStatsNumbers: vi.fn(() => ({ craftingStats: {} })),
}));
vi.mock('./craftingTechniqueFromKnown', () => ({
  craftingTechniqueFromKnown: vi.fn(() => undefined),
}));
vi.mock('./evaluateScaling', () => ({
  evaluateScaling: vi.fn((scaling: { value?: number } | undefined) => scaling?.value ?? 0),
}));
vi.mock('./isCharacterInParty', () => ({
  getActivePartyMembers: mockGetAllPartyMembers,
}));
vi.mock('./getRelationshipArray', () => ({
  getCurrentRelDef: mockGetCurrentRelDef,
}));
vi.mock('./getCharacterVisuals', () => ({
  getCharacterVisuals: vi.fn(() => ({ portrait: 'portrait.png', image: 'image.png' })),
}));
vi.mock('./getFullItem', () => ({
  getFullItem: (desc: unknown) => mockGetFullItemRef.current(desc),
}));
vi.mock('../data/characters/characters', () => ({
  characterMap: {
    'test-companion': {
      name: 'test-companion',
      displayName: 'Test Companion',
    },
  },
}));
vi.mock('../data/breakthroughs/breakthroughs', () => ({
  breakthroughMap: {
    mundane: [],
    bodyForging: [],
    meridianOpening: [],
    qiCondensation: [],
    coreFormation: [],
    pillarCreation: [],
    lifeFlourishing: [],
    worldShaping: [],
    innerGenesis: [],
    soulAscension: [],
  },
}));

import { createPlayerCraftingEntity } from './createPlayerCraftingEntity';

const makePlayer = (): PlayerEntity => ({
  imageIndex: 0,
  realm: 'mundane',
  realmProgress: 'Early',
  qi: 0,
  hp: 500,
  sex: 'male',
  forename: 'Test',
  surname: 'Player',
  physicalStats: {
    eyes: 5,
    meridians: 5,
    dantian: 5,
    muscles: 10,
    digestion: 5,
    flesh: 10,
  },
  socialStats: {
    age: 20,
    lifespan: 100,
    battlesense: 0,
    pillsPerRound: 1,
    charisma: 0,
  } as PlayerEntity['socialStats'],
  affinities: {
    fist: 0,
    blossom: 0,
    weapon: 0,
    cloud: 0,
    blood: 0,
    celestial: 0,
    none: 0,
  },
  reputation: {},
  stances: [],
  knownTechniques: [],
  clothing: undefined,
  talismans: [],
  artefacts: [],
  cauldron: undefined,
  flame: undefined,
  mount: undefined,
  craftingLoadout: [],
  craftingTechniques: [],
  destiny: [],
  background: [],
});

const emptyBreakthrough: BreakthroughState = { previous: {} };

const charactersWithCompanion = {
  characterData: {
    'test-companion': {},
  },
} as unknown as Parameters<typeof createPlayerCraftingEntity>[2];

describe('createPlayerCraftingEntity, noCompanionBuff option (issue #8524)', () => {
  beforeEach(() => {
    mockGetAllPartyMembers.mockClear();
    mockGetCurrentRelDef.mockClear();
  });

  it('omits companion buffs when noCompanionBuff is true', () => {
    const entity = createPlayerCraftingEntity(
      makePlayer(),
      emptyBreakthrough,
      charactersWithCompanion,
      { noCompanionBuff: true },
    );

    const companionBuffs = entity.buffs.filter((b) => b.displayLocation === 'companion');
    expect(companionBuffs).toHaveLength(0);
  });

  it('includes companion buffs when noCompanionBuff is undefined (default behaviour)', () => {
    const entity = createPlayerCraftingEntity(
      makePlayer(),
      emptyBreakthrough,
      charactersWithCompanion,
      undefined,
    );

    const companionBuffs = entity.buffs.filter((b) => b.displayLocation === 'companion');
    expect(companionBuffs.length).toBeGreaterThan(0);
  });
});
