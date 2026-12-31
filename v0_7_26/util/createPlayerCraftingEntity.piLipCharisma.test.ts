// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { PlayerEntity } from '../types/entity';
import type { BreakthroughState } from '../types';

const { mockGetAllPartyMembers, mockGetCurrentRelDef } = vi.hoisted(() => ({
  mockGetAllPartyMembers: vi.fn(() => [{ character: 'pi-lip', slot: 'member1' }]),
  mockGetCurrentRelDef: vi.fn(() => ({
    followCharacter: {
      craftingBuff: {
        name: "Pi Lip's Assistance",
        stats: {
          intensity: { value: 0.1, scalesWithCharisma: true, stat: 'intensity' },
          control: { value: 0.1, scalesWithCharisma: true, stat: 'control' },
        },
        effects: [],
        stacks: 1,
        displayLocation: 'companion',
      },
    },
  })),
}));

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
  getFullItem: vi.fn((desc: unknown) => ({ name: '', displayName: undefined })),
}));
vi.mock('../data/characters/characters', () => ({
  characterMap: {
    'pi-lip': {
      name: 'pi-lip',
      displayName: 'Pi Lip',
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
import { getActualStat } from './craftingUtils';
import { defaultProgressState, defaultRecipeStats } from '../store/slices/crafting/statics';

const makePlayer = (): PlayerEntity => ({
  imageIndex: 0,
  realm: 'lifeFlourishing',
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
    charisma: 1320,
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

const charactersWithPiLip = {
  characterData: {
    'pi-lip': {},
  },
} as unknown as Parameters<typeof createPlayerCraftingEntity>[2];

describe('Pi Lip companion buff charisma multiplier (issue #10605)', () => {
  beforeEach(() => {
    mockGetAllPartyMembers.mockClear();
    mockGetCurrentRelDef.mockClear();
  });

  it('sets a charisma multiplier above 1 on the crafting entity', () => {
    const entity = createPlayerCraftingEntity(
      makePlayer(),
      emptyBreakthrough,
      charactersWithPiLip,
      undefined,
    );

    expect(entity.charismaMultiplier ?? 1).toBeGreaterThan(1);
  });

  it('applies the charisma multiplier to Pi Lip buff contribution via getActualStat', () => {
    const entity = createPlayerCraftingEntity(
      makePlayer(),
      emptyBreakthrough,
      charactersWithPiLip,
      undefined,
    );

    const companionBuff = entity.buffs.find((b) => b.displayLocation === 'companion');
    expect(companionBuff).toBeDefined();
    expect(companionBuff?.stats?.intensity?.scalesWithCharisma).toBe(true);

    const intensityWithoutCharisma =
      (companionBuff?.stats?.intensity?.value ?? 0) * (entity.stats.intensity ?? 0);
    const buffContribution =
      getActualStat(
        'intensity',
        entity,
        'neutral',
        defaultRecipeStats.conditionType,
        defaultProgressState,
        defaultRecipeStats,
      ) - entity.stats.intensity;
    const multiplier = entity.charismaMultiplier ?? 1;
    const expectedContribution = intensityWithoutCharisma * multiplier;

    expect(multiplier).toBeGreaterThan(1);
    expect(buffContribution).toBeCloseTo(expectedContribution, 5);
  });
});
