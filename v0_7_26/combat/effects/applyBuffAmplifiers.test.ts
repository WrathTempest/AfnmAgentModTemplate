/**
 * applyBuffAmplifiers: the stage that changes how many stacks an incoming buff
 * lands with.
 *
 * It is the sibling of applyTechniqueAmplifiers and reads almost line for line
 * the same. Four things differ, and every one of them is silent if you port one
 * from the other:
 *
 *   - it matches on name OR buffType OR flag, not on an appliesTo list;
 *   - it has an `add` modifier as well as `multiply`;
 *   - its amplifier effects are NOT gated on wasAmplified, so it has none of the
 *     cross-buff leak that its sibling does;
 *   - it hands executeBuff no context, so the effects cannot read the amount.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { applyBuffAmplifiers } from './applyBuffAmplifiers';
import { executeBuff } from './executeBuff';
import { registerExecuteBuffFunc } from './executeBuffRef';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff } from '../../types/buff';
import type { CurrentCombatState } from '../../types/combat';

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

const state = (player: CombatEntity, enemy: CombatEntity) =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
  }) as unknown as CurrentCombatState;

/** A plain buff, the thing being created. */
const incoming = (fields: Record<string, unknown> = {}): Buff =>
  ({
    name: 'Incoming',
    icon: '',
    canStack: true,
    stats: undefined,
    stacks: 1,
    ...fields,
  }) as unknown as Buff;

/** A buff holding one buffAmplifierEffects entry. */
const amplifierBuff = (
  name: string,
  amplifier: Record<string, unknown>,
  stacks = 1,
  extra: Record<string, unknown>[] = [],
): Buff =>
  ({
    name,
    icon: '',
    canStack: true,
    stats: undefined,
    stacks,
    buffAmplifierEffects: [amplifier, ...extra],
  }) as unknown as Buff;

/** A `negate` on the holder, which is how an amplifier consumes itself. */
const consumeSelf = [{ kind: 'negate', target: 'self' }];

const run = (
  buffs: Buff[],
  amount: number,
  opts: { incoming?: Buff; parentBuffs?: string[] } = {},
): { modifiedAmount: number; wasAmplified: boolean; remaining: string[] } => {
  const entity = makeEntity(buffs);
  const opponent = makeEntity();
  const result = applyBuffAmplifiers(
    opts.incoming ?? incoming(),
    amount,
    entity,
    opponent,
    state(entity, opponent),
    opts.parentBuffs ?? [],
    'p',
  );
  return { ...result, remaining: entity.buffs.map((b) => b.name) };
};

