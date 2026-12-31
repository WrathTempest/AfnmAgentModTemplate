/**
 * `initialState` on a buffTarget effect (issue #8721).
 *
 * A buffSelf effect can seed the internal state of the buff it creates, so the
 * new buff remembers a value that only exists at application time. buffTarget
 * could not: the debuff landed on the enemy with an empty internalState and the
 * applying context was lost. Both executors now evaluate `effect.initialState`
 * in the APPLIER's variable scope and hand it to createBuff.
 *
 * Each test pins the seeded number, not just its presence. The seed scales off
 * `power`, and the applier's power (100) differs from the target's (5), so a
 * value of 100 proves the expression was evaluated in the applier's context
 * rather than the recipient's. Against the unfixed code `internalState` is
 * undefined and every assertion below reads `undefined` instead of 100.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { executeTechniqueEffect } from './executeTechniqueEffect';
import { executeBuff } from './executeBuff';
import { registerExecuteBuffFunc } from './executeBuffRef';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff, BuffEffect } from '../../types/buff';
import type { Scaling } from '../../types/stat';
import type { TechniqueEffect } from '../../types/technique';
import type { CurrentCombatState } from '../../types/combat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
  registerExecuteBuffFunc(executeBuff);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (power: number, buffs: Buff[] = []): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 1000, maxhp: 1000, power },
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

const makeCombatState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
  }) as unknown as CurrentCombatState;

/** The debuff that gets planted on the enemy. It defines no initialState of its
 *  own, so anything in internalState came from the applying effect. */
const mark: Buff = {
  name: 'Test Mark',
  icon: '',
  canStack: true,
  stats: undefined,
  stacks: 1,
};

/** Seeds one key off the applier's power, so the number identifies whose scope
 *  the expression was evaluated in. */
const seed: Record<string, Scaling> = { remembered: { value: 1, stat: 'power' } };

const markOn = (entity: CombatEntity): Buff | undefined =>
  entity.buffs.find((b) => b.name === mark.name);

describe('buffTarget initialState (issue #8721)', () => {
  it('seeds the debuff created by a technique effect', () => {
    const source = makeEntity(100);
    const target = makeEntity(5);

    const effect: TechniqueEffect = {
      kind: 'buffTarget',
      buff: mark,
      amount: { value: 3, stat: undefined },
      initialState: seed,
    };

    executeTechniqueEffect(
      effect,
      0,
      getVariablesFromEntity(source, target),
      source,
      target,
      source.animations,
      makeCombatState(source, target),
      [],
      undefined,
      [],
      'Technique',
      undefined,
      undefined,
      'test',
    );

    // 100 = the applier's power. Unfixed, internalState is undefined.
    expect(markOn(target)?.internalState?.remembered).toBe(100);
    expect(markOn(target)?.stacks).toBe(3);
    // The applier keeps its own buff list clean; this is a debuff, not a self buff.
    expect(markOn(source)).toBeUndefined();
  });

  it('seeds the debuff created by a buff effect', () => {
    const carrier: Buff = {
      name: 'Test Carrier',
      icon: '',
      canStack: false,
      stats: undefined,
      stacks: 1,
    };
    const source = makeEntity(100, [carrier]);
    const target = makeEntity(5);

    const effects: BuffEffect[] = [
      {
        kind: 'buffTarget',
        buff: mark,
        amount: { value: 2, stat: undefined },
        initialState: seed,
      },
    ];

    executeBuff(effects, carrier, source, target, makeCombatState(source, target), [], undefined, 'test');

    expect(markOn(target)?.internalState?.remembered).toBe(100);
    expect(markOn(target)?.stacks).toBe(2);
  });

  it('leaves internalState alone when no initialState is given', () => {
    const source = makeEntity(100);
    const target = makeEntity(5);

    const effect: TechniqueEffect = {
      kind: 'buffTarget',
      buff: mark,
      amount: { value: 1, stat: undefined },
    };

    executeTechniqueEffect(
      effect,
      0,
      getVariablesFromEntity(source, target),
      source,
      target,
      source.animations,
      makeCombatState(source, target),
      [],
      undefined,
      [],
      'Technique',
      undefined,
      undefined,
      'test',
    );

    expect(markOn(target)).toBeDefined();
    expect(markOn(target)?.internalState?.remembered).toBeUndefined();
  });

  it('does not leak the seed back into the shared buff definition', () => {
    const source = makeEntity(100);
    const target = makeEntity(5);

    executeTechniqueEffect(
      {
        kind: 'buffTarget',
        buff: mark,
        amount: { value: 1, stat: undefined },
        initialState: seed,
      },
      0,
      getVariablesFromEntity(source, target),
      source,
      target,
      source.animations,
      makeCombatState(source, target),
      [],
      undefined,
      [],
      'Technique',
      undefined,
      undefined,
      'test',
    );

    // The definition every other entity shares must stay unseeded.
    expect(mark.internalState).toBeUndefined();
  });
});
