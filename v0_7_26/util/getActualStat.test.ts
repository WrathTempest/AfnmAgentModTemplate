import { describe, expect, test, it } from 'vitest';
import { getActualStat } from './getActualStat';
import type { CombatEntity } from '../types/entity';
import type { Buff } from '../types/buff';
import type { CombatStatsMap, Scaling } from '../types/stat';
import { combatStatistics } from '../types/stat';
import { invalidateEntityHash } from './combatEntityHash';
import { adjustedBrand } from '../data/techniques/none/ancientTaiKong/sharedTaiKongBuffs';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (
  statOverrides: Partial<CombatStatsMap> = {},
  buffs: Buff[] = [],
  realm: CombatEntity['realm'] = 'mundane',
): CombatEntity => ({
  entityType: 'Player',
  image: '',
  realm,
  realmProgress: 'Early',
  stats: { ...zeroStats(), ...statOverrides },
  stance: { name: '', techniques: [] },
  stanceRotationIndex: 0,
  stanceRotation: [],
  usedOverrides: [],
  usedPills: [],
  buffs,
  artefacts: [],
  messages: [],
  animations: [],
  renderScale: 1,
  effectTracking: {},
});

const zeroActualMax = { maxhp: 1000, maxtoxicity: 100, maxbarrier: 500 };

const simpleScaling = (value: number, overrides: Partial<Scaling> = {}): Scaling => ({
  value,
  stat: undefined,
  ...overrides,
});

const makeBuff = (
  name: string,
  stacks: number,
  statOverrides: Buff['stats'] = undefined,
  extra: Partial<Buff> = {},
): Buff => ({
  name,
  icon: 'test',
  canStack: true,
  stats: statOverrides,
  stacks,
  ...extra,
});

// ---------------------------------------------------------------------------
// Base stat lookup
// ---------------------------------------------------------------------------

describe('getActualStat - base stat', () => {
  test('returns the raw stat from entity.stats when no buffs', () => {
    const entity = makeEntity({ power: 200 });
    expect(getActualStat('power', entity, zeroActualMax)).toBe(200);
  });

  test('returns 0 for a stat not overridden', () => {
    const entity = makeEntity();
    expect(getActualStat('defense', entity, zeroActualMax)).toBe(0);
  });

  test('works with negative base stat', () => {
    const entity = makeEntity({ vulnerability: -10 });
    expect(getActualStat('vulnerability', entity, zeroActualMax)).toBe(-10);
  });
});

// ---------------------------------------------------------------------------
// Additive buffs
// ---------------------------------------------------------------------------

describe('getActualStat - additive buffs', () => {
  test('a single buff with positive stacks adds its value to base stat', () => {
    const buff = makeBuff('powerBuff', 1, { power: simpleScaling(50) });
    const entity = makeEntity({ power: 100 }, [buff]);
    expect(getActualStat('power', entity, zeroActualMax)).toBe(150);
  });

  test('multiple buffs on the same stat accumulate', () => {
    const b1 = makeBuff('buffA', 1, { power: simpleScaling(30) });
    const b2 = makeBuff('buffB', 1, { power: simpleScaling(20) });
    const entity = makeEntity({ power: 100 }, [b1, b2]);
    expect(getActualStat('power', entity, zeroActualMax)).toBe(150);
  });

  test('buff with stacks=0 does not contribute', () => {
    const buff = makeBuff('powerBuff', 0, { power: simpleScaling(50) });
    const entity = makeEntity({ power: 100 }, [buff]);
    expect(getActualStat('power', entity, zeroActualMax)).toBe(100);
  });

  test('buff with negative stacks is ignored (stacks <= 0)', () => {
    const buff = makeBuff('powerBuff', -1, { power: simpleScaling(50) });
    const entity = makeEntity({ power: 100 }, [buff]);
    expect(getActualStat('power', entity, zeroActualMax)).toBe(100);
  });

  test('buff not targeting the queried stat is ignored', () => {
    const buff = makeBuff('defenseBuff', 1, { defense: simpleScaling(30) });
    const entity = makeEntity({ power: 100 }, [buff]);
    expect(getActualStat('power', entity, zeroActualMax)).toBe(100);
  });

  test('buff with stats=undefined does not contribute', () => {
    const buff = makeBuff('emptyBuff', 1, undefined);
    const entity = makeEntity({ power: 100 }, [buff]);
    expect(getActualStat('power', entity, zeroActualMax)).toBe(100);
  });

  test('scaling buff: value scales with stacks variable', () => {
    // scaling: 'stacks' → buffValue = value * stacks = 10 * 3 = 30
    const buff = makeBuff('stacksBuff', 3, {
      power: simpleScaling(10, { scaling: 'stacks' }),
    });
    const entity = makeEntity({ power: 0 }, [buff]);
    expect(getActualStat('power', entity, zeroActualMax)).toBe(30);
  });

  test('scales an opted-in stat with the entity Charisma multiplier', () => {
    const buff = makeBuff('charismaBuff', 1, {
      power: simpleScaling(40, { scalesWithCharisma: true }),
    });
    const entity = makeEntity({ power: 100 }, [buff]);
    entity.charismaMultiplier = 1.25;
    expect(getActualStat('power', entity, zeroActualMax)).toBe(150);
  });

  test('pre-computed baseStats fast path matches slow path', () => {
    const buff = makeBuff('powerBuff', 1, { power: simpleScaling(40) });
    const entity = makeEntity({ power: 60 }, [buff]);
    const baseStats = { ...entity.stats, [buff.name]: buff.stacks };
    const commonBuffVariables = { [buff.name]: buff.stacks };
    const slow = getActualStat('power', entity, zeroActualMax);
    const fast = getActualStat('power', entity, zeroActualMax, baseStats, commonBuffVariables);
    expect(fast).toBe(slow);
    expect(fast).toBe(100);
  });
});

