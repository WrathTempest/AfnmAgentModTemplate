/**
 * The AMOUNT pipeline: how incoming damage is shaped before any defensive stage.
 *
 * Every case runs the real `dealDamage` against a target with no barrier, no
 * guardians, no defence and no dr, so the HP lost IS the head's output. Case
 *
 * The defensive chain (interceptors, guardians, barrier, defence, temp health) is
 * the second half of this file and gets its own cases.
 */
import { beforeAll, describe, expect, it, onTestFinished } from 'vitest';
import { readLanguage } from '../../../shared/translations/files';
import { flattenTranslations } from '../../../shared/translations/format';
import { damageTypes } from '../../types/DamageType';
import { buildDamageLogEntries } from './buildDamageLog';
import { dealDamage } from './dealDamage';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff } from '../../types/buff';
import type { CurrentCombatState } from '../../types/combat';
import { withAssessmentObserver, type AssessmentDamage } from '../assessmentObserver';
import { nineMountainWard } from '../../data/items/talisman/nineMountainWard';
import { zephyrWard } from '../../data/techniques/cloud/2/zephyrWard';
import { resolveEnglish, setGlobalTranslations, t } from '../../util/translation';
import { executeBuff } from './executeBuff';
import { registerExecuteBuffFunc } from './executeBuffRef';
import {
  monsoonRupture,
  monsoonRuptureDebuff,
} from '../../data/techniques/cloud/manual/6/monsoonRupture';
import { evaluateScaling } from '../../util/evaluateScaling';
import { mutateCombatEntity } from '../../util/mutateCombatEntity';
import { doEndOfRoundBuffs } from '../roundHandling';
import { createBuff } from './createBuff';
import { applyCoreFormationMastery } from '../../util/techniqueFromKnown';
import { getBuffTooltipString } from '../../util/getBuffTooltipString';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
  registerExecuteBuffFunc(executeBuff);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (overrides: Partial<CombatStatsMap> = {}, buffs: Buff[] = []): CombatEntity => ({
  entityType: 'Player',
  image: 'img',
  realm: 'mundane',
  realmProgress: 'Early',
  stats: { ...zeroStats(), hp: 1e9, maxhp: 1e9, ...overrides },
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

const state = () => ({ combatLog: [], roundNum: 1 }) as unknown as CurrentCombatState;

it.each([
  {
    language: 'zh-CN',
    prefix: '即将受到<num>42</num>点',
    labels: ['真实伤害', '腐化伤害', '紊乱伤害', '伤害'],
  },
  {
    language: 'zh-TW',
    prefix: '即將受到<num>42</num>點',
    labels: ['真實傷害', '腐化傷害', '紊亂傷害', '傷害'],
  },
])('renders incoming damage types in $language', ({ language, prefix, labels }) => {
  const combatState = state();
  buildDamageLogEntries({
    combatState,
    entity: makeEntity(),
    path: 'hit',
    label: 'Incoming',
    stages: [...damageTypes, undefined].map((damageType) => ({
      type: 'incoming',
      damageAt: 42,
      damageType,
    })),
  });

  onTestFinished(() => setGlobalTranslations({}));
  setGlobalTranslations(flattenTranslations(readLanguage(`src/translations/${language}.json`)));
  expect(combatState.combatLog.map(({ message }) => t(message))).toEqual(
    labels.map((label) => prefix + label),
  );
});

/** Runs one hit and returns the HP the target actually lost. */
const hit = (
  power: number,
  opts: {
    sourceBuffs?: Buff[];
    targetBuffs?: Buff[];
    target?: CombatEntity;
    variables?: Record<string, number>;
    /** Set on the target's STATS: dealDamage derives targetVariables itself. */
    targetStats?: Partial<CombatStatsMap>;
    elements?: string[];
    party?: CombatEntity[];
  } = {},
): number => {
  const source = makeEntity({}, opts.sourceBuffs ?? []);
  const target = opts.target ?? makeEntity(opts.targetStats ?? {}, opts.targetBuffs ?? []);
  if (opts.party) target.party = opts.party;
  const before = target.stats.hp;
  dealDamage(
    power,
    { ...(opts.variables ?? {}) },
    source,
    target,
    [],
    undefined,
    undefined,
    undefined,
    state(),
    undefined,
    (opts.elements ?? []) as never,
    [],
    undefined,
    'p',
  );
  return before - target.stats.hp;
};

const setup = (name: string, percent: number): Buff => ({
  name,
  icon: 'icon',
  canStack: true,
  stats: undefined,
  stacks: 1,
  setupPercent: percent,
});

describe('Monsoon Rupture', () => {
  it('adds 10% damage per stack to every Cloud hit and combines repeated applications', () => {
    const source = makeEntity();
    const target = makeEntity({}, [{ ...monsoonRuptureDebuff, stacks: 2 }]);
    expect(hit(100, { target, elements: ['cloud'] })).toBe(120);
    expect(hit(100, { target, elements: ['cloud'] })).toBe(120);
    expect(target.buffs[0].stacks).toBe(2);
    createBuff(monsoonRuptureDebuff, 3, target, source, [], 0, state(), false, []);
    expect(target.buffs).toHaveLength(1);
    expect(target.buffs[0].stacks).toBe(5);
    expect(hit(100, { target, elements: ['cloud'] })).toBe(150);
  });

  it('halves stacks at round end, rounding down until the debuff expires', () => {
    const target = makeEntity({}, [{ ...monsoonRuptureDebuff, stacks: 5 }]);
    const combatState = { ...state(), playerState: makeEntity(), enemyState: target };

    doEndOfRoundBuffs(combatState);
    expect(target.buffs[0].stacks).toBe(2);
    expect(hit(100, { target, elements: ['cloud'] })).toBe(120);
    doEndOfRoundBuffs(combatState);
    expect(target.buffs[0].stacks).toBe(1);
    doEndOfRoundBuffs(combatState);
    expect(target.buffs).toHaveLength(0);
    expect(hit(100, { target, elements: ['cloud'] })).toBe(100);
  });

  it('preserves stacks for other schools and untyped damage', () => {
    const target = makeEntity({}, [{ ...monsoonRuptureDebuff, stacks: 2 }]);
    expect(hit(100, { target, elements: ['blood'] })).toBe(100);
    expect(hit(100, { target })).toBe(100);
    expect(target.buffs[0].stacks).toBe(2);
    expect(hit(100, { target, elements: ['blood', 'cloud'] })).toBe(120);
    expect(target.buffs[0].stacks).toBe(2);
  });

  it('amplifies before barrier and keeps the stacks when barrier absorbs the hit', () => {
    const target = makeEntity({}, [{ ...monsoonRuptureDebuff, stacks: 2 }]);
    mutateCombatEntity(target, (entity) => {
      entity.stats.barrier = 110;
      entity.stats.maxbarrier = 110;
    });
    expect(
      hit(100, {
        target,
        elements: ['cloud'],
      }),
    ).toBe(10);
    expect(target.buffs[0].stacks).toBe(2);
    mutateCombatEntity(target, (entity) => {
      entity.stats.barrier = 300;
      entity.stats.maxbarrier = 300;
    });
    expect(
      hit(100, {
        target,
        elements: ['cloud'],
      }),
    ).toBe(0);
    expect(target.buffs[0].stacks).toBe(2);
  });

  it('increases per-stack damage and updates the tooltip with mastery', () => {
    const mastered = applyCoreFormationMastery(monsoonRupture, 'rupture', 'incandescent');
    const debuff = mastered.effects.find((effect) => effect.kind === 'buffTarget');
    if (!debuff) throw new Error('Missing mastered Monsoon Rupture debuff');

    expect(hit(100, { targetBuffs: [debuff.buff], elements: ['cloud'] })).toBe(115);
    expect(getBuffTooltipString(monsoonRuptureDebuff).tooltip).toContain('>10%</span>');
    expect(getBuffTooltipString({ ...debuff.buff, stacks: 3 }).tooltip).toContain('>15%</span>');
  });

  it('scales damage with Thunder and applied stacks with Monsoon', () => {
    const damage = monsoonRupture.effects.find((effect) => effect.kind === 'damage');
    const debuff = monsoonRupture.effects.find((effect) => effect.kind === 'buffTarget');
    if (!damage || !debuff) throw new Error('Missing Monsoon Rupture effects');
    expect(evaluateScaling(damage.amount, { power: 100, Thunder: 0 }, 6)).toBe(80);
    expect(evaluateScaling(damage.amount, { power: 100, Thunder: 3 }, 6)).toBe(160);
    expect(evaluateScaling(damage.amount, { power: 100, Thunder: 7 }, 6)).toBe(240);
    for (const [monsoon, stacks] of [
      [0, 1],
      [29, 1],
      [30, 2],
      [89, 2],
      [90, 3],
      [180, 4],
    ]) {
      expect(evaluateScaling(debuff.amount, { Monsoon: monsoon }, 6)).toBe(stacks);
    }
    expect(monsoonRupture.effects.indexOf(damage)).toBeLessThan(
      monsoonRupture.effects.indexOf(debuff),
    );
  });
});

describe('Nine Mountain Ward hit-start barrier protection', () => {
  const ward = (): Buff => ({
    ...structuredClone(nineMountainWard.buffs[0].buff),
    internalState: { restoredThisRound: 1 },
  });

  it('reduces overflow on the hit that breaks barrier, even after restoration is spent', () => {
    const protectedBuff = ward();
    const comparisonBuff = { ...ward(), damageInterceptorEffects: undefined };
    const stats = { barrier: 40, maxbarrier: 100 };

    const protectedDamage = hit(100, { targetBuffs: [protectedBuff], targetStats: stats });
    const comparisonDamage = hit(100, { targetBuffs: [comparisonBuff], targetStats: stats });

    expect(protectedDamage).toBe(Math.ceil(comparisonDamage * 0.5));
  });

  it('does not reduce a hit that starts without barrier', () => {
    const protectedBuff = ward();
    const comparisonBuff = { ...ward(), damageInterceptorEffects: undefined };

    expect(hit(100, { targetBuffs: [protectedBuff] })).toBe(
      hit(100, { targetBuffs: [comparisonBuff] }),
    );
  });
});

describe('Zephyr Ward barrier break trigger', () => {
  it('uses one stack per breaking hit and sends only overflow to health', () => {
    const wardEffect = zephyrWard.effects.find((effect) => effect.kind === 'buffSelf');
    if (!wardEffect || !('name' in wardEffect.buff)) {
      throw new Error('Zephyr Ward technique is missing its Zephyr Ward buff');
    }

    const source = makeEntity();
    const target = makeEntity({ hp: 50, barrier: 100, maxbarrier: 1000, power: 1000 }, [
      { ...structuredClone(wardEffect.buff), stacks: 2 },
    ]);
    const combatState = state();

    const hitTarget = (power: number) =>
      dealDamage(
        power,
        {},
        source,
        target,
        [],
        undefined,
        undefined,
        undefined,
        combatState,
        undefined,
        [],
        [],
        undefined,
        'zephyrWardTest',
      );

    hitTarget(200);
    expect(target.buffs.find((buff) => buff.name === wardEffect.buff.name)?.stacks).toBe(1);
    expect(target.stats.hp).toBe(50);
    expect(target.stats.barrier).toBe(650);

    const barrierLog = combatState.combatLog.find((entry) =>
      resolveEnglish(entry.message).includes('absorbed.'),
    );
    expect(resolveEnglish(barrierLog?.message ?? '')).toContain(
      '<num>200</num> damage absorbed.',
    );

    hitTarget(2000);
    expect(target.buffs.some((buff) => buff.name === wardEffect.buff.name)).toBe(false);
    expect(target.stats.barrier).toBe(0);
    expect(target.stats.hp).toBe(50 - (2000 - 650 - 750));
  });
});

describe('dealDamage: the amount pipeline', () => {
  it('observes raw output before target defenses without changing the hit', () => {
    const recorded: AssessmentDamage[] = [];
    const options = { sourceBuffs: [setup('Source', 0.5)], targetBuffs: [setup('Target', 0.5)] };
    const ordinary = hit(200, options);
    const observed = withAssessmentObserver(
      (_state, _receiver, measurement) => {
        recorded.push(measurement);
      },
      () => hit(200, options),
    );
    expect(observed).toBe(ordinary);
    expect(recorded).toHaveLength(1);
    expect(recorded[0].raw).toBe(100);
    expect(recorded[0].health).toBe(50);
  });
  it('measures incoming damage at the actual barrier, DR, and temporary Health stages', () => {
    const recorded: AssessmentDamage[] = [];
    withAssessmentObserver(
      (_state, _receiver, measurement) => recorded.push(measurement),
      () => hit(200, { targetStats: { barrier: 100, dr: 50, temphp: 25 } }),
    );
    expect(recorded[0].layerIncoming.barrierAbsorbed).toBe(200);
    expect(recorded[0].barrier).toBe(100);
    expect(recorded[0].layerIncoming.damageReduction).toBe(100);
    expect(recorded[0].mitigation.damageReduction).toBe(50);
    expect(recorded[0].layerIncoming.temporaryHealthAbsorbed).toBe(50);
    expect(recorded[0].temporaryHealth).toBe(25);
    expect(recorded[0].layerIncoming.healing).toBe(25);
  });
  it('weights interceptor phases by the damage each phase handled', () => {
    const recorded: AssessmentDamage[] = [];
    const ward: Buff = {
      name: 'Ward',
      icon: 'icon',
      canStack: true,
      stats: undefined,
      stacks: 1,
      damageInterceptorEffects: [
        { phase: 'preBarrier', damageModifier: { kind: 'multiply', value: 0.5 } },
        { phase: 'postBarrier', damageModifier: { kind: 'multiply', value: 0.5 } },
      ],
    };
    withAssessmentObserver(
      (_state, _receiver, measurement) => recorded.push(measurement),
      () => hit(200, { targetBuffs: [ward], targetStats: { barrier: 50 } }),
    );
    expect(recorded[0].layerIncoming.interceptors).toBe(250);
    expect(recorded[0].mitigation.interceptors).toBe(125);
    expect(recorded[0].layerIncoming.barrierAbsorbed).toBe(100);
    expect(recorded[0].layerIncoming.defense).toBe(25);
  });
  it('records no incoming damage for layers after a full barrier absorption', () => {
    const recorded: AssessmentDamage[] = [];
    withAssessmentObserver(
      (_state, _receiver, measurement) => recorded.push(measurement),
      () => hit(200, { targetStats: { barrier: 200, dr: 50, temphp: 100 } }),
    );
    expect(recorded[0].layerIncoming.barrierAbsorbed).toBe(200);
    expect(recorded[0].layerIncoming.damageReduction).toBe(0);
    expect(recorded[0].layerIncoming.temporaryHealthAbsorbed).toBe(0);
    expect(recorded[0].layerIncoming.healing).toBe(0);
  });
  it('does nothing at zero power (case 1)', () => {
    expect(hit(0)).toBe(0);
  });

  it('clamps NEGATIVE power to 0 instead of dealing a 1-damage hit (issue #11614)', () => {
    expect(hit(-100)).toBe(0);
  });

  it('passes plain power through (case 2)', () => {
    expect(hit(100)).toBe(100);
  });

  it('has a FLOOR of 1, so a sub-1 hit still lands (case 3)', () => {
    // Math.max(1, power). A rounding-to-zero here makes chip damage vanish.
    expect(hit(0.2)).toBe(1);
  });

  it('applies damageBoost as a percentage (case 4)', () => {
    expect(hit(100, { variables: { damageBoost: 50 } })).toBe(150);
  });

  it('applies the SOURCE setup percent, rounded up (case 5)', () => {
    // 101 * 0.5 = 50.5 -> 51.
    expect(hit(101, { sourceBuffs: [setup('Setup', 0.5)] })).toBe(51);
  });

  it('applies the TARGET setup percent too, after the source (case 6)', () => {
    expect(hit(100, { targetBuffs: [setup('Marked', 0.5)] })).toBe(50);
  });

  it('applies both setups in sequence, rounding up at each (case 7)', () => {
    // 103 becomes 52 and then 26.
    expect(hit(103, { sourceBuffs: [setup('A', 0.5)], targetBuffs: [setup('B', 0.5)] })).toBe(26);
  });

  it('reduces by element resistance, capped at 90% (cases 8, 9)', () => {
    expect(hit(100, { elements: ['fist'], targetStats: { fistResistance: 25 } })).toBe(75);
    // Capped: 200 resistance still leaves 10% through.
    expect(hit(100, { elements: ['fist'], targetStats: { fistResistance: 200 } })).toBe(10);
  });

  it('logs element resistance after damage boosts and before protection', () => {
    const source = makeEntity();
    const target = makeEntity({ fistResistance: 25, protection: 100 });
    const combatState = state();

    dealDamage(
      100,
      { critchance: 100, critmultiplier: 200, damageBoost: 50 },
      source,
      target,
      [],
      undefined,
      undefined,
      undefined,
      combatState,
      undefined,
      ['fist'],
      [],
      undefined,
      'resistanceLogOrder',
    );

    const messages = combatState.combatLog.map((entry) => resolveEnglish(entry.message));
    const critIndex = messages.findIndex((message) => message.includes('Critical Hit'));
    const boostIndex = messages.findIndex((message) => message.includes('Damage Boost'));
    const resistanceIndex = messages.findIndex((message) => message.includes('Fist Resistance'));
    const protectionIndex = messages.findIndex((message) => message.includes('Protection:'));

    expect(critIndex).toBeGreaterThanOrEqual(0);
    expect(boostIndex).toBeGreaterThan(critIndex);
    expect(resistanceIndex).toBeGreaterThan(boostIndex);
    expect(messages[resistanceIndex]).toContain('300');
    expect(messages[resistanceIndex]).toContain('225');
    expect(protectionIndex).toBeGreaterThan(resistanceIndex);
  });

  it('logs effective barrier reduction after barrier resistance', () => {
    const source = makeEntity();
    const target = makeEntity({ barrier: 100, barrierMitigation: 87, barrierDR: 10 });
    const combatState = state();

    dealDamage(
      10,
      {},
      source,
      target,
      [],
      undefined,
      undefined,
      undefined,
      combatState,
      undefined,
      [],
      [],
      undefined,
      'barrierResistanceLog',
    );

    const barrierMessage = combatState.combatLog
      .map(({ message }) => resolveEnglish(message))
      .find((message) => message.includes('Barrier: (mitigation'));

    expect(barrierMessage).toContain('44%');
  });

  it('AMPLIFIES on negative resistance, uncapped (case 10)', () => {
    expect(hit(100, { elements: ['fist'], targetStats: { fistResistance: -50 } })).toBe(150);
  });

  it('averages capped resistance across a dual-element technique (case 11)', () => {
    expect(
      hit(100, {
        elements: ['fist', 'blossom'],
        targetStats: { fistResistance: 10, blossomResistance: 40 },
      }),
    ).toBe(75);
  });

  it('lets a weakness on one school amplify hybrid damage (case 12)', () => {
    expect(
      hit(100, {
        elements: ['blood', 'blossom', 'celestial'],
        targetStats: { blossomResistance: -50 },
      }),
    ).toBe(117);
  });

  it('SPLITS across the target’s living party (case 13)', () => {
    const member = makeEntity();
    const dealt = hit(100, { party: [member] });
    // Root takes half; the member took the other half.
    expect(dealt).toBe(50);
    expect(1e9 - member.stats.hp).toBe(50);
  });
});

/**
 * The DEFENSIVE chain: the order the stages reduce damage in.
 *
 * Ordering is the load-bearing part, so each case is built so that swapping two
 */
describe('dealDamage: the defensive chain', () => {
  /** Runs one hit and reports what each pool lost. */
  const hitDefended = (
    power: number,
    targetStats: Partial<CombatStatsMap>,
  ): { hp: number; barrier: number; temphp: number } => {
    const source = makeEntity();
    const target = makeEntity(targetStats);
    const before = {
      hp: target.stats.hp,
      barrier: target.stats.barrier,
      temphp: target.stats.temphp,
    };
    dealDamage(
      power,
      {},
      source,
      target,
      [],
      undefined,
      undefined,
      undefined,
      state(),
      undefined,
      [] as never,
      [],
      undefined,
      'p',
    );
    return {
      hp: before.hp - target.stats.hp,
      barrier: before.barrier - target.stats.barrier,
      temphp: before.temphp - target.stats.temphp,
    };
  };

  it('spends barrier BEFORE defence, so defence never shrinks the barrier bill (case 13)', () => {
    // 100 damage, 1000 barrier, heavy dr. Barrier absorbs the full PRE-defence 100.
    // If defence ran first the bill would be 50, so the numbers separate the order.
    const r = hitDefended(100, { barrier: 1000, dr: 50 });
    expect(r.barrier).toBe(100);
    expect(r.hp).toBe(0);
  });

  it('leaks past a barrier that cannot cover the hit, and THEN mitigates (case 14)', () => {
    // 100 damage, 40 barrier: 60 leaks, then 50% dr leaves 30.
    const r = hitDefended(100, { barrier: 40, dr: 50 });
    expect(r.barrier).toBe(40);
    expect(r.hp).toBe(30);
  });

  it('spends temp health AFTER defence, on the mitigated number (case 15)', () => {
    // 100 damage, 50% dr, 1000 temp health. Temp health loses the POST-defence 50.
    // Before defence it would lose 100, so this pins the order.
    const r = hitDefended(100, { temphp: 1000, dr: 50 });
    expect(r.temphp).toBe(50);
    expect(r.hp).toBe(0);
  });

  it('runs barrier, then defence, then temp health, then HP (case 16)', () => {
    // 100 -> barrier eats 40 -> 60 -> 50% dr -> 30 -> temp health eats 10 -> 20 HP.
    const r = hitDefended(100, { barrier: 40, dr: 50, temphp: 10 });
    expect(r.barrier).toBe(40);
    expect(r.temphp).toBe(10);
    expect(r.hp).toBe(20);
  });

  it('lets TRUE damage bypass barrier, defence and temp health alike (case 17)', () => {
    const source = makeEntity();
    const target = makeEntity({ barrier: 1000, dr: 90, temphp: 1000 });
    const before = target.stats.hp;
    dealDamage(
      100,
      {},
      source,
      target,
      [],
      undefined,
      undefined,
      undefined,
      state(),
      'true',
      [] as never,
      [],
      undefined,
      'p',
    );
    expect(before - target.stats.hp).toBe(100);
    expect(target.stats.barrier).toBe(1000);
    expect(target.stats.temphp).toBe(1000);
  });

  /**
   * Every one of the five stages in the chain is gated on `damage > 0`, not only
   * on the damage type. Once a hit has been fully absorbed the rest of the chain
   * does not run at all, so a later interceptor never fires and is never consumed.
   *
   * That gate is invisible to anything that models the stages as pass-through
   * functions: absorbing 0 is numerically a no-op, and the only observable is
   * whether the buff was TOUCHED.
   *
   * Case numbers match `self_test_chain` in
   */
  it('stops the chain once the damage is gone, so a later stage never runs (case 19)', () => {
    // A postBarrier interceptor that consumes itself whenever it fires.
    const ward = (): Buff =>
      ({
        name: 'Ward',
        icon: 'icon',
        canStack: true,
        stats: undefined,
        stacks: 1,
        damageInterceptorEffects: [
          {
            phase: 'postBarrier',
            damageModifier: { kind: 'multiply', value: 0.5 },
            effects: [{ kind: 'negate' }],
          },
        ],
      }) as unknown as Buff;

    // Barrier covers the whole hit, so damage is 0 by the time postBarrier would
    // run. The Ward is still there afterwards: it was never reached.
    const absorbed = makeEntity({ barrier: 1000, maxbarrier: 1000 }, [ward()]);
    const source = makeEntity();
    dealDamage(
      100,
      {},
      source,
      absorbed,
      [],
      undefined,
      undefined,
      undefined,
      state(),
      undefined,
      [] as never,
      [],
      undefined,
      'p',
    );
    expect(absorbed.buffs.find((b) => b.name === 'Ward')).toBeDefined();

    // With no barrier the same Ward is reached, halves the hit and consumes itself.
    const reached = makeEntity({}, [ward()]);
    const beforeHp = reached.stats.hp;
    dealDamage(
      100,
      {},
      source,
      reached,
      [],
      undefined,
      undefined,
      undefined,
      state(),
      undefined,
      [] as never,
      [],
      undefined,
      'p',
    );
    expect(beforeHp - reached.stats.hp).toBe(50);
    expect(reached.buffs.find((b) => b.name === 'Ward')).toBeUndefined();
  });
});

describe('dealDamage: intercepted damage tracking', () => {
  it('records damage prevented by a preBarrier interceptor on the target', () => {
    // A preBarrier interceptor that halves incoming damage.
    const ward = (): Buff =>
      ({
        name: 'Intercept Ward',
        icon: 'icon',
        canStack: true,
        stats: undefined,
        stacks: 1,
        damageInterceptorEffects: [
          {
            phase: 'preBarrier',
            damageModifier: { kind: 'multiply', value: 0.5 },
            effects: [{ kind: 'negate' }],
          },
        ],
      }) as unknown as Buff;

    const source = makeEntity();
    const target = makeEntity({}, [ward()]);
    dealDamage(
      100,
      {},
      source,
      target,
      [],
      'Fireball',
      'icon',
      'red',
      state(),
      undefined,
      [] as never,
      [],
      undefined,
      'p',
    );
    expect(target.stats.hp).toBe(1e9 - 50);
    expect(target.effectTracking['Fireball'].intercepted).toBe(50);
  });

  it('does not count barrier or temp health absorption as intercepted', () => {
    const source = makeEntity();
    const target = makeEntity({ barrier: 1000, maxbarrier: 1000, temphp: 1000 }, []);
    dealDamage(
      100,
      {},
      source,
      target,
      [],
      'Fireball',
      'icon',
      'red',
      state(),
      undefined,
      [] as never,
      [],
      undefined,
      'p',
    );
    expect(target.effectTracking['Fireball'].intercepted).toBe(0);
    expect(target.effectTracking['Fireball'].damageTaken).toBe(100);
  });

  it('keeps the intercepted total a whole number when party damage splits to a fractional share (issue #9819)', () => {
    const guardian = (): Buff =>
      ({
        name: 'Canopy',
        icon: 'icon',
        canStack: true,
        stats: undefined,
        stacks: 1,
        guardianHp: 1000,
        guardianMaxHp: 1000,
        guardianIntercept: {
          percent: { value: 50, stat: undefined },
          maxHp: { value: 1000, stat: undefined },
        },
      }) as unknown as Buff;

    const preBarrierWard = (): Buff =>
      ({
        name: 'PreBarrier Ward',
        icon: 'icon',
        canStack: true,
        stats: undefined,
        stacks: 1,
        damageInterceptorEffects: [
          {
            phase: 'preBarrier',
            damageModifier: { kind: 'multiply', value: 1 },
          },
        ],
      }) as unknown as Buff;

    const partyMember = makeEntity();
    const source = makeEntity();
    const target = makeEntity({}, [guardian(), preBarrierWard()]);
    target.party = [partyMember];
    dealDamage(
      101,
      {},
      source,
      target,
      [],
      'Fireball',
      'icon',
      'red',
      state(),
      undefined,
      [] as never,
      [],
      undefined,
      'p',
    );
    expect(Number.isInteger(target.effectTracking['Fireball'].intercepted)).toBe(true);
    expect(target.effectTracking['Fireball'].intercepted).toBe(26);
  });
});
