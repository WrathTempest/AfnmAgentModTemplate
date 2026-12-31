import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { PlayerEntity } from '../types/entity';
import type { BreakthroughState } from '../types/breakthrough';
import type { ClothingItem, ArtefactItem, MountItem, CondensationArtItem } from '../types/item';
import type { Destiny } from '../types/destiny';
import type { Buff } from '../types/buff';

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------
vi.mock('./getFullItem', () => ({ getFullItem: vi.fn() }));
vi.mock('./getDestinies', () => ({ getDestinies: vi.fn() }));
vi.mock('./getBackgrounds', () => ({ getBackgrounds: vi.fn(() => []) }));
vi.mock('./getPillarCreationStats', () => ({ getPillarCreationStats: vi.fn() }));

import { getFullItem } from './getFullItem';
import { getDestinies } from './getDestinies';
import { getBackgrounds } from './getBackgrounds';
import { getPillarCreationStats } from './getPillarCreationStats';
import { getCharisma } from './getCharisma';
import { getMaxQiDroplets } from './getMaxQiDroplets';

const mockGetFullItem = vi.mocked(getFullItem);
const mockGetDestinies = vi.mocked(getDestinies);
const mockGetPillarCreationStats = vi.mocked(getPillarCreationStats);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const makePlayer = (overrides: Partial<PlayerEntity> = {}): PlayerEntity =>
  ({
    realm: 'qiCondensation',
    realmProgress: 'Early',
    qi: 0,
    hp: 0,
    qiDroplets: 0,
    imageIndex: 0,
    sex: 'male',
    forename: 'Test',
    surname: 'Player',
    physicalStats: { eyes: 10, meridians: 10, dantian: 10, muscles: 10, digestion: 10, flesh: 10 },
    socialStats: {
      age: 18,
      lifespan: 100,
      charisma: 5,
      battlesense: 10,
      craftskill: 0,
      artefactslots: 0,
      talismanslots: 0,
      condenseEfficiency: 0,
      pillsPerRound: 0,
    },
    affinities: {} as PlayerEntity['affinities'],
    reputation: {},
    stances: [],
    knownTechniques: [],
    destiny: [],
    clothing: undefined,
    talismans: [],
    artefacts: [],
    cauldron: undefined,
    flame: undefined,
    mount: undefined,
    craftingLoadout: [],
    ...overrides,
  }) as PlayerEntity;

const makeBreakthrough = (art?: { name: string } | null, vessel?: string): BreakthroughState => ({
  previous: {},
  qiCondensation: {
    art: art ?? undefined,
    vessel,
  },
});

const baseItemFields = {
  description: 'test',
  icon: 'test.png',
  stacks: 1,
  rarity: 'mundane' as const,
  realm: 'any' as const,
};

const makeClothing = (charisma: number, enchantmentCharisma?: number): ClothingItem =>
  ({
    ...baseItemFields,
    name: 'test_clothing',
    kind: 'clothing',
    charisma,
    stats: {},
    enchantment:
      enchantmentCharisma !== undefined
        ? { itemKind: 'clothing', charisma: enchantmentCharisma }
        : undefined,
  }) as unknown as ClothingItem;

const makeArtefact = (charisma?: number, enchantmentCharisma?: number): ArtefactItem =>
  ({
    ...baseItemFields,
    name: 'test_artefact',
    kind: 'artefact',
    charisma,
    techniques: [],
    enchantment:
      enchantmentCharisma !== undefined
        ? { itemKind: 'artefact', charisma: enchantmentCharisma }
        : undefined,
  }) as unknown as ArtefactItem;

const makeMount = (charisma?: number, enchantmentCharisma?: number): MountItem =>
  ({
    ...baseItemFields,
    name: 'test_mount',
    kind: 'mount',
    speed: 100,
    charisma,
    enchantment:
      enchantmentCharisma !== undefined
        ? { itemKind: 'mount', charisma: enchantmentCharisma }
        : undefined,
  }) as unknown as MountItem;

const makeArt = (
  producedDroplets: number,
  maxDroplets: number,
  enchantment?: Partial<{ producedDroplets: number; maxDroplets: number; charisma: number }>,
): CondensationArtItem =>
  ({
    ...baseItemFields,
    name: 'test_art',
    kind: 'condensation_art',
    condenseCost: 0.1,
    producedDroplets,
    maxDroplets,
    statChange: {},
    patternBg: '',
    patternOpacity: 1,
    enchantment: enchantment ? { itemKind: 'condensation_art', ...enchantment } : undefined,
  }) as unknown as CondensationArtItem;

// ---------------------------------------------------------------------------
// getCharisma
// ---------------------------------------------------------------------------

