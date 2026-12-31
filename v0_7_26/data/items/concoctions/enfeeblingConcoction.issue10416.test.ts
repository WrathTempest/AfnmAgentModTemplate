/**
 * Enfeebling Concoction is supposed to reduce the damage the target deals.
 * The reported bug: the original -power stat implementation barely moved
 * enemy damage because the per-stack magnitude was a small fraction of
 * `expectedPowerPerMuscle` while actual enemy power is several times that.
 *
 * The current implementation uses `techniqueAmplifierEffects` on the
 * afflicted entity's buff with a flat multiplier of `1 - (5% + 2%*realmIndex)`.
 * The buff's stack count only sets the debuff's duration (one stack consumed
 * per round), not its magnitude. The test asserts the realm-based magnitude
 * flows through `applyTechniqueAmplifiers` and is independent of stack count.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { executeBuff } from '../../../combat/effects/executeBuff';
import { registerExecuteBuffFunc } from '../../../combat/effects/executeBuffRef';
import { applyTechniqueAmplifiers } from '../../../combat/effects/applyTechniqueAmplifiers';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { enfeeblingConcoctions } from './enfeeblingConcoction';
import { combatStatistics } from '../../../types/stat';
import type { Buff } from '../../../types/buff';
import type { BuffEffect } from '../../../types/buff';
import type { CombatStatsMap } from '../../../types/stat';
import type { CombatEntity } from '../../../types/entity';
import type { CurrentCombatState } from '../../../types/combat';
import type { ConcoctionItem } from '../../../types/item';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
  registerExecuteBuffFunc(executeBuff);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (
  buffs: Buff[] = [],
  overrideStats: Partial<CombatStatsMap> = {},
): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'meridianOpening',
    realmProgress: 'Late',
    stats: {
      ...zeroStats(),
      hp: 100000,
      maxhp: 100000,
      power: 5000,
      ...overrideStats,
    },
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

const findConcoction = (): ConcoctionItem =>
  enfeeblingConcoctions.find((c) => c.realm === 'meridianOpening')!;

/**
 * Runs `applyTechniqueAmplifiers` exactly as `dealDamage` does: the
 * afflicted entity is the source (the entity whose outgoing damage we
 * want to reduce), and the amplifier returns the modified amount.
 */
const amplifyAsDealer = (
  dealer: CombatEntity,
  target: CombatEntity,
  amount: number,
  combatState: CurrentCombatState,
): number =>
  applyTechniqueAmplifiers(amount, dealer, target, 'damage', combatState, [], undefined, 'combat.test')
    .modifiedAmount;

describe('Enfeebling Concoction outgoing damage reduction (issue #10416)', () => {
  it('one base throw at meridianOpening (3 stacks) reduces damage dealt by 9% (5% + 2%*2)', () => {
    const concoction = findConcoction();
    const player = makeEntity();
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    executeBuff(
      [concoction.effects[0] as unknown as BuffEffect],
      {
        name: 'Thrower',
        icon: '',
        canStack: true,
        stats: undefined,
        stacks: 1,
      },
      player,
      enemy,
      combatState,
      [],
      undefined,
      'combat.test',
    );

    const enfeebled = enemy.buffs.find((b) => b.name?.startsWith('Enfeebled'));
    expect(enfeebled).toBeDefined();
    expect(enfeebled!.stacks).toBe(3);
    expect(enfeebled!.name).toBe('Enfeebled');

    // meridianOpening is realms[2], so reduction = 5% + 2%*2 = 9%.
    // Multiplier = 0.91, so 1000 -> 910.
    expect(amplifyAsDealer(enemy, player, 1000, combatState)).toBe(910);
  });

  it('stacks set duration only - magnitude is independent of stack count', () => {
    const concoction = findConcoction();
    const player = makeEntity();
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    for (let i = 0; i < 2; i++) {
      executeBuff(
        [concoction.effects[0] as unknown as BuffEffect],
        {
          name: 'Thrower',
          icon: '',
          canStack: true,
          stats: undefined,
          stacks: 1,
        },
        player,
        enemy,
        combatState,
        [],
        undefined,
        'combat.test',
      );
    }

    const enfeebled = enemy.buffs.find((b) => b.name?.startsWith('Enfeebled'));
    expect(enfeebled).toBeDefined();
    // Stacks doubled from 3 to 6, but the realm-based reduction is unchanged.
    expect(enfeebled!.stacks).toBe(6);
    expect(amplifyAsDealer(enemy, player, 1000, combatState)).toBe(910);
  });

  it('without the buff, outgoing damage is unaffected by the amplifier', () => {
    const player = makeEntity();
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    expect(amplifyAsDealer(enemy, player, 1000, combatState)).toBe(1000);
  });
});
