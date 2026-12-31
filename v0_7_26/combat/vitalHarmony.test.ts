import { describe, expect, it } from 'vitest';
import { registerTriggerEffectFunc } from './effects/triggerEffects';
import { triggerEffectsImpl } from './effects/triggerEffectsImpl';
import type { CurrentCombatState } from '../types/combat';
import { executeTechnique } from './executeTechnique';
import { vitalHarmony } from '../data/techniques/fist/manual/2/vitalHarmony';
import { flow } from '../data/techniques/fist/flow';
import { waitTechnique } from '../data/techniques/none/waitTechnique';
import { createEnemyCombatEntity } from '../util/createEnemyCombatEntity';
import { getVariablesFromEntity } from '../util/getVariablesFromEntity';
import { getBuffTooltipString } from '../util/getBuffTooltipString';
import type { EnemyEntity } from '../types/entity';

const enemy: EnemyEntity = {
  name: 'Test opponent',
  image: '',
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'medium',
  stances: [{ name: 'Test', techniques: [waitTechnique] }],
  stanceRotation: [],
  rotationOverrides: [],
  drops: [],
};

describe('Vital Harmony', () => {
  it('boosts temporary health and reduces decay by 66% until its duration expires', () => {
    registerTriggerEffectFunc(triggerEffectsImpl);
    const state: CurrentCombatState = {
      player: undefined,
      playerState: createEnemyCombatEntity(enemy, {}),
      breakthrough: undefined,
      playerStanceData: undefined,
      enemies: [enemy],
      foughtEnemies: [],
      enemyState: createEnemyCombatEntity(enemy, {}),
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
    const source = state.playerState;
    const target = state.enemyState;
    if (!source || !target) throw new Error('Combat entities were not initialized');
    source.buffs = [{ ...flow, stacks: 4 }];
    source.stance.techniques = [vitalHarmony, waitTechnique, waitTechnique];
    source.stats.temphp = 1000;
    const round = { techniques: [], used: [], doneUltimate: false };

    executeTechnique(vitalHarmony, source, target, round, state, 'test');
    expect(source.stats.temphp).toBe(850);
    expect(getVariablesFromEntity(source).get('temphpBoost')).toBe(15);
    const harmony = source.buffs.find((buff) => buff.name === vitalHarmony.name);
    if (!harmony) throw new Error('Vital Harmony was not applied');
    expect(getBuffTooltipString(harmony).tooltip).toContain('lose a stack');
    expect(getVariablesFromEntity(source).get('temphpDecayReduction')).toBe(66);

    executeTechnique(waitTechnique, source, target, round, state, 'test');
    expect(source.stats.temphp).toBe(806);
    executeTechnique(waitTechnique, source, target, round, state, 'test');
    expect(source.stats.temphp).toBe(764);
    executeTechnique(waitTechnique, source, target, round, state, 'test');
    expect(source.stats.temphp).toBe(725);
    executeTechnique(waitTechnique, source, target, round, state, 'test');
    expect(source.stats.temphp).toBe(688);
    expect(getVariablesFromEntity(source).get('temphpBoost')).toBe(0);
    executeTechnique(waitTechnique, source, target, round, state, 'test');
    expect(source.stats.temphp).toBe(584);
  });
});