// ---------------------------------------------------------------------------
// Buff conditions
// ---------------------------------------------------------------------------

describe('getActualStat - conditional buffs', () => {
  test('buff with failing condition is skipped', () => {
    // chance: 0% always fails
    const buff = makeBuff(
      'conditionalBuff',
      1,
      { power: simpleScaling(50) },
      {
        condition: { kind: 'chance', percentage: 0 },
      },
    );
    const entity = makeEntity({ power: 100 }, [buff]);
    expect(getActualStat('power', entity, zeroActualMax)).toBe(100);
  });

  test('buff with passing condition is applied', () => {
    // chance: 100% always passes
    const buff = makeBuff(
      'conditionalBuff',
      1,
      { power: simpleScaling(50) },
      {
        condition: { kind: 'chance', percentage: 100 },
      },
    );
    const entity = makeEntity({ power: 100 }, [buff]);
    expect(getActualStat('power', entity, zeroActualMax)).toBe(150);
  });
});

// ---------------------------------------------------------------------------
// actualMax injection
// ---------------------------------------------------------------------------

describe('getActualStat - actualMax variables', () => {
  test('maxhp is injected into variables when querying a non-maxhp stat', () => {
    // power buff with eqn referencing maxhp: buffValue = value * (maxhp / 100)
    // value=1, eqn='maxhp * 0.01' → multiplied onto value
    const buff = makeBuff('hpScaledBuff', 1, {
      power: simpleScaling(1, { eqn: 'maxhp * 0.01' }),
    });
    const entity = makeEntity({ power: 0 }, [buff]);
    const actualMax = { maxhp: 1000, maxtoxicity: 100, maxbarrier: 500 };
    // buffValue = 1 * (1000 * 0.01) = 1 * 10 = 10
    expect(getActualStat('power', entity, actualMax)).toBe(10);
  });

  test('maxhp is NOT injected when querying maxhp itself', () => {
    // When stat==='maxhp', the code does not inject variables.maxhp
    // So eqn referencing maxhp would use entity-provided variables.maxhp (which is 0 from zeroed stats)
    const buff = makeBuff('selfScaledBuff', 1, {
      maxhp: simpleScaling(1, { eqn: 'maxhp * 0.01' }),
    });
    const entity = makeEntity({ maxhp: 0 }, [buff]);
    const actualMax = { maxhp: 1000, maxtoxicity: 100, maxbarrier: 500 };
    // maxhp variable NOT injected, so evalExpNoFloor('maxhp * 0.01', {maxhp: 0, ...}) = 0
    expect(getActualStat('maxhp', entity, actualMax)).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// Weakness multiplicative stacking
// ---------------------------------------------------------------------------

describe('getActualStat - weakness multiplicative stacking', () => {
  test('single 30% weakness buff gives 30 weakness', () => {
    // weaknessMultiplier = (1 - 30/100)^1 = 0.7 → value = (1 - 0.7) * 100 = 30
    const buff = makeBuff('weaknessBuff', 1, { weakness: simpleScaling(30) });
    const entity = makeEntity({ weakness: 0 }, [buff]);
    expect(getActualStat('weakness', entity, zeroActualMax)).toBeCloseTo(30, 5);
  });

  test('single 50% weakness buff gives 50 weakness', () => {
    const buff = makeBuff('weaknessBuff', 1, { weakness: simpleScaling(50) });
    const entity = makeEntity({ weakness: 0 }, [buff]);
    expect(getActualStat('weakness', entity, zeroActualMax)).toBeCloseTo(50, 5);
  });

  test('30% and 50% weakness buffs combine multiplicatively to 65%', () => {
    // multiplier = 0.7 * 0.5 = 0.35 → value = (1 - 0.35) * 100 = 65
    const b1 = makeBuff('weak1', 1, { weakness: simpleScaling(30) });
    const b2 = makeBuff('weak2', 1, { weakness: simpleScaling(50) });
    const entity = makeEntity({ weakness: 0 }, [b1, b2]);
    expect(getActualStat('weakness', entity, zeroActualMax)).toBeCloseTo(65, 5);
  });

  test('three 30% weakness buffs combine multiplicatively', () => {
    // multiplier = 0.7^3 = 0.343 → value = (1 - 0.343) * 100 = 65.7
    const b1 = makeBuff('weak1', 1, { weakness: simpleScaling(30) });
    const b2 = makeBuff('weak2', 1, { weakness: simpleScaling(30) });
    const b3 = makeBuff('weak3', 1, { weakness: simpleScaling(30) });
    const entity = makeEntity({ weakness: 0 }, [b1, b2, b3]);
    expect(getActualStat('weakness', entity, zeroActualMax)).toBeCloseTo(65.7, 1);
  });

  test('zero-value weakness buff (baseValue=0) does not affect multiplier', () => {
    const b1 = makeBuff('zeroWeak', 1, { weakness: simpleScaling(0) });
    const b2 = makeBuff('realWeak', 1, { weakness: simpleScaling(40) });
    const entity = makeEntity({ weakness: 0 }, [b1, b2]);
    // Only b2 contributes: multiplier = 0.6 → value = 40
    expect(getActualStat('weakness', entity, zeroActualMax)).toBeCloseTo(40, 5);
  });

  test('weakness with stacks scaling: 10% base scaled by 3 stacks', () => {
    // buff: value=10, scaling='stacks', stacks=3 → buffValue=30, baseValue=10
    // scaleFactor = 30/10 = 3 → multiplier = (1 - 10/100)^3 = 0.9^3 = 0.729
    // value = (1 - 0.729) * 100 = 27.1
    const buff = makeBuff('scaledWeak', 3, {
      weakness: simpleScaling(10, { scaling: 'stacks' }),
    });
    const entity = makeEntity({ weakness: 0 }, [buff]);
    const expected = (1 - Math.pow(0.9, 3)) * 100;
    expect(getActualStat('weakness', entity, zeroActualMax)).toBeCloseTo(expected, 5);
  });
});

// ---------------------------------------------------------------------------
// applicationEntity (debuffs applied by opponent)
// ---------------------------------------------------------------------------

describe('getActualStat - applicationEntity', () => {
  test('buff with applicationEntity uses opponent stats for variables', () => {
    // Buff scales off power stat; applicationEntity has power=200, host entity has power=50
    // buffValue = value * stat (power) = 1 * 200 = 200
    const applicationEntity = makeEntity({ power: 200 });
    const buff = makeBuff(
      'debuff',
      1,
      {
        power: simpleScaling(1, { stat: 'power' }),
      },
      { applicationEntity },
    );
    const entity = makeEntity({ power: 50 }, [buff]);
    // Uses applicationEntity.stats (power=200) not entity.stats (power=50)
    expect(getActualStat('power', entity, zeroActualMax)).toBe(250);
  });

  test('max-barrier debuff scaling uses the affected entity max barrier', () => {
    const applicationEntity = makeEntity({ maxbarrier: 10_259_858_152 });
    const shadowSickness = makeBuff(
      'Shadow Sickness',
      22,
      {
        maxbarrier: simpleScaling(-0.03, {
          stat: 'maxbarrier',
          scaling: 'stacks',
        }),
      },
      { applicationEntity },
    );
    const entity = makeEntity({ maxbarrier: 3_999_122_545 }, [shadowSickness]);

    // 22 stacks reduce the player's max barrier by 66%, regardless of the
    // enemy's larger max barrier.
    expect(getActualStat('maxbarrier', entity, {
      maxhp: 1000,
      maxtoxicity: 100,
      maxbarrier: entity.stats.maxbarrier,
    })).toBe(entity.stats.maxbarrier + Math.ceil(entity.stats.maxbarrier * -0.66));
  });

  test('Brand max-health reduction scales from the affected entity max health', () => {
    const applicationEntity = makeEntity({ maxhp: 1_000 });
    const brand = { ...adjustedBrand, applicationEntity, stacks: 1 };
    const entity = makeEntity({ maxhp: 2_000 }, [brand]);

    expect(getActualStat('maxhp', entity, {
      maxhp: entity.stats.maxhp,
      maxtoxicity: 100,
      maxbarrier: 500,
    })).toBe(1_900);
  });

  test('item-scaled debuff uses applicationEntity itemEffectiveness', () => {
    const applierItemBoost = makeBuff('applierItemBoost', 1, {
      itemEffectiveness: simpleScaling(50),
    });
    const applicationEntity = makeEntity({ itemEffectiveness: 100 }, [applierItemBoost]);
    const buff = makeBuff(
      'itemScaledDebuff',
      1,
      {
        power: simpleScaling(-10, { isItem: true }),
      },
      { applicationEntity },
    );
    const entity = makeEntity({ power: 100, itemEffectiveness: 0 }, [buff]);
    expect(getActualStat('power', entity, zeroActualMax)).toBe(75);
  });

  test('item-scaled self-buff uses entity actual itemEffectiveness (including IE buffs)', () => {
    // Scenario: Pill Fiends Talisman adds 50 IE to base 100 IE → actual IE = 150
    // Barrier Enhancement Pill adds barrierMitigation with isItem scaling
    // buffValue = 10 * (1 + 150 * 0.01) = 10 * 2.5 = 25
    const ieBuff = makeBuff('ieBuff', 1, {
      itemEffectiveness: simpleScaling(50),
    });
    const barrierBuff = makeBuff('barrierBuff', 1, {
      barrierMitigation: simpleScaling(10, { isItem: true }),
    });
    const entity = makeEntity({ itemEffectiveness: 100 }, [ieBuff, barrierBuff]);
    // Actual IE = 150; buffValue = 10 * (1 + 1.5) = 25
    expect(getActualStat('barrierMitigation', entity, zeroActualMax)).toBe(25);
  });

  test('buff without applicationEntity uses own entity stats', () => {
    const buff = makeBuff('selfBuff', 1, {
      power: simpleScaling(1, { stat: 'power' }),
    });
    const entity = makeEntity({ power: 50 }, [buff]);
    // Uses entity.stats (power=50) → buffValue = 1 * 50 = 50
    expect(getActualStat('power', entity, zeroActualMax)).toBe(100);
  });
});

// ---------------------------------------------------------------------------
// flag handling
// ---------------------------------------------------------------------------

describe('getActualStat - buff flag variables', () => {
  test('buff with a flag populates the flag variable (distinct from name) for other buffs to scale off', () => {
    // flagBuff.name = 'heavyStrike', flagBuff.flag = 'heavyStrikes'
    // → commonBuffVariables['heavyStrikes'] = 2 (the flag variable)
    // scalingBuff scales power off 'heavyStrikes' → buffValue = 10 * 2 = 20
    const flagBuff = makeBuff('heavyStrike', 2, undefined, { flag: 'heavyStrikes' });
    const scalingBuff = makeBuff('powerScaler', 1, {
      power: simpleScaling(10, { scaling: 'heavyStrikes' }),
    });
    const entity = makeEntity({ power: 0 }, [flagBuff, scalingBuff]);
    expect(getActualStat('power', entity, zeroActualMax)).toBe(20);
  });

  test('multiple buffs with the same flag accumulate the flag variable', () => {
    // Two buffs both tagged with 'strikeCount', each with 3 stacks
    // → commonBuffVariables['strikeCount'] = 3 + 3 = 6
    const b1 = makeBuff('strike1', 3, undefined, { flag: 'strikeCount' });
    const b2 = makeBuff('strike2', 3, undefined, { flag: 'strikeCount' });
    const scalingBuff = makeBuff('powerScaler', 1, {
      power: simpleScaling(10, { scaling: 'strikeCount' }),
    });
    const entity = makeEntity({ power: 0 }, [b1, b2, scalingBuff]);
    // strikeCount = 3 + 3 = 6 → buffValue = 10 * 6 = 60
    expect(getActualStat('power', entity, zeroActualMax)).toBe(60);
  });
});

// Self-referential stat scaling (e.g. Calamity Surge's artefactpower buff)

describe('getActualStat - self-referential stat scaling', () => {
  test('artefactpower buff that scales off itself stays additive across stacks', () => {
    // Calamity Surge (IV) at 40 stacks should give +120% additive artefact
    // power (+3% per stack × 40 stacks). If the per-stack contribution
    // accidentally reads the buffed artefactpower instead of the base, the
    // result compounds and the total explodes well past +120%. Reproduces
    // the bug reported in issue #7649.
    const buff = makeBuff('Calamity Surge', 40, {
      artefactpower: simpleScaling(0.03, {
        stat: 'artefactpower',
        scaling: 'stacks',
      }),
    });
    const entity = makeEntity({ artefactpower: 16082 }, [buff]);
    // Expected: base + base * 0.03 * 40 = 16082 + 19298 = 35380
    const result = getActualStat('artefactpower', entity, zeroActualMax);
    expect(result).toBe(35380);
  });

  test('adding more stacks to a self-referential artefactpower buff adds a flat base x rate x deltaStacks', () => {
    // Same shape as the previous test, but verifying the per-stack increment
    // is constant and additive, not multiplied by the running buffed value.
    // 33 stacks = +99% buff; adding 3 more stacks should add 9% of base, not
    // 9% of (base × 1.99).
    const baseArt = 16082;
    const at33 = makeBuff('Calamity Surge', 33, {
      artefactpower: simpleScaling(0.03, {
        stat: 'artefactpower',
        scaling: 'stacks',
      }),
    });
    const at36 = makeBuff('Calamity Surge', 36, {
      artefactpower: simpleScaling(0.03, {
        stat: 'artefactpower',
        scaling: 'stacks',
      }),
    });
    const e33 = makeEntity({ artefactpower: baseArt }, [at33]);
    const e36 = makeEntity({ artefactpower: baseArt }, [at36]);
    const v33 = getActualStat('artefactpower', e33, zeroActualMax);
    const v36 = getActualStat('artefactpower', e36, zeroActualMax);
    // v33 = 16082 + 16082 * 0.03 * 33 = 32003
    expect(v33).toBe(32003);
    // v36 - v33 should equal 3% * 3 * base = 1447 (not a compounded 9% of v33).
    expect(v36 - v33).toBe(1447);
  });
});

/**
 * One stat's final value: the base, plus every buff that contributes to it.
 */

const portZeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const portMakeEntity = (
  statOverrides: Partial<CombatStatsMap>,
  buffs: Buff[] = [],
): CombatEntity => ({
  entityType: 'Player',
  image: 'img',
  realm: 'mundane',
  realmProgress: 'Early',
  stats: { ...portZeroStats(), ...statOverrides },
  stance: { name: '', techniques: [] },
  stanceRotationIndex: 0,
  stanceRotation: [],
  usedOverrides: [],
  usedPills: [],
  buffs,
  artefacts: [],
  messages: [],
  animations: [],
  renderScale: 1,
  effectTracking: {},
});

const buff = (overrides: Partial<Buff>): Buff => ({
  name: 'B',
  icon: 'icon',
  canStack: true,
  stats: undefined,
  stacks: 1,
  ...overrides,
});

/** The three maxes, as a slot would supply them. */
const maxes = (e: CombatEntity) => ({
  maxhp: e.stats.maxhp,
  maxtoxicity: e.stats.maxtoxicity,
  maxbarrier: e.stats.maxbarrier,
});

const stat = (e: CombatEntity, name: Parameters<typeof getActualStat>[0]): number => {
  invalidateEntityHash(e);
  return getActualStat(name, e, maxes(e));
};

describe('getActualStat', () => {
  it('returns the base when no buff touches the stat (case 1)', () => {
    expect(stat(portMakeEntity({ power: 100 }), 'power')).toBe(100);
  });

  it('adds each contributing buff (cases 2, 3)', () => {
    const one = portMakeEntity({ power: 100 }, [
      buff({ stats: { power: { value: 10, stat: undefined } } }),
    ]);
    expect(stat(one, 'power')).toBe(110);

    const two = portMakeEntity({ power: 100 }, [
      buff({ name: 'A', stats: { power: { value: 10, stat: undefined } } }),
      buff({ name: 'B', stats: { power: { value: 5, stat: undefined } } }),
    ]);
    expect(stat(two, 'power')).toBe(115);
  });

  it('skips a buff at zero stacks (case 4)', () => {
    const e = portMakeEntity({ power: 100 }, [
      buff({ stacks: 0, stats: { power: { value: 10, stat: undefined } } }),
    ]);
    expect(stat(e, 'power')).toBe(100);
  });

  it('skips a buff whose condition fails, keeps one that passes (cases 5, 6)', () => {
    const failing = portMakeEntity({ power: 100, hp: 100, maxhp: 100 }, [
      buff({
        stats: { power: { value: 10, stat: undefined } },
        condition: { kind: 'hp', percentage: 50, mode: 'less' },
      }),
    ]);
    expect(stat(failing, 'power')).toBe(100);

    const passing = portMakeEntity({ power: 100, hp: 10, maxhp: 100 }, [
      buff({
        stats: { power: { value: 10, stat: undefined } },
        condition: { kind: 'hp', percentage: 50, mode: 'less' },
      }),
    ]);
    expect(stat(passing, 'power')).toBe(110);
  });

  it('scales by the buff’s own stacks (case 7)', () => {
    const e = portMakeEntity({ power: 100 }, [
      buff({ stacks: 4, stats: { power: { value: 10, stat: undefined, scaling: 'stacks' } } }),
    ]);
    expect(stat(e, 'power')).toBe(140);
  });

  it('reads the buff’s internalState (case 8)', () => {
    const e = portMakeEntity({ power: 100 }, [
      buff({
        internalState: { ticks: 3 },
        stats: { power: { value: 10, stat: undefined, scaling: 'ticks' } },
      }),
    ]);
    expect(stat(e, 'power')).toBe(130);
  });

  it('combines multiplicative percent stats, not additively (cases 9, 10, 11)', () => {
    // weakness and dr are the two. No buffs: the formula collapses to the base.
    expect(stat(portMakeEntity({ dr: 20 }), 'dr')).toBe(20);

    // One buff, no base: (1 - 0.7) * 100. Asserted as the EXACT double rather
    // than toBeCloseTo, because the Rust asserts the same one: the formula runs
    // through pow, and a tolerance here would hide a real divergence in it. Safe
    // for these two cases specifically because the exponent is 1, where pow is
    // exact on both sides.
    const one = portMakeEntity({ dr: 0 }, [
      buff({ stats: { dr: { value: 30, stat: undefined } } }),
    ]);
    expect(stat(one, 'dr')).toBe(30.000000000000004);

    // Base 20 and a 30 buff combine: (1 - 0.8 * 0.7) * 100.
    const both = portMakeEntity({ dr: 20 }, [
      buff({ stats: { dr: { value: 30, stat: undefined } } }),
    ]);
    expect(stat(both, 'dr')).toBe(44.00000000000001);
  });

  it('applies isItem against the holder’s own itemEffectiveness (case 12)', () => {
    const e = portMakeEntity({ power: 100, itemEffectiveness: 50 }, [
      buff({ stats: { power: { value: 10, stat: undefined, isItem: true } } }),
    ]);
    expect(stat(e, 'power')).toBe(115);
  });

  it('applies isItem against the APPLIER for a debuff (case 13)', () => {
    // The victim's own itemEffectiveness is deliberately different, so reading the
    // wrong one is visible.
    const applier = portMakeEntity({ itemEffectiveness: 100 });
    const e = portMakeEntity({ power: 100, itemEffectiveness: 0 }, [
      buff({
        applicationEntity: applier,
        stats: { power: { value: 10, stat: undefined, isItem: true } },
      }),
    ]);
    expect(stat(e, 'power')).toBe(120);
  });
});

it('evaluates a room bonus from buff variables without leaking it to the next buff', () => {
  const enhanced = makeBuff(
    'Enhanced',
    1,
    { power: simpleScaling(20, { scalesWithRoomEffectiveness: true }) },
    { additionalVariables: { roomEffectiveness: 50 } },
  );
  const ordinary = makeBuff('Ordinary', 1, { power: simpleScaling(10) });
  const entity = makeEntity({ power: 100 }, [enhanced, ordinary]);
  expect(getActualStat('power', entity, zeroActualMax)).toBe(140);
  expect(enhanced.stats?.power?.value).toBe(20);
});
