import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getCharacterVisuals } from './getCharacterVisuals';
import { getAllowedSlotItems, getAllowedSlotItemNames } from './getAllowedSlotItems';
import { getLifeformTechniques } from './getLifeformTechniques';
import type { Character } from '../types/character';
import type { Realm } from '../types/realm';
import type { Breakthrough } from '../types/breakthrough';

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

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

vi.mock('../data/life/forms/forms', () => ({
  lifeformMap: {},
  lifeforms: [],
}));

vi.mock('../data/life/essence/essences', () => ({
  essences: [],
}));

import { breakthroughMap } from '../data/breakthroughs/breakthroughs';
import { lifeformMap } from '../data/life/forms/forms';
import { essences } from '../data/life/essence/essences';

// Helper to reset mocked maps
const resetBreakthroughMap = (
  realm: Realm,
  overrides: Pick<Breakthrough, 'allowedSlotItems'>[],
) => {
  breakthroughMap[realm] = overrides.map((override) => ({
    name: 'Test Breakthrough',
    description: '',
    physicalStats: {},
    socialStats: {},
    requirements: [],
    totalRequirements: 0,
    getNumDone: () => 0,
    ...override,
  }));
};
const setLifeformMap = (map: Record<string, object>) => {
  Object.keys(lifeformMap).forEach((k) => delete lifeformMap[k]);
  Object.assign(lifeformMap, map);
};
const setEssences = (arr: object[]) => {
  (essences as object[]).length = 0;
  arr.forEach((e) => (essences as object[]).push(e));
};

// ---------------------------------------------------------------------------
// Minimal character stub
// ---------------------------------------------------------------------------
const makeCharacter = (overrides: Partial<Character> = {}): Character => ({
  name: 'TestChar',
  gender: 'neutral',
  allegiance: undefined,
  condition: '1',
  definitions: [],
  portrait: 'base-portrait.png',
  image: 'base-image.png',
  supportImage: { image: 'support.png', scale: 1 },
  ...overrides,
});

// ---------------------------------------------------------------------------
// getCharacterVisuals
// ---------------------------------------------------------------------------

describe('getCharacterVisuals', () => {
  it('returns base image/portrait when imageOverride is undefined', () => {
    const char = makeCharacter();
    const result = getCharacterVisuals(char, {});
    expect(result.image).toBe('base-image.png');
    expect(result.portrait).toBe('base-portrait.png');
    expect(result.supportImage).toEqual({ image: 'support.png', scale: 1 });
  });

  it('returns base image/portrait when imageOverride is empty', () => {
    const char = makeCharacter({ imageOverride: [] });
    const result = getCharacterVisuals(char, {});
    expect(result.image).toBe('base-image.png');
  });

  it('returns base image/portrait when no override condition matches', () => {
    const char = makeCharacter({
      imageOverride: [{ image: 'override1.png', portrait: 'portrait1.png', condition: '0' }],
    });
    const result = getCharacterVisuals(char, {});
    expect(result.image).toBe('base-image.png');
  });

  it('returns override when condition matches', () => {
    const char = makeCharacter({
      imageOverride: [{ image: 'override1.png', portrait: 'portrait1.png', condition: '1' }],
    });
    const result = getCharacterVisuals(char, {});
    expect(result.image).toBe('override1.png');
    expect(result.portrait).toBe('portrait1.png');
  });

  it('uses flag-based condition expressions', () => {
    const char = makeCharacter({
      imageOverride: [{ image: 'flagged.png', portrait: 'fp.png', condition: 'myFlag == 1' }],
    });
    expect(getCharacterVisuals(char, { myFlag: 0 }).image).toBe('base-image.png');
    expect(getCharacterVisuals(char, { myFlag: 1 }).image).toBe('flagged.png');
  });

  it('iterates from the end and returns the LAST matching override', () => {
    // Both conditions match — should return the last one found (highest index)
    const char = makeCharacter({
      imageOverride: [
        { image: 'first.png', portrait: 'p1.png', condition: '1' },
        { image: 'second.png', portrait: 'p2.png', condition: '1' },
        { image: 'third.png', portrait: 'p3.png', condition: '0' },
      ],
    });
    const result = getCharacterVisuals(char, {});
    expect(result.image).toBe('second.png');
  });

  it('propagates optional image fields from override', () => {
    const char = makeCharacter({
      imageOverride: [
        {
          image: 'ov.png',
          portrait: 'op.png',
          condition: '1',
          supportImage: { image: 'ov-support.png', scale: 2 },
        },
      ],
    });
    const result = getCharacterVisuals(char, {});
    expect(result.supportImage).toEqual({ image: 'ov-support.png', scale: 2 });
  });
});

