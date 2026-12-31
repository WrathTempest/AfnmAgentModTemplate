/**
 * The executeTechniqueEffect DISPATCH SKELETON: the gates around one technique
 * effect. The kinds themselves are their own files.
 *
 * It reads like executeBuff's skeleton and differs in three ways that matter,
 * each pinned below: it handles ONE effect so every gate returns rather than
 * continues, it fires triggers with an EMPTY parent chain, and it refuses a
 * malformed convertSelf / mergeSelf outright.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { executeTechniqueEffect } from './executeTechniqueEffect';
import { executeBuff } from './executeBuff';
import { registerExecuteBuffFunc } from './executeBuffRef';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { evaluateScaling } from '../../util/evaluateScaling';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff } from '../../types/buff';
import type { TechniqueEffect } from '../../types/technique';
import type { CurrentCombatState } from '../../types/combat';
import { getEnemyDefensivePowerMultiplier } from '../../util/battleLengthToTTK';
import {
  forgeMyriadBlade,
  myriadBlade,
} from '../../data/techniques/weapon/manual/5/forgeMyriadBlade';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
  registerExecuteBuffFunc(executeBuff);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (buffs: Buff[] = [], stats: { hp?: number; maxhp?: number } = {}): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 100000, maxhp: 100000, power: 100, ...stats },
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

const selfHit = (value: number, extra: Record<string, unknown> = {}): TechniqueEffect =>
  ({
    kind: 'damageSelf',
    amount: { value, stat: undefined },
    damageType: 'true',
    ...extra,
  }) as unknown as TechniqueEffect;

/** Runs one effect and reports the HP its caster lost. */
const run = (
  effect: TechniqueEffect,
  opts: { sourceBuffs?: Buff[]; parentBuffs?: string[]; allies?: CombatEntity[] } = {},
): { lost: number; source: CombatEntity } => {
  const source = makeEntity(opts.sourceBuffs ?? []);
  source.party = opts.allies;
  const target = makeEntity();
  const before = source.stats.hp;
  executeTechniqueEffect(
    effect,
    0,
    getVariablesFromEntity(source, target),
    source,
    target,
    source.animations,
    state(source, target),
    [],
    undefined,
    opts.parentBuffs ?? [],
    'Technique',
    undefined,
    undefined,
    'p',
  );
  return { lost: before - source.stats.hp, source };
};

describe('Forge Myriad Blade', () => {
  const forge = (weapons: Buff[]) =>
    run(forgeMyriadBlade.effects[0], { sourceBuffs: weapons }).source.buffs.find(
      (buff) => buff.name === myriadBlade.name,
    )?.internalState;

  const weapon = (name: string, stacks: number, temper = 0): Buff => ({
    ...myriadBlade,
    name,
    stacks,
    internalState: { temper },
  });

  it('gives a single Sword three Edge', () => {
    expect(forge([weapon('Dancing Sword', 1)])?.myriadEdge).toBe(3);
  });

  it.each([
    [10, 1],
    [11, 1.25],
    [20, 1.25],
    [21, 1.5],
    [30, 1.5],
    [31, 1.75],
    [41, 1.75],
  ])('at %i Edge applies a %f damage multiplier', (edge, multiplier) => {
    const attack = myriadBlade.afterTechniqueEffects?.find((effect) => effect.kind === 'damage');
    if (!attack || attack.kind !== 'damage') throw new Error('Missing Myriad Blade attack');
    const power = 100;
    expect(evaluateScaling(attack.amount, { power, myriadEdge: edge, temper: 0 }, 7)).toBeCloseTo(
      attack.amount.value * power * edge * multiplier,
    );
  });

  it('adds three Edge when reforging the Myriad Blade alone', () => {
    const previous = { ...myriadBlade, internalState: { myriadEdge: 9, temper: 4 } };
    expect(forge([previous])).toMatchObject({ myriadEdge: 12, temper: 4 });
  });

  it('counts each Kukri and awards the bonus once per distinct weapon type', () => {
    const previous = { ...myriadBlade, internalState: { myriadEdge: 9, temper: 4 } };
    expect(
      forge([previous, weapon('Dancing Sword', 1), weapon('Dancing Kukri', 3, 2)]),
    ).toMatchObject({
      myriadEdge: 20,
      temper: 10,
    });
  });
});

