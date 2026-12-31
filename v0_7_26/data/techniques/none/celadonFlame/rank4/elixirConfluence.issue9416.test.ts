import { beforeAll, describe, expect, test } from 'vitest';
import { executeTechnique } from '../../../../../combat/executeTechnique';
import { triggerEffectsImpl } from '../../../../../combat/effects/triggerEffectsImpl';
import { registerTriggerEffectFunc } from '../../../../../combat/effects/triggerEffects';
import { elixirConfluence } from './elixirConfluence';
import { combatStatistics } from '../../../../../types/stat';
import type { CombatEntity } from '../../../../../types/entity';
import type { CurrentCombatState } from '../../../../../types/combat';
import type { CombatStatsMap } from '../../../../../types/stat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (entityType: 'Player' | 'Enemy'): CombatEntity =>
  ({
    entityType,
    icon: '',
    realm: 'lifeFlourishing',
    realmProgress: 'Early',
    stats: {
      ...zeroStats(),
      hp: 100000,
      maxhp: 100000,
      maxtoxicity: 1000,
      toxicity: 0,
      power: 100,
    },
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

describe('Elixir Confluence toxicity cost (issue #9416)', () => {
  test('executing the technique grants at least 50 toxicity (was 25, too cheap)', () => {
    const player = makeEntity('Player');
    const enemy = makeEntity('Enemy');
    const combatState = makeCombatState(player, enemy);

    const beforeTox = player.stats.toxicity;

    expect(
      elixirConfluence.toxicityCost,
      'technique should still declare a toxicityCost',
    ).toBeGreaterThan(0);

    executeTechnique(elixirConfluence, player, enemy, makeRoundState(), combatState, 'combat.test9416');

    const gained = player.stats.toxicity - beforeTox;
    expect(
      gained,
      `Elixir Confluence must cost at least 50 toxicity, was ${gained}.`,
    ).toBeGreaterThanOrEqual(50);
  });
});