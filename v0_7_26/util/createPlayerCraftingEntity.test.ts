import { physicalStatDefinitions } from '../data/physicalStats';
/** Regression coverage for crafting equipment cost reductions and penalties. */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { PlayerEntity } from '../types/entity';
import type { BreakthroughState } from '../types';
import type { Scaling } from '../types/stat';
import type { CraftingBuff } from '../types/craftingBuff';

// Mutable mock state for getFullItem. The skeleton module re-introduces the
// persistentBuffRegistry → mineConfigs chain at module-load time, so we have
// to mock `getFullItem` BEFORE the skeleton imports it. `vi.hoisted` ensures
// the ref is defined before any mock factory runs.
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
  getCoreFormationAltarStats: vi.fn(() => ({
    craftingStats: {},
  })),
  resolveAltarStatsNumbers: vi.fn(() => ({ craftingStats: {} })),
}));
vi.mock('./craftingTechniqueFromKnown', () => ({
  craftingTechniqueFromKnown: vi.fn(() => undefined),
}));
vi.mock('./evaluateScaling', () => ({
  evaluateScaling: vi.fn((scaling: Scaling) => (scaling?.value as number) ?? 0),
}));
vi.mock('./isCharacterInParty', () => ({
  getActivePartyMembers: vi.fn(() => []),
}));
vi.mock('./getRelationshipArray', () => ({
  getCurrentRelDef: vi.fn(() => undefined),
}));
vi.mock('./getCharacterVisuals', () => ({
  getCharacterVisuals: vi.fn(() => ({ portrait: 'portrait.png', image: 'image.png' })),
}));
vi.mock('./getFullItem', () => ({
  getFullItem: (desc: unknown) => mockGetFullItemRef.current(desc),
}));
// characters import is only used when the optional characters arg is passed,
// so a minimal default mock keeps the import surface happy without affecting tests.
vi.mock('../data/characters/characters', () => ({ characterMap: {} }));

// Mutable registry for the dynamic buff test block. Each test sets entries
// keyed by realm; the mock factory reads the registry at call time so
// vi.mock hoisting doesn't matter for tests that register breakthroughs.
type RegisteredCraftingBreakthrough = {
  name: string;
  craftingBuffs?: { buff: CraftingBuff; buffStacks: Scaling }[];
  dynamicStats?: (args: {
    player: PlayerEntity;
    combatEntity: unknown;
    craftingEntity: unknown;
    breakthrough: BreakthroughState;
  }) => { craftingBuffs?: { buff: CraftingBuff; buffStacks: Scaling }[] };
};
const { mockCraftingBreakthroughs } = vi.hoisted(() => ({
  mockCraftingBreakthroughs: {
    current: {} as Record<string, RegisteredCraftingBreakthrough[]>,
  },
}));
vi.mock('../data/breakthroughs/breakthroughs', () => ({
  get breakthroughMap() {
    const map: Record<string, unknown[]> = {};
    for (const [realm, list] of Object.entries(mockCraftingBreakthroughs.current)) {
      map[realm] = list;
    }
    const allRealms = [
      'mundane',
      'bodyForging',
      'meridianOpening',
      'qiCondensation',
      'coreFormation',
      'pillarCreation',
      'lifeFlourishing',
      'worldShaping',
      'innerGenesis',
      'soulAscension',
    ];
    for (const r of allRealms) {
      if (!(r in map)) map[r] = [];
    }
    return map;
  },
}));

// Import the subject under test (after vi.mock declarations)
import { createPlayerCraftingEntity } from './createPlayerCraftingEntity';

// Helpers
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

// Minimal CraftingBuff fixture. The dynamic-path code never reads tooltip text
// or effect contents; it only stores the buff on `entity.buffs`, so a stub with
// just the required fields is enough to assert the buff landed.
const makeCraftingBuff = (name: string): CraftingBuff => ({
  name,
  icon: '',
  canStack: false,
  stats: undefined,
  effects: [],
  stacks: 1,
  displayLocation: 'none',
});

