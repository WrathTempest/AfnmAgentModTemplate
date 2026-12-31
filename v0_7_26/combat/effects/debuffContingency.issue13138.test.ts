import { beforeAll, describe, expect, it } from 'vitest';
import { executeTechnique } from '../executeTechnique';
import { registerTriggerEffectFunc } from './triggerEffects';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import type { Buff } from '../../types/buff';
import type { Technique } from '../../types/technique';
import { shatterBlast } from '../../data/techniques/none/immortalFang/rank2/shatterBlast';
import { createDefaultEntity } from '../../util/buffTooltipHelpers';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const makeEntity = (hp = 50000): CombatEntity => {
  const entity = createDefaultEntity();
  entity.realm = 'coreFormation';
  entity.stats = { ...entity.stats, hp, maxhp: 100000, power: 100 };
  return entity;
};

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
  inventoryItems: undefined,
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

const getContingency = (): Buff => {
  const effect = shatterBlast.effects.find((candidate) => candidate.kind === 'buffSelf');
  if (!effect || effect.kind !== 'buffSelf') throw new Error('Expected Debuff Contingency effect');
  return { ...effect.buff, stacks: 3 };
};

const doubleDebuffTechnique: Technique = {
  name: 'Test: Apply Two Debuffs',
  icon: '',
  type: 'weapon',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffTarget',
      buff: { name: 'First Test Debuff', icon: '', canStack: true, stats: undefined, stacks: 1 },
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'buffTarget',
      buff: { name: 'Second Test Debuff', icon: '', canStack: true, stats: undefined, stacks: 1 },
      amount: { value: 1, stat: undefined },
    },
  ],
};

const damageOnlyTechnique: Technique = {
  name: 'Test: Damage Only',
  icon: '',
  type: 'weapon',
  realm: 'coreFormation',
  effects: [{ kind: 'damage', amount: { value: 0, stat: undefined } }],
};

const roundState = () => ({ techniques: [], used: [], doneUltimate: false });

describe('Debuff Contingency queues healing (issue #14076)', () => {
  it('stacks every debuff application and heals once before the next technique', () => {
    const player = makeEntity();
    player.buffs.push(getContingency());
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    executeTechnique(
      doubleDebuffTechnique,
      player,
      enemy,
      roundState(),
      combatState,
      'combat.test',
    );

    expect(player.stats.hp).toBe(50000);
    expect(player.buffs.find((buff) => buff.name === 'Contingency Healing')?.stacks).toBe(2);

    executeTechnique(damageOnlyTechnique, player, enemy, roundState(), combatState, 'combat.test');

    expect(player.stats.hp).toBe(50100);
    expect(player.buffs.find((buff) => buff.name === 'Contingency Healing')).toBeUndefined();

    executeTechnique(
      doubleDebuffTechnique,
      player,
      enemy,
      roundState(),
      combatState,
      'combat.test',
    );

    expect(player.stats.hp).toBe(50100);
    expect(player.buffs.find((buff) => buff.name === 'Contingency Healing')?.stacks).toBe(2);

    executeTechnique(damageOnlyTechnique, player, enemy, roundState(), combatState, 'combat.test');

    expect(player.stats.hp).toBe(50200);

    executeTechnique(damageOnlyTechnique, player, enemy, roundState(), combatState, 'combat.test');

    expect(player.stats.hp).toBe(50200);
  });
});
