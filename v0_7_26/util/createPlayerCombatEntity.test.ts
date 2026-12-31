import { physicalStatDefinitions } from '../data/physicalStats';
import {
  mountainWardensRobe,
  mountainWardensRobeVI,
} from '../data/items/clothing/mountainWardensRobe';
import {
  mountainWardensTalisman,
  mountainWardensTalismanVI,
} from '../data/items/talisman/mountainWardensSeal';
import {
  mountainWardensStaff,
  mountainWardensStaffVI,
} from '../data/items/artefacts/mountainWardensStaff';
/**
 * Tests for createPlayerCombatEntity (src/util/createPlayerCombatEntity.ts)
 *
 * Verifies:
 *   - entityType is 'Player'
 *   - realm and realmProgress propagated from player
 *   - maxhp computed from flesh Ã— expectedHpPerFlesh Ã— scaling
 *   - power computed from muscles Ã— expectedPowerPerMuscle Ã— scaling
 *   - artefactpower computed from meridians Ã— expectedArtefactPowerPerMeridian Ã— scaling
 *   - barrierMitigation = flesh
 *   - qiDroplets falls back to 0 when undefined
 *   - pillsPerRound defaults to 1 when undefined
 *   - hp = min(player.hp, maxhp)
 *   - age > lifespan-10 reduces scaling by Ã—0.7
 *   - age between lifespan-20 and lifespan-10 reduces scaling by Ã—0.9
 *   - clothing stats applied to entity stats
 *   - clothing enchantment combatStats applied
 *   - artefact stats applied to entity stats
 *   - artefact enchantment combatStats applied
 *   - talisman stats applied to entity stats
 *   - talisman enchantment combatStats applied
 *   - condensation art enchantment combatStats applied
 *   - condensation art combat buffs added
 *   - pillar creation buffs added when realm is after pillarCreation
 *   - pillarCreation realm itself does not get pillar buffs
 *   - previous breakthrough combatBuffs are applied to the entity for realms at or above that breakthrough (issue #10246)
 *   - figment party member added when evokedFigmentId set with stances
 *   - no party when no figment is manifested
 *   - stances mapped correctly from knownTechniques
 *   - battlesenseBonus derived from getBattlesenseBonus
 */

import { getFlatHealth, getVitalityMultiplier } from './battleLengthToTTK';

vi.mock('./battleLengthToTTK', () => ({
  getVitalityMultiplier: vi.fn(() => 1),
  getFlatHealth: vi.fn((_realm: string, _progress: string, multiplier = 1) => 1000 * multiplier),
}));

import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { PlayerEntity } from '../types/entity';
import type { BreakthroughState } from '../types';
import type { Buff } from '../types/buff';
import type { Scaling } from '../types/stat';
import type { StoredFigment } from '../types/breakthrough';
import type { ItemDesc, EquipmentSetBonus } from '../types/item';

// -------------------------------------------------------------------------
// Mutable mock state. vi.hoisted guarantees this is initialised before the
// mock factory runs, and the factory returns a stable wrapper that re-reads
// the current value at call time. The previous pattern used `var` and a
// getter on the mock object, which vitest's ESM transformation does not
// preserve when the module is reached via a transitive import (e.g. via
// persistentBuffRegistry â†’ mineConfigs â†’ yinyingMineConfig â†’ oreVeins),
// causing the test suite to fail to load with "getFullItem is not a function".
// -------------------------------------------------------------------------
const { mockGetFullItemRef } = vi.hoisted(() => ({
  // Default fallback that mimics the shape `getFullItem` would return for an
  // unknown name. Without this, transitive module-load callers (e.g. the ore
  // vein injector that runs while `yinyingMineConfig` is imported at test
  // setup) crash on `oreItem.displayName`. Each test then overrides
  // `current` with its own behaviour.
  mockGetFullItemRef: {
    current: (() => ({ name: '', displayName: undefined })) as (desc: unknown) => unknown,
  },
}));

