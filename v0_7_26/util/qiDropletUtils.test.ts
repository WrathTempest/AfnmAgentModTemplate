import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { PlayerEntity } from '../types/entity';
import type { BreakthroughState } from '../types/breakthrough';
import type { CauldronItem, ClothingItem } from '../types/item';

// ---------------------------------------------------------------------------
// Mock getFullItem and getPillarCreationStats so tests don't need game data
// ---------------------------------------------------------------------------
vi.mock('./getFullItem', () => ({ getFullItem: vi.fn() }));
vi.mock('./getPillarCreationStats', () => ({ getPillarCreationStats: vi.fn() }));

import { getFullItem } from './getFullItem';
import { getPillarCreationStats } from './getPillarCreationStats';
import { getMaxQiDroplets } from './getMaxQiDroplets';
import {
  getBonusRestoredDroplets,
  getCraftingBonusRestoredDroplets,
} from './getBonusRestoredDroplets';
import { getQiCondenseMultiplier } from './getQiCondenseMultiplier';
import { getExplorationBonus, getExplorationAmount } from './getExplorationBonus';

const mockGetFullItem = vi.mocked(getFullItem);
const mockGetPillarStats = vi.mocked(getPillarCreationStats);

// ---------------------------------------------------------------------------
// Minimal fixtures
// ---------------------------------------------------------------------------

const makePlayer = (overrides: Partial<PlayerEntity> = {}): PlayerEntity =>
  ({
    realm: 'qiCondensation',
    realmProgress: 'Early',
    physicalStats: { eyes: 10, meridians: 10, dantian: 10, muscles: 10, digestion: 10, flesh: 10 },
    socialStats: {
      age: 18,
      lifespan: 100,
      charisma: 10,
      battlesense: 10,
      pillsPerRound: 1,
      condenseEfficiency: 0,
    },
    mount: undefined,
    clothing: undefined,
    ...overrides,
  }) as unknown as PlayerEntity;

const makeBreakthrough = (overrides: Partial<BreakthroughState> = {}): BreakthroughState =>
  ({
    previous: {},
    ...overrides,
  }) as BreakthroughState;

beforeEach(() => {
  vi.resetAllMocks();
});

// ---------------------------------------------------------------------------
// getMaxQiDroplets
// ---------------------------------------------------------------------------

