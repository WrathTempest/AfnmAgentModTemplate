/** Issue #10455: track HP-paid droplets for post-combat regen. */
import { beforeAll, describe, expect, it } from 'vitest';
import { executeTechnique } from './executeTechnique';
import { registerTriggerEffectFunc } from './effects/triggerEffects';
import { triggerEffectsImpl } from './effects/triggerEffectsImpl';
import type { CombatEntity } from '../types/entity';
import type { CurrentCombatState } from '../types/combat';
import { combatStatistics, type CombatStatsMap } from '../types/stat';
import type { Technique } from '../types/technique';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (overrideStats: Partial<CombatStatsMap> = {}): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'meridianOpening',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 100000, maxhp: 100000, power: 1000, ...overrideStats },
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

const makeDropletTechnique = (cost: number): Technique => ({
  name: `Cost ${cost}`,
  icon: '',
  type: 'none',
  dropletCost: cost,
  effects: [{ kind: 'damage', amount: { value: 0, stat: 'power' } }],
});

describe('Issue #10455: track HP-paid droplets for post-combat regen', () => {
  it('accumulates excessHpDropletsSpent when HP covers a droplet shortfall', () => {
    const player = makeEntity({ qiDroplets: 0, excessDropletsCost: 1 });
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    executeTechnique(makeDropletTechnique(3), player, enemy, makeRoundState(), combatState, 'test');

    expect(player.stats.qiDroplets).toBe(0);
    expect(player.excessHpDropletsSpent).toBe(3);
    expect(player.qiDropletsUsed).toBe(3);
    expect(player.animations).not.toContain('failedTechnique');
  });

  it('does not increment excessHpDropletsSpent when the pool covers the cost', () => {
    const player = makeEntity({ qiDroplets: 5, excessDropletsCost: 1 });
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    executeTechnique(makeDropletTechnique(2), player, enemy, makeRoundState(), combatState, 'test');

    expect(player.stats.qiDroplets).toBe(3);
    expect(player.excessHpDropletsSpent).toBeUndefined();
    expect(player.qiDropletsUsed).toBe(2);
  });

  it('does not increment excessHpDropletsSpent when the shortfall is rejected', () => {
    const player = makeEntity({ qiDroplets: 0, excessDropletsCost: 1 });
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    executeTechnique(makeDropletTechnique(4), player, enemy, makeRoundState(), combatState, 'test');

    expect(player.excessHpDropletsSpent).toBeUndefined();
    expect(player.qiDropletsUsed).toBeUndefined();
    expect(player.animations).toContain('failedTechnique');
  });
});
