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

const incoming: Buff = {
  name: 'Incoming',
  icon: '',
  canStack: true,
  stats: undefined,
  stacks: 1,
};

// An interceptor that records how many times its effects run (`calls`) and the sum
// of the `intercepted` counts it was handed (`total`), so a single-fire-with-scaling
// interceptor is distinguishable from the old fire-per-stack behaviour.
type Interceptor = NonNullable<Buff['interceptBuffEffects']>[number];

const makeInterceptor = (blockAmount?: Interceptor['blockAmount']): Buff => ({
  name: 'Interceptor',
  icon: '',
  canStack: false,
  stats: undefined,
  stacks: 1,
  internalState: { calls: 0, total: 0 },
  interceptBuffEffects: [
    {
      buff: incoming,
      ...(blockAmount ? { blockAmount } : {}),
      effects: [
        { kind: 'setState', key: 'calls', mode: 'add', value: { value: 1, stat: undefined } },
        {
          kind: 'setState',
          key: 'total',
          mode: 'add',
          value: { value: 1, stat: undefined, eqn: 'intercepted' },
        },
      ],
    },
  ],
});

const applyIncoming = (interceptor: Buff, stacks: number) => {
  const player = makeEntity();
  const enemy = makeEntity();
  // Own instance so setState mutations land on a live buff.
  player.buffs.push({ ...interceptor, internalState: { calls: 0, total: 0 }, uniqueId: interceptor.name });
  const combatState = makeCombatState(player, enemy);

  createBuff(incoming, stacks, player, enemy, [], 0, combatState, true, []);

  const live = player.buffs.find((b) => b.name === 'Interceptor')!;
  const applied = player.buffs.find((b) => b.name === 'Incoming');
  return {
    calls: live.internalState?.calls ?? 0,
    total: live.internalState?.total ?? 0,
    appliedStacks: applied?.stacks ?? 0,
  };
};

describe('interceptBuffEffects single-fire scaling', () => {
  it('a pure listener fires once and scales its effect by the full incoming count', () => {
    const { calls, total, appliedStacks } = applyIncoming(makeInterceptor(), 5);
    expect(calls).toBe(1); // fired once, not once per stack
    expect(total).toBe(5); // effect scaled by intercepted = 5
    expect(appliedStacks).toBe(5); // nothing blocked; all stacks applied
  });

  it('a blockAmount of `incoming` blocks the whole application and scales by the blocked count', () => {
    const { calls, total, appliedStacks } = applyIncoming(
      makeInterceptor({ value: 1, stat: undefined, eqn: 'incoming' }),
      5,
    );
    expect(calls).toBe(1);
    expect(total).toBe(5); // intercepted = blocked count = 5
    expect(appliedStacks).toBe(0); // fully blocked
  });

  it('a partial blockAmount blocks only some stacks and lets the rest through', () => {
    const { calls, total, appliedStacks } = applyIncoming(
      makeInterceptor({ value: 2, stat: undefined }),
      5,
    );
    expect(calls).toBe(1);
    expect(total).toBe(2); // intercepted = blocked count = 2
    expect(appliedStacks).toBe(3); // 5 - 2 remainder applied
  });

  it('a blockAmount above the incoming count is clamped to what is available', () => {
    const { total, appliedStacks } = applyIncoming(
      makeInterceptor({ value: 99, stat: undefined }),
      4,
    );
    expect(total).toBe(4); // clamped to 4, not 99
    expect(appliedStacks).toBe(0);
  });
});
