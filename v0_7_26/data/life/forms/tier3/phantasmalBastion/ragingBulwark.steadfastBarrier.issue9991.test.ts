import { beforeAll, describe, expect, it } from 'vitest';
import { executeTechnique } from '../../../../../combat/executeTechnique';
import { registerTriggerEffectFunc } from '../../../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../../../combat/effects/triggerEffectsImpl';
import { steadfastBarrierBuff } from './ragingBulwark';
import type { CurrentCombatState } from '../../../../../types/combat';
import type { CombatEntity } from '../../../../../types/entity';
import { combatStatistics, type CombatStatsMap } from '../../../../../types/stat';
import type { Technique } from '../../../../../types/technique';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'coreFormation',
    realmProgress: 'Late',
    stats: { ...zeroStats(), hp: 10000, maxhp: 10000, power: 1000, maxbarrier: 50000 },
    stance: { name: 'test', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    defenseFactor: 1,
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

const makeRoundState = () => ({
  techniques: [],
  used: [],
  doneUltimate: false,
});

const noopTechnique: Technique = {
  name: 'Test: Noop',
  icon: '',
  type: 'celestial',
  effects: [],
};

describe('steadfastBarrierBuff (issue #9991)', () => {
  it('gains barrier per technique via afterTechniqueEffects', () => {
    const player = makeEntity();
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    player.buffs.push({ ...steadfastBarrierBuff, stacks: 3, uniqueId: steadfastBarrierBuff.name });

    executeTechnique(noopTechnique, player, enemy, makeRoundState(), combatState, 'combat.round.1.player');

    const expectedBarrier = Math.floor(player.stats.power * 0.5);
    expect(player.stats.barrier).toBe(expectedBarrier);
  });
});