// ---------------------------------------------------------------------------
// getAllowedSlotItems
// ---------------------------------------------------------------------------

describe('getAllowedSlotItems', () => {
  beforeEach(() => {
    // Reset all realms to empty arrays
    (
      [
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
      ] as Realm[]
    ).forEach((r) => resetBreakthroughMap(r, []));
  });

  it('returns empty result when no breakthroughs have allowedSlotItems', () => {
    resetBreakthroughMap('mundane', [{ allowedSlotItems: undefined }]);
    const result = getAllowedSlotItems('mundane');
    expect(result).toEqual({});
  });

  it('collects awakeningPill items from a single breakthrough', () => {
    resetBreakthroughMap('mundane', [{ allowedSlotItems: { awakeningPill: ['PillA', 'PillB'] } }]);
    const result = getAllowedSlotItems('mundane');
    expect(result.awakeningPill).toEqual(['PillA', 'PillB']);
  });

  it('deduplicates when multiple breakthroughs list the same pill', () => {
    resetBreakthroughMap('bodyForging', [
      { allowedSlotItems: { awakeningPill: ['PillA', 'PillB'] } },
      { allowedSlotItems: { awakeningPill: ['PillB', 'PillC'] } },
    ]);
    const result = getAllowedSlotItems('bodyForging');
    expect(result.awakeningPill).toEqual(['PillA', 'PillB', 'PillC']);
  });

  it('aggregates vessel items', () => {
    resetBreakthroughMap('qiCondensation', [
      { allowedSlotItems: { vessel: ['VesselA'] } },
      { allowedSlotItems: { vessel: ['VesselB'] } },
    ]);
    const result = getAllowedSlotItems('qiCondensation');
    expect(result.vessel).toEqual(['VesselA', 'VesselB']);
  });

  it('aggregates meridian items and deduplicates', () => {
    resetBreakthroughMap('meridianOpening', [
      { allowedSlotItems: { minorMeridian: ['MinorA', 'MinorB'] } },
      { allowedSlotItems: { minorMeridian: ['MinorB', 'MinorC'] } },
    ]);
    const result = getAllowedSlotItems('meridianOpening');
    expect(result.minorMeridian).toEqual(['MinorA', 'MinorB', 'MinorC']);
  });
});

