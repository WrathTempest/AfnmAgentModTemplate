import { describe, expect, it } from 'vitest';
import { getTechniqueTooltipString } from '../util/getTechniqueTooltipString';
import { registerTriggerEffectFunc } from './effects/triggerEffects';
import { triggerEffectsImpl } from './effects/triggerEffectsImpl';
import type { CurrentCombatState } from '../types/combat';
import { executeTechnique } from './executeTechnique';
import { deadlyRevolution } from '../data/techniques/fist/manual/3/deadlyRevolution';
import { aggressiveAdvance, blindingCharge } from '../data/techniques/fist/2/aggressiveAdvance';
import { momentum, spinningKick } from '../data/techniques/fist/3/spinningKick';
import { tornadoKick, unstoppableMomentumName } from '../data/techniques/fist/6/tornadoKick';
import { combatStatistics } from '../types/stat';
import type { Technique } from '../types/technique';
import { waitTechnique } from '../data/techniques/none/waitTechnique';
import { createEnemyCombatEntity } from '../util/createEnemyCombatEntity';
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

function setup() {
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

  const round = { techniques: [], used: [], doneUltimate: false };
  const run = (technique: Technique) =>
    executeTechnique(technique, source, target, round, state, 'test');
  const stacks = (name: string) => source.buffs.find((buff) => buff.name === name)?.stacks ?? 0;
  return { source, run, stacks };
}

describe('Deadly Revolution Momentum conversion', () => {
  it('renders the conversion amount without exposing the internal buff', () => {
    const tooltip = getTechniqueTooltipString(deadlyRevolution).replace(/<[^>]*>/g, '');
    expect(tooltip).toContain('gain 2 stacks of Momentum per stack consumed.');
    expect(tooltip).not.toContain('{buffSelf.amount}');
    expect(tooltip).not.toContain('preserves');
  });
  it('starts a kick chain, builds Momentum, and lets Tornado Kick convert it', () => {
    const { run, stacks } = setup();
    run(aggressiveAdvance);
    run(deadlyRevolution);
    expect(stacks(blindingCharge.name)).toBe(0);
    expect(stacks(momentum.name)).toBe(2);
    expect(stacks(deadlyRevolution.name)).toBe(0);
    run(spinningKick);
    expect(stacks(momentum.name)).toBe(3);
    run(tornadoKick);
    expect(stacks(momentum.name)).toBe(0);
    expect(stacks(unstoppableMomentumName)).toBe(3);
  });

  it('expires old Momentum instead of preserving or adding to it', () => {
    const { source, run, stacks } = setup();
    source.buffs = [
      { ...blindingCharge, stacks: 1 },
      { ...momentum, stacks: 5 },
    ];
    run(deadlyRevolution);
    expect(stacks(momentum.name)).toBe(2);
    run(waitTechnique);
    expect(stacks(momentum.name)).toBe(0);
  });

  it('converts multiple Charge stacks and respects the Momentum cap', () => {
    const { source, run, stacks } = setup();
    source.buffs = [{ ...blindingCharge, stacks: 5 }];
    run(deadlyRevolution);
    expect(stacks(blindingCharge.name)).toBe(0);
    expect(stacks(momentum.name)).toBe(8);
  });
});
