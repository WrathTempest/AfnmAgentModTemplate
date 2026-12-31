import { beforeAll, describe, expect, it } from 'vitest';
import { createBuff } from './createBuff';
// Importing the executeBuff implementation registers it with the ref used by createBuff.
import './executeBuff';
import { registerTriggerEffectFunc } from './triggerEffects';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import type { Buff } from '../../types/buff';
import type { CurrentCombatState } from '../../types/combat';
import type { CombatEntity } from '../../types/entity';
import { combatStatistics, type CombatStatsMap } from '../../types/stat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'coreFormation',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 10000, maxhp: 10000, power: 1000 },
    stance: { name: 'test', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs: [],
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking: {},
  }) as unknown as CombatEntity;

const makeCombatState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
    inventoryItems: undefined,
    roundState: undefined,
    gameFlags: {},
  }) as unknown as CurrentCombatState;

// An incoming buff with a non-zero base contribution to Power. The createBuff
// helper evaluates the incoming buff's stats scaling against the entity
// variables, so a base-only contribution (no stat/scaling dependencies) is the
// easiest to assert against.
const powerBuff: Buff = {
  name: 'Power Buff',
  icon: '',
  canStack: true,
  stats: {
    power: {
      value: 5,
      stat: undefined,
    },
  },
  stacks: 1,
};

// An incoming buff that only contributes Defense, never Power.
const defenseBuff: Buff = {
  name: 'Defense Buff',
  icon: '',
  canStack: true,
  stats: {
    defense: {
      value: 3,
      stat: undefined,
    },
  },
  stacks: 1,
};