// Tests
describe('createPlayerCraftingEntity, pool/stability cost percentage baseline (issue #4682)', () => {
  beforeEach(() => {
    mockGetFullItemRef.current = () => undefined;
    mockCraftingBreakthroughs.current = {};
  });

  it('applies forged dantian scaling to the player maxpool without changing its base', () => {
    const step = physicalStatDefinitions.dantian.forging.scaling?.maxpool;
    if (!step) throw new Error('Missing test scaling step');
    const original = step.percentPerPoint;
    step.percentPerPoint = 30; // 30% of Dantian's 180-point baseline = 54.
    try {
      const player = makePlayer();
      player.physicalStats.dantian = 11;
      const breakthrough: BreakthroughState = {
        previous: {},
        bodyForging: {
          forging: {
            count: 1,
            forgedStats: {
              eyes: false,
              meridians: false,
              dantian: true,
              muscles: false,
              digestion: false,
              flesh: false,
            },
          },
        },
      };
      expect(createPlayerCraftingEntity(player, breakthrough).stats.maxpool).toBe(324);
    } finally {
      step.percentPerPoint = original;
    }
  });

  it.each([20, 30])(
    'boosts intrinsic equipment stats and grants Production at Insight %i',
    (insight) => {
      const equipmentBuff = makeCraftingBuff('Equipment buff');
      equipmentBuff.stats = { completionBoost: { value: 10, stat: undefined } };
      mockGetFullItemRef.current = (desc) => ({
        kind:
          typeof desc === 'object' && desc !== null && 'name' in desc && desc.name === 'flame'
            ? 'flame'
            : 'cauldron',
        stats: { completionBoost: 100 },
        buffs: [equipmentBuff],
      });
      const player = makePlayer({ cauldron: { name: 'test' }, flame: { name: 'flame' } });
      player.physicalStats.digestion = insight;
      const breakthrough: BreakthroughState = {
        previous: {},
        bodyForging: {
          forging: {
            count: 1,
            forgedStats: {
              eyes: false,
              meridians: false,
              dantian: false,
              muscles: false,
              digestion: true,
              flesh: false,
            },
          },
        },
        greaterMeridianOpening: {
          open: true,
          count: 27,
          opened: { digestion: 'Heavenbinding Insight' },
        },
      };
      const entity = createPlayerCraftingEntity(player, breakthrough);
      expect(entity.stats.production).toBe(insight === 20 ? 25 : 50);
      expect(entity.stats.completionBoost).toBe(insight === 20 ? 240 : 280);
      expect(equipmentBuff.stats).toEqual({ completionBoost: { value: 10, stat: undefined } });
    },
  );

  it('resolves independent slot boosts from ordinary equipment stats before applying equipment bonuses', () => {
    mockGetFullItemRef.current = (desc) => {
      const isFlame =
        typeof desc === 'object' && desc !== null && 'name' in desc && desc.name === 'flame';
      return {
        kind: isFlame ? 'flame' : 'cauldron',
        stats: isFlame ? { intensity: 100, cauldronBoost: 50 } : { control: 100, flameBoost: 25 },
      };
    };
    const base = createPlayerCraftingEntity(makePlayer(), emptyBreakthrough);
    const entity = createPlayerCraftingEntity(
      makePlayer({ cauldron: { name: 'cauldron' }, flame: { name: 'flame' } }),
      emptyBreakthrough,
    );
    expect(entity.stats.cauldronBoost).toBe(50);
    expect(entity.stats.flameBoost).toBe(25);
    expect(entity.stats.control - base.stats.control).toBe(150);
    expect(entity.stats.intensity - base.stats.intensity).toBe(125);
  });

  it('preserves the 0% qiCostReduction baseline when no equipment contributes a bonus', () => {
    const entity = createPlayerCraftingEntity(makePlayer(), emptyBreakthrough);
    expect(entity.stats.qiCostReduction).toBe(0);
  });

  it('preserves the 0% stabilityCostReduction baseline when no equipment contributes a bonus', () => {
    const entity = createPlayerCraftingEntity(makePlayer(), emptyBreakthrough);
    expect(entity.stats.stabilityCostReduction).toBe(0);
  });

  it('does NOT collapse other stats to 0 when the bonus happens to be 0', () => {
    // Sanity check: with no equipment bonuses every stat should be its baseline,
    // never 0. The buggy version broke the multiplicative stats via the
    // `value = Math.floor((value / 100) * (0/100) * 100)` branch.
    const entity = createPlayerCraftingEntity(makePlayer(), emptyBreakthrough);
    expect(entity.stats.maxpool).toBeGreaterThan(0);
    expect(entity.stats.control).toBeGreaterThan(0);
    expect(entity.stats.intensity).toBeGreaterThan(0);
    expect(entity.stats.poolCostFlat).toBe(0);
  });

  it('applies a positive equipment Qi Cost Reduction', () => {
    // Reclamation Cauldron exposes `qiCostReduction: 20` as a flat number;
    // a faithful mock returns that directly from getFullItem.
    mockGetFullItemRef.current = (desc: unknown) => {
      const d = desc as { name?: string } | undefined;
      if (d?.name === 'reclamation') {
        return {
          kind: 'cauldron',
          stats: { qiCostReduction: 20 },
        };
      }
      return undefined;
    };
    const player = makePlayer({ cauldron: { name: 'reclamation' } as PlayerEntity['cauldron'] });
    const entity = createPlayerCraftingEntity(player, emptyBreakthrough);
    // 100 baseline times 0.80 (one 80% source) = 80
    expect(entity.stats.qiCostReduction).toBe(20);
  });

  it('applies a positive equipment Stability Cost Reduction', () => {
    mockGetFullItemRef.current = (desc: unknown) => {
      const d = desc as { name?: string } | undefined;
      if (d?.name === 'cheaper-stability-cauldron') {
        return {
          kind: 'cauldron',
          stats: { stabilityCostReduction: 30 },
        };
      }
      return undefined;
    };
    const player = makePlayer({
      cauldron: { name: 'cheaper-stability-cauldron' } as PlayerEntity['cauldron'],
    });
    const entity = createPlayerCraftingEntity(player, emptyBreakthrough);
    // 100 baseline times 0.70 = 70
    expect(entity.stats.stabilityCostReduction).toBe(30);
  });

  it('keeps qiCostReduction and stabilityCostReduction independent of each other', () => {
    // A cauldron that lowers only stability cost must not also affect pool cost.
    mockGetFullItemRef.current = (desc: unknown) => {
      const d = desc as { name?: string } | undefined;
      if (d?.name === 'stability-only-cauldron') {
        return {
          kind: 'cauldron',
          stats: { stabilityCostReduction: 50 },
        };
      }
      return undefined;
    };
    const player = makePlayer({
      cauldron: { name: 'stability-only-cauldron' } as PlayerEntity['cauldron'],
    });
    const entity = createPlayerCraftingEntity(player, emptyBreakthrough);
    expect(entity.stats.qiCostReduction).toBe(0);
    expect(entity.stats.stabilityCostReduction).toBe(50);
  });

  it('combines cauldron + flame qiCostReduction multiplicatively (review feedback)', () => {
    // Two independent sources of pool cost reduction, each a multiplicative
    // factor: 80% (cauldron) and 70% (flame). The expected combined effect is
    // 100 * 0.80 * 0.70 = 56, not the additive 80 + 70 = 150.
    mockGetFullItemRef.current = (desc: unknown) => {
      const d = desc as { name?: string } | undefined;
      if (d?.name === 'pool-cauldron') {
        return { kind: 'cauldron', stats: { qiCostReduction: 20 } };
      }
      if (d?.name === 'pool-flame') {
        return { kind: 'flame', stats: { qiCostReduction: 30 } };
      }
      return undefined;
    };
    const player = makePlayer({
      cauldron: { name: 'pool-cauldron' } as PlayerEntity['cauldron'],
      flame: { name: 'pool-flame' } as PlayerEntity['flame'],
    });
    const entity = createPlayerCraftingEntity(player, emptyBreakthrough);
    // 100 baseline times 0.80 times 0.70 = 56
    expect(entity.stats.qiCostReduction).toBe(44);
  });

  it('combines cauldron + flame stabilityCostReduction multiplicatively (review feedback)', () => {
    // Mirror of the pool test: two sources of stability cost reduction should
    // multiply, not add. 60% (cauldron) and 90% (flame) -> 100 * 0.60 * 0.90 = 54.
    mockGetFullItemRef.current = (desc: unknown) => {
      const d = desc as { name?: string } | undefined;
      if (d?.name === 'stability-cauldron') {
        return { kind: 'cauldron', stats: { stabilityCostReduction: 40 } };
      }
      if (d?.name === 'stability-flame') {
        return { kind: 'flame', stats: { stabilityCostReduction: 10 } };
      }
      return undefined;
    };
    const player = makePlayer({
      cauldron: { name: 'stability-cauldron' } as PlayerEntity['cauldron'],
      flame: { name: 'stability-flame' } as PlayerEntity['flame'],
    });
    const entity = createPlayerCraftingEntity(player, emptyBreakthrough);
    // 100 baseline times 0.60 times 0.90 = 54
    expect(entity.stats.stabilityCostReduction).toBe(46);
  });

  it('combines cauldron + cauldron-enchantment qiCostReduction multiplicatively (review feedback)', () => {
    // The cauldron and its enchantment are two separate sources of the same
    // multiplicative stat and must multiply. 80% (cauldron) and 75%
    // (enchantment) -> 100 * 0.80 * 0.75 = 60.
    mockGetFullItemRef.current = (desc: unknown) => {
      const d = desc as { name?: string } | undefined;
      if (d?.name === 'enchanted-cauldron') {
        return {
          kind: 'cauldron',
          stats: { qiCostReduction: 20 },
          enchantment: { stats: { qiCostReduction: 25 } },
        };
      }
      return undefined;
    };
    const player = makePlayer({
      cauldron: { name: 'enchanted-cauldron' } as PlayerEntity['cauldron'],
    });
    const entity = createPlayerCraftingEntity(player, emptyBreakthrough);
    // 100 baseline times 0.80 times 0.75 = 60
    expect(entity.stats.qiCostReduction).toBe(40);
  });

  // Dynamic buff coverage (follow-up to the review on issue #10246):
  // crafting-side `dynamicStats` is invoked through `applyBreakthroughDynamicStats`
  // with both entity skeletons as args, and the dynamic craftingBuffs land on
  // entity.buffs alongside the static ones.
  describe('breakthrough craftingBuffs from previous breakthroughs (issue #10246)', () => {
    it('runs dynamicStats with both skeletons as args (2-step build)', () => {
      const dynamicBuff = makeCraftingBuff('Dynamic Crafting Buff');
      const buffStacks: Scaling = { value: 1, stat: undefined };
      let capturedArgs: unknown;
      mockCraftingBreakthroughs.current = {
        coreFormation: [
          {
            name: 'gem core',
            dynamicStats: (args) => {
              capturedArgs = args;
              return {
                physicalStats: {},
                socialStats: {},
                craftingBuffs: [{ buff: dynamicBuff, buffStacks }],
              };
            },
          },
        ],
      };
      const breakthrough: BreakthroughState = {
        previous: {
          coreFormation: {
            name: 'gem core',
            description: '',
            physicalStats: {},
            socialStats: {},
          },
        },
      };
      const player = makePlayer({ realm: 'pillarCreation' });
      const entity = createPlayerCraftingEntity(player, breakthrough);
      // Both skeletons must be present in the args dynamicStats received.
      const args = capturedArgs as {
        combatEntity: { entityType?: string };
        craftingEntity: { realm?: string };
      };
      expect(args.combatEntity.entityType).toBe('Player');
      expect(args.craftingEntity.realm).toBe('pillarCreation');
      // The dynamic buff should land on the entity.
      const found = entity.buffs.find((b) => b.name === 'Dynamic Crafting Buff');
      expect(found).toBeDefined();
    });

    it('combines static and dynamic craftingBuffs from the same breakthrough', () => {
      const staticBuff = makeCraftingBuff('Shared Crafting Buff');
      const dynamicBuff = makeCraftingBuff('Shared Crafting Buff');
      const buffStacks: Scaling = { value: 1, stat: undefined };
      mockCraftingBreakthroughs.current = {
        coreFormation: [
          {
            name: 'gem core',
            craftingBuffs: [{ buff: staticBuff, buffStacks }],
            dynamicStats: () => ({
              physicalStats: {},
              socialStats: {},
              craftingBuffs: [{ buff: dynamicBuff, buffStacks }],
            }),
          },
        ],
      };
      const breakthrough: BreakthroughState = {
        previous: {
          coreFormation: {
            name: 'gem core',
            description: '',
            physicalStats: {},
            socialStats: {},
          },
        },
      };
      const entity = createPlayerCraftingEntity(
        makePlayer({ realm: 'pillarCreation' }),
        breakthrough,
      );
      const matches = entity.buffs.filter((b) => b.name === 'Shared Crafting Buff');
      // Both contribute so the entry must exist.
      expect(matches.length).toBeGreaterThanOrEqual(1);
    });

    it('does not invoke dynamicStats for pillarCreation (pillar block handles it)', () => {
      // pillarCreation's dynamicStats returns pillar shard buffs; the direct
      // pillar block inside `buildCraftingEntitySkeleton` already applies them.
      // Running dynamicStats for pillarCreation would re-emit the same buffs
      // a second time, so the loop skips it.
      const dynamicBuff = makeCraftingBuff('Dynamic Pillar Crafting Buff');
      const buffStacks: Scaling = { value: 1, stat: undefined };
      mockCraftingBreakthroughs.current = {
        pillarCreation: [
          {
            name: 'World Formation',
            dynamicStats: () => ({
              physicalStats: {},
              socialStats: {},
              craftingBuffs: [{ buff: dynamicBuff, buffStacks }],
            }),
          },
        ],
      };
      const breakthrough: BreakthroughState = {
        previous: {
          pillarCreation: {
            name: 'World Formation',
            description: '',
            physicalStats: {},
            socialStats: {},
          },
        },
      };
      const entity = createPlayerCraftingEntity(
        makePlayer({ realm: 'lifeFlourishing' }),
        breakthrough,
      );
      // The buff is NOT pushed from the dynamic path - the direct pillar
      // block (which the mock returns empty for) handles pillar buffs.
      const dynamicEntries = entity.buffs.filter((b) => b.name === 'Dynamic Pillar Crafting Buff');
      expect(dynamicEntries).toHaveLength(0);
    });
  });
});
