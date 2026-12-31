import { beforeAll, describe, expect, it } from 'vitest';
import { executeTechnique } from '../../../../../combat/executeTechnique';
import { registerTriggerEffectFunc } from '../../../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../../../combat/effects/triggerEffectsImpl';
import type { Buff } from '../../../../../types/buff';
import type { CurrentCombatState, EntityRoundState } from '../../../../../types/combat';
import type { CombatEntity } from '../../../../../types/entity';

import { createDefaultEntity } from '../../../../../util/buffTooltipHelpers';
import { metalShard, puppetFlag } from '../../weapon';
import { overloadCore } from './overloadCore';

beforeAll(() => registerTriggerEffectFunc(triggerEffectsImpl));

const makeCombatState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState => ({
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
});

const makePuppet = (id: string, health: number): Buff => ({
  name: 'Test Puppet',
  icon: '',
  buffType: puppetFlag,
  canStack: false,
  allowMultipleInstances: true,
  stats: undefined,
  stacks: 1,
  uniqueId: id,
  guardianHp: health,
  guardianMaxHp: 100,
});

describe('Overload Core', () => {
  it.each([
    [1, 303],
    [50, 450],
    [100, 600],
  ])('deals %i%% health-scaled damage from the sacrificed puppet', (health, expectedDamage) => {
    const player = createDefaultEntity();
    const enemy = createDefaultEntity();
    enemy.entityType = 'Enemy';
    enemy.stats.hp = enemy.stats.maxhp = 10000;
    // The larger puppet has lower percentage health but more absolute HP.
    player.buffs.push(
      { ...makePuppet('large', 110), guardianMaxHp: 20000 },
      makePuppet('fuel', health),
    );
    const state = makeCombatState(player, enemy);
    const round: EntityRoundState = { techniques: [], used: [], doneUltimate: false };
    executeTechnique(overloadCore, player, enemy, round, state, 'test.overloadCore');
    expect(10000 - enemy.stats.hp).toBe(expectedDamage);
    expect(player.buffs.some((buff) => buff.uniqueId === 'large')).toBe(true);
    expect(player.buffs.some((buff) => buff.uniqueId === 'fuel')).toBe(false);
    expect(player.buffs.find((buff) => buff.name === metalShard.name)?.stacks).toBe(4);
  });
  it('gives no damage or shards without a puppet', () => {
    const player = createDefaultEntity();
    const enemy = createDefaultEntity();
    const hp = enemy.stats.hp;
    executeTechnique(
      overloadCore,
      player,
      enemy,
      { techniques: [], used: [], doneUltimate: false },
      makeCombatState(player, enemy),
      'test.overloadCore',
    );
    expect(enemy.stats.hp).toBe(hp);
    expect(player.buffs.some((buff) => buff.name === metalShard.name)).toBe(false);
  });
});