describe('executeTechniqueEffect: the dispatch skeleton', () => {
  it('runs an effect with no gates (case 1)', () => {
    expect(run(selfHit(10)).lost).toBe(10);
  });

  it('RETURNS on a failed condition (case 2)', () => {
    // One effect, so the gate returns rather than continuing. There is no rest
    // of a list to carry on with, which is what separates this from executeBuff.
    expect(run(selfHit(10, { condition: { kind: 'chance', percentage: 0 } })).lost).toBe(0);
    expect(run(selfHit(10, { condition: { kind: 'chance', percentage: 100 } })).lost).toBe(10);
  });

  it('checks ally health conditions across party members', () => {
    const conditionalDamage = selfHit(10, {
      condition: { kind: 'hp', target: 'ally', percentage: 50, mode: 'less' },
    });
    const healthyAlly = makeEntity([], { hp: 90000, maxhp: 100000 });
    const woundedAlly = makeEntity([], { hp: 40000, maxhp: 100000 });

    expect(run(conditionalDamage, { allies: [healthyAlly] }).lost).toBe(0);
    expect(run(conditionalDamage, { allies: [healthyAlly, woundedAlly] }).lost).toBe(10);
    expect(run(conditionalDamage).lost).toBe(0);
  });

  it('consumes target-scaled buffs from each target party member', () => {
    const corrosion = (stacks: number): Buff => ({
      name: 'Null Corrosion',
      icon: '',
      canStack: true,
      stacks,
      stats: undefined,
    });
    const source = makeEntity();
    const target = makeEntity([corrosion(2)]);
    const figment = makeEntity([corrosion(7)]);
    target.party = [figment];

    executeTechniqueEffect(
      {
        kind: 'consumeTarget',
        buff: corrosion(1),
        amount: { value: 1, stat: undefined, scaling: 'target.Null Corrosion' },
      },
      0,
      getVariablesFromEntity(source, target),
      source,
      target,
      source.animations,
      state(source, target),
      [],
      undefined,
      [],
      'Unravel',
      undefined,
      undefined,
      'p',
    );

    expect(target.buffs).toHaveLength(0);
    expect(figment.buffs).toHaveLength(0);
  });

  it('applies statChanges as a child scope (case 3)', () => {
    const effect = {
      kind: 'damageSelf',
      amount: { value: 1, stat: 'power' },
      damageType: 'true',
      statChanges: { power: { value: 50, stat: undefined } },
    } as unknown as TechniqueEffect;
    expect(run(effect).lost).toBe(150);
  });

  it('does not apply Healing Boost to a max-health percentage heal', () => {
    const source = makeEntity();
    const target = makeEntity();
    source.stats.hp = 50000;
    source.stats.healingBoost = 50;

    executeTechniqueEffect(
      { kind: 'heal', amount: { value: 0.1, stat: 'maxhp' } },
      0,
      getVariablesFromEntity(source, target),
      source,
      target,
      source.animations,
      state(source, target),
      [],
      undefined,
      [],
      'Technique',
      undefined,
      undefined,
      'p',
    );

    expect(source.stats.hp).toBe(60000);
  });

  it('fires a `trigger` effect once per evaluated count (case 4)', () => {
    const listener = {
      name: 'Listener',
      icon: '',
      canStack: true,
      stats: undefined,
      stacks: 1,
      triggeredBuffEffects: [{ trigger: 'techPulse', effects: [selfHit(7)] }],
    } as unknown as Buff;
    const fire = (value: number) =>
      run(
        {
          kind: 'trigger',
          triggerKey: 'techPulse',
          amount: { value, stat: undefined },
        } as unknown as TechniqueEffect,
        { sourceBuffs: [listener] },
      ).lost;
    expect(fire(1)).toBe(7);
    expect(fire(3)).toBe(21);
    expect(fire(0)).toBe(0);
  });

  it('RETURNS when an effect’s triggerKey was blocked (case 5)', () => {
    const blocker = {
      name: 'Blocker',
      icon: '',
      canStack: true,
      stats: undefined,
      stacks: 1,
      blockTriggerEffects: [{ trigger: 'blockedKey', effects: [] }],
    } as unknown as Buff;
    const gated = selfHit(10, { triggerKey: 'blockedKey' });
    expect(run(gated, { sourceBuffs: [blocker] }).lost).toBe(0);
    expect(run(gated).lost).toBe(10);
  });

  it('fires triggers with an EMPTY parent chain (case 6)', () => {
    // executeBuff passes its own extended chain down; this passes []. So a
    // listener already named on the caller's chain still reacts here, where it
    // would have been guarded inside a buff.
    const listener = {
      name: 'Listener',
      icon: '',
      canStack: true,
      stats: undefined,
      stacks: 1,
      triggeredBuffEffects: [{ trigger: 'techPulse', effects: [selfHit(7)] }],
    } as unknown as Buff;
    const effect = {
      kind: 'trigger',
      triggerKey: 'techPulse',
      amount: { value: 1, stat: undefined },
    } as unknown as TechniqueEffect;
    expect(run(effect, { sourceBuffs: [listener], parentBuffs: ['Listener'] }).lost).toBe(7);
  });

  it('refuses a convertSelf with no source name, BEFORE the condition (case 7)', () => {
    const malformed = { kind: 'convertSelf' } as unknown as TechniqueEffect;
    expect(() => run(malformed)).not.toThrow();
    expect(run(malformed).lost).toBe(0);

    // That the guard comes first is not visible in the outcome: the effect is
    // refused either way. It is visible in the log, because the guard writes an
    // [ERROR] entry that a condition-first order would never reach.
    const source = makeEntity();
    const target = makeEntity();
    const combatState = state(source, target);
    executeTechniqueEffect(
      {
        kind: 'convertSelf',
        condition: { kind: 'chance', percentage: 0 },
      } as unknown as TechniqueEffect,
      0,
      getVariablesFromEntity(source, target),
      source,
      target,
      source.animations,
      combatState,
      [],
      undefined,
      [],
      'Technique',
      undefined,
      undefined,
      'p',
    );
    const logged = JSON.stringify(combatState.combatLog);
    expect(logged).toContain('Invalid technique effect');
  });
});

