import { beforeAll, describe, expect, test } from 'vitest';
import { devouringMantleBuff } from '../../data/techniques/none/shadow/5/devouringMantle';
import type { Buff } from '../../types/buff';
import type { CurrentCombatState } from '../../types/combat';
import type { DamageType } from '../../types/DamageType';
import type { CombatEntity } from '../../types/entity';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import { dealDamage } from './dealDamage';
import { registerTriggerEffectFunc } from './triggerEffects';
import { triggerEffectsImpl } from './triggerEffectsImpl';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((stat) => [stat, 0])) as CombatStatsMap;

const makeEntity = (buffs: Buff[] = [], hp = 100): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'pillarCreation',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp, maxhp: 100, power: 100 },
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

const makeMantle = (): Buff =>
  ({
    ...devouringMantleBuff,
    internalState: { storedHealing: 200 },
    uniqueId: devouringMantleBuff.name,
  });

const takeDamage = (damageType: DamageType | undefined) => {
  const mantle = makeMantle();
  const player = makeEntity([mantle]);
  const enemy = makeEntity([], 1000);
  const combatState = makeCombatState(player, enemy);

  dealDamage(
    200,
    { power: 200, critchance: 0, critmultiplier: 1 },
    enemy,
    player,
    [],
    'Enemy Attack',
    undefined,
    undefined,
    combatState,
    damageType,
    [],
    [],
    undefined,
    'combat.test',
  );

  return { mantle: player.buffs.find((buff) => buff.name === devouringMantleBuff.name), player };
};

describe('Devouring Mantle damage triggers (issue #14333)', () => {
  test.each([
    ['normal', undefined],
    ['corrupt', 'corrupt'],
  ] as const)('heals and clears stored healing on %s damage', (_label, damageType) => {
    const { mantle, player } = takeDamage(damageType);

    expect(player.stats.hp).toBe(100);
    expect(mantle?.internalState?.storedHealing).toBe(0);
  });

  test.each([
    ['true', 'true', -100],
    ['disruption', 'disruption', 100],
  ] as const)(
    'does not heal or clear stored healing on %s damage',
    (_label, damageType, expectedHp) => {
      const { mantle, player } = takeDamage(damageType);

      expect(player.stats.hp).toBe(expectedHp);
      expect(mantle?.internalState?.storedHealing).toBe(200);
    },
  );
});
