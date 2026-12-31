/**
 * Tests for issue #7758: the Firecracker Concussion debuff's vulnerability
 * (`isItem` stat) was not scaled by the thrower's item effectiveness in combat,
 * even though the item/buff tooltip (computed in the
 * player's context) showed the scaled value.
 *
 * Firecracker Bomb is a debuff applied to the enemy (its `applicationEntity` is
 * the player). Its onRoundEffects spawn the Firecracker Concussion debuff via a
 * `buffSelf` effect. Before the fix, the `buffSelf` branch of executeBuff passed
 * `undefined` for `applicationEntity`, so the concussion was treated as a
 * self-buff of the ENEMY. getActualStat then scaled its `isItem` stats by the
 * enemy's item effectiveness (0) instead of the player's, dropping the bonus.
 *
 * The fix propagates the parent buff's `applicationEntity` through `buffSelf`,
 * so a debuff-spawned child debuff still scales its item effect off the
 * original applier (the player).
 */

import { describe, expect, test, beforeAll } from 'vitest';
import { executeBuff } from './executeBuff';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { getActualStat } from '../../util/getActualStat';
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
    stats: { ...zeroStats(), hp: 100000, maxhp: 100000, power: 100, ...overrideStats },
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

// Mirror the live Firecracker Bomb contract: a debuff on the enemy that, on its
// round tick, applies the Firecracker Concussion debuff (an `isItem` vulnerability
// per stack) to itself (the enemy). applicationEntity is set to the player, the
// same way executeBuff's buffTarget branch assigns it for a thrown concoction.
const makeFirecrackerBomb = (): Buff =>
  ({
    name: 'Firecracker Bomb Test',
    icon: '',
    canStack: true,
    allowMultipleInstances: true,
    stats: {},
    applicationEntity: undefined, // set per-test below
    onRoundEffects: [
      {
        kind: 'buffSelf',
        buff: {
          name: 'Firecracker Concussion',
          icon: '',
          canStack: true,
          stats: {
            vulnerability: {
              value: 5,
              stat: undefined,
              scaling: 'stacks',
              isItem: true,
            },
          },
          stacks: 1,
        },
        amount: { value: 3, stat: undefined },
      },
    ],
    stacks: 1,
  }) as unknown as Buff;

const actualMaxOf = (entity: CombatEntity) => ({
  maxhp: entity.stats.maxhp,
  maxtoxicity: entity.stats.maxtoxicity,
  maxbarrier: entity.stats.maxbarrier,
});

describe('Firecracker Concussion item effectiveness (issue #7758)', () => {
  test('FIX: concussion vulnerability scales off the applier (player) item effectiveness', () => {
    // Player throws the bomb (item effectiveness 100 => x2 multiplier). Enemy
    // holds the bomb debuff, whose applicationEntity is the player.
    const player = makeEntity([], { itemEffectiveness: 100 });
    const enemy = makeEntity([]);
    const combatState = makeCombatState(player, enemy);

    const bomb = makeFirecrackerBomb();
    bomb.applicationEntity = player;
    enemy.buffs.push(bomb);

    executeBuff(bomb.onRoundEffects!, bomb, enemy, player, combatState, [], undefined, 'combat.test');

    const concussion = enemy.buffs.find((b) => b.name === 'Firecracker Concussion');
    expect(concussion).toBeDefined();
    expect(concussion!.stacks).toBe(3);

    // 5 per stack * 3 stacks = 15 base; player item effectiveness 100 => x2 => 30.
    // Before the fix this returned 15 (enemy item effectiveness = 0).
    expect(getActualStat('vulnerability', enemy, actualMaxOf(enemy))).toBe(30);
  });

  test('REGRESSION: a self-buff spawned buff still uses the holder item effectiveness', () => {
    // Parent buff with no applicationEntity (a plain self-buff). Its buffSelf
    // child must keep scaling off the holder's own item effectiveness.
    const player = makeEntity([], { itemEffectiveness: 100 });
    const enemy = makeEntity([]);
    const combatState = makeCombatState(player, enemy);

    const selfBuff = makeFirecrackerBomb();
    selfBuff.name = 'Self Buff Test';
    selfBuff.applicationEntity = undefined;
    player.buffs.push(selfBuff);

    executeBuff(
      selfBuff.onRoundEffects!,
      selfBuff,
      player,
      enemy,
      combatState,
      [],
      undefined,
      'combat.test',
    );

    const concussion = player.buffs.find((b) => b.name === 'Firecracker Concussion');
    expect(concussion).toBeDefined();
    // Holder is the player (item effectiveness 100) => 5 * 3 * 2 = 30.
    expect(getActualStat('vulnerability', player, actualMaxOf(player))).toBe(30);
  });
});
