/**
 * damageSelf: the damage pipeline an entity applies to ITSELF.
 */
import { beforeAll, describe, expect, it, vi, afterEach } from 'vitest';
import { damageSelf } from './damageSelf';
import { withAssessmentObserver, type AssessmentDamage } from '../assessmentObserver';
import { executeBuff } from './executeBuff';
import { registerExecuteBuffFunc } from './executeBuffRef';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff } from '../../types/buff';
import type { CurrentCombatState } from '../../types/combat';
import type { DamageType } from '../../types/DamageType';
import type { Technique } from '../../types/technique';
import { bleedingMark } from '../../data/techniques/blood/2/bleedingMark';
import { resurrectionMark } from '../../data/techniques/blood/2/resurrectionMark';
import { getThresholdCombatBuff } from '../../util/getThresholdBuffs';
import {
  profaneMending,
  profaneMendingBuff,
} from '../../data/techniques/blood/manual/3/profaneMending';
import { profaneBarrageBuff } from '../../data/techniques/blood/1/profaneBarrage';
import { profaneResonanceBuff } from '../../data/techniques/blood/3/profaneResonance';
import { profaneExchangeBuff } from '../../data/techniques/blood/3/profaneExchange';
import { bloodCorruption } from '../../data/techniques/blood/blood';
import { bloodEcho } from '../../data/techniques/blood/bloodEcho';
import { executeTechnique } from '../executeTechnique';
import { doEndOfRoundBuffs } from '../roundHandling';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
  registerExecuteBuffFunc(executeBuff);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (
  buffs: Buff[] = [],
  overrideStats: Partial<CombatStatsMap> = {},
): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'bodyForging',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 100000, maxhp: 100000, ...overrideStats },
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
  }) as unknown as CombatEntity;

const state = (player: CombatEntity, enemy: CombatEntity) =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
    allPhases: [],
    currentPhase: 0,
    enemies: [],
  }) as unknown as CurrentCombatState;

interface Options {
  buffs?: Buff[];
  stats?: Partial<CombatStatsMap>;
  variables?: Record<string, number>;
  damageType?: DamageType;
  /** Defined for an opponent-applied debuff, undefined for a self-inflicted cost. */
  fromOpponent?: boolean;
  effectName?: string;
  activeBuff?: Buff;
}

/** Runs the pipeline and reports what the source lost. */
const run = (
  power: number,
  opts: Options = {},
): { hpLost: number; barrierLost: number; tempLost: number; source: CombatEntity } => {
  const source = makeEntity(opts.buffs ?? [], opts.stats);
  const opponent = makeEntity();
  const hpBefore = source.stats.hp;
  const barrierBefore = source.stats.barrier;
  const tempBefore = source.stats.temphp;
  damageSelf(
    power,
    (opts.variables ?? {}) as never,
    source,
    opponent,
    opts.damageType,
    state(source, opponent),
    opts.effectName,
    undefined,
    undefined,
    [],
    undefined,
    opts.fromOpponent ? opponent : undefined,
    'p',
    opts.activeBuff,
  );
  return {
    hpLost: hpBefore - source.stats.hp,
    barrierLost: barrierBefore - source.stats.barrier,
    tempLost: tempBefore - source.stats.temphp,
    source,
  };
};

const getSelfBuff = (technique: Technique, name: string): Buff => {
  const effect = technique.effects.find(
    (candidate) => candidate.kind === 'buffSelf' && candidate.buff.name === name,
  );
  if (!effect || effect.kind !== 'buffSelf') {
    throw new Error(`${technique.name} does not grant ${name}`);
  }
  return effect.buff;
};