describe('getMaxQiDroplets', () => {
  it('returns 0 when no vessel equipped', () => {
    const bt = makeBreakthrough({ qiCondensation: undefined });
    expect(getMaxQiDroplets(makePlayer(), bt)).toBe(0);
  });

  it('returns 0 when vessel exists but no art', () => {
    const bt = makeBreakthrough({ qiCondensation: { vessel: 'vessel' } });
    expect(getMaxQiDroplets(makePlayer(), bt)).toBe(0);
  });

  it('returns art maxDroplets when art has no enchantment', () => {
    const bt = makeBreakthrough({
      qiCondensation: { vessel: 'vessel', art: { name: 'TestArt' } },
    });
    mockGetFullItem.mockReturnValue({
      kind: 'condensation_art',
      maxDroplets: 10,
      producedDroplets: 2,
    } as any);
    expect(getMaxQiDroplets(makePlayer({ realm: 'qiCondensation' }), bt)).toBe(10);
  });

  it('adds enchantment maxDroplets on top of art value', () => {
    const bt = makeBreakthrough({
      qiCondensation: { vessel: 'vessel', art: { name: 'TestArt' } },
    });
    mockGetFullItem.mockReturnValue({
      kind: 'condensation_art',
      maxDroplets: 10,
      producedDroplets: 2,
      enchantment: { itemKind: 'condensation_art', maxDroplets: 4 },
    } as any);
    expect(getMaxQiDroplets(makePlayer({ realm: 'qiCondensation' }), bt)).toBe(14);
  });

  it('adds pillarCreation bonus for realms beyond pillarCreation', () => {
    const bt = makeBreakthrough({
      qiCondensation: { vessel: 'vessel', art: { name: 'TestArt' } },
    });
    mockGetFullItem.mockReturnValue({
      kind: 'condensation_art',
      maxDroplets: 10,
      producedDroplets: 2,
    } as any);
    mockGetPillarStats.mockReturnValue({ maxDroplets: 7 } as any);
    expect(getMaxQiDroplets(makePlayer({ realm: 'lifeFlourishing' }), bt)).toBe(17);
  });

  it('does not add pillar bonus for pillarCreation realm itself', () => {
    const bt = makeBreakthrough({
      qiCondensation: { vessel: 'vessel', art: { name: 'TestArt' } },
    });
    mockGetFullItem.mockReturnValue({
      kind: 'condensation_art',
      maxDroplets: 10,
      producedDroplets: 2,
    } as any);
    expect(getMaxQiDroplets(makePlayer({ realm: 'pillarCreation' }), bt)).toBe(10);
    expect(mockGetPillarStats).not.toHaveBeenCalled();
  });

  it('adds max droplets granted by equipped items', () => {
    const clothing: ClothingItem = {
      kind: 'clothing',
      name: 'Droplet Robe',
      description: 'Test robe.',
      icon: '',
      stacks: 1,
      rarity: 'mundane',
      realm: 'qiCondensation',
      charisma: 0,
      stats: {},
      maxDroplets: 3,
    };
    mockGetFullItem.mockReturnValue(clothing);
    const bt = makeBreakthrough({ qiCondensation: { vessel: 'vessel' } });

    expect(getMaxQiDroplets(makePlayer({ clothing: { name: clothing.name } }), bt)).toBe(3);
  });
});

