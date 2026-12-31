import { describe, expect, it } from 'vitest';
import { registerTriggerEffectFunc } from './effects/triggerEffects';
import { triggerEffectsImpl } from './effects/triggerEffectsImpl';
import type { CurrentCombatState } from '../types/combat';
import { executeTechnique } from './executeTechnique';
import { adamantPulse } from '../data/techniques/fist/manual/1/adamantPulse';
import { combatStatistics } from '../types/stat';
import type { Technique } from '../types/technique';
import { flow } from '../data/techniques/fist/flow';
import { waitTechnique } from '../data/techniques/none/waitTechnique';
import { createEnemyCombatEntity } from '../util/createEnemyCombatEntity';
import { getBuffTooltipString } from '../util/getBuffTooltipString';
import type { EnemyEntity } from '../types/entity';

const enemy: EnemyEntity = {
  name: 'Test opponent',
  image: '',
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'medium',
  stances: [{ name: 'Test', techniques: [waitTechnique] }],
  stanceRotation: [],
  rotationOverrides: [],
  drops: [],
};

describe('Adamant Pulse', () => {
  it('reacts once per Fist hit, ignores other schools, and expires before the sixth technique', () => {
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

    for (const entity of [source, target]) {
      for (const stat of combatStatistics) entity.stats[stat] = 0;
      entity.stats.hp = 10000;
      entity.stats.maxhp = 10000;
      entity.stats.power = 100;
    }
    source.buffs = [{ ...flow, stacks: 2 }];
    source.stance.techniques = [adamantPulse, waitTechnique, waitTechnique];
    const round = { techniques: [], used: [], doneUltimate: false };
    const strike: Technique = {
      name: 'Test Fist strike',
      icon: '',
      type: 'fist',
      effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
    };
    const run = (technique: Technique) =>
      executeTechnique(technique, source, target, round, state, 'test');
    run(adamantPulse);
    const buff = source.buffs.find((entry) => entry.name === adamantPulse.name);
    if (!buff) throw new Error('Adamant Pulse was not applied');
    expect(buff.stacks).toBe(6);
    expect(source.stats.temphp).toBe(0);
    const tooltip = getBuffTooltipString(buff).tooltip;
    expect(tooltip).toContain('Before each technique lose a stack');
    expect(tooltip).not.toContain('{damage.amount}');
    expect(tooltip).not.toContain('{temporaryHealth.amount}');

    run(strike);
    expect(target.stats.hp).toBe(9875);
    // Enemy fixtures apply the standard defensive power conversion.
    const shield = Math.floor(20 * (source.defensivePowerMultiplier ?? 1));
    expect(source.stats.temphp).toBe(shield);
    run({ ...strike, type: 'weapon' });
    expect(target.stats.hp).toBe(9775);
    expect(source.stats.temphp).toBeLessThan(shield);
    const hpBefore = target.stats.hp;
    run({
      ...strike,
      effects: [
        {
          kind: 'damage',
          amount: { value: 1, stat: 'power' },
          hits: { value: 2, stat: undefined },
        },
      ],
    });
    expect(hpBefore - target.stats.hp).toBe(250);
    run(waitTechnique);
    run(waitTechnique);
    const hpBeforeExpiry = target.stats.hp;
    run(strike);
    expect(hpBeforeExpiry - target.stats.hp).toBe(100);
    expect(source.buffs.find((entry) => entry.name === adamantPulse.name)?.stacks ?? 0).toBe(
      0,
    );
  });
});
