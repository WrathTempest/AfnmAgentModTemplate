import { executeArtefactTechnique } from '../executeTechnique';
import type { CombatArtefact } from '../../types/entity';
import { getThresholdCombatBuff } from '../../util/getThresholdBuffs';
import { mutateCombatEntity } from '../../util/mutateCombatEntity';
import { heal } from './heal';
import { giveTemporaryHealth } from './giveTemporaryHealth';
/**
 *
 * This is the stage `dealDamage`, `heal`, `barrier` and `giveTemporaryHealth` all
 * run their amount through, so its filtering and its ordering are load-bearing.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { applyTechniqueAmplifiers } from './applyTechniqueAmplifiers';
import { registerExecuteBuffFunc } from './executeBuffRef';
import { executeBuff } from './executeBuff';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff } from '../../types/buff';
import type { CurrentCombatState } from '../../types/combat';
import { zhiwuCombatFollowBuff, zhiwuSap } from '../../data/characters/zhiwuFollowBuffs';
import { barrier } from './barrier';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { getBuffTooltipString } from '../../util/getBuffTooltipString';
import {
  festeringToxicityName,
  ironBlossom,
  razorBlossom,
  toxicBlossom,
} from '../../data/techniques/blossom/blossom';
import { ironthornPlant } from '../../data/techniques/blossom/manual/3/plantIronthorn';
import { heavenbloomPlant } from '../../data/techniques/blossom/manual/6/plantHeavenbloom';
import { corpsebloomPlant } from '../../data/techniques/blossom/4/plantCorpsebloom';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
  registerExecuteBuffFunc(executeBuff);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (buffs: Buff[] = []): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 1000, maxhp: 1000, power: 100 },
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

const state = () => ({ combatLog: [], roundNum: 1 }) as unknown as CurrentCombatState;

type Amp = NonNullable<Buff['techniqueAmplifierEffects']>[number];

const amplifierBuff = (name: string, amps: Amp[], stacks = 1): Buff =>
  ({
    name,
    icon: '',
    canStack: true,
    stats: undefined,
    stacks,
    techniqueAmplifierEffects: amps,
  }) as unknown as Buff;

const mult = (value: number, extra: Partial<Amp> = {}): Amp =>
  ({
    amplifier: { stat: undefined, value },
    appliesTo: ['damage'],
    ...extra,
  }) as Amp;

/** Runs the stage and reports both halves of its result. */
const amplify = (
  amount: number,
  buffs: Buff[],
  opts: { effectType?: 'damage' | 'barrier' | 'heal' | 'tempHealth'; parentBuffs?: string[] } = {},
): { amount: number; wasAmplified: boolean; source: CombatEntity } => {
  const source = makeEntity(buffs);
  const r = applyTechniqueAmplifiers(
    amount,
    source,
    makeEntity(),
    opts.effectType ?? 'damage',
    state(),
    opts.parentBuffs ?? [],
    undefined,
    'p',
  );
  return { amount: r.modifiedAmount, wasAmplified: r.wasAmplified, source };
};