vi.mock('./getPlayerRealmScaling', () => ({ getPlayerRealmScaling: vi.fn(() => 1.0) }));
vi.mock('./getMaxToxicity', () => ({ getMaxToxicity: vi.fn(() => 100) }));
vi.mock('./getBattlesenseBonus', () => ({ getBattlesenseBonus: vi.fn(() => 0) }));
vi.mock('./getAffinityMultiplier', () => ({ getAffinityMultiplier: vi.fn(() => 1.0) }));
vi.mock('./maxRealmAffinity', () => ({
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
vi.mock('./getDestinies', () => ({ getDestinies: vi.fn(() => []) }));
vi.mock('./getBackgrounds', () => ({ getBackgrounds: vi.fn(() => []) }));
vi.mock('./techniqueFromKnown', () => ({
  techniqueFromKnown: vi.fn((k) => k),
  applyCoreFormationMastery: vi.fn(),
  applyTechniqueAttunements: vi.fn((technique) => technique),
}));
vi.mock('./evaluateScaling', () => ({ evaluateScaling: vi.fn(() => 5) }));
vi.mock('./getVariablesFromEntity', () => ({
  // getVariablesFromEntity returns a lazy CombatVariables; the entity-creation
  // code reads it via .asRecord(). Mirror that shape so the record is materialised
  // on demand from the (possibly mutated) entity stats at call time.
  getVariablesFromEntity: vi.fn((e) => ({ asRecord: () => ({ ...e.stats, stacks: 1 }) })),
}));
vi.mock('./getTechniqueSlots', () => ({ getTechniqueSlots: vi.fn(() => 3) }));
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
vi.mock('./figmentToPartyMember', () => ({ figmentToPartyMember: vi.fn(() => null) }));
vi.mock('./createPartyMemberEntity', () => ({
  createPartyMemberEntity: vi.fn(() => ({ entityType: 'PartyMember' })),
}));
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
vi.mock('./getFullItem', () => ({
  getFullItem: (desc: unknown) => mockGetFullItemRef.current(desc),
}));

// -------------------------------------------------------------------------
// Mock the breakthroughs map so each test can register a name+combatBuffs
// entry per realm and the entity builder picks it up via live lookup. The
// mock returns the registered breakthroughs when the entity code does
// `breakthroughMap[realm]?.find(b => b.name === stored.name)`. Tests reset
// the registry in beforeEach.
// -------------------------------------------------------------------------
type RegisteredBreakthrough = {
  name: string;
  combatBuffs?: { buff: Buff; buffStacks: Scaling }[];
  // When set, this fn is invoked during the dynamic path; it returns the
  // same shape as `Breakthrough.dynamicStats` so tests can prove that the
  // entity builder runs dynamicStats with both skeletons as args.
  dynamicStats?: (args: {
    player: PlayerEntity;
    combatEntity: unknown;
    craftingEntity: unknown;
    breakthrough: BreakthroughState;
  }) => { combatBuffs?: { buff: Buff; buffStacks: Scaling }[] };
};
const { mockBreakthroughs } = vi.hoisted(() => ({
  mockBreakthroughs: {
    current: {} as Record<string, RegisteredBreakthrough[]>,
  },
}));

vi.mock('../data/breakthroughs/breakthroughs', () => ({
  get breakthroughMap() {
    const map: Record<string, unknown[]> = {};
    for (const [realm, list] of Object.entries(mockBreakthroughs.current)) {
      map[realm] = list;
    }
    // Always include empty arrays for realms without registered entries so
    // `breakthroughMap[realm]?.find(...)` returns undefined cleanly.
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

// -------------------------------------------------------------------------
// Import subjects under test (after vi.mock declarations)
// -------------------------------------------------------------------------
import { createPlayerCombatEntity } from './createPlayerCombatEntity';
import { getPlayerRealmScaling } from './getPlayerRealmScaling';
import { getBattlesenseBonus } from './getBattlesenseBonus';
import { getDestinies } from './getDestinies';
import { getBackgrounds } from './getBackgrounds';
import { getPillarCreationStats, type PillarCreationStats } from './getPillarCreationStats';
import { figmentToPartyMember } from './figmentToPartyMember';
import { createPartyMemberEntity } from './createPartyMemberEntity';
import { evaluateScaling } from './evaluateScaling';

const mockScaling = vi.mocked(getPlayerRealmScaling);
const mockBattlesense = vi.mocked(getBattlesenseBonus);
const mockGetDestinies = vi.mocked(getDestinies);
const mockGetBackgrounds = vi.mocked(getBackgrounds);
const mockGetPillarStats = vi.mocked(getPillarCreationStats);
const mockFigmentToPartyMember = vi.mocked(figmentToPartyMember);
const mockCreatePartyMemberEntity = vi.mocked(createPartyMemberEntity);
const mockEvaluateScaling = vi.mocked(evaluateScaling);

// -------------------------------------------------------------------------
// Helpers
// -------------------------------------------------------------------------
const makeBuff = (name: string): Buff => ({
  name,
  flag: name,
  stats: undefined,
  canStack: false,
  stacks: 1,
  icon: '',
});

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

const emptyPillarStats: PillarCreationStats = {
  stats: { eyes: 0, meridians: 0, dantian: 0, muscles: 0, digestion: 0, flesh: 0 },
  socialStats: {},
  combatBuffs: [],
  craftingBuffs: [],
  dropletRegen: 0,
  maxDroplets: 0,
  stability: 0,
  positiveStability: 0,
  negativeStability: 0,
};

// -------------------------------------------------------------------------
// Tests
// -------------------------------------------------------------------------
const mountainWardensEquipment = [
  mountainWardensRobe,
  mountainWardensTalisman,
  mountainWardensStaff,
];

describe('createPlayerCombatEntity', () => {
  beforeEach(() => {
    mockGetFullItemRef.current = () => undefined;
    mockScaling.mockReturnValue(1.0);
    vi.mocked(getFlatHealth).mockImplementation(
      (_realm, _progress, multiplier = 1) => 1000 * multiplier,
    );
    mockBattlesense.mockReturnValue(0);
    mockGetDestinies.mockReturnValue([]);
    mockGetBackgrounds.mockReturnValue([]);
    mockGetPillarStats.mockReturnValue({ ...emptyPillarStats });
    mockFigmentToPartyMember.mockReturnValue(null);
    mockEvaluateScaling.mockReturnValue(5);
    mockBreakthroughs.current = {};
  });

  it('applies forged muscles scaling to the player power without changing its base', () => {
    const step = physicalStatDefinitions.muscles.forging.scaling?.power;
    if (!step) throw new Error('Missing test scaling step');
    const original = step.percentPerPoint;
    step.percentPerPoint = 20;
    try {
      const player = makePlayer();
      player.physicalStats.muscles = 11;
      const breakthrough: BreakthroughState = {
        previous: {},
        bodyForging: {
          forging: {
            count: 1,
            forgedStats: {
              eyes: false,
              meridians: false,
              dantian: false,
              muscles: true,
              digestion: false,
              flesh: false,
            },
          },
        },
      };
      expect(createPlayerCombatEntity(player, breakthrough).stats.power).toBe(1200);
    } finally {
      step.percentPerPoint = original;
    }
  });

  it('uses every declared contributor when a physical-stat effect is extended', () => {
    const steps = physicalStatDefinitions.flesh.scaling;
    const original = steps.power;
    steps.power = {
      base: 0,
      scalingBase: 1000,
      percentPerPoint: 5,
      label: 'Power',
      scalingMode: 'percentOfBase',
    };
    try {
      const player = makePlayer();
      player.physicalStats.muscles = 19;
      player.physicalStats.flesh = 20;
      expect(createPlayerCombatEntity(player, emptyBreakthrough).stats.power).toBe(2400);
    } finally {
      if (original) steps.power = original;
      else delete steps.power;
    }
  });

  it('sets entityType to Player', () => {
    const entity = createPlayerCombatEntity(makePlayer(), emptyBreakthrough);
    expect(entity.entityType).toBe('Player');
  });

  it('propagates realm and realmProgress from player', () => {
    const entity = createPlayerCombatEntity(
      makePlayer({ realm: 'coreFormation', realmProgress: 'Late' }),
      emptyBreakthrough,
    );
    expect(entity.realm).toBe('coreFormation');
    expect(entity.realmProgress).toBe('Late');
  });

  it('computes maxhp from flesh Ã— expectedHpPerFlesh Ã— scaling', () => {
    mockScaling.mockReturnValue(2.0);
    // maxhp = floor(10 * 1000 * 2.0) = 20000
    const entity = createPlayerCombatEntity(makePlayer(), emptyBreakthrough);
    expect(entity.stats.maxhp).toBe(20000);
  });

  it('computes power from muscles Ã— expectedPowerPerMuscle Ã— scaling', () => {
    mockScaling.mockReturnValue(1.5);
    // power = floor(10 * 100 * 1.5) = 1500
    const entity = createPlayerCombatEntity(makePlayer(), emptyBreakthrough);
    expect(entity.stats.power).toBe(1500);
  });

  it('computes artefactpower from meridians Ã— expectedArtefactPowerPerMeridian Ã— scaling', () => {
    // artefactpower = floor(5 * 100 * 1.0) = 500
    const entity = createPlayerCombatEntity(makePlayer(), emptyBreakthrough);
    expect(entity.stats.artefactpower).toBe(500);
  });

  it('sets barrierMitigation to flesh', () => {
    const entity = createPlayerCombatEntity(makePlayer(), emptyBreakthrough);
    expect(entity.stats.barrierMitigation).toBe(10);
  });

  it('uses qiDroplets from player; defaults to 0 when undefined', () => {
    const withDroplets = createPlayerCombatEntity(
      makePlayer({ qiDroplets: 42 }),
      emptyBreakthrough,
    );
    expect(withDroplets.stats.qiDroplets).toBe(42);

    const withoutDroplets = createPlayerCombatEntity(makePlayer(), emptyBreakthrough);
    expect(withoutDroplets.stats.qiDroplets).toBe(0);
  });

  it('sets pillsPerRound from socialStats; defaults to 1', () => {
    const player = makePlayer();
    player.socialStats.pillsPerRound = 3;
    const entity = createPlayerCombatEntity(player, emptyBreakthrough);
    expect(entity.stats.pillsPerRound).toBe(3);

    const playerNoPills = makePlayer();
    delete (playerNoPills.socialStats as Record<string, unknown>).pillsPerRound;
    const entityDefault = createPlayerCombatEntity(playerNoPills, emptyBreakthrough);
    expect(entityDefault.stats.pillsPerRound).toBe(1);
  });

  it('sets hp = min(player.hp, maxhp)', () => {
    mockScaling.mockReturnValue(1.0);
    // maxhp = floor(10 * 1000 * 1.0) = 10000
    // player.hp = 500 < maxhp â†’ hp = 500
    const entity = createPlayerCombatEntity(makePlayer({ hp: 500 }), emptyBreakthrough);
    expect(entity.stats.hp).toBe(500);
  });

  it('clamps hp to maxhp when player.hp exceeds it', () => {
    // maxhp = floor(10 * 1000 * 1.0) = 10000
    const entity = createPlayerCombatEntity(makePlayer({ hp: 99999 }), emptyBreakthrough);
    expect(entity.stats.hp).toBe(10000);
  });

  it('applies Ã—0.7 scaling reduction when age > lifespan âˆ’ 10', () => {
    mockScaling.mockReturnValue(1.0);
    const player = makePlayer();
    player.socialStats.age = 95;
    player.socialStats.lifespan = 100; // age > 90 â†’ Ã—0.7
    // maxhp = floor(10 * 1000 * 1.0 * 0.7) = 7000
    const entity = createPlayerCombatEntity(player, emptyBreakthrough);
    expect(entity.stats.maxhp).toBe(7000);
  });

  it('applies Ã—0.9 scaling reduction when age > lifespan âˆ’ 20 (but â‰¤ lifespan âˆ’ 10)', () => {
    mockScaling.mockReturnValue(1.0);
    const player = makePlayer();
    player.socialStats.age = 82;
    player.socialStats.lifespan = 100; // age(82) > 80 but â‰¤ 90 â†’ Ã—0.9
    // maxhp = floor(10 * 1000 * 0.9) = 9000
    const entity = createPlayerCombatEntity(player, emptyBreakthrough);
    expect(entity.stats.maxhp).toBe(9000);
  });

  it('applies no scaling reduction when age is well within lifespan', () => {
    mockScaling.mockReturnValue(1.0);
    const player = makePlayer();
    player.socialStats.age = 50;
    player.socialStats.lifespan = 100;
    // maxhp = floor(10 * 1000 * 1.0) = 10000
    const entity = createPlayerCombatEntity(player, emptyBreakthrough);
    expect(entity.stats.maxhp).toBe(10000);
  });

  it('uses effective lifespan (incl. destiny bonuses) for the age penalty, not raw lifespan', () => {
    // Regression: the character sheet (StatisticsComponent) computes the age
    // penalty from getLifeSpan (raw + destiny lifespan), but the entity used raw
    // socialStats.lifespan. A character whose destiny lifespan keeps them well
    // within their displayed lifespan was silently hit with the Ã—0.7 penalty.
    mockScaling.mockReturnValue(1.0);
    mockGetDestinies.mockReturnValue([
      { lifespan: 40 } as unknown as ReturnType<typeof getDestinies>[number],
    ]);
    const player = makePlayer();
    player.socialStats.age = 95;
    player.socialStats.lifespan = 100; // raw â†’ would trigger Ã—0.7
    // Effective lifespan = 100 + 40 = 140, so age 95 is well within (â‰¤ 130): no penalty.
    const entity = createPlayerCombatEntity(player, emptyBreakthrough);
    expect(entity.stats.maxhp).toBe(10000);
    mockGetDestinies.mockReturnValue([]);
  });

  it('applies clothing stats to entity stats', () => {
    const clothingDesc = { name: 'robe', quality: 1 };
    mockGetFullItemRef.current = (desc) => {
      if (desc === clothingDesc) {
        return { kind: 'clothing', stats: { power: 50 } };
      }
      return undefined;
    };
    const player = makePlayer({ clothing: clothingDesc as PlayerEntity['clothing'] });
    const entity = createPlayerCombatEntity(player, emptyBreakthrough);
    // base power = floor(10 * 100 * 1.0) = 1000; + 50 from clothing
    expect(entity.stats.power).toBe(1050);
  });

  it('applies clothing enchantment combatStats to entity stats', () => {
    const clothingDesc = { name: 'robe', quality: 1 };
    mockGetFullItemRef.current = (desc) => {
      if (desc === clothingDesc) {
        return {
          kind: 'clothing',
          stats: {},
          enchantment: { combatStats: { defense: 30 } },
        };
      }
      return undefined;
    };
    const player = makePlayer({ clothing: clothingDesc as PlayerEntity['clothing'] });
    const entity = createPlayerCombatEntity(player, emptyBreakthrough);
    expect(entity.stats.defense).toBe(30);
  });

  it('applies artefact combatStats to entity stats', () => {
    const artefactDesc = { name: 'ring', quality: 1 };
    mockGetFullItemRef.current = (desc) => {
      if (desc === artefactDesc) {
        return { kind: 'artefact', combatStats: { critchance: 15 }, animations: [] };
      }
      return undefined;
    };
    const player = makePlayer({ artefacts: [artefactDesc as PlayerEntity['artefacts'][0]] });
    const entity = createPlayerCombatEntity(player, emptyBreakthrough);
    // Eyes = 5 gives -10 base crit chance, then the artefact adds 15.
    expect(entity.stats.critchance).toBe(5);
  });

  it('scales only health, power, and barrier equipment stats in lower-realm spars', () => {
    const artefactDesc = { name: 'recovery core', quality: 1 };
    mockGetFullItemRef.current = (desc) => {
      if (desc === artefactDesc) {
        return {
          kind: 'artefact',
          combatStats: {
            formationPartRecovery: 1,
            maxhp: 100,
            maxbarrier: 100,
            power: 100,
            resistance: 30,
          },
          animations: [],
        };
      }
      return undefined;
    };
    vi.mocked(getFlatHealth)
      .mockReturnValueOnce(500)
      .mockReturnValueOnce(1000)
      .mockReturnValueOnce(500)
      .mockReturnValueOnce(1000);

    const player = makePlayer();
    const sparCultivation = { realm: player.realm, realmProgress: player.realmProgress };
    const baseline = createPlayerCombatEntity(player, emptyBreakthrough, {}, sparCultivation);
    const equipped = makePlayer({ artefacts: [artefactDesc as PlayerEntity['artefacts'][0]] });
    const entity = createPlayerCombatEntity(equipped, emptyBreakthrough, {}, sparCultivation);

    expect(entity.flatEquipmentMultiplier).toBe(0.5);
    expect(entity.stats.formationPartRecovery).toBe(1);
    expect(entity.stats.maxhp - baseline.stats.maxhp).toBe(50);
    expect(entity.stats.maxbarrier - baseline.stats.maxbarrier).toBe(50);
    expect(entity.stats.power - baseline.stats.power).toBe(50);
    expect(entity.stats.resistance - baseline.stats.resistance).toBe(30);
  });

  it('applies artefact enchantment combatStats to entity stats', () => {
    const artefactDesc = { name: 'ring', quality: 1 };
    mockGetFullItemRef.current = (desc) => {
      if (desc === artefactDesc) {
        return {
          kind: 'artefact',
          combatStats: {},
          enchantment: { combatStats: { lifesteal: 10 } },
          animations: [],
        };
      }
      return undefined;
    };
    const player = makePlayer({ artefacts: [artefactDesc as PlayerEntity['artefacts'][0]] });
    const entity = createPlayerCombatEntity(player, emptyBreakthrough);
    expect(entity.stats.lifesteal).toBe(10);
  });

  it('applies talisman combatStats to entity stats', () => {
    const talismanDesc = { name: 'jade', quality: 1 };
    mockGetFullItemRef.current = (desc) => {
      if (desc === talismanDesc) {
        return { kind: 'talisman', combatStats: { dr: 5 } };
      }
      return undefined;
    };
    const player = makePlayer({ talismans: [talismanDesc as PlayerEntity['talismans'][0]] });
    const entity = createPlayerCombatEntity(player, emptyBreakthrough);
    expect(entity.stats.dr).toBe(5);
  });

  it('applies talisman enchantment combatStats to entity stats', () => {
    const talismanDesc = { name: 'jade', quality: 1 };
    mockGetFullItemRef.current = (desc) => {
      if (desc === talismanDesc) {
        return {
          kind: 'talisman',
          combatStats: {},
          enchantment: { combatStats: { protection: 20 } },
        };
      }
      return undefined;
    };
    const player = makePlayer({ talismans: [talismanDesc as PlayerEntity['talismans'][0]] });
    const entity = createPlayerCombatEntity(player, emptyBreakthrough);
    expect(entity.stats.protection).toBe(20);
  });

  it('applies mount combatStats to entity stats', () => {
    const mountDesc = { name: 'steed', quality: 1 };
    mockGetFullItemRef.current = (desc) => {
      if (desc === mountDesc) {
        return { kind: 'mount', speed: 10, combatStats: { power: 40 } };
      }
      return undefined;
    };
    const player = makePlayer({ mount: mountDesc as PlayerEntity['mount'] });
    const entity = createPlayerCombatEntity(player, emptyBreakthrough);
    // base power = floor(10 * 100 * 1.0) = 1000; +40 from mount combatStats
    expect(entity.stats.power).toBe(1040);
  });

  it('applies condensation art enchantment combatStats to entity stats', () => {
    const artDesc = { name: 'art', quality: 1 };
    mockGetFullItemRef.current = (desc) => {
      if (desc === artDesc) {
        return {
          kind: 'condensationArt',
          enchantment: { combatStats: { fistBoost: 25 } },
        };
      }
      return undefined;
    };
    const breakthrough: BreakthroughState = {
      previous: {},
      qiCondensation: { art: artDesc as unknown as ItemDesc },
    };
    const entity = createPlayerCombatEntity(makePlayer(), breakthrough);
    expect(entity.stats.fistBoost).toBe(25);
  });

  it('adds condensation art combat buffs to entity', () => {
    const artDesc = { name: 'art', quality: 1 };
    const buffStacks: Scaling = { value: 1, stat: undefined };
    mockGetFullItemRef.current = (desc) => {
      if (desc === artDesc) {
        return {
          kind: 'condensationArt',
          combatBuffs: [{ buff: makeBuff('ArtBuff'), buffStacks }],
        };
      }
      return undefined;
    };
    mockEvaluateScaling.mockReturnValue(2);
    const breakthrough: BreakthroughState = {
      previous: {},
      qiCondensation: { art: artDesc as unknown as ItemDesc },
    };
    const entity = createPlayerCombatEntity(makePlayer(), breakthrough);
    const artBuff = entity.buffs.find((b) => b.name === 'ArtBuff');
    expect(artBuff).toBeDefined();
    expect(artBuff!.stacks).toBe(2);
  });

  it('adds pillar creation buffs when realm is after pillarCreation', () => {
    const pillarBuff = makeBuff('PillarBuff');
    const buffStacks: Scaling = { value: 1, stat: undefined };
    mockGetPillarStats.mockReturnValue({
      ...emptyPillarStats,
      combatBuffs: [{ buff: pillarBuff, buffStacks }],
    });
    mockEvaluateScaling.mockReturnValue(3);
    const player = makePlayer({ realm: 'lifeFlourishing' });
    const entity = createPlayerCombatEntity(player, emptyBreakthrough);
    const found = entity.buffs.find((b) => b.name === 'PillarBuff');
    expect(found).toBeDefined();
    expect(found!.stacks).toBe(3);
  });

  it('seeds internalState from initialState for pillar combat buffs (issue #6619)', () => {
    // Regression for Petrified Mantle Gem: createCounter is declared in
    // initialState so the buff fires its guardian at round 1, but the seeded
    // state was being dropped at combat-entity construction, leaving the
    // counter at 0 and delaying the first summon by 3 rounds.
    const pillarBuff: Buff = {
      ...makeBuff('PillarBuff'),
      initialState: { createCounter: '3' },
    };
    const buffStacks: Scaling = { value: 1, stat: undefined };
    mockGetPillarStats.mockReturnValue({
      ...emptyPillarStats,
      combatBuffs: [{ buff: pillarBuff, buffStacks }],
    });
    const player = makePlayer({ realm: 'lifeFlourishing' });
    const entity = createPlayerCombatEntity(player, emptyBreakthrough);
    const found = entity.buffs.find((b) => b.name === 'PillarBuff');
    expect(found).toBeDefined();
    expect(found!.internalState).toEqual({ createCounter: 3 });
  });

  it('seeds internalState from initialState for condensation art combat buffs (issue #6619)', () => {
    const artBuff: Buff = {
      ...makeBuff('ArtBuff'),
      initialState: { counter: '7' },
    };
    const buffStacks: Scaling = { value: 1, stat: undefined };
    const artDesc = { name: 'art', quality: 1 };
    mockGetFullItemRef.current = (desc) => {
      if (desc === artDesc) {
        return {
          kind: 'condensationArt',
          combatBuffs: [{ buff: artBuff, buffStacks }],
        };
      }
      return undefined;
    };
    const breakthrough: BreakthroughState = {
      previous: {},
      qiCondensation: { art: artDesc as unknown as ItemDesc },
    };
    const entity = createPlayerCombatEntity(makePlayer(), breakthrough);
    const found = entity.buffs.find((b) => b.name === 'ArtBuff');
    expect(found).toBeDefined();
    expect(found!.internalState).toEqual({ counter: 7 });
  });

  it('does not add pillar buffs for pillarCreation realm itself', () => {
    const pillarBuff = makeBuff('PillarBuff');
    const buffStacks: Scaling = { value: 1, stat: undefined };
    mockGetPillarStats.mockReturnValue({
      ...emptyPillarStats,
      combatBuffs: [{ buff: pillarBuff, buffStacks }],
    });
    const player = makePlayer({ realm: 'pillarCreation' });
    const entity = createPlayerCombatEntity(player, emptyBreakthrough);
    const found = entity.buffs.find((b) => b.name === 'PillarBuff');
    expect(found).toBeUndefined();
  });

  it('does not add pillar buffs for realms before pillarCreation', () => {
    const pillarBuff = makeBuff('PillarBuff');
    mockGetPillarStats.mockReturnValue({
      ...emptyPillarStats,
      combatBuffs: [{ buff: pillarBuff, buffStacks: { value: 1, stat: undefined } as Scaling }],
    });
    const player = makePlayer({ realm: 'qiCondensation' });
    const entity = createPlayerCombatEntity(player, emptyBreakthrough);
    expect(entity.buffs.find((b) => b.name === 'PillarBuff')).toBeUndefined();
  });

  it('attaches monthBuffs to entity buffs', () => {
    const buff = makeBuff('MonthBuff');
    const player = makePlayer({ monthBuffs: [buff] });
    const entity = createPlayerCombatEntity(player, emptyBreakthrough);
    expect(entity.buffs.some((b) => b.name === 'MonthBuff')).toBe(true);
  });

  it('scales flat month buff combat stats to the lower spar realm', () => {
    vi.mocked(getFlatHealth).mockImplementation((realm) =>
      realm === 'coreFormation' ? 1000 : 500,
    );
    const debuff: Buff = {
      ...makeBuff('Persistent Health Penalty'),
      stats: {
        maxhp: { value: -1000, stat: undefined },
        power: { value: 200, stat: undefined },
      },
    };
    const player = makePlayer({
      realm: 'coreFormation',
      realmProgress: 'Late',
      monthBuffs: [debuff],
    });

    const fullRealm = createPlayerCombatEntity(player, emptyBreakthrough);
    const spar = createPlayerCombatEntity(
      player,
      emptyBreakthrough,
      {},
      {
        realm: 'bodyForging',
        realmProgress: 'Early',
      },
    );

    expect(fullRealm.buffs[0].stats?.maxhp?.value).toBe(-1000);
    expect(spar.buffs[0].stats?.maxhp?.value).toBe(-500);
    expect(spar.buffs[0].stats?.power?.value).toBe(100);
  });

  it('adds figment as party member when evokedFigmentId has stances', () => {
    const figmentConfig = { name: 'figment', stances: [] };
    const figmentEntity = { entityType: 'PartyMember' as const };
    mockFigmentToPartyMember.mockReturnValue(
      figmentConfig as unknown as ReturnType<typeof figmentToPartyMember>,
    );
    mockCreatePartyMemberEntity.mockReturnValue(
      figmentEntity as unknown as ReturnType<typeof createPartyMemberEntity>,
    );

    const storedFigment: StoredFigment = {
      id: 'figment1',
      stances: [{ name: 'stance1', techniques: [] }] as StoredFigment['stances'],
    };
    const breakthrough: BreakthroughState = {
      previous: {},
      lifeFlourishing: {
        evokedFigmentId: 'figment1',
        storedFigments: [storedFigment],
        unlockedSpecies: [],
      },
    };
    const entity = createPlayerCombatEntity(makePlayer({ realm: 'lifeFlourishing' }), breakthrough);
    expect(entity.party).toHaveLength(1);
    expect(entity.party![0]).toBe(figmentEntity);
  });

  it('does not add party when evokedFigmentId is not set', () => {
    const entity = createPlayerCombatEntity(makePlayer(), emptyBreakthrough);
    expect(entity.party).toBeUndefined();
  });

  it('does not add party when figment has no stances', () => {
    const storedFigment: StoredFigment = { id: 'figment1', stances: [] };
    const breakthrough: BreakthroughState = {
      previous: {},
      lifeFlourishing: {
        evokedFigmentId: 'figment1',
        storedFigments: [storedFigment],
        unlockedSpecies: [],
      },
    };
    const entity = createPlayerCombatEntity(makePlayer({ realm: 'lifeFlourishing' }), breakthrough);
    expect(entity.party).toBeUndefined();
  });

  it('does not add party when figmentToPartyMember returns null', () => {
    mockFigmentToPartyMember.mockReturnValue(null);
    const storedFigment: StoredFigment = {
      id: 'figment1',
      stances: [{ name: 'stance1', techniques: [] }] as StoredFigment['stances'],
    };
    const breakthrough: BreakthroughState = {
      previous: {},
      lifeFlourishing: {
        evokedFigmentId: 'figment1',
        storedFigments: [storedFigment],
        unlockedSpecies: [],
      },
    };
    const entity = createPlayerCombatEntity(makePlayer({ realm: 'lifeFlourishing' }), breakthrough);
    expect(entity.party).toBeUndefined();
  });

  it('maps stances from knownTechniques by name and fills unknown slots with Wait', () => {
    const known = { name: 'Thrust', level: 1 };
    const player = makePlayer({
      stances: [{ name: 'stance1', techniques: ['Thrust', 'Unknown'] }] as PlayerEntity['stances'],
      knownTechniques: [known as PlayerEntity['knownTechniques'][0]],
    });
    const entity = createPlayerCombatEntity(player, emptyBreakthrough);
    // 'Unknown' not in knownTechniques â†’ resolved to the Wait technique so
    // the empty slot still counts as a technique execution during the round
    // (issue #8702). Both entries stay in the resolved stance.
    //
    // The stored stance is also two entries long while the realm grants three
    // slots (getTechniqueSlots is mocked to 3 above), so the trailing slot is
    // padded with Wait too - otherwise the round queue would never schedule it
    // and that slot would be skipped instead of waiting (issue #8998).
    expect(entity.stance.techniques).toHaveLength(3);
    expect(entity.stance.techniques[0].name).toBe('Thrust');
    expect(entity.stance.techniques[1].name).toBe('Wait');
    expect(entity.stance.techniques[2].name).toBe('Wait');
  });

  it('sets battlesenseBonus from getBattlesenseBonus / 100', () => {
    mockBattlesense.mockReturnValue(30);
    const player = makePlayer();
    player.socialStats.battlesense = 3;
    const entity = createPlayerCombatEntity(player, emptyBreakthrough);
    expect(entity.battlesenseBonus).toBe(0.3);
  });

  it('initialises barrier to 0', () => {
    const entity = createPlayerCombatEntity(makePlayer(), emptyBreakthrough);
    expect(entity.stats.barrier).toBe(0);
  });

  it('initialises toxicity to 0', () => {
    const entity = createPlayerCombatEntity(makePlayer(), emptyBreakthrough);
    expect(entity.stats.toxicity).toBe(0);
  });

  it('stanceRotation is empty (players use StoredStance system)', () => {
    const entity = createPlayerCombatEntity(makePlayer(), emptyBreakthrough);
    expect(entity.stanceRotation).toEqual([]);
  });

  describe('figment crit multiplier does not leak onto the player (issue #9187)', () => {
    it('keeps the player critmultiplier untouched when figment critMult is set', () => {
      const breakthrough: BreakthroughState = {
        previous: {},
        lifeFlourishing: {
          evokedFigmentId: undefined,
          storedFigments: [],
          unlockedSpecies: [],
          figmentUpgrades: {
            hp: 0,
            power: 0,
            protection: 0,
            barrierMit: 0,
            critMult: 30,
            enhancement: 0,
          },
        },
      };
      const entity = createPlayerCombatEntity(
        makePlayer({ realm: 'lifeFlourishing' }),
        breakthrough,
      );
      expect(entity.stats.critmultiplier).toBe(75);
    });

    it('keeps an unrounded base critmultiplier untouched (no upgrade)', () => {
      const entity = createPlayerCombatEntity(makePlayer(), emptyBreakthrough);
      expect(entity.stats.critmultiplier).toBe(75);
    });
  });

  describe('figment upgrades only affect the figment, not the player (issue #9187)', () => {
    const figmentUpgradeBreakthrough = (): BreakthroughState => ({
      previous: {},
      lifeFlourishing: {
        evokedFigmentId: undefined,
        storedFigments: [],
        unlockedSpecies: [],
        figmentUpgrades: {
          hp: 30,
          power: 30,
          protection: 10,
          barrierMit: 10,
          critMult: 30,
          enhancement: 5,
        },
      },
    });

    it('does not scale the player maxhp with the figment HP upgrade', () => {
      const baseline = createPlayerCombatEntity(makePlayer(), emptyBreakthrough);
      const upgraded = createPlayerCombatEntity(
        makePlayer({ realm: 'lifeFlourishing' }),
        figmentUpgradeBreakthrough(),
      );
      expect(upgraded.stats.maxhp).toBe(baseline.stats.maxhp);
    });

    it('does not scale the player power with the figment Power upgrade', () => {
      const baseline = createPlayerCombatEntity(makePlayer(), emptyBreakthrough);
      const upgraded = createPlayerCombatEntity(
        makePlayer({ realm: 'lifeFlourishing' }),
        figmentUpgradeBreakthrough(),
      );
      expect(upgraded.stats.power).toBe(baseline.stats.power);
    });

    it('does not add figment Protection to the player', () => {
      const baseline = createPlayerCombatEntity(makePlayer(), emptyBreakthrough);
      const upgraded = createPlayerCombatEntity(
        makePlayer({ realm: 'lifeFlourishing' }),
        figmentUpgradeBreakthrough(),
      );
      expect(upgraded.stats.protection).toBe(baseline.stats.protection);
    });

    it('does not add figment BarrierMit to the player', () => {
      const baseline = createPlayerCombatEntity(makePlayer(), emptyBreakthrough);
      const upgraded = createPlayerCombatEntity(
        makePlayer({ realm: 'lifeFlourishing' }),
        figmentUpgradeBreakthrough(),
      );
      expect(upgraded.stats.barrierMitigation).toBe(baseline.stats.barrierMitigation);
    });

    it('does not add figment Crit Multiplier to the player', () => {
      const baseline = createPlayerCombatEntity(makePlayer(), emptyBreakthrough);
      const upgraded = createPlayerCombatEntity(
        makePlayer({ realm: 'lifeFlourishing' }),
        figmentUpgradeBreakthrough(),
      );
      expect(upgraded.stats.critmultiplier).toBe(baseline.stats.critmultiplier);
    });
  });

  // Regression tests for issue #10246.
  describe('breakthrough combatBuffs from previous breakthroughs (issue #10246)', () => {
    it('adds a previous-breakthrough combatBuff to entity.buffs when player has advanced past that realm', () => {
      const breakthroughBuff = makeBuff('Heavenly Energy Convergence');
      const buffStacks: Scaling = { value: 1, stat: undefined };
      mockEvaluateScaling.mockReturnValue(1);
      mockBreakthroughs.current = {
        bodyForging: [
          { name: 'test breakthrough', combatBuffs: [{ buff: breakthroughBuff, buffStacks }] },
        ],
      };
      const breakthrough: BreakthroughState = {
        previous: {
          bodyForging: {
            name: 'test breakthrough',
            description: '',
            physicalStats: {},
            socialStats: {},
          },
        },
      };
      const player = makePlayer({ realm: 'meridianOpening' });
      const entity = createPlayerCombatEntity(player, breakthrough);
      const found = entity.buffs.find((b) => b.name === 'Heavenly Energy Convergence');
      expect(found).toBeDefined();
      expect(found!.stacks).toBe(1);
    });

    it('adds previous-breakthrough combatBuffs for every prior realm, not just the most recent', () => {
      const mundaneBuff = makeBuff('Mundane Buff');
      const bodyBuff = makeBuff('Body Forging Buff');
      mockEvaluateScaling.mockReturnValue(1);
      mockBreakthroughs.current = {
        mundane: [
          {
            name: 'mundane',
            combatBuffs: [{ buff: mundaneBuff, buffStacks: { value: 1, stat: undefined } }],
          },
        ],
        bodyForging: [
          {
            name: 'body',
            combatBuffs: [{ buff: bodyBuff, buffStacks: { value: 1, stat: undefined } }],
          },
        ],
      };
      const breakthrough: BreakthroughState = {
        previous: {
          mundane: {
            name: 'mundane',
            description: '',
            physicalStats: {},
            socialStats: {},
          },
          bodyForging: {
            name: 'body',
            description: '',
            physicalStats: {},
            socialStats: {},
          },
        },
      };
      const player = makePlayer({ realm: 'meridianOpening' });
      const entity = createPlayerCombatEntity(player, breakthrough);
      expect(entity.buffs.some((b) => b.name === 'Mundane Buff')).toBe(true);
      expect(entity.buffs.some((b) => b.name === 'Body Forging Buff')).toBe(true);
    });

    it('does not add a combatBuff from a breakthrough the player has not yet completed', () => {
      const bodyBuff = makeBuff('Body Forging Buff');
      mockEvaluateScaling.mockReturnValue(1);
      mockBreakthroughs.current = {
        bodyForging: [
          {
            name: 'body',
            combatBuffs: [{ buff: bodyBuff, buffStacks: { value: 1, stat: undefined } }],
          },
        ],
      };
      const breakthrough: BreakthroughState = {
        previous: {
          bodyForging: {
            name: 'body',
            description: '',
            physicalStats: {},
            socialStats: {},
          },
        },
      };
      const player = makePlayer({ realm: 'mundane' });
      const entity = createPlayerCombatEntity(player, breakthrough);
      expect(entity.buffs.find((b) => b.name === 'Body Forging Buff')).toBeUndefined();
    });

    it('evaluates buffStacks through evaluateScaling using the entity variables', () => {
      const buff = makeBuff('Scaled Buff');
      const buffStacks: Scaling = { value: 2, stat: undefined };
      mockEvaluateScaling.mockReturnValue(7);
      mockBreakthroughs.current = {
        bodyForging: [{ name: 'body', combatBuffs: [{ buff, buffStacks }] }],
      };
      const breakthrough: BreakthroughState = {
        previous: {
          bodyForging: {
            name: 'body',
            description: '',
            physicalStats: {},
            socialStats: {},
          },
        },
      };
      const player = makePlayer({ realm: 'meridianOpening' });
      const entity = createPlayerCombatEntity(player, breakthrough);
      const found = entity.buffs.find((b) => b.name === 'Scaled Buff');
      expect(found).toBeDefined();
      expect(found!.stacks).toBe(7);
    });

    // Dynamic buff coverage (follow-up to the review on issue #10246):
    // `dynamicStats` is invoked through `applyBreakthroughDynamicStats` with
    // both entity skeletons as args, and the dynamic combatBuffs land on
    // entity.buffs alongside the static ones.
    it('runs dynamicStats with both skeletons as args (2-step build)', () => {
      mockEvaluateScaling.mockReturnValue(1);
      const dynamicBuff = makeBuff('Dynamic Combat Buff');
      const buffStacks: Scaling = { value: 1, stat: undefined };
      let capturedArgs: unknown;
      mockBreakthroughs.current = {
        coreFormation: [
          {
            name: 'gem core',
            dynamicStats: (args) => {
              capturedArgs = args;
              return {
                physicalStats: {},
                socialStats: {},
                combatBuffs: [{ buff: dynamicBuff, buffStacks }],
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
      const entity = createPlayerCombatEntity(player, breakthrough);
      // Both skeletons must be present in the args dynamicStats received.
      const args = capturedArgs as {
        combatEntity: { entityType?: string };
        craftingEntity: { realm?: string };
      };
      expect(args.combatEntity.entityType).toBe('Player');
      expect(args.craftingEntity.realm).toBe('pillarCreation');
      // The dynamic buff should land on the entity.
      const found = entity.buffs.find((b) => b.name === 'Dynamic Combat Buff');
      expect(found).toBeDefined();
    });

    it('combines static and dynamic combatBuffs from the same breakthrough', () => {
      // The base combatBuffs and the dynamic combatBuffs both get pushed;
      // when they share a name they collapse to a single stacked entry.
      mockEvaluateScaling.mockReturnValue(2);
      const staticBuff = makeBuff('Shared Buff');
      const dynamicBuff = makeBuff('Shared Buff');
      const buffStacks: Scaling = { value: 1, stat: undefined };
      mockBreakthroughs.current = {
        coreFormation: [
          {
            name: 'gem core',
            combatBuffs: [{ buff: staticBuff, buffStacks }],
            dynamicStats: () => ({
              physicalStats: {},
              socialStats: {},
              combatBuffs: [{ buff: dynamicBuff, buffStacks }],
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
      const entity = createPlayerCombatEntity(
        makePlayer({ realm: 'pillarCreation' }),
        breakthrough,
      );
      const matches = entity.buffs.filter((b) => b.name === 'Shared Buff');
      // Both contribute so the entry must exist; without aggregation two
      // entries would slip through and React would log duplicate-key warnings.
      expect(matches.length).toBeGreaterThanOrEqual(1);
      expect(matches[0].stacks).toBeGreaterThanOrEqual(2);
    });

    it('does not invoke dynamicStats for pillarCreation (pillar block handles it)', () => {
      // pillarCreation's dynamicStats returns pillar shard buffs; the direct
      // pillar block inside `buildCombatEntitySkeleton` already applies them.
      // Running dynamicStats for pillarCreation would re-emit the same buffs
      // a second time, so the loop skips it.
      mockEvaluateScaling.mockReturnValue(1);
      const dynamicBuff = makeBuff('Dynamic Pillar Buff');
      const buffStacks: Scaling = { value: 1, stat: undefined };
      mockBreakthroughs.current = {
        pillarCreation: [
          {
            name: 'World Formation',
            dynamicStats: () => ({
              physicalStats: {},
              socialStats: {},
              combatBuffs: [{ buff: dynamicBuff, buffStacks }],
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
      const entity = createPlayerCombatEntity(
        makePlayer({ realm: 'lifeFlourishing' }),
        breakthrough,
      );
      // The buff is NOT pushed from the dynamic path - the direct pillar
      // block (which the mock returns empty for) handles pillar buffs.
      const dynamicEntries = entity.buffs.filter((b) => b.name === 'Dynamic Pillar Buff');
      expect(dynamicEntries).toHaveLength(0);
    });
  });
});

it('scales the full health and barrier pools without scaling attack power', () => {
  vi.mocked(getVitalityMultiplier).mockReturnValueOnce(1);
  const before = createPlayerCombatEntity(makePlayer(), emptyBreakthrough);
  vi.mocked(getVitalityMultiplier).mockReturnValueOnce(5);
  const after = createPlayerCombatEntity(makePlayer(), emptyBreakthrough);
  expect(after.vitalityMultiplier).toBe(5);
  expect(after.stats.maxhp).toBe(before.stats.maxhp * 5);
  expect(after.stats.maxbarrier).toBe(before.stats.maxbarrier * 5);
  expect(after.stats.power).toBe(before.stats.power);
});

it('grants the regalia bonus only with all three pieces equipped', () => {
  mockGetFullItemRef.current = (desc) =>
    typeof desc === 'object' && desc !== null && 'name' in desc
      ? mountainWardensEquipment.find((item) => item.name === desc.name)
      : undefined;
  const complete = makePlayer({
    clothing: { name: "Mountain Warden's Robe" },
    talismans: [{ name: "Mountain Warden's Seal" }],
    artefacts: [{ name: "Mountain Warden's Staff" }],
  });
  const setName = "Mountain Warden's Regalia";
  expect(
    createPlayerCombatEntity(complete, emptyBreakthrough).buffs.filter(
      (buff) => buff.name === setName,
    ),
  ).toHaveLength(1);
  for (const player of [
    { ...complete, clothing: undefined },
    { ...complete, talismans: [] },
    { ...complete, artefacts: [] },
  ]) {
    expect(
      createPlayerCombatEntity(player, emptyBreakthrough).buffs.some(
        (buff) => buff.name === setName,
      ),
    ).toBe(false);
  }
});

it('activates a typed equipment set without a set-specific name check and only once', () => {
  const names = ['Test Robe', 'Test Seal', 'Test Staff'];
  const setBonus: EquipmentSetBonus = {
    name: 'Test Equipment Set',
    requiredItems: names,
    bonuses: [
      { pieces: 1, buff: makeBuff('Test One Piece Bonus') },
      { pieces: 2, buff: makeBuff('Test Two Piece Bonus') },
      {
        pieces: 3,
        buff: { ...makeBuff('Test Set Bonus'), stats: { power: { value: 0.1, stat: 'power' } } },
      },
    ],
  };
  const equipment = mountainWardensEquipment.map((item, index) => ({
    ...item,
    name: names[index],
    setBonus,
  }));
  mockGetFullItemRef.current = (desc) =>
    typeof desc === 'object' && desc !== null && 'name' in desc
      ? equipment.find((item) => item.name === desc.name)
      : undefined;
  const player = makePlayer({
    clothing: { name: names[0] },
    talismans: [{ name: names[1] }, { name: names[1] }],
    artefacts: [{ name: names[2] }],
  });
  const entity = createPlayerCombatEntity(player, emptyBreakthrough);
  expect(entity.buffs.some((buff) => buff.name === 'Test One Piece Bonus')).toBe(true);
  expect(entity.buffs.some((buff) => buff.name === 'Test Two Piece Bonus')).toBe(true);
  const onePiece = createPlayerCombatEntity(
    { ...player, talismans: [], artefacts: [] },
    emptyBreakthrough,
  );
  expect(onePiece.buffs.some((buff) => buff.name === 'Test One Piece Bonus')).toBe(true);
  expect(onePiece.buffs.some((buff) => buff.name === 'Test Two Piece Bonus')).toBe(false);
  expect(onePiece.buffs.some((buff) => buff.name === 'Test Set Bonus')).toBe(false);
  expect(entity.buffs.filter((buff) => buff.name === setBonus.bonuses[2].buff.name)).toHaveLength(
    1,
  );
  expect(
    createPlayerCombatEntity({ ...player, artefacts: [] }, emptyBreakthrough).buffs.some(
      (buff) => buff.name === setBonus.bonuses[2].buff.name,
    ),
  ).toBe(false);
});

it('activates the regalia once with any mix of Pillar Creation and Life Flourishing pieces', () => {
  const variants = [mountainWardensRobeVI, mountainWardensTalismanVI, mountainWardensStaffVI];
  const allItems = [...mountainWardensEquipment, ...variants];
  mockGetFullItemRef.current = (desc) =>
    typeof desc === 'object' && desc !== null && 'name' in desc
      ? allItems.find((item) => item.name === desc.name)
      : undefined;
  for (let combination = 0; combination < 8; combination++) {
    const equipment = mountainWardensEquipment.map((item, index) =>
      combination & (1 << index) ? variants[index] : item,
    );
    const player = makePlayer({
      realm: 'lifeFlourishing',
      clothing: { name: equipment[0].name },
      talismans: [{ name: equipment[1].name }],
      artefacts: [{ name: equipment[2].name }],
    });
    expect(
      createPlayerCombatEntity(player, emptyBreakthrough).buffs.filter(
        (buff) => buff.name === "Mountain Warden's Regalia",
      ),
    ).toHaveLength(1);
  }
});

it('uses per-stat threshold levels and repeat intervals when building player rewards', () => {
  mockEvaluateScaling.mockImplementation((scaling) => scaling.value);
  const original = physicalStatDefinitions.meridians.forging;
  physicalStatDefinitions.meridians.forging = {
    ...original,
    thresholds: { minor: { at: 12, interval: 4 }, major: { at: 14, interval: 7 } },
    base: {
      ...original.base,
      combatMinor: { stat: 'overcritCapBonus', increment: { value: 1, stat: undefined } },
      combat: (tier) => ({ overcritChainGrowth: tier }),
    },
  };
  try {
    const player = makePlayer();
    const breakthrough: BreakthroughState = {
      previous: {},
      bodyForging: {
        forging: {
          count: 1,
          forgedStats: {
            eyes: false,
            meridians: true,
            dantian: false,
            muscles: false,
            digestion: false,
            flesh: false,
          },
        },
      },
    };
    player.physicalStats.meridians = 13;
    const beforeMajor = createPlayerCombatEntity(player, breakthrough);
    expect(beforeMajor.stats.overcritCapBonus).toBe(1);
    expect(beforeMajor.buffs.some((buff) => buff.overcritChainGrowth)).toBe(false);
    player.physicalStats.meridians = 21;
    const after = createPlayerCombatEntity(player, breakthrough);
    expect(after.stats.overcritCapBonus).toBe(3);
    expect(after.buffs.find((buff) => buff.name === original.base.name)?.overcritChainGrowth).toBe(
      2,
    );
  } finally {
    physicalStatDefinitions.meridians.forging = original;
  }
});