describe('damageSelf', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('refunds Profane damage after damage reactions and respects setup multipliers', () => {
    const result = run(3000, {
      buffs: [
        { ...profaneMendingBuff },
        { ...profaneResonanceBuff },
        { ...profaneMendingBuff, name: 'Setup', triggeredBuffEffects: [], setupPercent: 0.5 },
      ],
      stats: { hp: 50000, healingBoost: 200 },
      variables: { maxhp: 100000 },
      damageType: 'true',
      activeBuff: profaneBarrageBuff,
      effectName: profaneBarrageBuff.name,
    });

    expect(result.hpLost).toBe(1500);
    expect(result.source.effectTracking[profaneMendingBuff.name].healing).toBe(1500);
    expect(result.source.effectTracking[profaneBarrageBuff.name].selfDamageToHealth).toBe(3000);
    expect(
      result.source.buffs.find((buff) => buff.name === bloodEcho.name)?.stacks,
    ).toBeGreaterThan(0);
  });

  it('does not refund other true self-damage', () => {
    expect(
      run(3000, {
        buffs: [{ ...profaneMendingBuff }],
        damageType: 'true',
      }).hpLost,
    ).toBe(3000);
  });

  it('refunds the full Profane cost when it temporarily takes health below zero', () => {
    const result = run(3000, {
      buffs: [{ ...profaneMendingBuff }],
      stats: { hp: 1000 },
      damageType: 'true',
      activeBuff: profaneBarrageBuff,
    });
    expect(result.source.stats.hp).toBe(1000);
  });

  it('grants Mending through the technique, refunds Profane Exchange, and expires at round end', () => {
    const player = makeEntity([{ ...profaneExchangeBuff }], {
      hp: 50000,
      power: 1000,
      maxbarrier: 10000,
    });
    const enemy = makeEntity();
    const combatState = state(player, enemy);
    executeTechnique(
      profaneMending,
      player,
      enemy,
      { techniques: [], used: [], doneUltimate: false },
      combatState,
      'test',
    );
    expect(player.stats.hp).toBe(50500);
    expect(player.stats.barrier).toBe(500);
    expect(player.buffs.find((buff) => buff.name === profaneMendingBuff.name)?.stacks).toBe(1);

    const applyCorruption = () =>
      executeBuff(
        [{ kind: 'buffSelf', buff: bloodCorruption, amount: { value: 2, stat: undefined } }],
        profaneBarrageBuff,
        player,
        enemy,
        combatState,
        [],
      );
    applyCorruption();
    expect(player.stats.hp).toBe(50500);
    expect(player.effectTracking[profaneMendingBuff.name].healing).toBe(6500);

    doEndOfRoundBuffs(combatState);
    expect(
      player.buffs.some((buff) => buff.name === profaneMendingBuff.name && buff.stacks > 0),
    ).toBe(false);
    applyCorruption();
    expect(player.stats.hp).toBe(44500);
  });

  it('applies the plain power as HP damage (case 1)', () => {
    expect(run(100).hpLost).toBe(100);
  });

  it('tracks the portion of self-damage that reaches health', () => {
    const result = run(100, {
      effectName: 'Blood Cost',
      stats: { barrier: 40, maxbarrier: 40 },
    });

    expect(result.source.effectTracking['Blood Cost'].selfDamageToHealth).toBe(60);
  });

  it('checks Eternal Flesh after blood marks react to lethal true damage', () => {
    const eternalFlesh = getThresholdCombatBuff('flesh', 'major', 0, 'Eternal Flesh').buff;
    const bloodMarks = [
      getSelfBuff(bleedingMark, 'Bleeding Mark'),
      getSelfBuff(resurrectionMark, 'Resurrection Mark'),
    ];

    const result = run(90_000, {
      stats: { hp: 80_000 },
      damageType: 'true',
      buffs: [eternalFlesh, ...bloodMarks],
    });

    // The marks restore 70% max health after the 90% cost. Eternal Flesh sees
    // that final HP and does not spend a recovery on the already-resolved hit.
    expect(result.source.stats.hp).toBe(60_000);
    expect(result.source.buffs.find((buff) => buff.name === 'Eternal Flesh')?.internalState)
      .toBeUndefined();
  });

  it('crits ONLY for opponent-applied damage (case 2)', () => {
    // A forced roll with a 500% multiplier. Self-inflicted costs never crit, so
    // an entity's own Shadow Sickness cannot roll high and kill it.
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const variables = { critchance: 100, critmultiplier: 500 };
    expect(run(100, { variables }).hpLost).toBe(100);
    expect(run(100, { variables, fromOpponent: true }).hpLost).toBe(500);
  });

  it('applies damageBoost ONLY for opponent-applied non-true damage (case 3)', () => {
    const variables = { damageBoost: 50 };
    expect(run(100, { variables }).hpLost).toBe(100);
    expect(run(100, { variables, fromOpponent: true }).hpLost).toBe(150);
    // True damage skips it even from an opponent.
    expect(run(100, { variables, fromOpponent: true, damageType: 'true' }).hpLost).toBe(100);
  });

  it('rounds fractional self-damage power up and clamps it at zero (case 4)', () => {
    const variables = { damageBoost: 55 };
    expect(run(101, { variables, fromOpponent: true }).hpLost).toBe(157);
    expect(run(0.05, { stats: { hp: 1 }, damageType: 'true' }).hpLost).toBe(1);
    expect(run(0.05, { stats: { hp: 1 } }).hpLost).toBe(1);
    expect(run(0.05, { stats: { hp: 1 }, damageType: 'corrupt' }).hpLost).toBe(1);
    expect(run(0, { stats: { hp: 1 }, damageType: 'true' }).hpLost).toBe(0);
  });

  it('applies setupPercent to EVERY source, but not to true damage (case 5)', () => {
    // Isolated Space zeroes taken damage whatever applied it, so unlike the boost
    // this one is not gated on trackingEntity.
    const isolated = [
      { name: 'IS', icon: '', canStack: true, stats: undefined, stacks: 1, setupPercent: 0 },
    ] as unknown as Buff[];
    expect(run(100, { buffs: isolated }).hpLost).toBe(0);
    expect(run(100, { buffs: isolated, fromOpponent: true }).hpLost).toBe(0);
    // True damage still lands, which is the documented carve-out.
    expect(run(100, { buffs: isolated, damageType: 'true' }).hpLost).toBe(100);
  });

  it('absorbs into barrier before HP, and skips barrier on true damage (case 6)', () => {
    const withBarrier = { barrier: 1000, maxbarrier: 1000 };
    const result = run(100, { stats: withBarrier });
    expect(result.hpLost).toBe(0);
    expect(result.barrierLost).toBeGreaterThan(0);
    // True damage goes straight past it.
    const trueDamage = run(100, { stats: withBarrier, damageType: 'true' });
    expect(trueDamage.hpLost).toBe(100);
    expect(trueDamage.barrierLost).toBe(0);
  });

  it('shows opponent-applied debuff damage to barrier in purple', () => {
    const barrierHit = run(100, {
      stats: { barrier: 50, maxbarrier: 50 },
      fromOpponent: true,
    });
    expect(
      barrierHit.source.messages.find((message) => message.resource === 'barrier')?.color,
    ).toBe('#672dbd');
    expect(barrierHit.source.messages.find((message) => message.resource === 'hp')?.color).toBe(
      '#b52a1b',
    );

    const selfInflicted = run(100, { stats: { barrier: 50, maxbarrier: 50 } });
    expect(
      selfInflicted.source.messages.find((message) => message.resource === 'barrier')?.color,
    ).toBe('#b52a1b');
  });

  it('absorbs into temporary health, except on true and corrupt (case 7)', () => {
    const withTemp = { temphp: 60 };
    const normal = run(100, { stats: withTemp });
    expect(normal.tempLost).toBe(60);
    expect(normal.hpLost).toBe(40);

    // Both carve-outs bypass temp health entirely.
    for (const damageType of ['true', 'corrupt'] as DamageType[]) {
      const result = run(100, { stats: withTemp, damageType });
      expect(result.tempLost, damageType).toBe(0);
      expect(result.hpLost, damageType).toBe(100);
    }
  });

  it('caps the temp-health absorption at what is there (case 8)', () => {
    const result = run(100, { stats: { temphp: 250 } });
    expect(result.tempLost).toBe(100);
    expect(result.hpLost).toBe(0);
  });

  it('plays `hurt` only for opponent-applied damage (case 9)', () => {
    // A self-inflicted cost is silent, so a bleed tick and an immolation cost do
    // not look the same on screen.
    const withBarrier = { barrier: 1000, maxbarrier: 1000 };
    expect(run(100, { stats: withBarrier }).source.animations).not.toContain('hurt');
    expect(run(100, { stats: withBarrier, fromOpponent: true }).source.animations).toContain(
      'hurt',
    );
  });

  it('never deals negative damage (case 10)', () => {
    expect(run(-50).hpLost).toBe(0);
  });

  it('applies vulnerability ONLY for opponent-applied damage (case 11)', () => {
    const vulnBuff = [
      { name: 'Test Vulnerability', icon: '', canStack: true, stacks: 1, stats: { vulnerability: { value: 50, stat: undefined } } },
    ] as unknown as Buff[];
    expect(run(100, { buffs: vulnBuff }).hpLost).toBe(100);
    expect(run(100, { buffs: vulnBuff, fromOpponent: true }).hpLost).toBe(150);
  });
});

it('measures defensive layer inputs for opponent-applied damage over time', () => {
  const recorded: AssessmentDamage[] = [];
  withAssessmentObserver(
    (_state, _receiver, measurement) => recorded.push(measurement),
    () => run(200, { fromOpponent: true, stats: { barrier: 100, dr: 50, temphp: 25 } }),
  );
  expect(recorded[0].layerIncoming.barrierAbsorbed).toBe(200);
  expect(recorded[0].layerIncoming.damageReduction).toBe(100);
  expect(recorded[0].layerIncoming.temporaryHealthAbsorbed).toBe(50);
  expect(recorded[0].layerIncoming.healing).toBe(25);
});
