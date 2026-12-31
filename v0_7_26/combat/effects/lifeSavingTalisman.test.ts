import { describe, expect, test, beforeAll } from 'vitest';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { dealDamage } from './dealDamage';
import { lifeSavingTalisman } from '../../data/techniques/none/starObservers/rank1/lifeSavingTalisman';
import type { Buff } from '../../types/buff';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (
  buffs: Buff[] = [],
  overrideStats: Partial<CombatStatsMap> = {},
  entityType: 'Player' | 'Enemy' = 'Player',
): CombatEntity =>
  ({
    entityType,
    image: '',
    realm: 'meridianOpening',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 36000, maxhp: 36000, power: 100, ...overrideStats },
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

// Issue #5528: Life Saving Talisman does not proc.
// The bug is that takeDamage-normal is only fired by the self-damage path
// (damageSelf.ts) and not by the opponent-damage path (dealDamage.ts).
// When an enemy attacks the player with normal damage, the talisman never
// triggers and the player dies below 25% HP. These tests pin the bug and fix.
describe('Life Saving Talisman triggers on enemy normal damage', () => {
  const talismanBuff = lifeSavingTalisman.effects!.find((e) => e.kind === 'buffSelf')!.buff;
  const makeTalismanBuff = (stacks: number): Buff =>
    ({
      ...talismanBuff,
      stacks,
      uniqueId: 'Life Saving Talisman',
    }) as Buff;

  test('FIX: enemy normal damage below 25% HP heals and consumes a stack', () => {
    const player = makeEntity([makeTalismanBuff(2)], { hp: 4000, maxhp: 36000 });
    const enemy = makeEntity([], { hp: 100000, maxhp: 100000, power: 10000 });
    const combatState = makeCombatState(player, enemy);

    const hpBefore = player.stats.hp;
    const stacksBefore = player.buffs.find((b) => b.name === 'Life Saving Talisman')!.stacks;

    dealDamage(
      1000,
      { power: 10000, critchance: 0, critmultiplier: 1 },
      enemy,
      player,
      [],
      'Enemy Attack',
      undefined,
      undefined,
      combatState,
      undefined,
      [],
      [],
      undefined,
      'combat.test',
    );

    const talisman = player.buffs.find((b) => b.name === 'Life Saving Talisman');
    expect(talisman).toBeDefined();
    expect(talisman!.stacks).toBe(stacksBefore - 1);
    expect(player.stats.hp).toBeGreaterThan(hpBefore - 1000);
  });

  test('REGRESSION: enemy TRUE damage does NOT consume the talisman (tool says non-True)', () => {
    const player = makeEntity([makeTalismanBuff(2)], { hp: 4000, maxhp: 36000 });
    const enemy = makeEntity([], { hp: 100000, maxhp: 100000, power: 10000 });
    const combatState = makeCombatState(player, enemy);

    const stacksBefore = player.buffs.find((b) => b.name === 'Life Saving Talisman')!.stacks;

    dealDamage(
      1000,
      { power: 10000, critchance: 0, critmultiplier: 1 },
      enemy,
      player,
      [],
      'Enemy True Attack',
      undefined,
      undefined,
      combatState,
      'true',
      [],
      [],
      undefined,
      'combat.test',
    );

    const talisman = player.buffs.find((b) => b.name === 'Life Saving Talisman');
    expect(talisman!.stacks).toBe(stacksBefore);
  });

  test('FIX: enemy normal damage above 25% HP does NOT consume the talisman', () => {
    const player = makeEntity([makeTalismanBuff(2)], { hp: 36000, maxhp: 36000 });
    const enemy = makeEntity([], { hp: 100000, maxhp: 100000, power: 10000 });
    const combatState = makeCombatState(player, enemy);

    const stacksBefore = player.buffs.find((b) => b.name === 'Life Saving Talisman')!.stacks;

    dealDamage(
      100,
      { power: 10000, critchance: 0, critmultiplier: 1 },
      enemy,
      player,
      [],
      'Enemy Light Attack',
      undefined,
      undefined,
      combatState,
      undefined,
      [],
      [],
      undefined,
      'combat.test',
    );

    const talisman = player.buffs.find((b) => b.name === 'Life Saving Talisman');
    expect(talisman!.stacks).toBe(stacksBefore);
  });
});
