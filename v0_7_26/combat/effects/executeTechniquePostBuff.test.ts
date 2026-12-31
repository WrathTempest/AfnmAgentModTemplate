/**
 * Regression test for issue #6585: post-technique buffs created by another
 * post-technique buff were silently dropped. The post-technique phase captured
 * its buff list once at the top of the phase, so if Eclipse Petal Mantle S
 * created Iron Blossom mid-phase, Iron Blossom's own afterTechniqueEffects
 * (giving barrier per stack) never executed. Result: the player "lost" their
 * barrier from Iron Blossom on the round it was first created.
 */

import { beforeAll, describe, expect, it } from 'vitest';
import { executeTechnique } from '../executeTechnique';
import { registerTriggerEffectFunc } from './triggerEffects';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { eclipsePetalMantleS } from '../../data/items/clothing/eclipsePetalMantle';
import { ironBlossom } from '../../data/techniques/blossom/blossom';
import { moonlight } from '../../data/techniques/celestial/celestial';
import type { CurrentCombatState } from '../../types/combat';
import type { CombatEntity } from '../../types/entity';
import { combatStatistics, type CombatStatsMap } from '../../types/stat';
import type { Technique } from '../../types/technique';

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
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 10000, maxhp: 10000, power: 1000, maxbarrier: 50000 },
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

const makeRoundState = () => ({
  techniques: [],
  used: [],
  doneUltimate: false,
});

// Trivial technique whose only purpose is to trigger the post-technique phase.
const noopTechnique: Technique = {
  name: 'Test: Noop',
  icon: '',
  type: 'celestial',
  effects: [],
};

const ironBlossomStacks = (player: CombatEntity): number =>
  player.buffs.find((b) => b.name === ironBlossom.name)?.stacks ?? 0;

describe('executeTechnique post-technique phase picks up newly created buffs', () => {
  it('REGRESSION #6585: Iron Blossom created mid-phase also executes in that same phase', () => {
    const player = makeEntity();
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    // Eclipse Petal Mantle S + Moonlight trigger Iron Blossom creation in the
    // post-technique phase. Iron Blossom's afterTechniqueEffects then grant
    // barrier per stack - that must execute on the same phase that created it.
    player.buffs.push({ ...eclipsePetalMantleS.buffs![0].buff, stacks: 1 });
    player.buffs.push({ ...moonlight, stacks: 1, uniqueId: moonlight.name });

    executeTechnique(noopTechnique, player, enemy, makeRoundState(), combatState, 'combat.round.1.player');

    // Iron Blossom should have been created (1 stack from Eclipse Petal Mantle S).
    expect(ironBlossomStacks(player)).toBe(1);

    // The bug: before the fix, Iron Blossom's afterTechniqueEffects did NOT run
    // in this phase, leaving the player with 0 barrier from it. With the fix,
    // Iron Blossom gives barrier equal to 0.09 * power * stacks, where power
    // includes Moonlight's buff contribution (0.03 * 1000 * moonlight_stacks).
    const expectedBarrier = Math.floor((1000 + 30) * 0.09 * 1);
    expect(player.stats.barrier).toBe(expectedBarrier);
  });

  it('newly created after-technique buffs run after sibling post-technique buffs in the same phase', () => {
    // This variant verifies a buff created mid-phase runs even when other
    // after-technique buffs were already queued. Eclipse Petal Mantle S adds
    // 1 stack of Iron Blossom regardless of how many Moonlight stacks are
    // present; Iron Blossom then runs in the same phase and grants barrier.
    const player = makeEntity();
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    player.buffs.push({ ...eclipsePetalMantleS.buffs![0].buff, stacks: 1 });
    player.buffs.push({ ...moonlight, stacks: 2, uniqueId: moonlight.name });

    executeTechnique(noopTechnique, player, enemy, makeRoundState(), combatState, 'combat.round.1.player');

    // Eclipse Petal Mantle S always adds 1 stack of Iron Blossom per phase.
    expect(ironBlossomStacks(player)).toBe(1);

    // Iron Blossom should have executed with 1 stack and granted barrier.
    const expectedBarrier = Math.floor((1000 + 60) * 0.09 * 1);
    expect(player.stats.barrier).toBe(expectedBarrier);
  });
});