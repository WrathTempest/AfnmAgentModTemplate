import { beforeAll, describe, expect, it } from 'vitest';
import { mountainWardensRobe } from './mountainWardensRobe';
import { martyredZealTalisman } from '../talisman/martyredZealTalisman';
import { createDefaultEntity } from '../../../util/buffTooltipHelpers';
import { getVariablesFromEntity } from '../../../util/getVariablesFromEntity';
import { dealDamage } from '../../../combat/effects/dealDamage';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import type { CurrentCombatState } from '../../../types/combat';
beforeAll(() => registerTriggerEffectFunc(triggerEffectsImpl));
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

describe("Mountain Warden's Robe", () => {
  it('reduces the first hit by 15% and builds both stats on subsequent health hits', () => {
    const { player, enemy, state } = fight();
    enemy.buffs = mountainWardensRobe.buffs?.map(({ buff }) => structuredClone(buff)) ?? [];
    const hit = () =>
      dealDamage(
        100,
        {},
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
        false,
      );
    hit();
    expect(enemy.stats.hp).toBe(99915);
    expect(enemy.buffs.find((buff) => buff.name === "Warden's Resolve")?.stacks).toBe(1);
    hit();
    expect(enemy.buffs.find((buff) => buff.name === "Warden's Resolve")?.stacks).toBe(2);
    const variables = getVariablesFromEntity(enemy, player);
    expect(variables.get('damageBoost')).toBe(2);
    expect(variables.get('dr')).toBeCloseTo(1.99);
    expect(99915 - enemy.stats.hp).toBeLessThan(85);
  });
  it('gains stacks alongside Martyred Zeal from the same health hit', () => {
    const { player, enemy, state } = fight();
    enemy.buffs = [...(mountainWardensRobe.buffs ?? []), ...(martyredZealTalisman.buffs ?? [])].map(
      ({ buff }) => structuredClone(buff),
    );
    dealDamage(
      100,
      {},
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
      false,
    );
    expect(enemy.buffs.find((buff) => buff.name === "Warden's Resolve")?.stacks).toBe(1);
    expect(enemy.buffs.find((buff) => buff.name === 'Martyred Zeal')?.stacks).toBe(2);
  });
});

