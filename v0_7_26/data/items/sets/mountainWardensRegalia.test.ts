import { beforeAll, describe, expect, it } from 'vitest';
import { mountainWardensSetBuff } from './mountainWardensRegalia';
import { createDefaultEntity } from '../../../util/buffTooltipHelpers';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import { registerExecuteBuffFunc } from '../../../combat/effects/executeBuffRef';
import { executeBuff } from '../../../combat/effects/executeBuff';
import type { CurrentCombatState } from '../../../types/combat';
beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
  registerExecuteBuffFunc(executeBuff);
});
const fight = () => {
  const player = createDefaultEntity();
  const enemy = createDefaultEntity();
  enemy.entityType = 'Enemy';
  enemy.stats = { ...enemy.stats, hp: 100000, maxhp: 100000, barrier: 0, maxbarrier: 0, temphp: 0 };
  const state: CurrentCombatState = {
    player: undefined,
    playerState: player,
    breakthrough: undefined,
    playerStanceData: undefined,
    enemies: [],
    foughtEnemies: [],
    enemyState: enemy,
    lastEnemyStance: undefined,
    currentPhase: 0,
    allPhases: [],
    phaseTransitioning: false,
    roundNum: 1,
    roundState: undefined,
    consumedPills: 0,
    playerEffectTracking: {},
    enemyEffectTracking: {},
    stanceTracking: {},
    partyStanceTracking: {},
    pillTracking: {},
    autoUseRowTracking: {},
    loot: [],
    kills: [],
    qi: 0,
    combatState: undefined,
    combatLog: [],
    gameFlags: {},
    precalculatedLoot: [],
    lootBurstTriggered: false,
    lootBurstQueue: [],
  };
  return { player, enemy, state };
};

const levy = (barrier: number, hp = 100000) => {
  const { player, enemy, state } = fight();
  enemy.stats = { ...enemy.stats, hp, maxbarrier: 100000, barrier, temphp: 1000 };
  player.buffs = [structuredClone(mountainWardensSetBuff)];
  const buff = player.buffs[0];
  const run = () =>
    executeBuff(
      buff.afterTechniqueEffects ?? [],
      buff,
      player,
      enemy,
      state,
      [],
      undefined,
      'test',
    );
  return { player, enemy, run };
};
describe('Mountain Warden set levy', () => {
  it('takes 10% current health through temporary health and gives the enemy twice as much barrier', () => {
    const { player, enemy, run } = levy(0, 50000);
    run();
    expect(enemy.stats.hp).toBe(45000);
    expect(enemy.stats.temphp).toBe(1000);
    expect(enemy.stats.barrier).toBe(10000);
    expect(player.stats.barrier).toBe(0);
    expect(enemy.buffs).toHaveLength(0);
    expect(player.buffs[0].internalState?.leviedHealth).toBe(5000);
  });
  it('does nothing while the enemy has barrier', () => {
    const { enemy, run } = levy(1);
    run();
    expect(enemy.stats.hp).toBe(100000);
    expect(enemy.stats.barrier).toBe(1);
  });
  it('does not amplify the granted barrier with either combatant barrier boost', () => {
    const { player, enemy, run } = levy(0, 50000);
    player.stats.barrierBoost = 500;
    enemy.stats.barrierBoost = 500;
    run();
    expect(enemy.stats.hp).toBe(45000);
    expect(enemy.stats.barrier).toBe(10000);
    expect(player.stats.barrier).toBe(0);
  });
  it('stops until that barrier is stripped and then uses the remaining current health', () => {
    const { enemy, run } = levy(0);
    run();
    run();
    expect(enemy.stats.hp).toBe(90000);
    expect(enemy.stats.barrier).toBe(20000);
    enemy.stats.barrier = 0;
    run();
    expect(enemy.stats.hp).toBe(81000);
    expect(enemy.stats.barrier).toBe(18000);
  });
});
