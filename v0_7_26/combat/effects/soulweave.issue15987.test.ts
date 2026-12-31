import { beforeAll, describe, expect, test } from 'vitest';
import { executeBuff } from './executeBuff';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import type { Buff } from '../../types/buff';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import { soulweave } from '../../data/techniques/none/delve/soulweave';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((stat) => [stat, 0])) as CombatStatsMap;

const makeEntity = (
  buffs: Buff[] = [],
  overrideStats: Partial<CombatStatsMap> = {},
): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'lifeFlourishing',
    realmProgress: 'Late',
    stats: { ...zeroStats(), hp: 1000, maxhp: 1000, power: 100, ...overrideStats },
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

const getSoulweaveBuff = (): Buff => {
  const effect = soulweave.effects[0];
  if (effect.kind !== 'buffSelf') throw new Error('expected buffSelf');
  return effect.buff as unknown as Buff;
};

const triggerSoulweave = (player: CombatEntity): void => {
  const soulweaveBuff = getSoulweaveBuff();
  const enemy = makeEntity([], { hp: 1000, maxhp: 1000, power: 100 });
  const combatState = makeCombatState(player, enemy);

  executeBuff(
    soulweaveBuff.afterTechniqueEffects!,
    soulweaveBuff,
    player,
    enemy,
    combatState,
    [],
    undefined,
    'combat.test',
  );
};

describe("Soulweave synchronizes living party HP from one average snapshot (issue #15987)", () => {
  test('brings a full player and a low-health ally to the same average', () => {
    const soulweaveBuff = getSoulweaveBuff();
    const ally = makeEntity([], { hp: 200, maxhp: 1000 });
    const player = makeEntity([soulweaveBuff], { hp: 1000, maxhp: 1000 });
    (player as unknown as { party: CombatEntity[] }).party = [ally];

    triggerSoulweave(player);

    expect(player.stats.hp).toBe(600);
    expect(ally.stats.hp).toBe(600);
  });

  test('brings a low-health player and a full ally to the same average', () => {
    const soulweaveBuff = getSoulweaveBuff();
    const ally = makeEntity([], { hp: 1000, maxhp: 1000 });
    const player = makeEntity([soulweaveBuff], { hp: 500, maxhp: 1000 });
    (player as unknown as { party: CombatEntity[] }).party = [ally];

    triggerSoulweave(player);

    expect(player.stats.hp).toBe(750);
    expect(ally.stats.hp).toBe(750);
  });

  test('leaves dead party members at zero HP', () => {
    const soulweaveBuff = getSoulweaveBuff();
    const ally = makeEntity([], { hp: 200, maxhp: 1000 });
    const deadAlly = makeEntity([], { hp: 0, maxhp: 1000 });
    const player = makeEntity([soulweaveBuff], { hp: 1000, maxhp: 1000 });
    (player as unknown as { party: CombatEntity[] }).party = [ally, deadAlly];

    triggerSoulweave(player);

    expect(player.stats.hp).toBe(400);
    expect(ally.stats.hp).toBe(400);
    expect(deadAlly.stats.hp).toBe(0);
  });
});
