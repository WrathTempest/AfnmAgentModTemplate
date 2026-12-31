import { beforeAll, describe, expect, it } from 'vitest';
import { mountainWardensTalisman } from './mountainWardensSeal';
import { createDefaultEntity } from '../../../util/buffTooltipHelpers';
import { getVariablesFromEntity } from '../../../util/getVariablesFromEntity';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';
import { dealDamage } from '../../../combat/effects/dealDamage';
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

describe("Mountain Warden's Seal", () => {
  it('removes barrier with disruption before the amplified normal hit and does not recurse', () => {
    const { player, enemy, state } = fight();
    player.buffs = mountainWardensTalisman.buffs?.map(({ buff }) => structuredClone(buff)) ?? [];
    enemy.stats.barrier = 16;
    enemy.stats.maxbarrier = 16;
    dealDamage(
      100,
      getVariablesFromEntity(player, enemy),
      player,
      enemy,
      [],
      undefined,
      undefined,
      undefined,
      state,
      undefined,
      [],
      [],
      undefined,
      'test',
    );
    expect(enemy.stats.barrier).toBe(0);
    expect(enemy.stats.hp).toBe(99890);
  });
  it('displays both the amplification and disruption amount without unresolved placeholders', () => {
    const { player } = fight();
    const buff = mountainWardensTalisman.buffs?.[0].buff;
    expect(buff).toBeDefined();
    if (!buff) throw new Error('Missing seal buff');
    const text = getBuffTooltipString(buff, { entity: player }).tooltip;
    expect(text).toContain('Disruption Damage');
    expect(text).not.toContain('{amplifier');
    expect(text).toContain('10');
    expect(text).toContain('15');
  });
});
