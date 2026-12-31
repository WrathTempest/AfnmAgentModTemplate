/**
 * Regression tests for issue #8979: unknown techniques must not leak into the
 * crafting action bar.
 *
 * The maintainer's note for the issue: "Like with combat techniques, if the
 * technique is not known it should be hidden from the actions list and treated
 * as if its 'empty'". The crafting action bar is built from craftingLoadout;
 * entries that no longer correspond to a real, known technique must not leak
 * through as the unknownAction placeholder, otherwise the player is offered
 * a mastery screen full of "Mastery not found" rows (the bug in the report).
 *
 * Unlike the sibling stat-baseline test file, we use the REAL
 * craftingTechniqueFromKnown so unknown techniques resolve to the actual
 * unknownAction fallback that the production code returns, which is exactly
 * what the player sees in the bug report.
 */

import { describe, it, expect, vi } from 'vitest';
import type { PlayerEntity } from '../types/entity';
import type { BreakthroughState } from '../types';
import type { Scaling } from '../types/stat';

// `buildPlayerEntitySkeletons` imports `rehydratePersistentBuff`, which
// transitively pulls in `mineConfigs` → `injectVeins` → `getFullItem` at
// module-load time. The mock must be in place before the import graph is
// resolved; `vi.hoisted` lets us declare the ref above all mock factories.
const { mockGetFullItemRef } = vi.hoisted(() => ({
  mockGetFullItemRef: {
    current: (() => ({ name: '', displayName: undefined })) as (desc: unknown) => unknown,
  },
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
vi.mock('./evaluateScaling', () => ({
  evaluateScaling: vi.fn((scaling: Scaling) => (scaling?.value as number) ?? 0),
}));
vi.mock('./isCharacterInParty', () => ({ getActivePartyMembers: vi.fn(() => []) }));
vi.mock('./getRelationshipArray', () => ({ getCurrentRelDef: vi.fn(() => undefined) }));
vi.mock('./getCharacterVisuals', () => ({
  getCharacterVisuals: vi.fn(() => ({ portrait: 'portrait.png', image: 'image.png' })),
}));
vi.mock('./getFullItem', () => ({
  getFullItem: (desc: unknown) => mockGetFullItemRef.current(desc),
}));
vi.mock('../data/characters/characters', () => ({ characterMap: {} }));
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

// Import the subject under test AFTER vi.mock declarations
import { createPlayerCraftingEntity } from './createPlayerCraftingEntity';
import { unknownAction } from '../data/crafting/unknownAction';
import { craftingTechniqueMap } from '../data/crafting/allActions';

const makePlayer = (overrides: Partial<PlayerEntity> = {}): PlayerEntity => ({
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
  ...overrides,
});

const emptyBreakthrough: BreakthroughState = { previous: {} };

describe('createPlayerCraftingEntity, unknown crafting actions in loadout (issue #8979)', () => {
  it('omits a loadout entry that is not present in craftingTechniques', () => {
    // Player has 'Stale Missing Technique' in their craftingLoadout but never
    // learned it, so it is absent from craftingTechniques. The current bug
    // shows it as the unknownAction placeholder in the action bar; the fix
    // hides it entirely (mirroring combat's getTechniquesInStance).
    const player = makePlayer({
      craftingLoadout: ['Stale Missing Technique', 'Energised Fusion'],
      craftingTechniques: [{ technique: 'Energised Fusion' }],
    });
    const entity = createPlayerCraftingEntity(player, emptyBreakthrough);
    expect(entity.techniques.map((t) => t.name)).toEqual(['Energised Fusion']);
  });

  it('omits a loadout entry whose technique is no longer in craftingTechniqueMap', () => {
    // The 'Insightful Refinement' technique is in the player's craftingTechniques
    // (so a stale save / migration has a non-zero mastery list attached to it),
    // but the technique itself has been removed from craftingTechniqueMap, so
    // craftingTechniqueFromKnown falls back to the unknownAction placeholder.
    // The action bar must drop the entry entirely instead of showing the
    // placeholder, because the placeholder is what triggers the broken mastery UI.
    expect(craftingTechniqueMap['Insightful Refinement']).toBeUndefined();

    const player = makePlayer({
      craftingLoadout: ['Insightful Refinement', 'Energised Fusion'],
      craftingTechniques: [
        { technique: 'Insightful Refinement', mastery: [] },
        { technique: 'Energised Fusion', mastery: [] },
      ],
    });
    const entity = createPlayerCraftingEntity(player, emptyBreakthrough);

    // Sanity: the unknownAction placeholder has the well-known empty stats from
    // the data file (poolCost 0, stabilityCost 10, successChance 0). If those
    // leaked through, the test would still fail after the fix, since the fixed
    // behaviour is to drop the entry completely.
    expect(unknownAction.poolCost).toBe(0);
    expect(unknownAction.stabilityCost).toBe(10);
    expect(unknownAction.successChance).toBe(0);

    expect(entity.techniques.map((t) => t.name)).toEqual(['Energised Fusion']);
  });
});