import { beforeAll, describe, expect, it } from 'vitest';
import { heal } from './heal';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (
  hp: number,
  overrideStats: Partial<CombatStatsMap> = {},
): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'lifeFlourishing',
    realmProgress: 'Late',
    stats: { ...zeroStats(), hp, maxhp: 10000, ...overrideStats },
    stance: { name: '', techniques: [] },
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

const makeState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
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

describe('Armour Construct heal applies Healing Boost (issue #9547)', () => {
  it('heal() multiplies by (1 + healingBoost/100) for non-power heals', () => {
    const target = makeEntity(0);
    const enemy = makeEntity(10000);
    const hpBefore = target.stats.hp;

    heal(
      100,
      target,
      target,
      { critchance: 0, critmultiplier: 0, healingBoost: 40 },
      'Armour Construct',
      undefined,
      undefined,
      makeState(target, enemy),
      [],
      undefined,
      'test',
      false,
    );

    expect(target.stats.hp - hpBefore).toBe(140);
  });

  it('heal() at the construct tier (8750) with 40% boost lands at 12250', () => {
    const target = makeEntity(0, { maxhp: 100000 });
    const enemy = makeEntity(10000);
    const hpBefore = target.stats.hp;

    heal(
      8750,
      target,
      target,
      { critchance: 0, critmultiplier: 0, healingBoost: 40 },
      'Armour Construct',
      undefined,
      undefined,
      makeState(target, enemy),
      [],
      undefined,
      'test',
      false,
    );

    expect(target.stats.hp - hpBefore).toBe(12250);
  });

  it('heal() still clamps negative healingBoost to zero (no self-damage)', () => {
    const target = makeEntity(100);
    const enemy = makeEntity(10000);
    const hpBefore = target.stats.hp;

    heal(
      100,
      target,
      target,
      { critchance: 0, critmultiplier: 0, healingBoost: -150 },
      'Armour Construct',
      undefined,
      undefined,
      makeState(target, enemy),
      [],
      undefined,
      'test',
      false,
    );

    expect(target.stats.hp - hpBefore).toBe(0);
  });
});
