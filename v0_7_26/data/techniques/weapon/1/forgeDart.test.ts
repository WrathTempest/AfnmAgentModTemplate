/**
 * Dart Spray consumes Metal Shards, hits once per shard, then pays a third of them
 * back as Metal Fragments. All three effects scale off `original_Metal_Shard` so they
 * agree on one number. When the pre-technique snapshot stopped carrying buff counts
 * that read 0, and a rank-1 Weapon technique did nothing at all.
 */

import { beforeAll, describe, expect, it } from 'vitest';
import { executeTechnique } from '../../../../combat/executeTechnique';
import { registerTriggerEffectFunc } from '../../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../../combat/effects/triggerEffectsImpl';
import { forgeDart } from './forgeDart';
import { metalFragment, metalShard } from '../weapon';
import type { CurrentCombatState } from '../../../../types/combat';
import type { CombatEntity } from '../../../../types/entity';
import type { Buff } from '../../../../types/buff';
import { combatStatistics, type CombatStatsMap } from '../../../../types/stat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'bodyForging',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 1000000, maxhp: 1000000, power: 1000 },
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

const makeRoundState = () => ({
  techniques: [],
  used: [],
  doneUltimate: false,
});

const seedBuff = (player: CombatEntity, buff: Buff, stacks: number) => {
  player.buffs.push({ ...buff, stacks, uniqueId: buff.name });
};

const buffStacks = (player: CombatEntity, name: string): number =>
  player.buffs.find((b) => b.name === name)?.stacks ?? 0;

const runForgeDart = (shards: number) => {
  const player = makeEntity();
  seedBuff(player, metalShard, shards);
  const enemy = makeEntity();
  const combatState = makeCombatState(player, enemy);
  executeTechnique(
    forgeDart,
    player,
    enemy,
    makeRoundState(),
    combatState,
    'combat.round.1.player',
  );
  return { player, enemy };
};

describe('Dart Spray: every effect scales off the shard count it started with', () => {
  it('consumes the shards and pays a third of them back', () => {
    // 20 consumed, 20 * 0.3 = 6 Metal Fragments, and every 3 Fragments merge back
    // into 1 Shard, so the 6 land as 2 Shards and no leftover Fragment.
    const { player } = runForgeDart(20);

    expect(buffStacks(player, metalShard.name)).toBe(2);
    expect(buffStacks(player, metalFragment.name)).toBe(0);
  });

  it('damages the enemy once per shard consumed', () => {
    const twenty = runForgeDart(20);
    const ten = runForgeDart(10);

    const twentyDamage = 1000000 - twenty.enemy.stats.hp;
    const tenDamage = 1000000 - ten.enemy.stats.hp;

    expect(tenDamage).toBeGreaterThan(0);
    expect(twentyDamage).toBe(tenDamage * 2);
  });

  it('caps at the 30 shards the technique can pay for', () => {
    // The consume and the hits cap at 30, so 50 - 30 = 20 Shards are left untouched.
    // The payout caps at its own 10 (0.3 * 50 clamped), and every 3 of those merge
    // back into a Shard: 3 more Shards for 23, with 1 Fragment short of a fourth.
    const { player } = runForgeDart(50);

    expect(buffStacks(player, metalShard.name)).toBe(23);
    expect(buffStacks(player, metalFragment.name)).toBe(1);
  });
});
