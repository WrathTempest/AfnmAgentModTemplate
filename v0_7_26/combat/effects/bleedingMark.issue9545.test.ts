/**
 * Regression test for issue #9545: Bleeding Mark's stack is consumed but its
 * triggered heal does not fire when another takeDamage-true listener raises HP
 * above 15% before the mark's heal condition is evaluated.
 */

import { beforeAll, describe, expect, test } from 'vitest';
import { dealDamage } from './dealDamage';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { bleedingMark } from '../../data/techniques/blood/2/bleedingMark';
import type { Buff } from '../../types/buff';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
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
    realm: 'meridianOpening',
    realmProgress: 'Late',
    stats: { ...zeroStats(), hp: 1000, maxhp: 1000, power: 100, ...overrideStats },
    stance: { name: 'test', techniques: [] },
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
    inventoryItems: undefined,
    roundState: undefined,
    gameFlags: {},
  }) as unknown as CurrentCombatState;

const makeArmoredConstructHealBuff = (healAmount: number, stacks = 1): Buff =>
  ({
    name: 'Armored Construct (test mirror)',
    icon: '',
    canStack: true,
    stats: undefined,
    priority: 10,
    stacks,
    triggeredBuffEffects: [
      {
        trigger: 'takeDamage-true',
        effects: [
          {
            kind: 'heal',
            amount: { value: healAmount, stat: undefined },
          },
        ],
      },
    ],
  }) as unknown as Buff;

const getBleedingMarkBuff = (stacks: number): Buff => {
  const effect = bleedingMark.effects[0];
  if (effect.kind !== 'buffSelf') throw new Error('expected buffSelf');
  return { ...(effect.buff as unknown as Buff), stacks, uniqueId: 'Bleeding Mark' };
};

describe('Bleeding Mark heals before its stack is consumed (issue #9545)', () => {
  test('FIX: heal applies and a stack is consumed when another trigger raises HP above 15% before the mark fires', () => {
    const mark = getBleedingMarkBuff(2);
    const construct = makeArmoredConstructHealBuff(250);
    const player = makeEntity([mark, construct], { hp: 180, maxhp: 1000, power: 100 });
    const enemy = makeEntity([], { hp: 1000, maxhp: 1000, power: 1000 });
    const combatState = makeCombatState(player, enemy);

    dealDamage(
      130,
      { power: 1000, critchance: 0, critmultiplier: 1 },
      enemy,
      player,
      [],
      'Enemy True Attack',
      undefined,
      undefined,
      combatState,
      'true',
      [],
      [],
      undefined,
      'combat.test',
    );

    const markAfter = player.buffs.find((b) => b.name === 'Bleeding Mark');
    expect(markAfter).toBeDefined();
    expect(player.stats.hp).toBe(600);
    expect(markAfter!.stacks).toBe(1);
  });

  test('REGRESSION: when no other trigger heals above the threshold, heal + consume both fire as before', () => {
    const mark = getBleedingMarkBuff(2);
    const player = makeEntity([mark], { hp: 50, maxhp: 1000, power: 100 });
    const enemy = makeEntity([], { hp: 1000, maxhp: 1000, power: 1000 });
    const combatState = makeCombatState(player, enemy);

    dealDamage(
      10,
      { power: 1000, critchance: 0, critmultiplier: 1 },
      enemy,
      player,
      [],
      'Enemy True Attack',
      undefined,
      undefined,
      combatState,
      'true',
      [],
      [],
      undefined,
      'combat.test',
    );

    const markAfter = player.buffs.find((b) => b.name === 'Bleeding Mark');
    expect(markAfter).toBeDefined();
    expect(player.stats.hp).toBe(340);
    expect(markAfter!.stacks).toBe(1);
  });

  test('Healing Boost does not increase Bleeding Mark healing', () => {
    const mark = getBleedingMarkBuff(2);
    const player = makeEntity([mark], {
      hp: 50,
      maxhp: 1000,
      power: 100,
      healingBoost: 50,
    });
    const enemy = makeEntity([], { hp: 1000, maxhp: 1000, power: 1000 });
    const combatState = makeCombatState(player, enemy);

    dealDamage(
      10,
      { power: 1000, critchance: 0, critmultiplier: 1 },
      enemy,
      player,
      [],
      'Enemy True Attack',
      undefined,
      undefined,
      combatState,
      'true',
      [],
      [],
      undefined,
      'combat.test',
    );

    expect(player.stats.hp).toBe(340);
  });
});