// An incoming buff whose only stat scaling is a stack-based contribution to
// Power. With at least one stack being applied, this evaluates to non-zero.
const stackScalingBuff: Buff = {
  name: 'Stack Scaling Buff',
  icon: '',
  canStack: true,
  stats: {
    power: {
      value: 0.1,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

type Interceptor = NonNullable<Buff['interceptBuffEffects']>[number];

// A partial Interceptor, so tests can omit `effects` (the helper supplies a
// recording effect that counts how many times the interceptor fired).
const makeStatInterceptor = (entry: Partial<Interceptor>): Buff => ({
  name: 'StatInterceptor',
  icon: '',
  canStack: false,
  stats: undefined,
  stacks: 1,
  internalState: { calls: 0 },
  interceptBuffEffects: [
    {
      ...entry,
      effects: [
        { kind: 'setState', key: 'calls', mode: 'add', value: { value: 1, stat: undefined } },
      ],
    },
  ],
});

// Apply an incoming buff against an entity that already holds the interceptor,
// then read back how many times the interceptor fired.
const applyAgainst = (interceptor: Buff, incomingBuff: Buff, stacks: number) => {
  const player = makeEntity();
  const enemy = makeEntity();
  player.buffs.push({
    ...interceptor,
    internalState: { calls: 0 },
    uniqueId: interceptor.name,
  });
  const combatState = makeCombatState(player, enemy);

  createBuff(incomingBuff, stacks, player, enemy, [], 0, combatState, true, []);

  const live = player.buffs.find((b) => b.name === interceptor.name)!;
  const applied = player.buffs.find((b) => b.name === incomingBuff.name);
  return { calls: live.internalState?.calls ?? 0, appliedStacks: applied?.stacks ?? 0 };
};

describe('interceptBuffEffects statFilter', () => {
  it('matches an incoming buff that contributes to a listed stat (base value)', () => {
    const interceptor = makeStatInterceptor({ statFilter: ['power'] });
    const { calls, appliedStacks } = applyAgainst(interceptor, powerBuff, 1);
    expect(calls).toBe(1);
    // Pure listener, no blockAmount, so all 1 stack applied.
    expect(appliedStacks).toBe(1);
  });

  it('does not match a buff that contributes nothing to the listed stat', () => {
    const interceptor = makeStatInterceptor({ statFilter: ['power'] });
    // defenseBuff has no `power` entry, only `defense`, so it must not match.
    const { calls, appliedStacks } = applyAgainst(interceptor, defenseBuff, 1);
    expect(calls).toBe(0);
    expect(appliedStacks).toBe(1);
  });

  it('matches if any of multiple listed stats is present (OR semantics)', () => {
    const interceptor = makeStatInterceptor({ statFilter: ['power', 'defense'] });
    // defenseBuff contributes defense, so this should match.
    const { calls } = applyAgainst(interceptor, defenseBuff, 1);
    expect(calls).toBe(1);
  });

  it('matches a stack-scaling buff when at least one stack is applied', () => {
    const interceptor = makeStatInterceptor({ statFilter: ['power'] });
    // 3 stacks -> value 0.1 * 3 = 0.3 contribution to power.
    const { calls, appliedStacks } = applyAgainst(interceptor, stackScalingBuff, 3);
    expect(calls).toBe(1);
    expect(appliedStacks).toBe(3);
  });

  it('OR-semantics: matches when only one of (buff, statFilter) is satisfied', () => {
    // Buff name does NOT match the incoming buff's name, but statFilter does.
    const noNameMatchInterceptor = makeStatInterceptor({
      buff: 'SomeOtherBuff',
      statFilter: ['power'],
    });
    const { calls } = applyAgainst(noNameMatchInterceptor, powerBuff, 1);
    expect(calls).toBe(1);
  });

  it('OR-semantics: matches when only the name is satisfied', () => {
    // Incoming buff has NO stats map at all, only the name matches.
    const nameOnlyIncoming: Buff = {
      name: 'NamedOnly',
      icon: '',
      canStack: true,
      stats: undefined,
      stacks: 1,
    };
    const interceptor = makeStatInterceptor({ buff: 'NamedOnly' });
    const { calls } = applyAgainst(interceptor, nameOnlyIncoming, 1);
    expect(calls).toBe(1);
  });

  it('does NOT match when neither buff nor statFilter is satisfied', () => {
    const interceptor = makeStatInterceptor({
      buff: 'SomeOtherBuff',
      statFilter: ['power'],
    });
    // defenseBuff doesn't match the name and doesn't have any power contribution.
    const { calls } = applyAgainst(interceptor, defenseBuff, 1);
    expect(calls).toBe(0);
  });

  it('does NOT match when both criteria are set but both fail', () => {
    const interceptor = makeStatInterceptor({
      buff: 'SomeOtherBuff',
      statFilter: ['power'],
    });
    const nameOnlyIncoming: Buff = {
      name: 'NamedOnly',
      icon: '',
      canStack: true,
      stats: undefined,
      stacks: 1,
    };
    const { calls } = applyAgainst(interceptor, nameOnlyIncoming, 1);
    expect(calls).toBe(0);
  });

  it('an entry with neither buff nor statFilter set matches nothing', () => {
    const interceptor = makeStatInterceptor({});
    const { calls } = applyAgainst(interceptor, powerBuff, 1);
    expect(calls).toBe(0);
  });

  it('blockAmount combined with statFilter blocks the right number of stacks', () => {
    const interceptor = makeStatInterceptor({
      statFilter: ['power'],
      blockAmount: { value: 2, stat: undefined },
    });
    const { calls, appliedStacks } = applyAgainst(interceptor, powerBuff, 5);
    expect(calls).toBe(1);
    expect(appliedStacks).toBe(3); // 5 - 2 blocked = 3 through
  });

  it('statFilter length of zero is treated as if statFilter were unset', () => {
    // Empty list -> no stat criterion -> fall back to name match (none here).
    const interceptor = makeStatInterceptor({
      buff: 'UnrelatedName',
      statFilter: [],
    });
    const { calls } = applyAgainst(interceptor, powerBuff, 1);
    expect(calls).toBe(0);
  });
});

describe('interceptBuffEffects buffType', () => {
  it('matches an unnamed category member and preserves its incoming stacks', () => {
    const interceptor = makeStatInterceptor({ buffType: 'Test category' });
    const result = applyAgainst(interceptor, { ...powerBuff, buffType: 'Test category' }, 7);
    expect(result).toEqual({ calls: 1, appliedStacks: 7 });
    expect(applyAgainst(interceptor, powerBuff, 7).calls).toBe(0);
    expect(applyAgainst(interceptor, { ...powerBuff, buffType: 'Other' }, 7).calls).toBe(0);
  });

  it('combines category, name and stat criteria with OR semantics and fires once', () => {
    const interceptor = makeStatInterceptor({
      buff: powerBuff.name,
      buffType: 'Test category',
      statFilter: ['power'],
    });
    expect(applyAgainst(interceptor, { ...powerBuff, buffType: 'Test category' }, 3).calls).toBe(1);
    expect(applyAgainst(interceptor, powerBuff, 3).calls).toBe(1);
    expect(applyAgainst(interceptor, { ...defenseBuff, buffType: 'Test category' }, 3).calls).toBe(
      1,
    );
    expect(applyAgainst(interceptor, defenseBuff, 3).calls).toBe(0);
  });
});