describe('applyBuffAmplifiers', () => {
  it('returns the amount untouched with no amplifiers (case 1)', () => {
    const result = run([], 3);
    expect(result.modifiedAmount).toBe(3);
    expect(result.wasAmplified).toBe(false);
  });

  it('adds stacks (case 2)', () => {
    const result = run([amplifierBuff('A', { target: 'Incoming', modifier: { kind: 'add', value: 2 } })], 3);
    expect(result.modifiedAmount).toBe(5);
    expect(result.wasAmplified).toBe(true);
  });

  it('evaluates additive scaling with amplifier stacks and the incoming amount', () => {
    const buff = amplifierBuff(
      'A',
      {
        target: 'Incoming',
        modifier: { kind: 'add', value: { value: 1, stat: undefined, eqn: 'stacks + amount' } },
      },
      2,
    );
    expect(run([buff], 3).modifiedAmount).toBe(8);
  });

  it('evaluates multiplicative scaling with stored values and internal state before flooring', () => {
    const buff = amplifierBuff('A', {
      target: 'Incoming',
      modifier: { kind: 'multiply', value: { value: 1, stat: undefined, eqn: 'base + bonus' } },
    });
    buff.storedValues = { base: 1 };
    buff.internalState = { bonus: 0.5 };
    expect(run([buff], 3).modifiedAmount).toBe(4);
  });

  it('multiplies and FLOORS (case 3)', () => {
    // 3 * 1.5 = 4.5 -> 4.
    expect(
      run([amplifierBuff('A', { target: 'Incoming', modifier: { kind: 'multiply', value: 1.5 } })], 3)
        .modifiedAmount,
    ).toBe(4);
  });

  it('matches on name, buffType or flag (case 4)', () => {
    const byName = amplifierBuff('A', { target: 'Incoming', modifier: { kind: 'add', value: 2 } });
    const byType = amplifierBuff('A', { target: 'Poison', modifier: { kind: 'add', value: 2 } });
    const byFlag = amplifierBuff('A', { target: 'burning', modifier: { kind: 'add', value: 2 } });
    const target = incoming({ buffType: 'Poison', flag: 'burning' });

    expect(run([byName], 3, { incoming: target }).modifiedAmount).toBe(5);
    expect(run([byType], 3, { incoming: target }).modifiedAmount).toBe(5);
    expect(run([byFlag], 3, { incoming: target }).modifiedAmount).toBe(5);
    // A miss on all three leaves it alone.
    expect(run([byType], 3, { incoming: incoming() }).modifiedAmount).toBe(3);
  });

  it('skips a buff already on the parent chain (case 5)', () => {
    const amp = amplifierBuff('A', { target: 'Incoming', modifier: { kind: 'add', value: 2 } });
    expect(run([amp], 3, { parentBuffs: ['A'] }).modifiedAmount).toBe(3);
  });

  it('gates on the trigger, which reads the RUNNING amount and the holder`s stacks (case 6)', () => {
    // `amount` reaches the condition through the child scope this stage builds.
    const byAmount = amplifierBuff('A', {
      target: 'Incoming',
      trigger: { kind: 'condition', condition: 'amount >= 3' },
      modifier: { kind: 'add', value: 2 },
    });
    expect(run([byAmount], 3).modifiedAmount).toBe(5);
    expect(run([byAmount], 2).modifiedAmount).toBe(2);

    // The holder's stacks reach it twice over: in that same child scope, and as
    // evaluateCondition's third argument, which is what `buff: 'self'` reads.
    const byStacks = (stacks: number) =>
      amplifierBuff(
        'A',
        {
          target: 'Incoming',
          trigger: { kind: 'buff', buff: 'self', mode: 'more', count: 2 },
          modifier: { kind: 'add', value: 2 },
        },
        stacks,
      );
    expect(run([byStacks(2)], 3).modifiedAmount).toBe(5);
    expect(run([byStacks(1)], 3).modifiedAmount).toBe(3);
  });

  it('uses only the FIRST matching entry per buff (case 7)', () => {
    const buff = amplifierBuff(
      'A',
      { target: 'Incoming', modifier: { kind: 'add', value: 2 } },
      1,
      [{ target: 'Incoming', modifier: { kind: 'add', value: 100 } }],
    );
    expect(run([buff], 3).modifiedAmount).toBe(5);
  });

  it('a target miss does not consume that one slot (case 8)', () => {
    const buff = amplifierBuff(
      'A',
      { target: 'SomethingElse', modifier: { kind: 'add', value: 100 } },
      1,
      [{ target: 'Incoming', modifier: { kind: 'add', value: 2 } }],
    );
    expect(run([buff], 3).modifiedAmount).toBe(5);
  });

  it('nor does a failing trigger (case 9)', () => {
    const buff = amplifierBuff(
      'A',
      {
        target: 'Incoming',
        trigger: { kind: 'equation', equation: '1 == 0' },
        modifier: { kind: 'add', value: 100 },
      },
      1,
      [{ target: 'Incoming', modifier: { kind: 'add', value: 2 } }],
    );
    expect(run([buff], 3).modifiedAmount).toBe(5);
  });

  it('chains buffs, each on the previous result (case 10)', () => {
    // 3 + 2 = 5, then 5 * 2 = 10.
    const result = run(
      [
        amplifierBuff('A', { target: 'Incoming', modifier: { kind: 'add', value: 2 } }),
        amplifierBuff('B', { target: 'Incoming', modifier: { kind: 'multiply', value: 2 } }),
      ],
      3,
    );
    expect(result.modifiedAmount).toBe(10);
  });

  it('never returns a negative amount (case 11)', () => {
    expect(
      run([amplifierBuff('A', { target: 'Incoming', modifier: { kind: 'add', value: -10 } })], 3)
        .modifiedAmount,
    ).toBe(0);
  });

  it('runs the amplifier`s own effects, which can consume it (case 12)', () => {
    const result = run(
      [
        amplifierBuff('A', {
          target: 'Incoming',
          modifier: { kind: 'add', value: 2 },
          effects: consumeSelf,
        }),
      ],
      3,
    );
    expect(result.modifiedAmount).toBe(5);
    expect(result.remaining).not.toContain('A');
  });

  it('runs those effects even when the modifier changed NOTHING (case 13)', () => {
    // The difference from applyTechniqueAmplifiers, and the whole reason this file
    // is worth its own port. There, effects are gated on a wasAmplified flag that
    // is declared outside both loops and never reset, so a no-op amplifier consumes
    // itself only when some earlier buff happened to change the amount. Here there
    // is no gate at all: a x1 amplifier consumes itself on its own.
    const noop = amplifierBuff('B', {
      target: 'Incoming',
      modifier: { kind: 'multiply', value: 1 },
      effects: consumeSelf,
    });
    const alone = run([noop], 3);
    expect(alone.modifiedAmount).toBe(3);
    expect(alone.wasAmplified).toBe(false);
    expect(alone.remaining).not.toContain('B');

    // And it behaves the same way with another amplifier in front of it, where the
    // sibling function's behaviour would change.
    const withOther = run(
      [amplifierBuff('A', { target: 'Incoming', modifier: { kind: 'add', value: 2 } }), noop],
      3,
    );
    expect(withOther.remaining).not.toContain('B');
  });

  it('keeps a buff its effects only partly consumed (case 14)', () => {
    // The removal test is `!buffStillExists || buff.stacks <= 0`, so spending one
    // of two stacks is not enough. Case 12 covers the other arm.
    const partial = amplifierBuff(
      'A',
      {
        target: 'Incoming',
        modifier: { kind: 'add', value: 2 },
        effects: [{ kind: 'consumeSelf', buff: 'A', amount: { value: 1, stat: undefined } }],
      },
      2,
    );
    const result = run([partial], 3);
    expect(result.remaining).toContain('A');
    expect(result.modifiedAmount).toBe(5);
  });

  it('leaves the amount alone for an unknown modifier kind (case 15)', () => {
    // There is no else branch, so an unrecognised kind falls through as a no-op
    // rather than throwing. It still runs its effects, by case 13's rule.
    const result = run(
      [amplifierBuff('A', { target: 'Incoming', modifier: { kind: 'divide', value: 2 } })],
      3,
    );
    expect(result.modifiedAmount).toBe(3);
    expect(result.wasAmplified).toBe(false);
  });
});