describe('getCraftingBonusRestoredDroplets', () => {
  it('adds cauldron regeneration to crafting but not combat restoration', () => {
    const cauldron: CauldronItem = {
      kind: 'cauldron',
      name: 'Restoring Cauldron',
      description: 'Test cauldron.',
      icon: '',
      stacks: 1,
      rarity: 'mundane',
      realm: 'qiCondensation',
      stats: {},
      dropletRegen: 1,
    };
    mockGetFullItem.mockReturnValue(cauldron);
    const bt = makeBreakthrough({ qiCondensation: { vessel: 'vessel' } });

    const player = makePlayer({ cauldron: { name: cauldron.name } });
    expect(getBonusRestoredDroplets(player, bt)).toBe(0);
    expect(getCraftingBonusRestoredDroplets(player, bt)).toBe(1);
  });

  it('adds combat gear regeneration to combat but not crafting restoration', () => {
    const clothing: ClothingItem = {
      kind: 'clothing',
      name: 'Restoring Robe',
      description: 'Test robe.',
      icon: '',
      stacks: 1,
      rarity: 'mundane',
      realm: 'qiCondensation',
      charisma: 0,
      stats: {},
      dropletRegen: 1,
    };
    mockGetFullItem.mockReturnValue(clothing);
    const bt = makeBreakthrough({ qiCondensation: { vessel: 'vessel' } });

    const player = makePlayer({ clothing: { name: clothing.name } });
    expect(getBonusRestoredDroplets(player, bt)).toBe(1);
    expect(getCraftingBonusRestoredDroplets(player, bt)).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// getQiCondenseMultiplier
// ---------------------------------------------------------------------------

describe('getQiCondenseMultiplier', () => {
  it('returns 1.0 when condenseEfficiency is 0 and no art', () => {
    const bt = makeBreakthrough({ qiCondensation: undefined });
    expect(getQiCondenseMultiplier(makePlayer(), bt)).toBe(1.0);
  });

  it('returns correct multiplier from condenseEfficiency stat', () => {
    // efficiency=100 → multiplier = 1 + 100/100 = 2.0
    const player = makePlayer({ socialStats: { condenseEfficiency: 100 } as any });
    const bt = makeBreakthrough({ qiCondensation: undefined });
    expect(getQiCondenseMultiplier(player, bt)).toBeCloseTo(2.0);
  });

  it('adds enchantment condenseEfficiency when art has enchantment', () => {
    const bt = makeBreakthrough({
      qiCondensation: { vessel: 'vessel', art: { name: 'TestArt' } },
    });
    mockGetFullItem.mockReturnValue({
      kind: 'condensation_art',
      enchantment: { itemKind: 'condensation_art', condenseEfficiency: 50 },
    } as any);
    // player condenseEfficiency=0, enchantment=50 → multiplier = 1 + 50/100 = 1.5
    expect(getQiCondenseMultiplier(makePlayer(), bt)).toBeCloseTo(1.5);
  });

  it('stacks player efficiency and enchantment efficiency', () => {
    const player = makePlayer({ socialStats: { condenseEfficiency: 50 } as any });
    const bt = makeBreakthrough({
      qiCondensation: { vessel: 'vessel', art: { name: 'TestArt' } },
    });
    mockGetFullItem.mockReturnValue({
      kind: 'condensation_art',
      enchantment: { itemKind: 'condensation_art', condenseEfficiency: 50 },
    } as any);
    // total efficiency = 100 → multiplier = 2.0
    expect(getQiCondenseMultiplier(player, bt)).toBeCloseTo(2.0);
  });

  it('ignores art enchantment when condenseEfficiency is not set', () => {
    const bt = makeBreakthrough({
      qiCondensation: { vessel: 'vessel', art: { name: 'TestArt' } },
    });
    mockGetFullItem.mockReturnValue({
      kind: 'condensation_art',
      enchantment: { itemKind: 'condensation_art' },
    } as any);
    expect(getQiCondenseMultiplier(makePlayer(), bt)).toBeCloseTo(1.0);
  });
});

// ---------------------------------------------------------------------------
// getExplorationBonus / getExplorationAmount
// ---------------------------------------------------------------------------

describe('getExplorationBonus', () => {
  it('returns 0 when player has no mount', () => {
    expect(getExplorationBonus(makePlayer({ mount: undefined }))).toBe(0);
  });

  it('returns mount explorationBonus when no enchantment', () => {
    const player = makePlayer({ mount: { name: 'Swift' } as any });
    mockGetFullItem.mockReturnValue({ kind: 'mount', explorationBonus: 2 } as any);
    expect(getExplorationBonus(player)).toBe(2);
  });

  it('adds enchantment explorationBonus on top of mount value', () => {
    const player = makePlayer({ mount: { name: 'Swift' } as any });
    mockGetFullItem.mockReturnValue({
      kind: 'mount',
      explorationBonus: 2,
      enchantment: { explorationBonus: 1 },
    } as any);
    expect(getExplorationBonus(player)).toBe(3);
  });

  it('returns 0 when mount has no explorationBonus property', () => {
    const player = makePlayer({ mount: { name: 'Slow' } as any });
    mockGetFullItem.mockReturnValue({ kind: 'mount' } as any);
    expect(getExplorationBonus(player)).toBe(0);
  });

  it('does not add enchantment bonus when enchantment has no explorationBonus', () => {
    const player = makePlayer({ mount: { name: 'Swift' } as any });
    mockGetFullItem.mockReturnValue({
      kind: 'mount',
      explorationBonus: 1,
      enchantment: {},
    } as any);
    expect(getExplorationBonus(player)).toBe(1);
  });
});

describe('getExplorationAmount', () => {
  it('returns 1 when player has no mount', () => {
    expect(getExplorationAmount(makePlayer({ mount: undefined }))).toBe(1);
  });

  it('returns 1 + bonus when mount has explorationBonus', () => {
    const player = makePlayer({ mount: { name: 'Swift' } as any });
    mockGetFullItem.mockReturnValue({ kind: 'mount', explorationBonus: 3 } as any);
    expect(getExplorationAmount(player)).toBe(4);
  });
});
