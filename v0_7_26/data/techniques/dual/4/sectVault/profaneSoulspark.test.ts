import { beforeAll, describe, expect, it } from 'vitest';
import { executeTechnique } from '../../../../../combat/executeTechnique';
import { registerTriggerEffectFunc } from '../../../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../../../combat/effects/triggerEffectsImpl';
import type { CurrentCombatState, EntityRoundState } from '../../../../../types/combat';
import type { CombatEntity } from '../../../../../types/entity';
import type { Technique } from '../../../../../types/technique';
import { createDefaultEntity } from '../../../../../util/buffTooltipHelpers';
import { profaneSoulsparkBuff } from './profaneSoulspark';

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

const dualTechnique: Technique = {
  name: 'Blood Cloud Test Technique',
  icon: '',
  type: ['blood', 'cloud'],
  realm: 'coreFormation',
  effects: [],
};

const cloudTechnique: Technique = {
  name: 'Cloud Test Technique',
  icon: '',
  type: 'cloud',
  realm: 'coreFormation',
  effects: [],
};

const selfDamageTechnique: Technique = {
  name: 'True Self Damage Test Technique',
  icon: '',
  type: 'none',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.05, stat: 'maxhp' },
      damageType: 'true',
    },
  ],
};

const selfDamage15PercentTechnique: Technique = {
  name: '15% True Self Damage Test Technique',
  icon: '',
  type: 'none',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.15, stat: 'maxhp' },
      damageType: 'true',
    },
  ],
};

const selfDamage3PercentTechnique: Technique = {
  name: '3% True Self Damage Test Technique',
  icon: '',
  type: 'none',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.03, stat: 'maxhp' },
      damageType: 'true',
    },
  ],
};

describe('Profane Soulspark', () => {
  it('takes one self-hit per dual-school technique and resets for the next technique', () => {
    const player = createDefaultEntity();
    const enemy = createDefaultEntity();
    player.realm = 'coreFormation';
    enemy.realm = 'coreFormation';
    player.buffs.push({
      ...profaneSoulsparkBuff,
      uniqueId: 'profane-soulspark-test',
      internalState: { usedThisTechnique: 0 },
    });
    const combatState = makeCombatState(player, enemy);
    const roundState: EntityRoundState = { techniques: [], used: [], doneUltimate: false };

    executeTechnique(dualTechnique, player, enemy, roundState, combatState, 'test.dual');
    expect(player.stats.hp).toBe(970);
    expect(player.buffs.find((buff) => buff.name === 'Thunder')).toBeUndefined();

    executeTechnique(cloudTechnique, player, enemy, roundState, combatState, 'test.cloud');
    expect(player.stats.hp).toBe(940);
    expect(player.buffs.find((buff) => buff.name === 'Thunder')).toBeUndefined();

    executeTechnique(selfDamageTechnique, player, enemy, roundState, combatState, 'test.self');
    expect(player.stats.hp).toBe(890);
    expect(player.buffs.find((buff) => buff.name === 'Thunder')?.stacks).toBe(1);
  });

  it('carries self-damage past the 9% threshold into the next trigger', () => {
    const player = createDefaultEntity();
    const enemy = createDefaultEntity();
    player.realm = 'coreFormation';
    enemy.realm = 'coreFormation';
    player.buffs.push({
      ...profaneSoulsparkBuff,
      uniqueId: 'profane-soulspark-remainder-test',
      internalState: { usedThisTechnique: 0, healthLost: 0 },
    });
    const combatState = makeCombatState(player, enemy);

    executeTechnique(
      selfDamage15PercentTechnique,
      player,
      enemy,
      { techniques: [], used: [], doneUltimate: false },
      combatState,
      'test.self-damage-15-percent',
    );

    expect(player.buffs.find((buff) => buff.name === 'Thunder')?.stacks).toBe(1);
    expect(
      player.buffs.find((buff) => buff.name === 'Profane Soulspark')?.internalState?.healthLost,
    ).toBe(6);

    executeTechnique(
      selfDamage3PercentTechnique,
      player,
      enemy,
      { techniques: [], used: [], doneUltimate: false },
      combatState,
      'test.self-damage-3-percent',
    );

    expect(player.buffs.find((buff) => buff.name === 'Thunder')?.stacks).toBe(2);
    expect(
      player.buffs.find((buff) => buff.name === 'Profane Soulspark')?.internalState?.healthLost,
    ).toBe(0);
  });
});
