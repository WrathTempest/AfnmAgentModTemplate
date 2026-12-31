// Regression test for issue #9522.

import { describe, it, expect, beforeAll } from 'vitest';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { doEndOfRoundBuffs } from '../roundHandling';
import type { Buff } from '../../types/buff';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import { coreFormationMasteryPool } from '../../data/techniques/mastery/coreFormationMastery';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const MAXHP = 1_000_000;

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (
  buffs: Buff[],
  overrideStats: Partial<CombatStatsMap> = {},
  entityType: 'Player' | 'Enemy' = 'Player',
): CombatEntity =>
  ({
    entityType,
    image: '',
    realm: 'pillarCreation',
    realmProgress: 'Late',
    stats: { ...zeroStats(), hp: MAXHP, maxhp: MAXHP, power: 10_000, ...overrideStats },
    stance: { name: 'test', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs,
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking: {},
  }) as unknown as CombatEntity;

const makePlayer = (buffs: Buff[] = []): CombatEntity =>
  makeEntity(buffs, {}, 'Player');
const makeEnemy = (buffs: Buff[] = []): CombatEntity => makeEntity(buffs, {}, 'Enemy');

const makeCombatState = (
  player: CombatEntity,
  enemy: CombatEntity,
): CurrentCombatState =>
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

const getBuildingRageBuff = (): Buff => {
  const rarityMap = coreFormationMasteryPool.buffSelf as Record<string, unknown>;
  const powerMap = rarityMap.power as Record<string, { effects: { kind: string; buff: Buff }[] } | undefined>;
  const entry = powerMap.incandescent;
  if (!entry) {
    throw new Error('incandescent rarity missing for Building Rage');
  }
  const buffEffect = entry.effects[0];
  if (buffEffect.kind !== 'buffSelf') {
    throw new Error('expected buffSelf effect on Building Rage');
  }
  return buffEffect.buff as Buff;
};

const withStacks = (template: Buff, stacks: number): Buff =>
  ({ ...template, stacks }) as Buff;

const playerStacks = (state: CurrentCombatState, name: string): number | undefined => {
  const buff = state.playerState!.buffs.find((b) => b.name === name);
  return buff?.stacks;
};

const playerHasBuff = (state: CurrentCombatState, name: string): boolean =>
  state.playerState!.buffs.some((b) => b.name === name);

describe('Building mastery end-of-round halving (issue #9522)', () => {
  it('REGRESSION: Building Rage halves 4 stacks to 2 (does NOT remove the buff)', () => {
    const template = getBuildingRageBuff();
    const player = makePlayer([withStacks(template, 4)]);
    const enemy = makeEnemy();
    const state = makeCombatState(player, enemy);

    expect(playerStacks(state, 'Building Rage')).toBe(4);

    doEndOfRoundBuffs(state);

    expect(playerHasBuff(state, 'Building Rage')).toBe(true);
    expect(playerStacks(state, 'Building Rage')).toBe(2);
  });

  it('Building Rage halves 3 stacks to 1 at end of round (floor)', () => {
    const template = getBuildingRageBuff();
    const player = makePlayer([withStacks(template, 3)]);
    const enemy = makeEnemy();
    const state = makeCombatState(player, enemy);

    expect(playerStacks(state, 'Building Rage')).toBe(3);

    doEndOfRoundBuffs(state);

    expect(playerHasBuff(state, 'Building Rage')).toBe(true);
    expect(playerStacks(state, 'Building Rage')).toBe(1);
  });

  it('Building Rage halves 2 stacks to 1 at end of round', () => {
    const template = getBuildingRageBuff();
    const player = makePlayer([withStacks(template, 2)]);
    const enemy = makeEnemy();
    const state = makeCombatState(player, enemy);

    expect(playerStacks(state, 'Building Rage')).toBe(2);

    doEndOfRoundBuffs(state);

    expect(playerHasBuff(state, 'Building Rage')).toBe(true);
    expect(playerStacks(state, 'Building Rage')).toBe(1);
  });

  it('Building Rage consumes the last stack (1 -> 0)', () => {
    const template = getBuildingRageBuff();
    const player = makePlayer([withStacks(template, 1)]);
    const enemy = makeEnemy();
    const state = makeCombatState(player, enemy);

    expect(playerStacks(state, 'Building Rage')).toBe(1);

    doEndOfRoundBuffs(state);

    expect(playerHasBuff(state, 'Building Rage')).toBe(false);
  });
});