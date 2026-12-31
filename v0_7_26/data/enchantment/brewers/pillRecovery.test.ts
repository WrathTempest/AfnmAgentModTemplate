/**
 * Behavioural tests for the Pill Recovery enchantments. Verifies the
 * enchantments actually deliver their stat to the production code paths
 * that consume them, not just that the data entries exist.
 *
 * - Cauldron variant: equipping a cauldron enchanted with Pill Recovery
 *   must flow `pillReplication: 1` and the per-realm `itemEffectiveness`
 *   through `createPlayerCraftingEntity`.
 * - Clothing variant: equipping clothing enchanted with Pill Recovery
 *   must flow `pillReplication: 1` and `itemEffectiveness` through
 *   `createPlayerCombatEntity`.
 */

import { describe, expect, it, vi, beforeEach } from 'vitest';
import type { PlayerEntity } from '../../../types/entity';
import type { BreakthroughState } from '../../../types';
import type { Scaling } from '../../../types/stat';

const { mockGetFullItemRef } = vi.hoisted(() => ({
  mockGetFullItemRef: {
    current: (() => ({ name: '', displayName: undefined })) as (desc: unknown) => unknown,
  },
}));

vi.mock('../../../util/getPlayerRealmScaling', () => ({
  getPlayerRealmScaling: vi.fn(() => 1.0),
}));
vi.mock('../../../util/getMaxToxicity', () => ({
  getMaxToxicity: vi.fn(() => 100),
}));
vi.mock('../../../util/getBattlesenseBonus', () => ({
  getBattlesenseBonus: vi.fn(() => 0),
}));
vi.mock('../../../util/getAffinityMultiplier', () => ({
  getAffinityMultiplier: vi.fn(() => 1.0),
}));
vi.mock('../../../util/getCraftSkillBonus', () => ({
  getCraftSkillBonus: vi.fn(() => 0),
}));
vi.mock('../../../util/getMaxQiDroplets', () => ({
  getMaxQiDroplets: vi.fn(() => 0),
}));
vi.mock('../../../util/getDestinies', () => ({
  getDestinies: vi.fn(() => []),
}));
vi.mock('../../../util/getBackgrounds', () => ({
  getBackgrounds: vi.fn(() => []),
}));
vi.mock('../../../util/getConsumedStatPills', () => ({
  getConsumedStatPills: vi.fn(() => []),
}));
vi.mock('../../../util/getEffectivePhysicalStats', () => ({
  getEffectivePhysicalStats: vi.fn((phys: PlayerEntity['physicalStats']) => phys),
  getFirmamentBreachCraftingBuff: vi.fn(() => undefined),
  getFirmamentBreachBuff: vi.fn(() => undefined),
}));
vi.mock('../../../util/getPillarCreationStats', () => ({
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
vi.mock('../../../util/getCoreFormationAltarStats', () => ({
  getCoreFormationAltarStats: vi.fn(() => ({ craftingStats: {} })),
  resolveAltarStatsNumbers: vi.fn(() => ({ craftingStats: {} })),
}));
vi.mock('../../../util/craftingTechniqueFromKnown', () => ({
  craftingTechniqueFromKnown: vi.fn(() => undefined),
}));
vi.mock('../../../util/techniqueFromKnown', () => ({
  techniqueFromKnown: vi.fn((k) => k),
  applyCoreFormationMastery: vi.fn(),
  applyTechniqueAttunements: vi.fn((technique) => technique),
}));
vi.mock('../../../util/evaluateScaling', () => ({
  evaluateScaling: vi.fn((scaling: Scaling) => (scaling?.value as number) ?? 0),
}));
vi.mock('../../../util/getTechniqueSlots', () => ({
  getTechniqueSlots: vi.fn(() => 3),
}));
vi.mock('../../../util/getVariablesFromEntity', () => ({
  getVariablesFromEntity: vi.fn((e) => ({ asRecord: () => ({ ...e.stats, stacks: 1 }) })),
}));
vi.mock('../../../util/isCharacterInParty', () => ({
  getActivePartyMembers: vi.fn(() => []),
}));
vi.mock('../../../util/getRelationshipArray', () => ({
  getCurrentRelDef: vi.fn(() => undefined),
}));
vi.mock('../../../util/getCharacterVisuals', () => ({
  getCharacterVisuals: vi.fn(() => ({ portrait: 'portrait.png', image: 'image.png' })),
}));
vi.mock('../../../util/maxRealmAffinity', () => ({
  maxRealmAffinity: {
    mundane: 0,
    bodyForging: 30,
    meridianOpening: 60,
    qiCondensation: 90,
    coreFormation: 120,
    pillarCreation: 150,
    lifeFlourishing: 180,
    worldShaping: 210,
    innerGenesis: 240,
    soulAscension: 270,
  },
}));
vi.mock('../../../util/figmentToPartyMember', () => ({
  figmentToPartyMember: vi.fn(() => null),
}));
vi.mock('../../../util/createPartyMemberEntity', () => ({
  createPartyMemberEntity: vi.fn(() => ({ entityType: 'PartyMember' })),
}));
vi.mock('../../../util/getPlayerImages', () => ({
  getActivePlayerPosePack: vi.fn(() => ({
    idle: 'player-img.png',
    support: 'support.png',
    defensive: 'support.png',
    utility: 'support.png',
    offensive: 'support.png',
    aggressive: 'support.png',
    hit: 'support.png',
    craftingSupport: 'support.png',
    craftingStabilize: 'support.png',
    craftingRefine: 'support.png',
    craftingFusion: 'support.png',
  })),
}));
vi.mock('../../../util/getFullItem', () => ({
  get getFullItem() {
    return mockGetFullItemRef.current;
  },
}));

import { createPlayerCraftingEntity } from '../../../util/createPlayerCraftingEntity';
import { createPlayerCombatEntity } from '../../../util/createPlayerCombatEntity';
import { pillRecoveryEnchants, pillRecoveryCauldronEnchants } from './pillRecovery';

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

describe('Pill Recovery enchantments deliver their stats to entity creation', () => {
  beforeEach(() => {
    mockGetFullItemRef.current = () => undefined;
  });

  describe('cauldron variant', () => {
    it('baseline crafting entity without an enchanted cauldron has pillReplication = 0', () => {
      const entity = createPlayerCraftingEntity(makePlayer(), emptyBreakthrough);
      expect(entity.stats.pillReplication).toBe(0);
    });

    it('equipping a cauldron enchanted with Pill Recovery grants pillReplication to crafting entity stats', () => {
      const cauldronEnchant = pillRecoveryCauldronEnchants[0];
      const cauldronDesc = { name: 'pill-recovery-cauldron' };
      mockGetFullItemRef.current = (desc) => {
        if (desc === cauldronDesc) {
          return {
            kind: 'cauldron',
            stats: {},
            enchantment: cauldronEnchant,
          };
        }
        return undefined;
      };

      const entity = createPlayerCraftingEntity(
        makePlayer({ cauldron: cauldronDesc as PlayerEntity['cauldron'] }),
        emptyBreakthrough,
      );

      expect(entity.stats.pillReplication).toBeGreaterThanOrEqual(1);
    });

    it('equipping a cauldron enchanted with Pill Recovery grants the per-realm itemEffectiveness to crafting entity stats', () => {
      const cauldronEnchant = pillRecoveryCauldronEnchants[0];
      const cauldronDesc = { name: 'pill-recovery-cauldron' };
      mockGetFullItemRef.current = (desc) => {
        if (desc === cauldronDesc) {
          return {
            kind: 'cauldron',
            stats: {},
            enchantment: cauldronEnchant,
          };
        }
        return undefined;
      };

      const baselineEntity = createPlayerCraftingEntity(makePlayer(), emptyBreakthrough);
      const baseline = baselineEntity.stats.itemEffectiveness ?? 0;

      const entity = createPlayerCraftingEntity(
        makePlayer({ cauldron: cauldronDesc as PlayerEntity['cauldron'] }),
        emptyBreakthrough,
      );

      const enchantmentItemEffectiveness = cauldronEnchant.stats?.itemEffectiveness ?? 0;
      expect((entity.stats.itemEffectiveness ?? 0) - baseline).toBe(enchantmentItemEffectiveness);
    });
  });

  describe('clothing variant', () => {
    it('baseline combat entity without enchanted clothing has pillReplication = 0', () => {
      const entity = createPlayerCombatEntity(makePlayer(), emptyBreakthrough);
      expect(entity.stats.pillReplication).toBe(0);
    });

    it('equipping clothing enchanted with Pill Recovery grants pillReplication to combat entity stats', () => {
      const clothingEnchant = pillRecoveryEnchants[0];
      const clothingDesc = { name: 'pill-recovery-clothing' };
      mockGetFullItemRef.current = (desc) => {
        if (desc === clothingDesc) {
          return {
            kind: 'clothing',
            stats: {},
            enchantment: clothingEnchant,
          };
        }
        return undefined;
      };

      const entity = createPlayerCombatEntity(
        makePlayer({ clothing: clothingDesc as PlayerEntity['clothing'] }),
        emptyBreakthrough,
      );

      expect(entity.stats.pillReplication).toBeGreaterThanOrEqual(1);
    });

    it('equipping clothing enchanted with Pill Recovery grants the per-realm itemEffectiveness to combat entity stats', () => {
      const clothingEnchant = pillRecoveryEnchants[0];
      const clothingDesc = { name: 'pill-recovery-clothing' };
      mockGetFullItemRef.current = (desc) => {
        if (desc === clothingDesc) {
          return {
            kind: 'clothing',
            stats: {},
            enchantment: clothingEnchant,
          };
        }
        return undefined;
      };

      const baselineEntity = createPlayerCombatEntity(makePlayer(), emptyBreakthrough);
      const baseline = baselineEntity.stats.itemEffectiveness ?? 0;

      const entity = createPlayerCombatEntity(
        makePlayer({ clothing: clothingDesc as PlayerEntity['clothing'] }),
        emptyBreakthrough,
      );

      const enchantmentItemEffectiveness = clothingEnchant.combatStats?.itemEffectiveness ?? 0;
      expect((entity.stats.itemEffectiveness ?? 0) - baseline).toBe(enchantmentItemEffectiveness);
    });

    it('the Pill Recovery enchantment contributes 0 artefactpower to the combat entity', () => {
      const clothingEnchant = pillRecoveryEnchants[0];
      const clothingDesc = { name: 'pill-recovery-clothing' };
      const baselineEntity = createPlayerCombatEntity(makePlayer(), emptyBreakthrough);
      const baselineArtefactpower = baselineEntity.stats.artefactpower ?? 0;

      mockGetFullItemRef.current = (desc) => {
        if (desc === clothingDesc) {
          return {
            kind: 'clothing',
            stats: {},
            enchantment: clothingEnchant,
          };
        }
        return undefined;
      };

      const entity = createPlayerCombatEntity(
        makePlayer({ clothing: clothingDesc as PlayerEntity['clothing'] }),
        emptyBreakthrough,
      );

      expect((entity.stats.artefactpower ?? 0) - baselineArtefactpower).toBe(0);
    });
  });
});