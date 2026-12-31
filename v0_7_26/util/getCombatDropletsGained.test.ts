import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { CondensationArtEnchantment, CondensationArtItem } from '../types/item';
import type { PlayerEntity } from '../types/entity';
import type { BreakthroughState } from '../types/breakthrough';

// Mock getFullItem and getPillarCreationStats so the bonus helper does not
// need real game data.
vi.mock('./getFullItem', () => ({ getFullItem: vi.fn() }));
vi.mock('./getPillarCreationStats', () => ({ getPillarCreationStats: vi.fn() }));

import { getFullItem } from './getFullItem';
import { getPillarCreationStats } from './getPillarCreationStats';
import { getCombatDropletsSpent, getCombatDropletsGained } from './getCombatDropletsGained';

const mockGetFullItem = vi.mocked(getFullItem);
const mockGetPillarStats = vi.mocked(getPillarCreationStats);

const makeCondensationArt = (restoredDroplets: number): CondensationArtItem => {
  const enchantment: CondensationArtEnchantment = {
    kind: 'test',
    realm: 'qiCondensation',
    rarity: 'mundane',
    itemKind: 'condensation_art',
    name: 'Test Enchantment',
    restoredDroplets,
  };
  return {
    kind: 'condensation_art',
    name: 'Test Art',
    description: '',
    icon: '',
    stacks: 1,
    rarity: 'mundane',
    realm: 'qiCondensation',
    hideRealmTier: true,
    artName: 'Test Art',
    patternBg: '',
    patternOpacity: 0,
    maxDroplets: 0,
    statChange: {},
    enchantment,
  };
};