describe('Blossom plant bonuses (issue #16467)', () => {
  const trigger = (buff: Buff, plants: Buff[]) => {
    const source = makeEntity([buff, ...plants]);
    const target = makeEntity();
    source.stats.power = 800;
    source.stats.maxbarrier = 100_000;
    target.stats.hp = target.stats.maxhp = 100_000;
    const combat = state();
    combat.playerState = source;
    combat.enemyState = target;
    executeBuff(buff.afterTechniqueEffects ?? [], buff, source, target, combat, [], undefined, 'test');
    return { damage: 100_000 - target.stats.hp, barrier: source.stats.barrier, target };
  };

  it.each([0, 1, 3])('scales linearly with %i mature Ironthorns or Corpseblooms', (count) => {
    const plants = (plant: Buff) =>
      Array.from({ length: count }, (_, i) => ({ ...plant, stacks: i + 1 }));
    const bonus = 1 + 0.25 * count;
    const ironthorns = [...plants(ironthornPlant.mature), ironthornPlant.growing];
    expect(trigger({ ...razorBlossom, stacks: 90 }, ironthorns).damage).toBe(14580 * bonus);
    expect(trigger({ ...ironBlossom, stacks: 90 }, ironthorns).barrier).toBe(9720 * bonus);
    const { target } = trigger({ ...toxicBlossom, stacks: 80 }, plants(corpsebloomPlant.mature));
    expect(target.buffs.find((b) => b.name === festeringToxicityName)?.stacks).toBe(80 * bonus);
  });

  it.each([
    [1, 1.3],
    [3, 1.9],
    [5, 2.5],
    [10, 4],
  ])('applies the bonus from %i Heavenblooms once per Blossom hit', (count, multiplier) => {
    const bloom = heavenbloomPlant.mature;
    const others = Array.from({ length: count - 1 }, () => ({ ...bloom, stacks: 1 }));
    const razor = { ...razorBlossom, stacks: 10 };
    expect(trigger(razor, [bloom, ...others]).damage).toBe(1080 * multiplier);
    expect(trigger(bloom, others).damage).toBe(1200 * multiplier);
  });
});