describe('defensive vitality scaling through technique execution', () => {
  it.each(['heal', 'barrier', 'temporaryHealth'] as const)('scales %s power once', (kind) => {
    const source = makeEntity();
    const target = makeEntity();
    source.stats.hp = 10000;
    source.stats.maxbarrier = 100000;
    source.vitalityMultiplier = 10;
    executeTechniqueEffect(
      { kind, amount: { value: 2, stat: 'power' } },
      0,
      getVariablesFromEntity(source, target),
      source,
      target,
      [],
      state(source, target),
      [],
      undefined,
      [],
      'Vitality test',
      undefined,
      undefined,
      'test',
    );
    const gained =
      kind === 'heal'
        ? source.stats.hp - 10000
        : kind === 'barrier'
          ? source.stats.barrier
          : source.stats.temphp;
    expect(gained).toBe(2000);
  });

  it.each(['heal', 'barrier', 'temporaryHealth'] as const)(
    'rolls back 70%% of enemy %s power inflation',
    (kind) => {
      const source = makeEntity();
      const target = makeEntity();
      source.entityType = 'Enemy';
      source.realm = 'soulAscension';
      source.realmProgress = 'Late';
      source.defensivePowerMultiplier = getEnemyDefensivePowerMultiplier(source);
      source.stats.hp = 10000;
      source.stats.maxhp = 100000;
      source.stats.maxbarrier = 100000;
      source.stats.power = 1000;
      executeTechniqueEffect(
        { kind, amount: { value: 2, stat: 'power' } },
        0,
        getVariablesFromEntity(source, target),
        source,
        target,
        [],
        state(source, target),
        [],
        undefined,
        [],
        'Enemy vitality test',
        undefined,
        undefined,
        'test',
      );
      const gained =
        kind === 'heal'
          ? source.stats.hp - 10000
          : kind === 'barrier'
            ? source.stats.barrier
            : source.stats.temphp;
      expect(gained).toBe(
        Math.floor(2000 * getEnemyDefensivePowerMultiplier(source)),
      );
    },
  );

  it('leaves enemy max-health healing unchanged', () => {
    const source = makeEntity();
    const target = makeEntity();
    source.entityType = 'Enemy';
    source.realm = 'soulAscension';
    source.realmProgress = 'Late';
    source.defensivePowerMultiplier = getEnemyDefensivePowerMultiplier(source);
    source.stats.hp = 10000;
    source.stats.maxhp = 100000;
    executeTechniqueEffect(
      { kind: 'heal', amount: { value: 0.1, stat: 'maxhp' } },
      0,
      getVariablesFromEntity(source, target),
      source,
      target,
      [],
      state(source, target),
      [],
      undefined,
      [],
      'Enemy max health test',
      undefined,
      undefined,
      'test',
    );
    expect(source.stats.hp).toBe(20000);
  });

  it('applies the enemy rollback to power-scaled guardian repair', () => {
    const guardian: Buff = {
      name: 'Repair target',
      icon: '',
      canStack: false,
      stats: undefined,
      stacks: 1,
      guardianHp: 1,
      guardianMaxHp: 100000,
    };
    const source = makeEntity([guardian]);
    const target = makeEntity();
    source.entityType = 'Enemy';
    source.realm = 'soulAscension';
    source.realmProgress = 'Late';
    source.defensivePowerMultiplier = getEnemyDefensivePowerMultiplier(source);
    source.stats.power = 1000;
    executeTechniqueEffect(
      {
        kind: 'repair',
        amount: { value: 2, stat: 'power' },
        group: guardian.name,
        rule: 'all',
      },
      0,
      getVariablesFromEntity(source, target),
      source,
      target,
      [],
      state(source, target),
      [],
      undefined,
      [],
      'Enemy repair test',
      undefined,
      undefined,
      'test',
    );
    expect(source.buffs[0].guardianHp).toBe(
      1 + Math.floor(2000 * getEnemyDefensivePowerMultiplier(source)),
    );
  });
});

it('converts overhealing to barrier without multiplying the converted amount again', () => {
  const source = makeEntity();
  const target = makeEntity();
  source.stats.hp = source.stats.maxhp - 100;
  source.stats.maxbarrier = 100000;
  source.vitalityMultiplier = 10;
  source.stats.overheal = 100;
  executeTechniqueEffect(
    { kind: 'heal', amount: { value: 2, stat: 'power' } },
    0,
    getVariablesFromEntity(source, target),
    source,
    target,
    [],
    state(source, target),
    [],
    undefined,
    [],
    'Vitality test',
    undefined,
    undefined,
    'test',
  );
  expect(source.stats.hp).toBe(source.stats.maxhp);
  expect(source.stats.barrier).toBe(1900);
});
