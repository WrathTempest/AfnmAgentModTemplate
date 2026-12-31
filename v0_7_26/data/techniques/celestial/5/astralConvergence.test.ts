/**
 * Astral Convergence consumes every Sunlight and Moonlight stack, then re-grants
 * `(original_Sunlight + original_Moonlight) * 0.5` of each. When the pre-technique
 * snapshot stopped carrying buff counts both reads returned 0, so the technique took
 * both resources and handed back nothing.
 */

import { beforeAll, describe, expect, it } from 'vitest';
import { executeTechnique } from '../../../../combat/executeTechnique';
import { registerTriggerEffectFunc } from '../../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../../combat/effects/triggerEffectsImpl';
import { astralConvergence } from './astralConvergence';
import { moonlight, sunlight } from '../celestial';
import type { CurrentCombatState } from '../../../../types/combat';
import type { CombatEntity } from '../../../../types/entity';
import type { Buff } from '../../../../types/buff';
import { combatStatistics, type CombatStatsMap } from '../../../../types/stat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'pillarCreation',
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

const makeRoundState = () => ({
  techniques: [],
  used: [],
  doneUltimate: false,
});

const seedBuff = (player: CombatEntity, buff: Buff, stacks: number) => {
  player.buffs.push({ ...buff, stacks, uniqueId: buff.name });
};

const buffStacks = (player: CombatEntity, name: string): number =>
  player.buffs.find((b) => b.name === name)?.stacks ?? 0;

const runAstralConvergence = (player: CombatEntity) => {
  const enemy = makeEntity();
  const combatState = makeCombatState(player, enemy);
  executeTechnique(
    astralConvergence,
    player,
    enemy,
    makeRoundState(),
    combatState,
    'combat.round.1.player',
  );
  return combatState;
};

describe('Astral Convergence: averaging reads the pre-technique stack counts', () => {
  // The technique costs one of each, paid before the snapshot is captured, so the
  // average is over the post-cost counts: (39 + 19) / 2 = 29.
  it('re-grants the average of the Sunlight and Moonlight it consumed', () => {
    const player = makeEntity();
    seedBuff(player, sunlight, 40);
    seedBuff(player, moonlight, 20);

    runAstralConvergence(player);

    expect(buffStacks(player, sunlight.name)).toBe(29);
    expect(buffStacks(player, moonlight.name)).toBe(29);
  });

  it('averages an uneven split the same way round', () => {
    const player = makeEntity();
    seedBuff(player, sunlight, 11);
    seedBuff(player, moonlight, 51);

    runAstralConvergence(player);

    // (10 + 50) / 2 = 30 to each.
    expect(buffStacks(player, sunlight.name)).toBe(30);
    expect(buffStacks(player, moonlight.name)).toBe(30);
  });

  it('leaves nothing behind when both resources are at the cost floor', () => {
    const player = makeEntity();
    seedBuff(player, sunlight, 1);
    seedBuff(player, moonlight, 1);

    runAstralConvergence(player);

    // Both costs empty the buffs, so the average is over zero and zero.
    expect(buffStacks(player, sunlight.name)).toBe(0);
    expect(buffStacks(player, moonlight.name)).toBe(0);
  });
});
