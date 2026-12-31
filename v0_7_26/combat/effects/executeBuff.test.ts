import { t } from '../../util/translation';
/**
 * The executeBuff DISPATCH SKELETON: what decides whether an effect runs at all,
 * and in what order the gates apply. The twenty effect kinds themselves are their
 * own files and have their own tests; this pins the control flow around them.
 *
 * failure names the assertion to read here.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { executeBuff } from './executeBuff';
import { registerExecuteBuffFunc } from './executeBuffRef';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff, BuffEffect } from '../../types/buff';
import type { CurrentCombatState } from '../../types/combat';
import { getEnemyDefensivePowerMultiplier } from '../../util/battleLengthToTTK';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
  registerExecuteBuffFunc(executeBuff);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (buffs: Buff[] = [], stats: Partial<CombatStatsMap> = {}): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 1000, maxhp: 1000, power: 100, ...stats },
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

const makeBuff = (name: string, overrides: Partial<Buff> = {}): Buff =>
  ({
    name,
    icon: '',
    canStack: true,
    stats: undefined,
    stacks: 1,
    ...overrides,
  }) as unknown as Buff;

/** A `damageSelf` of the given amount, so an effect's arrival is visible as HP. */
const selfHit = (value: number, overrides: Partial<BuffEffect> = {}): BuffEffect =>
  ({
    kind: 'damageSelf',
    amount: { value, stat: undefined },
    damageType: 'true',
    ...overrides,
  }) as BuffEffect;

/** Runs a buff's effects and reports the HP its owner lost. */
const run = (
  effects: BuffEffect[],
  buffOverrides: Partial<Buff> = {},
  opts: { parentBuffs?: string[]; ownerBuffs?: Buff[]; allies?: CombatEntity[] } = {},
): { lost: number; source: CombatEntity } => {
  const buff = makeBuff('Subject', buffOverrides);
  const source = makeEntity([buff, ...(opts.ownerBuffs ?? [])]);
  source.party = opts.allies;
  const target = makeEntity();
  const before = source.stats.hp;
  executeBuff(
    effects,
    buff,
    source,
    target,
    state(source, target),
    opts.parentBuffs ?? [],
    undefined,
    'p',
  );
  return { lost: before - source.stats.hp, source };
};