describe('getAllowedSlotItemNames', () => {
  beforeEach(() => {
    (['mundane', 'bodyForging'] as Realm[]).forEach((r) => resetBreakthroughMap(r, []));
  });

  it('returns items for a given slot', () => {
    resetBreakthroughMap('bodyForging', [
      { allowedSlotItems: { awakeningPill: ['PillA', 'PillB'] } },
    ]);
    expect(getAllowedSlotItemNames('bodyForging', 'awakeningPill')).toEqual(['PillA', 'PillB']);
  });

  it('returns empty array when slot has no items', () => {
    resetBreakthroughMap('mundane', []);
    expect(getAllowedSlotItemNames('mundane', 'awakeningPill')).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// getLifeformTechniques
// ---------------------------------------------------------------------------

describe('getLifeformTechniques', () => {
  beforeEach(() => {
    setLifeformMap({});
    setEssences([]);
  });

  it('returns empty array when evolution path and essences are empty', () => {
    expect(getLifeformTechniques([], {})).toEqual([]);
  });

  it('returns empty array for unknown form names', () => {
    expect(getLifeformTechniques(['unknownForm'], {})).toEqual([]);
  });

  it('collects techniques from a single known form', () => {
    setLifeformMap({
      wolf: { species: 'wolf', techniques: [{ name: 'Bite' }, { name: 'Howl' }] },
    });
    const result = getLifeformTechniques(['wolf'], {});
    expect(result).toEqual([{ name: 'Bite' }, { name: 'Howl' }]);
  });

  it('deduplicates techniques across evolution path', () => {
    setLifeformMap({
      cub: { species: 'cub', techniques: [{ name: 'Swipe' }] },
      wolf: { species: 'wolf', techniques: [{ name: 'Swipe' }, { name: 'Howl' }] },
    });
    const result = getLifeformTechniques(['cub', 'wolf'], {});
    expect(result.map((t) => t.name)).toEqual(['Swipe', 'Howl']);
  });

  it('collects techniques from all forms in evolution order', () => {
    setLifeformMap({
      cub: { species: 'cub', techniques: [{ name: 'TechA' }] },
      wolf: { species: 'wolf', techniques: [{ name: 'TechB' }] },
    });
    const result = getLifeformTechniques(['cub', 'wolf'], {});
    expect(result.map((t) => t.name)).toEqual(['TechA', 'TechB']);
  });

  it('collects techniques from equipped essences', () => {
    setEssences([
      {
        name: 'growthEssence',
        kind: 'life_essence',
        thresholds: [{ level: 1, techniques: [{ name: 'GrowthStrike' }], buffs: [] }],
      },
    ]);
    const result = getLifeformTechniques([], { growthEssence: 1 });
    expect(result).toEqual([{ name: 'GrowthStrike' }]);
  });

  it('collects techniques from all essence thresholds', () => {
    setEssences([
      {
        name: 'echoEssence',
        kind: 'life_essence',
        thresholds: [
          { level: 1, techniques: [{ name: 'Echo1' }], buffs: [] },
          { level: 2, techniques: [{ name: 'Echo2' }], buffs: [] },
        ],
      },
    ]);
    const result = getLifeformTechniques([], { echoEssence: 2 });
    expect(result.map((t) => t.name)).toEqual(['Echo1', 'Echo2']);
  });

  it('deduplicates between evolution path and essences', () => {
    setLifeformMap({
      wolf: { species: 'wolf', techniques: [{ name: 'Bite' }] },
    });
    setEssences([
      {
        name: 'marrowEssence',
        kind: 'life_essence',
        thresholds: [
          { level: 1, techniques: [{ name: 'Bite' }, { name: 'BoneBreak' }], buffs: [] },
        ],
      },
    ]);
    const result = getLifeformTechniques(['wolf'], { marrowEssence: 1 });
    expect(result.map((t) => t.name)).toEqual(['Bite', 'BoneBreak']);
  });

  it('skips unknown essence names', () => {
    const result = getLifeformTechniques([], { nonExistentEssence: 1 });
    expect(result).toEqual([]);
  });

  it('skips essence without thresholds', () => {
    setEssences([{ name: 'bareEssence', kind: 'life_essence', thresholds: undefined }]);
    const result = getLifeformTechniques([], { bareEssence: 1 });
    expect(result).toEqual([]);
  });

  it('returns KnownTechnique objects (name only, no mastery)', () => {
    setLifeformMap({
      turtle: { species: 'turtle', techniques: [{ name: 'Shell' }] },
    });
    const result = getLifeformTechniques(['turtle'], {});
    expect(result[0]).toEqual({ name: 'Shell' });
    expect(Object.keys(result[0])).toEqual(['name']);
  });
});