describe('getCharisma', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mockGetDestinies.mockReturnValue([]);
  });

  it('returns base socialStats.charisma when no other sources', () => {
    const player = makePlayer({ socialStats: { ...makePlayer().socialStats, charisma: 7 } });
    const bt = makeBreakthrough();
    expect(getCharisma(player, bt)).toBe(7);
  });

  it('adds charisma from monthBuffs', () => {
    const player = makePlayer({
      monthBuffs: [
        { name: 'buff1', charisma: 3 } as Buff,
        { name: 'buff2', charisma: 2 } as Buff,
        { name: 'buff3' } as Buff, // no charisma
      ],
    });
    const bt = makeBreakthrough();
    // 5 (base) + 3 + 2 = 10
    expect(getCharisma(player, bt)).toBe(10);
  });

  it('adds charisma from clothing', () => {
    const clothing = makeClothing(4);
    const player = makePlayer({
      clothing: { name: 'c' } as PlayerEntity['clothing'],
    });
    mockGetFullItem.mockReturnValue(clothing);
    const bt = makeBreakthrough();
    expect(getCharisma(player, bt)).toBe(9); // 5 + 4
  });

  it('adds charisma from clothing enchantment', () => {
    const clothing = makeClothing(2, 3);
    const player = makePlayer({
      clothing: { name: 'c' } as PlayerEntity['clothing'],
    });
    mockGetFullItem.mockReturnValue(clothing);
    const bt = makeBreakthrough();
    expect(getCharisma(player, bt)).toBe(10); // 5 + 2 + 3
  });

  it('ignores clothing enchantment charisma when not present', () => {
    const clothing = makeClothing(3, undefined);
    const player = makePlayer({
      clothing: { name: 'c' } as PlayerEntity['clothing'],
    });
    mockGetFullItem.mockReturnValue(clothing);
    const bt = makeBreakthrough();
    expect(getCharisma(player, bt)).toBe(8); // 5 + 3
  });

  it('adds charisma from artefacts', () => {
    const artefact1 = makeArtefact(5);
    const artefact2 = makeArtefact(undefined, 2);
    const player = makePlayer({
      artefacts: [
        { name: 'a1' } as PlayerEntity['artefacts'][0],
        { name: 'a2' } as PlayerEntity['artefacts'][0],
      ],
    });
    mockGetFullItem.mockReturnValueOnce(artefact1).mockReturnValueOnce(artefact2);
    const bt = makeBreakthrough();
    expect(getCharisma(player, bt)).toBe(12); // 5 + 5 + 2
  });

  it('skips null artefact slots', () => {
    const player = makePlayer({ artefacts: [null as unknown as PlayerEntity['artefacts'][0]] });
    const bt = makeBreakthrough();
    expect(getCharisma(player, bt)).toBe(5);
    expect(mockGetFullItem).not.toHaveBeenCalled();
  });

  it('adds charisma from mount', () => {
    const mount = makeMount(6);
    const player = makePlayer({ mount: { name: 'm' } as PlayerEntity['mount'] });
    mockGetFullItem.mockReturnValue(mount);
    const bt = makeBreakthrough();
    expect(getCharisma(player, bt)).toBe(11); // 5 + 6
  });

  it('adds charisma from mount enchantment', () => {
    const mount = makeMount(1, 4);
    const player = makePlayer({ mount: { name: 'm' } as PlayerEntity['mount'] });
    mockGetFullItem.mockReturnValue(mount);
    const bt = makeBreakthrough();
    expect(getCharisma(player, bt)).toBe(10); // 5 + 1 + 4
  });

  it('adds charisma from condensation art enchantment', () => {
    const art = makeArt(1, 10, { charisma: 7 });
    // art ItemDesc must have enchantment for the branch to fire
    const bt: BreakthroughState = {
      previous: {},
      qiCondensation: {
        art: {
          name: 'test_art',
          enchantment: { kind: 'enchantment', rarity: 'mundane' },
        },
        vessel: 'vessel',
      },
    };
    mockGetFullItem.mockReturnValue(art);
    expect(getCharisma(makePlayer(), bt)).toBe(12); // 5 + 7
  });

  it('ignores condensation art enchantment when art ItemDesc has no enchantment', () => {
    const art = makeArt(1, 10);
    const bt = makeBreakthrough({ name: 'test_art' });
    mockGetFullItem.mockReturnValue(art);
    expect(getCharisma(makePlayer(), bt)).toBe(5);
  });

  it('adds charisma from destinies', () => {
    const destA = { charisma: 3 } as Destiny;
    const destB = { charisma: 4 } as Destiny;
    mockGetDestinies.mockReturnValue([destA, destB]);
    const player = makePlayer({ destiny: ['destA', 'destB'] });
    const bt = makeBreakthrough();
    expect(getCharisma(player, bt)).toBe(12); // 5 + 3 + 4
  });

  it('ignores destinies without charisma', () => {
    const dest = {} as Destiny;
    mockGetDestinies.mockReturnValue([dest]);
    const player = makePlayer({ destiny: ['dest'] });
    const bt = makeBreakthrough();
    expect(getCharisma(player, bt)).toBe(5);
  });

  it.each([1, 1.15])('applies the final charisma multiplier %s to all sources', (multiplier) => {
    const clothing = makeClothing(2, 1);
    const artefact = makeArtefact(1, 1);
    const mount = makeMount(1, 1);
    const dest: Destiny = {
      name: 'Test charisma destiny',
      description: '',
      charisma: 2,
    };
    mockGetDestinies.mockReturnValue([dest]);
    vi.mocked(getBackgrounds).mockReturnValue([
      { name: 'Troubadour', description: '', charismaMultiplier: multiplier },
    ]);
    mockGetFullItem
      .mockReturnValueOnce(clothing) // clothing
      .mockReturnValueOnce(artefact) // artefact
      .mockReturnValueOnce(mount); // mount

    const player = makePlayer({
      socialStats: { ...makePlayer().socialStats, charisma: 10 },
      monthBuffs: [{ name: 'b', charisma: 1 } as Buff],
      clothing: { name: 'c' } as PlayerEntity['clothing'],
      artefacts: [{ name: 'a' } as PlayerEntity['artefacts'][0]],
      mount: { name: 'm' } as PlayerEntity['mount'],
      destiny: ['dest'],
    });
    const bt = makeBreakthrough();
    // 10 + 1 + 2+1 + 1+1 + 1+1 + 2 = 20
    expect(getCharisma(player, bt)).toBeCloseTo(20 * multiplier);
  });
});