describe('executeBuff: the dispatch skeleton', () => {
  it('does nothing for an empty effect list (case 1)', () => {
    expect(run([]).lost).toBe(0);
  });

  it('runs each effect in order (case 2)', () => {
    expect(run([selfHit(10), selfHit(20)]).lost).toBe(30);
  });

  it('skips every effect when the BUFF condition fails (case 3)', () => {
    expect(run([selfHit(10)], { condition: { kind: 'chance', percentage: 0 } }).lost).toBe(0);
    expect(run([selfHit(10)], { condition: { kind: 'chance', percentage: 100 } }).lost).toBe(10);
  });

  it('consumes the buff on a failed condition only with removeOnConditionFailed (case 4)', () => {
    const kept = run([selfHit(10)], { condition: { kind: 'chance', percentage: 0 } });
    expect(kept.source.buffs.find((b) => b.name === 'Subject')).toBeDefined();

    const dropped = run([selfHit(10)], {
      condition: { kind: 'chance', percentage: 0 },
      removeOnConditionFailed: true,
    });
    expect(dropped.source.buffs.find((b) => b.name === 'Subject')).toBeUndefined();
  });

  it('skips ONE effect on its own failed condition, not the rest (case 5)', () => {
    // The per-effect gate continues; it does not abandon the list.
    const r = run([selfHit(10, { condition: { kind: 'chance', percentage: 0 } }), selfHit(20)]);
    expect(r.lost).toBe(20);
  });

  it('checks ally health conditions across party members (case 5a)', () => {
    const conditionalDamage = selfHit(10, {
      condition: { kind: 'hp', target: 'ally', percentage: 50, mode: 'less' },
    });
    const healthyAlly = makeEntity([], { hp: 900, maxhp: 1000 });
    const woundedAlly = makeEntity([], { hp: 400, maxhp: 1000 });

    expect(run([conditionalDamage], {}, { allies: [healthyAlly] }).lost).toBe(0);
    expect(run([conditionalDamage], {}, { allies: [healthyAlly, woundedAlly] }).lost).toBe(10);
    expect(run([conditionalDamage]).lost).toBe(0);
  });

  it('reads `stacks` from the buff, floored at 1 (case 6)', () => {
    // createBuffVariables seeds stacks as max(1, buff.stacks), so a zero-stack
    // buff still scales as one rather than to nothing.
    const scaled = (stacks: number) =>
      run(
        [
          {
            kind: 'damageSelf',
            amount: { value: 10, stat: undefined, scaling: 'stacks' },
            damageType: 'true',
          } as BuffEffect,
        ],
        {
          stacks,
        },
      ).lost;
    expect(scaled(3)).toBe(30);
    expect(scaled(0)).toBe(10);
  });

  it('exposes internalState to effect expressions (case 7)', () => {
    const r = run(
      [
        {
          kind: 'damageSelf',
          amount: { value: 10, stat: undefined, scaling: 'ticks' },
          damageType: 'true',
        } as BuffEffect,
      ],
      { internalState: { ticks: 4 } },
    );
    expect(r.lost).toBe(40);
  });

  it('applies statChanges as a CHILD scope, seen only by that effect (case 8)', () => {
    // statChanges is `current + delta`, and only the effect carrying it sees the
    // shifted value; a later effect reads the unshifted scope again.
    const withChange = {
      kind: 'damageSelf',
      amount: { value: 1, stat: 'power' },
      damageType: 'true',
      statChanges: { power: { value: 50, stat: undefined } },
    } as unknown as BuffEffect;
    const plain = {
      kind: 'damageSelf',
      amount: { value: 1, stat: 'power' },
      damageType: 'true',
    } as unknown as BuffEffect;
    expect(run([withChange]).lost).toBe(150);
    expect(run([withChange, plain]).lost).toBe(250);
  });

  it('fires a `trigger` effect once per evaluated count (case 9)', () => {
    // The listener damages its holder 7 per firing, so the count is readable.
    const listener = makeBuff('Listener', {
      triggeredBuffEffects: [{ trigger: 'customPulse', effects: [selfHit(7)] }],
    });
    const fire = (value: number) =>
      run(
        [
          {
            kind: 'trigger',
            triggerKey: 'customPulse',
            amount: { value, stat: undefined },
          } as BuffEffect,
        ],
        {},
        { ownerBuffs: [listener] },
      ).lost;
    expect(fire(1)).toBe(7);
    expect(fire(3)).toBe(21);
    expect(fire(0)).toBe(0);
  });

  it('passes the buff’s own name down the parent chain (case 10)', () => {
    // The loop guard: a listener that is already on the chain must not re-fire.
    // Here the buff triggers a key its OWN triggeredBuffEffects listen for.
    const selfListening = makeBuff('Subject', {
      triggeredBuffEffects: [{ trigger: 'loopKey', effects: [selfHit(5)] }],
    });
    const source = makeEntity([selfListening]);
    const target = makeEntity();
    const before = source.stats.hp;
    executeBuff(
      [
        {
          kind: 'trigger',
          triggerKey: 'loopKey',
          amount: { value: 1, stat: undefined },
        } as BuffEffect,
      ],
      selfListening,
      source,
      target,
      state(source, target),
      [],
      undefined,
      'p',
    );
    expect(before - source.stats.hp).toBe(0);
  });

  it('skips an effect whose triggerKey was BLOCKED, and only that one (case 12)', () => {
    // An ordinary effect carrying a triggerKey fires it once and is abandoned if a
    // blocker answered. The `trigger` KIND has no such gate: it fires its count
    // and carries on regardless.
    const blocker = makeBuff('Blocker', {
      blockTriggerEffects: [{ trigger: 'blockedKey', effects: [] }],
    });
    const gated = selfHit(10, { triggerKey: 'blockedKey' } as Partial<BuffEffect>);
    expect(run([gated, selfHit(20)], {}, { ownerBuffs: [blocker] }).lost).toBe(20);
    expect(run([gated, selfHit(20)]).lost).toBe(30);
  });

  it('resolves variables off the APPLIER when the buff has applicationEntity (case 11)', () => {
    // A debuff's `power` is the applier's, not the victim's.
    const applier = makeEntity([], { power: 500 });
    const buff = makeBuff('Debuff', { applicationEntity: applier });
    const victim = makeEntity([buff], { power: 100 });
    const target = makeEntity();
    const before = victim.stats.hp;
    executeBuff(
      [
        {
          kind: 'damageSelf',
          amount: { value: 1, stat: 'power' },
          damageType: 'true',
        } as unknown as BuffEffect,
      ],
      buff,
      victim,
      target,
      state(victim, target),
      [],
      undefined,
      'p',
    );
    expect(before - victim.stats.hp).toBe(500);
  });
});