describe('applyTechniqueAmplifiers', () => {
  it('preserves the established source snapshot across successive amplifier effects', () => {
    const drain = amplifierBuff('Drain', [
      mult(2, {
        effects: [{ kind: 'damageSelf', amount: { value: 200, stat: undefined } }],
      }),
    ]);
    const followUp = amplifierBuff('Follow-up', [
      mult(2, {
        trigger: { kind: 'condition', condition: 'hp > 900' },
      }),
    ]);
    const result = amplify(100, [drain, followUp]);
    expect(result.source.stats.hp).toBe(800);
    expect(result.amount).toBe(400);
  });
  it('evaluates stat and internal-state scaling with the standard cap', () => {
    const buff = amplifierBuff('Scaled', [
      {
        amplifier: {
          value: 0.01,
          stat: 'power',
          eqn: 'charge',
          max: { value: 3, stat: undefined },
        },
        appliesTo: ['damage'],
      },
    ]);
    buff.internalState = { charge: 4 };
    expect(amplify(100, [buff]).amount).toBe(300);
  });

  it('exposes the running amount to multiplier equations', () => {
    const buff = amplifierBuff('Scaled', [
      {
        amplifier: { value: 1, stat: undefined, additiveEqn: 'amount / 1000' },
        appliesTo: ['damage'],
      },
    ]);
    expect(amplify(100, [amplifierBuff('First', [mult(2)]), buff]).amount).toBe(240);
  });

  it('renders each amplifier using its own scaling', () => {
    const buff = amplifierBuff('Two', [mult(1.5), mult(2, { appliesTo: ['heal'] })]);
    const tooltip = getBuffTooltipString(buff).tooltip;
    expect(tooltip).toContain('50%');
    expect(tooltip).toContain('100%');
    expect(tooltip).not.toContain('{amplifier.');
  });

  it('describes the Sap percentage and per-stack amplification', () => {
    expect(getBuffTooltipString(zhiwuSap).tooltip).toContain('3%');
    expect(getBuffTooltipString(zhiwuSap).tooltip).not.toContain('{amplifier.percent}');
    expect(getBuffTooltipString({ ...zhiwuSap, tooltip: undefined }).tooltip).toContain(
      'per stack',
    );
  });
  it('adds the per-stack bonus rather than compounding the multiplier', () => {
    const buff = amplifierBuff(
      'Stacked',
      [
        {
          amplifier: { value: 0.03, stat: undefined, scaling: 'stacks', additiveEqn: '1' },
          appliesTo: ['barrier'],
        },
      ],
      10,
    );
    expect(amplify(1000, [buff], { effectType: 'barrier' }).amount).toBe(1300);
  });

  it('stores Sap per damage trigger, spends it on one barrier, and starts fresh', () => {
    const source = makeEntity([{ ...zhiwuCombatFollowBuff, name: 'Zhiwu', icon: '' }]);
    const target = makeEntity();
    source.stats.maxbarrier = 10000;
    const combatState = state();
    combatState.playerState = source;
    combatState.enemyState = target;
    const damage = () => triggerEffectsImpl('use.damage', source, target, combatState, []);
    const gainBarrier = (amount: number) =>
      barrier(
        amount,
        source,
        target,
        getVariablesFromEntity(source, target),
        'Test barrier',
        undefined,
        undefined,
        combatState,
        [],
        undefined,
        'test',
        false,
      );
    damage();
    damage();
    damage();
    expect(source.buffs.find((buff) => buff.name === zhiwuSap.name)?.stacks).toBe(3);
    gainBarrier(1000);
    expect(source.stats.barrier).toBe(1090);
    expect(source.buffs.find((buff) => buff.name === zhiwuSap.name)).toBeUndefined();
    gainBarrier(1000);
    expect(source.stats.barrier).toBe(2090);
    damage();
    expect(source.buffs.find((buff) => buff.name === zhiwuSap.name)?.stacks).toBe(1);
  });

  it('preserves Sap on zero barrier but consumes it when a tiny gain rounds down', () => {
    const source = makeEntity([{ ...zhiwuSap }]);
    const target = makeEntity();
    source.stats.maxbarrier = 10000;
    const combatState = state();
    combatState.playerState = source;
    combatState.enemyState = target;
    const gainBarrier = (amount: number) =>
      barrier(
        amount,
        source,
        target,
        getVariablesFromEntity(source, target),
        'Test barrier',
        undefined,
        undefined,
        combatState,
        [],
        undefined,
        'test',
        false,
      );
    gainBarrier(0);
    expect(source.buffs.find((buff) => buff.name === zhiwuSap.name)?.stacks).toBe(1);
    gainBarrier(1);
    expect(source.stats.barrier).toBe(1);
    expect(source.buffs.find((buff) => buff.name === zhiwuSap.name)).toBeUndefined();
  });

  it('passes the amount through when no buff amplifies (case 1)', () => {
    const r = amplify(100, []);
    expect(r.amount).toBe(100);
    expect(r.wasAmplified).toBe(false);
  });

  it('rounds amplified damage up (case 2)', () => {
    // 101 * 1.5 = 151.5 -> 152.
    const r = amplify(101, [amplifierBuff('Mirrored', [mult(1.5)])]);
    expect(r.amount).toBe(152);
    expect(r.wasAmplified).toBe(true);
  });

  it('only fires for an effect type in appliesTo (case 3)', () => {
    const buff = amplifierBuff('Mirrored', [mult(2)]);
    expect(amplify(100, [buff]).amount).toBe(200);
    expect(amplify(100, [buff], { effectType: 'heal' }).amount).toBe(100);
  });

  it('skips a buff already on the parent chain (case 4)', () => {
    // The loop guard: an amplifier whose own effects re-enter this stage must not
    // amplify itself again.
    const buff = amplifierBuff('Mirrored', [mult(2)]);
    expect(amplify(100, [buff], { parentBuffs: ['Mirrored'] }).amount).toBe(100);
  });

  it('gates on the amplifier trigger (case 5)', () => {
    const gated = (expression: string) =>
      amplifierBuff('Gated', [mult(2, { trigger: { kind: 'condition', condition: expression } })]);
    // Non-zero passes, zero fails.
    expect(amplify(100, [gated('1')]).amount).toBe(200);
    expect(amplify(100, [gated('0')]).amount).toBe(100);
  });

  it('exposes the RUNNING amount to the trigger (case 6)', () => {
    // `amount` in the trigger scope is the amount as amplified so far, not the
    // amount this stage was called with.
    const gated = amplifierBuff('Gated', [
      mult(2, { trigger: { kind: 'condition', condition: 'amount - 100' } }),
    ]);
    expect(amplify(100, [gated]).amount).toBe(100);
    expect(amplify(101, [gated]).amount).toBe(202);
  });

  it('exposes the holder’s stacks to the trigger (case 7)', () => {
    const gated = (stacks: number) =>
      amplifierBuff(
        'Gated',
        [mult(2, { trigger: { kind: 'condition', condition: 'stacks - 2' } })],
        stacks,
      );
    expect(amplify(100, [gated(2)]).amount).toBe(100);
    expect(amplify(100, [gated(3)]).amount).toBe(200);
  });

  it('applies only the FIRST matching amplifier on a buff (case 8)', () => {
    // Both match, but the loop breaks after the first.
    const buff = amplifierBuff('Two', [mult(2), mult(10)]);
    expect(amplify(100, [buff]).amount).toBe(200);
  });

  it('does NOT let a non-matching amplifier consume the first-match slot (case 9)', () => {
    // The appliesTo miss continues rather than breaking, so the second entry
    // still gets its turn.
    const buff = amplifierBuff('Two', [
      mult(10, { appliesTo: ['heal'] }),
      mult(2, { appliesTo: ['damage'] }),
    ]);
    expect(amplify(100, [buff]).amount).toBe(200);
  });

  it('does NOT let a failing trigger consume the first-match slot (case 10)', () => {
    const buff = amplifierBuff('Two', [
      mult(10, { trigger: { kind: 'condition', condition: '0' } }),
      mult(2),
    ]);
    expect(amplify(100, [buff]).amount).toBe(200);
  });

  it('chains buffs, each on the previous result (case 11)', () => {
    const r = amplify(100, [amplifierBuff('A', [mult(2)]), amplifierBuff('B', [mult(3)])]);
    // 100 -> 200 -> 600, not 100 * (2 + 3).
    expect(r.amount).toBe(600);
  });

  it('never returns a negative amount (case 12)', () => {
    expect(amplify(100, [amplifierBuff('Inverted', [mult(-2)])]).amount).toBe(0);
  });

  it('runs the amplifier’s own effects, which can consume the buff (case 13)', () => {
    const buff = amplifierBuff('Consumed', [mult(2, { effects: [{ kind: 'negate' }] })]);
    const r = amplify(100, [buff]);
    expect(r.amount).toBe(200);
    expect(r.source.buffs.find((b) => b.name === 'Consumed')).toBeUndefined();
  });

  it('leaks wasAmplified across buffs, so a no-op amplifier still runs its effects (case 14)', () => {
    // `wasAmplified` is declared outside both loops and never reset. Once ANY
    // buff has amplified, a later buff whose own multiplier changed nothing still
    // executes its effects. B multiplies by 1, so on its own it would not.
    const withA = amplify(100, [
      amplifierBuff('A', [mult(2)]),
      amplifierBuff('B', [mult(1, { effects: [{ kind: 'negate' }] })]),
    ]);
    expect(withA.source.buffs.find((b) => b.name === 'B')).toBeUndefined();

    const withoutA = amplify(100, [
      amplifierBuff('B', [mult(1, { effects: [{ kind: 'negate' }] })]),
    ]);
    expect(withoutA.source.buffs.find((b) => b.name === 'B')).toBeDefined();
  });
});