// ---------------------------------------------------------------------------
// getMaxQiDroplets
// ---------------------------------------------------------------------------

describe('getMaxQiDroplets', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const defaultPillarStats = {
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

  it('returns 0 when no vessel', () => {
    const bt = makeBreakthrough(null, undefined);
    expect(getMaxQiDroplets(makePlayer(), bt)).toBe(0);
  });

  it('returns 0 when no art but vessel present', () => {
    const bt: BreakthroughState = {
      previous: {},
      qiCondensation: { art: undefined, vessel: 'vessel' },
    };
    expect(getMaxQiDroplets(makePlayer(), bt)).toBe(0);
  });

  it('returns art.maxDroplets when no enchantment, pre-pillar realm', () => {
    const art = makeArt(2, 15);
    const bt: BreakthroughState = {
      previous: {},
      qiCondensation: { art: { name: 'test_art' }, vessel: 'vessel' },
    };
    mockGetFullItem.mockReturnValue(art);
    const player = makePlayer({ realm: 'qiCondensation' });
    expect(getMaxQiDroplets(player, bt)).toBe(15);
    expect(mockGetPillarCreationStats).not.toHaveBeenCalled();
  });

  it('adds enchantment.maxDroplets to art base', () => {
    const art = makeArt(2, 15, { maxDroplets: 5 });
    const bt: BreakthroughState = {
      previous: {},
      qiCondensation: { art: { name: 'test_art' }, vessel: 'vessel' },
    };
    mockGetFullItem.mockReturnValue(art);
    const player = makePlayer({ realm: 'qiCondensation' });
    expect(getMaxQiDroplets(player, bt)).toBe(20); // 15 + 5
  });

  it('adds pillarCreationStats.maxDroplets for post-pillarCreation realm', () => {
    const art = makeArt(2, 10);
    const bt: BreakthroughState = {
      previous: {},
      qiCondensation: { art: { name: 'test_art' }, vessel: 'vessel' },
    };
    mockGetFullItem.mockReturnValue(art);
    mockGetPillarCreationStats.mockReturnValue({ ...defaultPillarStats, maxDroplets: 8 });
    const player = makePlayer({ realm: 'soulAscension' });
    expect(getMaxQiDroplets(player, bt)).toBe(18); // 10 + 8
  });

  it('does not add pillarCreationStats for pillarCreation realm itself', () => {
    const art = makeArt(2, 10);
    const bt: BreakthroughState = {
      previous: {},
      qiCondensation: { art: { name: 'test_art' }, vessel: 'vessel' },
    };
    mockGetFullItem.mockReturnValue(art);
    const player = makePlayer({ realm: 'pillarCreation' });
    expect(getMaxQiDroplets(player, bt)).toBe(10);
    expect(mockGetPillarCreationStats).not.toHaveBeenCalled();
  });

  it('handles enchantment without maxDroplets field', () => {
    const art = makeArt(2, 10, { charisma: 3 }); // enchantment but no maxDroplets
    const bt: BreakthroughState = {
      previous: {},
      qiCondensation: { art: { name: 'test_art' }, vessel: 'vessel' },
    };
    mockGetFullItem.mockReturnValue(art);
    const player = makePlayer({ realm: 'qiCondensation' });
    expect(getMaxQiDroplets(player, bt)).toBe(10);
  });

  it('handles pillarStats.maxDroplets being undefined', () => {
    const art = makeArt(2, 10);
    const bt: BreakthroughState = {
      previous: {},
      qiCondensation: { art: { name: 'test_art' }, vessel: 'vessel' },
    };
    mockGetFullItem.mockReturnValue(art);
    mockGetPillarCreationStats.mockReturnValue({
      ...defaultPillarStats,
      maxDroplets: undefined as unknown as number,
    });
    const player = makePlayer({ realm: 'soulAscension' });
    expect(getMaxQiDroplets(player, bt)).toBe(10); // pillar undefined → no add
  });
});