it('converts power-based buff healing using its source vitality', () => {
  const buff = makeBuff('Vitality heal', { type: 'none' });
  const source = makeEntity([buff], {
    hp: 100,
    maxhp: 10000,
    noneAffinity: 0,
  });
  source.vitalityMultiplier = 10;
  const target = makeEntity();
  executeBuff(
    [{ kind: 'heal', amount: { value: 2, stat: 'power' } }],
    buff,
    source,
    target,
    state(source, target),
    [],
    undefined,
    'test',
  );
  expect(source.stats.hp).toBe(2100);
});

it('shows vitality multiplication in power-based buff barrier breakdowns', () => {
  const buff = makeBuff('Vitality barrier', { type: 'none' });
  const source = makeEntity([buff], { maxbarrier: 10000 });
  source.vitalityMultiplier = 10;
  const target = makeEntity();
  const combatState = state(source, target);

  executeBuff(
    [{ kind: 'barrier', amount: { value: 2, stat: 'power' } }],
    buff,
    source,
    target,
    combatState,
    [],
    undefined,
    'test',
  );

  expect(source.stats.barrier).toBe(2000);
  const lines = combatState.combatLog.map((entry) => t(entry.message));
  expect(
    lines.some((line) => line.includes('vitality multiplier (<num>10x</num>) = <num>2K</num>')),
  ).toBe(true);
});

it.each(['heal', 'barrier', 'temporaryHealth'] as const)(
  'rolls back enemy power inflation for buff %s effects',
  (kind) => {
    const buff = makeBuff('Enemy defensive layer', { type: 'none' });
    const source = makeEntity([buff], {
      hp: 100,
      maxhp: 10000,
      maxbarrier: 10000,
      power: 1000,
      noneAffinity: 0,
    });
    source.entityType = 'Enemy';
    source.realm = 'soulAscension';
    source.realmProgress = 'Late';
    source.defensivePowerMultiplier = getEnemyDefensivePowerMultiplier(source);
    const target = makeEntity();
    executeBuff(
      [{ kind, amount: { value: 2, stat: 'power' } }],
      buff,
      source,
      target,
      state(source, target),
      [],
      undefined,
      'test',
    );
    const gained =
      kind === 'heal'
        ? source.stats.hp - 100
        : kind === 'barrier'
          ? source.stats.barrier
          : source.stats.temphp;
    expect(gained).toBe(Math.floor(2000 * getEnemyDefensivePowerMultiplier(source)));
  },
);

it('evaluates room effectiveness in the real buff execution scope', () => {
  const buff = makeBuff('Room', {
    onRoundEffects: [
      selfHit(20, { amount: { value: 20, stat: undefined, scalesWithRoomEffectiveness: true } }),
    ],
    additionalVariables: { roomEffectiveness: 50 },
  });
  const source = makeEntity([buff]);
  const target = makeEntity();
  executeBuff(buff.onRoundEffects ?? [], buff, source, target, state(source, target), []);
  expect(source.stats.hp).toBe(970);
  expect(buff.onRoundEffects?.[0]).toMatchObject({ amount: { value: 20 } });
});
