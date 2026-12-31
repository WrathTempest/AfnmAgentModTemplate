/**
 * The stacking rules. Case numbers match `self_test` in
 * `rust/combat-sim/src/combat/effects/create_buff.rs`.
 *
 * Scope: the stack/instance core. Interceptors, amplifiers and guardian pools also
 * live in createBuff and are covered by their own files as those are ported.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { createBuff } from './createBuff';
import { executeBuff as executeBuffImpl } from './executeBuff';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerExecuteBuffFunc } from './executeBuffRef';
import { registerTriggerEffectFunc } from './triggerEffects';
import { metalFragment, metalShard } from '../../data/techniques/weapon/weapon';
import { scrapCollecter } from '../../data/techniques/weapon/manual/1/scrapCollector';
import { rotCycleSeals } from '../../data/items/talisman/rotCycleSeal';
import {
  createPlant,
  fatalFlora,
  fatalFloraWithering,
  fragrantBlossom,
  razorBlossom,
  rot,
  witheringBlossom,
} from '../../data/techniques/blossom/blossom';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff } from '../../types/buff';
import type { CurrentCombatState } from '../../types/combat';
import { getEnemyDefensivePowerMultiplier } from '../../util/battleLengthToTTK';
import { flag } from '../../util/flag';
import {
  plantThornspitter,
  thornspitterPlant,
} from '../../data/techniques/blossom/manual/1/plantThornspitter';
import { ironthornPlant } from '../../data/techniques/blossom/manual/3/plantIronthorn';
import { secondSpring } from '../../data/techniques/blossom/manual/4/secondSpring';
import { applyCoreFormationMastery } from '../../util/techniqueFromKnown';
import { getTechniqueTooltipString } from '../../util/getTechniqueTooltipString';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { evalExp } from '../../util/evalExpNoFloor';
import { conditionFromStoredRule, SECOND_SPRING_INSTANCE_PREFIX } from '../../util/storedRuleUtils';
import { mutateCombatEntity } from '../../util/mutateCombatEntity';
import { executeTechniqueEffect } from './executeTechniqueEffect';

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (buffs: Buff[] = []): CombatEntity => ({
  entityType: 'Player',
  image: 'img',
  realm: 'mundane',
  realmProgress: 'Early',
  stats: { ...zeroStats(), maxhp: 100, hp: 100 },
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

const def = (overrides: Partial<Buff> = {}): Buff => ({
  name: 'Rot',
  icon: 'icon',
  canStack: true,
  stats: undefined,
  stacks: 1,
  ...overrides,
});

const state = () => ({ combatLog: [] }) as unknown as CurrentCombatState;

const apply = (
  e: CombatEntity,
  buff: Buff,
  amount: number,
  mode?: 'add' | 'replace',
  enhancement = 0,
): void => {
  createBuff(
    buff,
    amount,
    e,
    makeEntity(),
    [],
    enhancement,
    state(),
    true,
    [],
    undefined,
    undefined,
    'p',
    undefined,
    mode,
  );
};

const only = (e: CombatEntity): Buff => e.buffs[0];

// createBuff fires createBuff.<name> triggers, which resolve through a late-bound
// ref that combatActions installs in the running game.
beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
  registerExecuteBuffFunc(executeBuffImpl);
});

describe('createBuff', () => {
  it.each([
    { mastered: false, lifespan: 5, extension: 3 },
    { mastered: true, lifespan: 8, extension: 5 },
  ])('grows and extends a plant once (mastered: $mastered)', ({ mastered, lifespan, extension }) => {
    const plant = mastered
      ? applyCoreFormationMastery(plantThornspitter, 'lifespan', 'transcendent')
      : plantThornspitter;
    const spring = mastered
      ? applyCoreFormationMastery(secondSpring, 'extension', 'transcendent')
      : secondSpring;
    const player = makeEntity();
    const opponent = makeEntity();
    const combatState = state();
    const cast = (technique: typeof spring) => {
      for (const effect of technique.effects) {
        executeTechniqueEffect(
          effect,
          0,
          getVariablesFromEntity(player, opponent),
          player,
          opponent,
          [],
          combatState,
          ['blossom'],
          technique,
        );
      }
    };
    const matureStacks = () =>
      player.buffs.find((buff) => buff.name === thornspitterPlant.mature.name)?.stacks;
    cast(plant);
    apply(player, razorBlossom, 6);
    expect(matureStacks()).toBe(lifespan);
    expect(getTechniqueTooltipString(spring).replace(/<[^>]+>/g, '')).toContain(`by ${extension} rounds`);
    cast(spring);
    expect(matureStacks()).toBe(lifespan + extension);
    cast(spring);
    expect(matureStacks()).toBe(lifespan + extension);
  });

  it('checks the remaining lifespan of the same plant that can receive Second Spring', () => {
    const player = makeEntity();
    const opponent = makeEntity();
    const plant = thornspitterPlant.mature;
    const matches = (prefix: string, check: '==' | '>=', value: number, name = plant.name) => {
      const expression = conditionFromStoredRule({
        kind: 'conditional',
        blocks: [{ conditions: [{ condition: prefix + name, check, value }] }],
      });
      return Boolean(evalExp(expression, getVariablesFromEntity(player, opponent)));
    };
    const castSpring = () => {
      for (const effect of secondSpring.effects) {
        executeTechniqueEffect(
          effect,
          0,
          getVariablesFromEntity(player, opponent),
          player,
          opponent,
          [],
          state(),
          ['blossom'],
          secondSpring,
        );
      }
    };

    apply(player, plant, 1);
    expect(matches(SECOND_SPRING_INSTANCE_PREFIX, '==', 1)).toBe(true);
    castSpring();
    mutateCombatEntity(player, (entity) => {
      entity.buffs[0].stacks = 1;
    });
    apply(player, plant, 5);
    expect(matches('(Any) ', '==', 1)).toBe(true);
    expect(matches(SECOND_SPRING_INSTANCE_PREFIX, '==', 1)).toBe(false);

    mutateCombatEntity(player, (entity) => {
      entity.buffs[1].stacks = 1;
    });
    expect(matches(SECOND_SPRING_INSTANCE_PREFIX, '==', 1)).toBe(true);
    castSpring();
    expect(player.buffs.map((buff) => buff.stacks)).toEqual([1, 4]);
    expect(matches(SECOND_SPRING_INSTANCE_PREFIX, '==', 1)).toBe(false);
    expect(matches(SECOND_SPRING_INSTANCE_PREFIX, '>=', 0)).toBe(false);

    expect(matches(SECOND_SPRING_INSTANCE_PREFIX, '==', 1, 'Plant')).toBe(false);
    apply(player, ironthornPlant.mature, 1);
    expect(matches(SECOND_SPRING_INSTANCE_PREFIX, '==', 1, 'Plant')).toBe(true);
    expect(matches(SECOND_SPRING_INSTANCE_PREFIX, '==', 1, ironthornPlant.mature.name)).toBe(true);
    expect(matches(SECOND_SPRING_INSTANCE_PREFIX, '==', 1)).toBe(false);
    castSpring();
    expect(matches(SECOND_SPRING_INSTANCE_PREFIX, '>=', 0, 'Plant')).toBe(false);
  });

  it.each([2, 4])('attunes Fatal Flora once before a plant takes its share of %i blossoms', (amount) => {
    const { growing } = createPlant(def({ name: 'Test Plant' }), [
      { blossom: witheringBlossom, amount: 3 },
      { blossom: fragrantBlossom, amount: 3 },
    ]);
    const player = makeEntity();
    apply(player, growing, 1);
    apply(player, fatalFlora, 2);
    apply(player, fragrantBlossom, 1);
    expect(player.buffs.find((buff) => buff.name === fatalFlora.name)?.stacks).toBe(2);
    apply(player, witheringBlossom, amount);
    expect(player.buffs.find((buff) => buff.name === fatalFlora.name)?.stacks).toBe(1);
    expect(player.buffs.find((buff) => buff.name === fatalFloraWithering.name)?.stacks).toBe(1);
    expect(player.buffs.find((buff) => buff.name === witheringBlossom.name)?.stacks ?? 0).toBe(
      Math.max(0, amount - 3),
    );
  });

  it('keeps independent reaction ancestry for separate instances', () => {
    const entity = makeEntity();
    const enemy = makeEntity();
    const combatState = state();
    const buff = def({ allowMultipleInstances: true });
    // Repeated entries carry depth for reactToEveryTrigger listeners.
    const parents = ['First reaction', 'First reaction'];
    createBuff(buff, 2, entity, enemy, [], 0, combatState, true, parents);
    parents.push('Later reaction');
    createBuff(buff, 2, entity, enemy, [], 0, combatState, true, parents);

    expect(entity.buffs[0]._effectParents).toEqual(['First reaction', 'First reaction']);
    expect(entity.buffs[1]._effectParents).toEqual(['First reaction', 'First reaction', 'Later reaction']);
    expect(buff._effectParents).toBeUndefined();

    // Adding stacks to an existing instance must preserve its original ancestry.
    createBuff(
      buff,
      1,
      entity,
      enemy,
      [],
      0,
      combatState,
      true,
      [],
      undefined,
      entity.buffs[0].uniqueId,
    );
    expect(entity.buffs[0].stacks).toBe(3);
    expect(entity.buffs[0]._effectParents).toEqual(['First reaction', 'First reaction']);
  });

  it('does not attach one application chain to a shared stack pool', () => {
    const entity = makeEntity();
    createBuff(def(), 2, entity, makeEntity(), [], 0, state(), true, ['First reaction']);
    expect(only(entity)._effectParents).toBeUndefined();
  });

  it('rechecks live fragment stacks when a shard gain recursively triggers the collector', () => {
    const collectorEffect = scrapCollecter.effects.find((effect) => effect.kind === 'buffSelf');
    if (!collectorEffect || collectorEffect.kind !== 'buffSelf') {
      throw new Error('Forge Scrap Collector must create its automaton');
    }
    const collector = collectorEffect.buff;
    const player = makeEntity([{ ...collector, uniqueId: collector.name }]);
    const enemy = makeEntity();
    const combatState = state();

    createBuff(
      metalFragment,
      40,
      player,
      enemy,
      [],
      0,
      combatState,
      true,
      [],
      undefined,
      undefined,
      'p',
    );

    expect(player.buffs.find((buff) => buff.name === metalShard.name)?.stacks).toBe(13);
    expect(player.buffs.find((buff) => buff.name === metalFragment.name)?.stacks).toBe(2);
    const conversions = combatState.combatLog.flatMap(
      (entry) => entry.effects?.buffsConsumed?.[metalFragment.name] ?? [],
    );
    expect(conversions).toHaveLength(13);
    expect(conversions.every((amount) => amount === 3)).toBe(true);
  });

  it.each([0, 1, 2, 3, 4, 6, 40])('merges %i fragments without a collector', (amount) => {
    const player = makeEntity();
    apply(player, metalFragment, amount);
    expect(player.buffs.find((buff) => buff.name === metalShard.name)?.stacks ?? 0).toBe(
      Math.floor(amount / 3),
    );
    expect(player.buffs.find((buff) => buff.name === metalFragment.name)?.stacks ?? 0).toBe(
      amount % 3,
    );
  });

  it.each([1, 2, 3, 4])(
    'keeps the original merge budget when each target gain refunds %i source stacks',
    (refund) => {
      const sourceBuff = def({ name: 'Merge Source' });
      const targetBuff = def({ name: 'Merge Output' });
      const refunder = def({
        name: 'Merge Refunder',
        canStack: false,
        interceptBuffEffects: [
          {
            buff: targetBuff,
            effects: [
              {
                kind: 'buffSelf',
                buff: sourceBuff,
                amount: { value: refund, stat: undefined },
                // Let a broken live-only loop finish so this fails with an
                // assertion instead of hanging the test worker indefinitely.
                condition: { kind: 'condition', condition: `${flag(targetBuff.name)} < 5` },
              },
            ],
          },
        ],
      });
      const player = makeEntity([{ ...sourceBuff, stacks: 6 }, refunder]);
      executeBuffImpl(
        [
          {
            kind: 'merge',
            sourceBuff,
            sourceStacks: { value: 3, stat: undefined },
            targetBuff,
            targetStacks: { value: 1, stat: undefined },
          },
        ],
        def({ name: 'Merger' }),
        player,
        makeEntity(),
        state(),
        [],
      );
      expect(player.buffs.find((buff) => buff.name === targetBuff.name)?.stacks).toBe(2);
      expect(player.buffs.find((buff) => buff.name === sourceBuff.name)?.stacks).toBe(2 * refund);
    },
  );

  it.each([0, -1])('skips a merge with source cost %i', (cost) => {
    const sourceBuff = def({ name: 'Merge Source' });
    const targetBuff = def({ name: 'Merge Output' });
    const player = makeEntity([{ ...sourceBuff, stacks: 6 }]);
    executeBuffImpl(
      [
        {
          kind: 'merge',
          sourceBuff,
          sourceStacks: { value: cost, stat: undefined },
          targetBuff,
          targetStacks: { value: 1, stat: undefined },
        },
      ],
      def({ name: 'Merger' }),
      player,
      makeEntity(),
      state(),
      [],
    );
    expect(player.buffs.find((buff) => buff.name === sourceBuff.name)?.stacks).toBe(6);
    expect(player.buffs.find((buff) => buff.name === targetBuff.name)).toBeUndefined();
  });

  it.each(rotCycleSeals)('preserves $name conversion', (item) => {
    const buff = item.buffs[0].buff;
    const player = makeEntity([
      { ...buff, uniqueId: buff.name },
      { ...rot, stacks: 7, uniqueId: rot.name },
    ]);
    executeBuffImpl(buff.onRoundStartEffects ?? [], buff, player, makeEntity(), state(), []);
    expect(player.buffs.find((entry) => entry.name === rot.name)).toBeUndefined();
    expect(player.buffs.find((entry) => entry.name === witheringBlossom.name)?.stacks).toBe(
      item.name === 'Rot Cycle Seal' ? 7 : 14,
    );
  });

  it('creates the buff at the applied amount (case 1)', () => {
    const e = makeEntity();
    apply(e, def(), 3);
    expect(only(e).stacks).toBe(3);
  });

  it('ADDS to an existing instance by default (case 2)', () => {
    const e = makeEntity();
    apply(e, def(), 3);
    apply(e, def(), 2);
    expect(e.buffs.length).toBe(1);
    expect(only(e).stacks).toBe(5);
  });

  it('does nothing at or below zero (cases 3, 4)', () => {
    const zero = makeEntity();
    apply(zero, def(), 0);
    expect(zero.buffs.length).toBe(0);
    const negative = makeEntity();
    apply(negative, def(), -2);
    expect(negative.buffs.length).toBe(0);
  });

  it('canStack:false blocks stacks on an EXISTING instance (case 5)', () => {
    const e = makeEntity();
    apply(e, def({ canStack: false }), 1);
    apply(e, def({ canStack: false }), 5);
    expect(only(e).stacks).toBe(1);
  });

  it('blocks a different buff variant with the same name', () => {
    const e = makeEntity();
    apply(e, def({ name: 'Emberflame', canStack: false }), 1);
    apply(
      e,
      def({
        name: 'Emberflame',
        canStack: false,
        stats: { damageBoost: { value: 20, stat: undefined } },
      }),
      1,
    );
    expect(e.buffs).toHaveLength(1);
    expect(only(e).name).toBe('Emberflame');
    expect(only(e).stacks).toBe(1);
  });

  it('canStack:false still CREATES the first instance at full amount (case 6)', () => {
    // The flag blocks stacking, not creation. Getting this backwards makes a
    // non-stacking buff never appear.
    const e = makeEntity();
    apply(e, def({ canStack: false }), 4);
    expect(only(e).stacks).toBe(4);
  });

  it('maxStacks clamps a stack onto an existing instance (case 7)', () => {
    const e = makeEntity();
    apply(e, def({ maxStacks: 5 }), 3);
    apply(e, def({ maxStacks: 5 }), 4);
    expect(only(e).stacks).toBe(5);
  });

  it('maxStacks clamps the FIRST creation too (case 8)', () => {
    const e = makeEntity();
    apply(e, def({ maxStacks: 5 }), 9);
    expect(only(e).stacks).toBe(5);
  });

  it('replace SETS the stacks rather than adding (case 9)', () => {
    const e = makeEntity();
    apply(e, def(), 7);
    apply(e, def(), 2, 'replace');
    expect(only(e).stacks).toBe(2);
  });

  it('allowMultipleInstances spawns a SECOND instance instead of stacking (case 10)', () => {
    const e = makeEntity();
    apply(e, def({ allowMultipleInstances: true }), 3);
    apply(e, def({ allowMultipleInstances: true }), 2);
    expect(e.buffs.length).toBe(2);
    expect(e.buffs.map((b) => b.stacks)).toEqual([3, 2]);
  });

  it('gives each instance a distinct uniqueId, and a single one the buff name (cases 11, 12)', () => {
    const multi = makeEntity();
    apply(multi, def({ allowMultipleInstances: true }), 1);
    apply(multi, def({ allowMultipleInstances: true }), 1);
    expect(multi.buffs[0].uniqueId).not.toBe(multi.buffs[1].uniqueId);

    const single = makeEntity();
    apply(single, def(), 1);
    expect(only(single).uniqueId).toBe('Rot');
  });

  it('maxInstances evicts the WEAKEST instance to make room (case 13)', () => {
    const e = makeEntity();
    const d = def({ allowMultipleInstances: true, maxInstances: 2 });
    apply(e, d, 5);
    apply(e, d, 1);
    apply(e, d, 3);
    expect(e.buffs.length).toBe(2);
    // The 1-stack instance was the weakest and went; 5 and the new 3 remain.
    expect(e.buffs.map((b) => b.stacks)).toEqual([5, 3]);
  });

  it('blends enhancement into existing stacks by weight, flooring (case 14)', () => {
    const e = makeEntity();
    apply(e, def(), 2, 'add', 100);
    // (100*2 + 0*2) / 4 = 50.
    apply(e, def(), 2, 'add', 0);
    expect(only(e).enhancement).toBe(50);
  });

  it('replace gives the new stacks the incoming enhancement outright (case 15)', () => {
    const e = makeEntity();
    apply(e, def(), 2, 'add', 100);
    apply(e, def(), 2, 'replace', 10);
    expect(only(e).enhancement).toBe(10);
  });

  it('applies the enemy defensive rollback to guardian max health', () => {
    const e = makeEntity();
    e.entityType = 'Enemy';
    e.realm = 'soulAscension';
    e.realmProgress = 'Late';
    e.defensivePowerMultiplier = getEnemyDefensivePowerMultiplier(e);
    e.stats.power = 1000;
    apply(
      e,
      def({
        guardianIntercept: {
          percent: { value: 50, stat: undefined },
          maxHp: { value: 2, stat: 'power' },
        },
      }),
      1,
    );
    expect(only(e).guardianMaxHp).toBe(
      Math.floor(2000 * getEnemyDefensivePowerMultiplier(e)),
    );
  });
});