const emptyPillarStats: ReturnType<typeof getPillarCreationStats> = {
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

const makePlayer = (overrides: Partial<PlayerEntity> = {}): PlayerEntity =>
  ({
    realm: 'lifeFlourishing',
    realmProgress: 'Late',
    physicalStats: { eyes: 10, meridians: 10, dantian: 10, muscles: 10, digestion: 10, flesh: 10 },
    socialStats: {
      age: 18,
      lifespan: 100,
      charisma: 10,
      battlesense: 10,
      pillsPerRound: 1,
      condenseEfficiency: 0,
    },
    clothing: undefined,
    talismans: [],
    artefacts: [],
    ...overrides,
  }) as unknown as PlayerEntity;

const makeBreakthrough = (overrides: Partial<BreakthroughState> = {}): BreakthroughState =>
  ({
    previous: {},
    qiCondensation: undefined,
    ...overrides,
  }) as unknown as BreakthroughState;

beforeEach(() => {
  vi.clearAllMocks();
});

describe('getCombatDropletsSpent', () => {
  it('returns the droplet delta for a normal player combat', () => {
    expect(
      getCombatDropletsSpent({
        playerPreCombatDroplets: 9,
        entityPostCombatDroplets: 4,
        isLifeformCombat: false,
      }),
    ).toBe(5);
  });

  it('clamps the result to 0 when the entity somehow gained droplets', () => {
    expect(
      getCombatDropletsSpent({
        playerPreCombatDroplets: 3,
        entityPostCombatDroplets: 9,
        isLifeformCombat: false,
      }),
    ).toBe(0);
  });

  it('returns 0 for a lifeform (incursion) combat: the player did not fight', () => {
    // Repro for issue #6474: pre-combat pool 42, figment ends at 0, the
    // naive player minus entity formula would say 42 spent even though the
    // player was absent from the fight.
    expect(
      getCombatDropletsSpent({
        playerPreCombatDroplets: 42,
        entityPostCombatDroplets: 0,
        isLifeformCombat: true,
      }),
    ).toBe(0);
  });

  it('includes HP-paid droplets in the spent total so Eternal Immolation can regenerate them', () => {
    expect(
      getCombatDropletsSpent({
        playerPreCombatDroplets: 9,
        entityPostCombatDroplets: 0,
        isLifeformCombat: false,
        excessHpDropletsSpent: 3,
      }),
    ).toBe(12);
  });
});

describe('getCombatDropletsGained', () => {
  const baseArgs = () => ({
    player: makePlayer(),
    breakthrough: makeBreakthrough(),
    playerPreCombatDroplets: 9,
    entityPostCombatDroplets: 0,
    maxDroplets: 9,
    isLifeformCombat: false,
    isTrainingMode: false,
  });

  it('returns 0 when nothing was spent', () => {
    expect(
      getCombatDropletsGained({
        ...baseArgs(),
        playerPreCombatDroplets: 3,
        entityPostCombatDroplets: 3,
      }),
    ).toBe(0);
  });

  it('returns half (rounded up) of the spent droplets in normal combat', () => {
    // 9 spent, 5 (Math.ceil(9/2)) plus 0 bonus, min(5, 9) is 5
    expect(getCombatDropletsGained(baseArgs())).toBe(5);
  });

  it('caps the result at the amount actually spent', () => {
    // With no bonus, Math.ceil(8/2) is 4, less than 8, so 4 is returned.
    expect(
      getCombatDropletsGained({
        ...baseArgs(),
        playerPreCombatDroplets: 8,
        entityPostCombatDroplets: 0,
      }),
    ).toBe(4);
  });

  it('returns every spent droplet back in training mode', () => {
    expect(
      getCombatDropletsGained({
        ...baseArgs(),
        playerPreCombatDroplets: 9,
        entityPostCombatDroplets: 0,
        isTrainingMode: true,
      }),
    ).toBe(9);
  });

  it('returns 0 for a lifeform incursion: the player was not in combat', () => {
    // Repro for issue #6474: the player had 42 droplets, the figment ends at
    // 0, and the VictoryDialog used to award 21 droplets for a fight the
    // player was not present in.
    expect(
      getCombatDropletsGained({
        ...baseArgs(),
        playerPreCombatDroplets: 42,
        entityPostCombatDroplets: 0,
        isLifeformCombat: true,
      }),
    ).toBe(0);
  });

  it('regenerates HP-paid droplets created mid-fight via Eternal Immolation', () => {
    expect(
      getCombatDropletsGained({
        ...baseArgs(),
        playerPreCombatDroplets: 9,
        entityPostCombatDroplets: 0,
        excessHpDropletsSpent: 3,
      }),
    ).toBe(6);
  });

  it('does not restore HP-paid droplets over the pre-combat pool (issue #10836)', () => {
    expect(
      getCombatDropletsGained({
        ...baseArgs(),
        playerPreCombatDroplets: 15,
        entityPostCombatDroplets: 15,
        maxDroplets: 15,
        excessHpDropletsSpent: 3,
      }),
    ).toBe(0);
  });

  it('does not regenerate more than the total droplets spent when a bonus is available', () => {
    mockGetFullItem.mockReturnValue(makeCondensationArt(2));
    mockGetPillarStats.mockReturnValue(emptyPillarStats);
    expect(
      getCombatDropletsGained({
        ...baseArgs(),
        breakthrough: makeBreakthrough({
          qiCondensation: { vessel: 'vessel', art: { name: 'TestArt' } },
        }),
        playerPreCombatDroplets: 12,
        entityPostCombatDroplets: 11,
        maxDroplets: 15,
        excessHpDropletsSpent: 1,
      }),
    ).toBe(2);
  });

  it('caps bonus regeneration at the amount spent even when the pool has room', () => {
    mockGetFullItem.mockReturnValue(makeCondensationArt(4));
    mockGetPillarStats.mockReturnValue(emptyPillarStats);
    expect(
      getCombatDropletsGained({
        ...baseArgs(),
        breakthrough: makeBreakthrough({
          qiCondensation: { vessel: 'vessel', art: { name: 'TestArt' } },
        }),
        playerPreCombatDroplets: 3,
        entityPostCombatDroplets: 0,
        maxDroplets: 30,
      }),
    ).toBe(3);
  });

  it('caps the bonus regen at the max pool headroom so a full pool is not exceeded', () => {
    mockGetFullItem.mockReturnValue(makeCondensationArt(2));
    mockGetPillarStats.mockReturnValue(emptyPillarStats);
    expect(
      getCombatDropletsGained({
        ...baseArgs(),
        breakthrough: makeBreakthrough({
          qiCondensation: { vessel: 'vessel', art: { name: 'TestArt' } },
        }),
        playerPreCombatDroplets: 15,
        entityPostCombatDroplets: 14,
        maxDroplets: 15,
        excessHpDropletsSpent: 0,
      }),
    ).toBe(1);
  });
});