describe('Insight paths', () => {
  const pill = (name: string, stacks = 1): Buff => ({
    name,
    stacks,
    buffType: 'Pill',
    icon: '',
    canStack: true,
    stats: undefined,
  });
  it('multiplies all four effects by distinct live pill buffs, not stacks or expired buffs', () => {
    const insight = getThresholdCombatBuff('digestion', 'major', 1, 'Quintessential Insight').buff;
    const source = makeEntity([insight, pill('A', 8), pill('A'), pill('B'), pill('Expired', 0)]);
    for (const effectType of ['damage', 'heal', 'barrier', 'tempHealth'] as const) {
      expect(
        applyTechniqueAmplifiers(
          1000,
          source,
          makeEntity(),
          effectType,
          state(),
          [],
          undefined,
          'test',
          false,
        ).modifiedAmount,
      ).toBe(1120);
    }
    mutateCombatEntity(source, (entity) => {
      entity.buffs = [insight];
    });
    expect(
      applyTechniqueAmplifiers(
        1000,
        source,
        makeEntity(),
        'damage',
        state(),
        [],
        undefined,
        'test',
        false,
      ).modifiedAmount,
    ).toBe(1000);
  });
  it('preserves the existing exclusion of flat healing and temporary health', () => {
    const source = makeEntity([
      getThresholdCombatBuff('digestion', 'major', 1, 'Quintessential Insight').buff,
      pill('A'),
    ]);
    source.stats.hp = 0;
    const variables = getVariablesFromEntity(source);
    heal(
      100,
      source,
      source,
      variables,
      undefined,
      undefined,
      undefined,
      state(),
      [],
      undefined,
      'test',
      false,
    );
    expect(source.stats.hp).toBe(100);
    giveTemporaryHealth(
      100,
      source,
      source,
      getVariablesFromEntity(source),
      undefined,
      undefined,
      undefined,
      state(),
      [],
      undefined,
      'test',
      false,
    );
    expect(source.stats.temphp).toBe(100);
  });
  it('emits the existing Formation trigger exactly once per tier at round end', () => {
    const insight = getThresholdCombatBuff('digestion', 'major', 1, 'Heavenbinding Insight').buff;
    const listener: Buff = {
      name: 'Formation Listener',
      icon: '',
      stacks: 1,
      canStack: false,
      stats: undefined,
      triggeredBuffEffects: [
        {
          trigger: 'Formation',
          effects: [
            {
              kind: 'setState',
              key: 'activations',
              mode: 'add',
              value: { value: 1, stat: undefined },
            },
          ],
        },
      ],
    };
    const source = makeEntity([insight, listener]);
    executeBuff(
      insight.onRoundEffects ?? [],
      insight,
      source,
      makeEntity(),
      state(),
      [],
      undefined,
      'test',
    );
    expect(
      source.buffs.find((buff) => buff.name === listener.name)?.internalState?.activations,
    ).toBe(2);
  });
});

