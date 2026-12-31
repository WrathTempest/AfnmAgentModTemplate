import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { PlayerEntity, EnemyEntity, CombatEntity } from '../../types/entity';
import type { BreakthroughState, StoredFigment, FigmentUpgrades } from '../../types/breakthrough';
import type { EntityImage } from '../../types/entityImage';
import type { ItemDesc } from '../../types/item';

// figmentToPartyMember's own reconstruction logic (species/techniques/stances)
// is covered by figmentToPartyMember.test.ts; here it is mocked so these tests
// only exercise normalizeBuild's own assembly of the lifeform submission and
// its custom-image variant extraction.
vi.mock('../../util/figmentToPartyMember', () => ({ figmentToPartyMember: vi.fn(() => null) }));
vi.mock('../../util/getVariablesFromEntity', () => ({
  // Production calls `.asRecord()` on the CombatVariables the real helper returns.
  // Mirror that shape on the mock so the spread-merge in normalizeBuild lands on
  // the same flat record the wounded-variant test relies on.
  getVariablesFromEntity: vi.fn((e: CombatEntity) => {
    const record = { ...e.stats, stacks: 1 } as unknown as Record<string, number> & {
      asRecord: () => Record<string, number>;
    };
    record.asRecord = () => record;
    return record;
  }),
}));

import { BuildRateLimitError, deleteBuild, normalizeBuild, submitBuild } from './buildSubmission';
import { figmentToPartyMember } from '../../util/figmentToPartyMember';

const mockFigmentToPartyMember = vi.mocked(figmentToPartyMember);

// Minimal player carrying only the fields normalizeBuild touches.
const makePlayer = (overrides: Partial<PlayerEntity> = {}): PlayerEntity =>
  ({
    forename: 'Wei',
    surname: 'Long',
    realm: 'mundane',
    realmProgress: 'Early',
    knownTechniques: [],
    stances: [],
    physicalStats: { eyes: 10, meridians: 10, dantian: 10, muscles: 10, digestion: 10, flesh: 10 },
    socialStats: { lifespan: 100, battlesense: 0, pillsPerRound: 1 },
    affinities: {},
    clothing: undefined,
    talismans: [],
    artefacts: [],
    background: [],
    destiny: [],
    consumedStatPills: [],
    sex: 'male',
    imageIndex: 0,
    ...overrides,
  }) as unknown as PlayerEntity;

const breakthrough = { lifeFlourishing: undefined } as unknown as BreakthroughState;

describe('Discord seal changes (#16459)', () => {
  it('allows withdrawals while Discord limits posting for the same player', async () => {
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 429, headers: { 'Retry-After': '35' } }))
      .mockImplementation(async () => Response.json({ id: 'new-seal' }));
    vi.stubGlobal('__BUILD_SUBMISSION_ENDPOINT__', 'https://example.test');
    vi.stubGlobal('fetch', request);
    vi.useFakeTimers();
    try {
      const build = normalizeBuild(makePlayer(), 'Tester', 'player-1', breakthrough);
      await expect(submitBuild(build, 'token', 'discord')).rejects.toMatchObject(
        new BuildRateLimitError(35),
      );
      vi.advanceTimersByTime(12_500);
      await expect(submitBuild(build, 'token', 'discord')).rejects.toMatchObject({ seconds: 23 });
      expect(request).toHaveBeenCalledTimes(1);
      await deleteBuild('seal', 'player-1', 'token', 'discord');
      await submitBuild(build, 'patreon-token', 'patreon');
      vi.advanceTimersByTime(22_500);
      await expect(submitBuild(build, 'token', 'discord')).resolves.toBe('new-seal');
      expect(request).toHaveBeenCalledTimes(4);
    } finally {
      vi.useRealTimers();
      vi.unstubAllGlobals();
    }
  });
});

describe('normalizeBuild equipment', () => {
  it('drops empty talisman/artefact slots so no null survives JSON serialisation', () => {
    const talisman = { name: 'Bloodreign Seal' } as ItemDesc;
    const artefact = { name: 'Jade Compass' } as ItemDesc;
    const player = makePlayer({
      // Empty slots are `undefined` in-game and become `null` once JSON-encoded.
      talismans: [undefined, talisman, undefined],
      artefacts: [artefact, undefined],
    });

    const build = normalizeBuild(player, 'Tester', 'player-1', breakthrough);

    expect(build.equipment.talismans).toEqual([talisman]);
    expect(build.equipment.artefacts).toEqual([artefact]);

    // Round-trip through JSON: no slot may serialise to null (the server rejects it).
    const wire = JSON.parse(JSON.stringify(build.equipment)) as {
      talismans: unknown[];
      artefacts: unknown[];
    };
    expect(wire.talismans).not.toContain(null);
    expect(wire.artefacts).not.toContain(null);
  });
});

