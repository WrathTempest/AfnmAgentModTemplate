/**
 * Flood Surge's `floor(target.instances_Prophecy / 2)` formula was unbounded.
 * The cap keeps the mark count to 9 per cast.
 */

import { describe, expect, test, beforeAll } from 'vitest';
import { triggerEffectsImpl } from '../../../../../combat/effects/triggerEffectsImpl';
import { registerTriggerEffectFunc } from '../../../../../combat/effects/triggerEffects';
import { executeTechnique } from '../../../../../combat/executeTechnique';
import { floodSurge } from './cascadeProphet';
import { markOfFleeting } from '../../tier2/fatewoven/fateConduit';
import type { CombatEntity } from '../../../../../types/entity';
import type { CurrentCombatState } from '../../../../../types/combat';
import { combatStatistics } from '../../../../../types/stat';
import type { CombatStatsMap } from '../../../../../types/stat';
import type { Technique } from '../../../../../types/technique';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (overrideStats: Partial<CombatStatsMap> = {}): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'bodyForging',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 100000, maxhp: 100000, power: 100, ...overrideStats },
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

const makeRoundState = () => ({ techniques: [], used: [], doneUltimate: false });

const totalFleetingStacks = (entity: CombatEntity): number =>
  entity.buffs
    .filter((b) => b.name === markOfFleeting.name)
    .reduce((sum, b) => sum + b.stacks, 0);

const applyMarksViaTechnique = (
  count: number,
  source: CombatEntity,
  target: CombatEntity,
  state: CurrentCombatState,
) => {
  const tech: Technique = {
    name: 'apply fleeting',
    icon: '',
    type: 'none',
    realm: 'qiCondensation',
    effects: Array.from({ length: count }, () => ({
      kind: 'buffTarget' as const,
      buff: markOfFleeting,
      amount: { value: markOfFleeting.stacks, stat: undefined },
    })),
  };
  executeTechnique(tech, source, target, makeRoundState(), state, 'combat.round.1');
};

describe('Cascade Prophet - Flood Surge mark scaling', () => {
  test('caps the marks added per cast so it cannot escalate prophecies unboundedly', () => {
    const player = makeEntity({ power: 100 });
    const enemy = makeEntity({ power: 1, hp: 100000000, maxhp: 100000000 });
    const state = makeCombatState(player, enemy);

    applyMarksViaTechnique(12, player, enemy, state);
    expect(totalFleetingStacks(enemy)).toBe(12);

    executeTechnique(floodSurge, player, enemy, makeRoundState(), state, 'combat.round.1');

    const afterStacks = totalFleetingStacks(enemy);
    const added = afterStacks - 12;

    expect(added).toBeLessThanOrEqual(9);
  });

  test('caps added marks even when the existing prophecy count is very large', () => {
    const player = makeEntity({ power: 100 });
    const enemy = makeEntity({ power: 1, hp: 100000000, maxhp: 100000000 });
    const state = makeCombatState(player, enemy);

    applyMarksViaTechnique(100, player, enemy, state);
    expect(totalFleetingStacks(enemy)).toBe(100);

    executeTechnique(floodSurge, player, enemy, makeRoundState(), state, 'combat.round.1');

    const afterStacks = totalFleetingStacks(enemy);
    const added = afterStacks - 100;

    expect(added).toBeLessThanOrEqual(9);
  });

  test('still scales when the target has a small existing prophecy count', () => {
    const player = makeEntity({ power: 100 });
    const enemy = makeEntity({ power: 1, hp: 100000000, maxhp: 100000000 });
    const state = makeCombatState(player, enemy);

    applyMarksViaTechnique(4, player, enemy, state);
    expect(totalFleetingStacks(enemy)).toBe(4);

    executeTechnique(floodSurge, player, enemy, makeRoundState(), state, 'combat.round.1');

    const afterStacks = totalFleetingStacks(enemy);
    const added = afterStacks - 4;

    expect(added).toBeGreaterThanOrEqual(1);
    expect(added).toBeLessThanOrEqual(9);
  });
});