describe('Meridians awakening', () => {
  it.each([0, 1, 2])(
    'halves barrier and converts the original amount at major index %i',
    (index) => {
      const source = makeEntity([
        getThresholdCombatBuff('meridians', 'major', index, 'Ambrosial Meridians').buff,
      ]);
      source.stats.maxbarrier = 1000;
      barrier(
        100,
        source,
        makeEntity(),
        getVariablesFromEntity(source),
        undefined,
        undefined,
        undefined,
        state(),
        [],
        undefined,
        'test',
        false,
      );
      expect(source.stats.barrier).toBe(50);
      expect(source.stats.temphp).toBe(10 * (index + 1));
    },
  );

  it('converts the boosted barrier amount', () => {
    const source = makeEntity([
      getThresholdCombatBuff('meridians', 'major', 0, 'Ambrosial Meridians').buff,
    ]);
    source.stats.maxbarrier = 1000;
    source.stats.barrierBoost = 100;
    barrier(
      100,
      source,
      makeEntity(),
      getVariablesFromEntity(source),
      undefined,
      undefined,
      undefined,
      state(),
      [],
      undefined,
      'test',
    );
    expect(source.stats.barrier).toBe(100);
    expect(source.stats.temphp).toBe(20);
  });

  it('builds momentum per artefact damage hit, gives critical hits the same gain, and halves at round end', () => {
    const buff = getThresholdCombatBuff('meridians', 'major', 0, 'Cataclysmic Meridians').buff;
    const source = makeEntity([buff]);
    source.stats.artefactpower = 100;
    source.stats.artefactCritChance = 100;
    source.stats.critmultiplier = 100;
    const target = makeEntity();
    target.stats.hp = 100000;
    target.stats.maxhp = 100000;
    target.stats.barrier = 10000;
    target.stats.maxbarrier = 10000;
    const technique = {
      icon: '',
      effects: [
        {
          kind: 'damage',
          amount: { value: 1, stat: 'artefactpower' },
          hits: { value: 2, stat: undefined },
        },
      ],
    } satisfies CombatArtefact['techniques'][number];
    const artefact: CombatArtefact = {
      name: 'Test Artefact',
      description: '',
      kind: 'artefact',
      icon: '',
      realm: 'mundane',
      rarity: 'mundane',
      stacks: 1,
      techniques: [technique],
      animations: [],
    };
    executeArtefactTechnique(technique, artefact, source, target, state());
    expect(source.buffs[0].internalState?.momentum).toBe(2);
    expect(getVariablesFromEntity(source).get('artefactpower')).toBe(110);
    executeBuff(buff.onRoundEffects ?? [], buff, source, target, state(), [], undefined, 'round');
    expect(source.buffs[0].internalState?.momentum).toBe(1);
    expect(getVariablesFromEntity(source).get('artefactpower')).toBe(105);
    mutateCombatEntity(source, (entity) => {
      entity.stats.artefactCritChance = 0;
    });
    executeArtefactTechnique(technique, artefact, source, target, state());
    expect(source.buffs[0].internalState?.momentum).toBe(3);
    executeBuff(
      [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
      buff,
      source,
      target,
      state(),
      [],
      undefined,
      'ordinary',
    );
    expect(source.buffs[0].internalState?.momentum).toBe(3);
  });
});

describe('Muscles specialist amplifiers', () => {
  it.each(['Apocalyptic Muscles', 'Numinous Muscles'])(
    'ramps and caps %s without changing Power',
    (path) => {
      for (const tier of [1, 2]) {
        const buff = getThresholdCombatBuff('muscles', 'major', tier - 1, path).buff;
        const source = makeEntity([buff]);
        const target = makeEntity();
        const combat = state();
        const effectType = path === 'Apocalyptic Muscles' ? 'damage' : 'heal';
        const unaffected = path === 'Apocalyptic Muscles' ? 'heal' : 'damage';
        const amount = () =>
          applyTechniqueAmplifiers(1000, source, target, effectType, combat, [], undefined, 'test')
            .modifiedAmount;
        expect(amount()).toBe(1100 + 100 * (tier - 1));
        executeBuff(
          buff.onRoundEffects ?? [],
          buff,
          source,
          target,
          combat,
          [],
          undefined,
          'round',
        );
        const increment = (50 + 10 * (tier - 1)) / 2;
        expect(amount()).toBe(1100 + 100 * (tier - 1) + increment);
        expect(
          applyTechniqueAmplifiers(1000, source, target, unaffected, combat, [], undefined, 'test')
            .modifiedAmount,
        ).toBe(1000);
        for (let round = 1; round < 60; round++)
          executeBuff(
            buff.onRoundEffects ?? [],
            buff,
            source,
            target,
            combat,
            [],
            undefined,
            'round',
          );
        expect(amount()).toBe(2500 + 300 * (tier - 1));
        expect(getVariablesFromEntity(source).get('power')).toBe(100);
        if (path === 'Numinous Muscles') {
          for (const kind of ['barrier', 'tempHealth'] as const) {
            expect(
              applyTechniqueAmplifiers(1000, source, target, kind, combat, [], undefined, 'test')
                .modifiedAmount,
            ).toBe(2500 + 300 * (tier - 1));
          }
        }
      }
    },
  );
});
