import { beforeAll, describe, expect, it } from 'vitest';
import { executeTechnique } from './executeTechnique';
import { triggerEffectsImpl } from './effects/triggerEffectsImpl';
import { registerTriggerEffectFunc } from './effects/triggerEffects';
import { exhalation, inhalation, tidalBreath } from '../data/life/essence/breathEssence';
import type { CurrentCombatState } from '../types/combat';
import type { CombatEntity } from '../types/entity';
import { combatStatistics, type CombatStatsMap } from '../types/stat';
import type { Technique } from '../types/technique';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((stat) => [stat, 0])) as CombatStatsMap;

const makeEntity = (entityType: 'Enemy' | 'Player'): CombatEntity =>
  ({
    entityType,
    image: '',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 100000, maxhp: 100000, power: 1000 },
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

const makeRoundState = () => ({ techniques: [], used: [], doneUltimate: false });

const attack: Technique = {
  name: 'Test Attack',
  icon: '',
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
};

describe('Exhalation', () => {
  it('survives the technique that grants it and boosts the next technique', () => {
    const player = makeEntity('Player');
    const enemy = makeEntity('Enemy');
    const combatState = makeCombatState(player, enemy);
    player.buffs.push({ ...inhalation, stacks: 1 }, { ...tidalBreath, stacks: 1 });

    executeTechnique(attack, player, enemy, makeRoundState(), combatState, 'test.first');

    expect(enemy.stats.hp).toBe(100000 - 1400);
    expect(player.buffs.find((buff) => buff.name === exhalation.name)?.stacks).toBe(2);

    executeTechnique(attack, player, enemy, makeRoundState(), combatState, 'test.second');

    expect(enemy.stats.hp).toBe(100000 - 1400 - 2000);
    expect(player.buffs.find((buff) => buff.name === exhalation.name)?.stacks).toBe(1);
  });
});