describe('normalizeBuild customImages', () => {
  // A real player EntityImage carries far more than the seven pose slots: a
  // variants array, per-slot scale numbers and offset objects, and a title.
  const customImages: EntityImage = {
    idle: 'custom_idle.png',
    hit: 'custom_hit.png',
    idleScale: 1.2,
    idleOffset: { x: 5, y: 10 },
    title: 'Base',
    condition: '',
    variants: [{ condition: 'hp < maxhp * 0.3', idle: 'custom_wounded.png' }],
  };

  it('carries only string pose-slot filenames, dropping variants/scale/offset/title', () => {
    const build = normalizeBuild(makePlayer({ customImages }), 'Tester', 'player-1', breakthrough);

    expect(build.customImages).toEqual({
      idle: 'custom_idle.png',
      hit: 'custom_hit.png',
    });

    // The submit loop forwards every value to readForSubmission, which does
    // path.join(folder, value) and throws on non-strings. So every value must
    // be a string filename.
    for (const value of Object.values(build.customImages ?? {})) {
      expect(typeof value).toBe('string');
    }
  });

  it('submits the base pack when no variant condition is active', () => {
    const build = normalizeBuild(
      makePlayer({ customImages }),
      'Tester',
      'player-1',
      breakthrough,
      { hp: 100, maxhp: 100 },
    );

    expect(build.customImages?.idle).toBe('custom_idle.png');
  });

  it('submits the active variant pack, overriding the base poses it defines', () => {
    const build = normalizeBuild(
      makePlayer({ customImages }),
      'Tester',
      'player-1',
      breakthrough,
      { hp: 10, maxhp: 100 },
    );

    // The wounded variant is active: its idle overrides the base, while hit
    // (which the variant omits) inherits the base.
    expect(build.customImages).toEqual({
      idle: 'custom_wounded.png',
      hit: 'custom_hit.png',
    });
  });
});

describe('normalizeBuild lifeform', () => {
  beforeEach(() => {
    mockFigmentToPartyMember.mockReturnValue(null);
  });

  const makeFigment = (overrides: Partial<StoredFigment> = {}): StoredFigment => ({
    id: 'figment-1',
    primarySpecies: 'formA',
    secondarySpecies: 'formB',
    stances: [{ name: 'stance1', techniques: [] }],
    ...overrides,
  });

  const makeBreakthroughWithFigment = (
    figment: StoredFigment,
    figmentUpgrades?: FigmentUpgrades,
  ): BreakthroughState =>
    ({
      lifeFlourishing: {
        evokedFigmentId: figment.id,
        storedFigments: [figment],
        figmentUpgrades,
      },
    }) as unknown as BreakthroughState;

  it('omits lifeform when no figment is evoked', () => {
    const build = normalizeBuild(makePlayer(), 'Tester', 'player-1', breakthrough);
    expect(build.lifeform).toBeUndefined();
  });

  it('omits lifeform for a figment with no stances', () => {
    const bt = makeBreakthroughWithFigment(makeFigment({ stances: [] }));
    const build = normalizeBuild(makePlayer(), 'Tester', 'player-1', bt);
    expect(build.lifeform).toBeUndefined();
  });

  it('carries species, stances, per-essence assignedTiers and the global upgrade pool through', () => {
    const figment = makeFigment({
      customName: 'Ash',
      assignedTiers: { vitality: 2, ferocity: 1 },
    });
    const upgrades: FigmentUpgrades = {
      hp: 5,
      power: 3,
      protection: 0,
      barrierMit: 0,
      critMult: 0,
      enhancement: 2,
    };
    const bt = makeBreakthroughWithFigment(figment, upgrades);

    const build = normalizeBuild(makePlayer(), 'Tester', 'player-1', bt);

    expect(build.lifeform).toMatchObject({
      primarySpecies: 'formA',
      secondarySpecies: 'formB',
      name: 'Ash',
      assignedTiers: { vitality: 2, ferocity: 1 },
      upgrades,
    });
  });

  it('resolves the figment active image variant via its reconstructed combat entity', () => {
    const figmentCustomImages: EntityImage = {
      idle: 'figment_idle.png',
      hit: 'figment_hit.png',
      variants: [{ condition: 'hp < maxhp * 0.3', idle: 'figment_wounded.png' }],
    };
    const figment = makeFigment({ customImages: figmentCustomImages });
    const bt = makeBreakthroughWithFigment(figment);

    // Stand in for the figment's own reconstructed combat entity: its stats
    // feed getVariablesFromEntity (mocked above to spread `.stats`), giving
    // the variables the wounded variant's condition evaluates against.
    mockFigmentToPartyMember.mockReturnValue({
      preconfiguredCombatEntity: { stats: { hp: 10, maxhp: 100 } },
    } as unknown as EnemyEntity);

    const build = normalizeBuild(makePlayer(), 'Tester', 'player-1', bt);

    expect(build.lifeform?.customImages).toEqual({
      idle: 'figment_wounded.png',
      hit: 'figment_hit.png',
    });
  });

  it('falls back to game flags alone when the figment fails to reconstruct', () => {
    const figmentCustomImages: EntityImage = {
      idle: 'figment_idle.png',
      variants: [{ condition: 'someFlag', idle: 'figment_flagged.png' }],
    };
    const figment = makeFigment({ customImages: figmentCustomImages });
    const bt = makeBreakthroughWithFigment(figment);

    mockFigmentToPartyMember.mockReturnValue(null);

    const build = normalizeBuild(makePlayer(), 'Tester', 'player-1', bt, {}, { someFlag: 1 });

    expect(build.lifeform?.customImages).toEqual({ idle: 'figment_flagged.png' });
  });
});
