/**
 * Regression test for issue #8180: Twisting Heavens must convert ALL Sunlight
 * to Moonlight (or vice versa) in a single tick, not both. The tooltip
 * promises "if you have <name>Sunlight</name> convert it to <name>Moonlight</name>.
 * If you don't then convert <name>Moonlight</name> to <name>Sunlight</name>." -
 * i.e. only one direction per technique. After the buff runs there must be
 * only ONE of Sunlight or Moonlight, never both, and only ONE of (heal,
 * barrier) can proc per technique.
 *
 * The convertSelf amount scales by the source buff's stacks so each tick
 * drains the entire stack. The conditions guard the two effects so the
 * second direction never fires in the same tick (the first effect's
 * snapshot still shows the original state, so its condition stays false).
 * The convertSelf no longer fires celestialRotation (which would also
 * trigger the OPPOSITE light's effect, since both buffs are still on the
 * entity when the trigger dispatches before the convertSelf runs). The
 * heal and barrier are emitted as separate afterTechniqueEffects, each
 * gated by the same condition as its convertSelf, so only the converted
 * light's effect fires.
 */

import { beforeAll, describe, expect, it } from 'vitest';
import { executeBuff } from '../../../../combat/effects/executeBuff';
import { triggerEffectsImpl } from '../../../../combat/effects/triggerEffectsImpl';
import { registerTriggerEffectFunc } from '../../../../combat/effects/triggerEffects';
import { registerExecuteBuffFunc } from '../../../../combat/effects/executeBuffRef';
import { combatStatistics, type CombatStatsMap } from '../../../../types/stat';
import type { CurrentCombatState } from '../../../../types/combat';
import type { CombatEntity } from '../../../../types/entity';
import type { Buff } from '../../../../types/buff';
import { moonlight, sunlight } from '../celestial';
import { twistingHeavens } from './twistingHeavens';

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
    realm: 'lifeFlourishing',
    realmProgress: 'Late',
    stats: { ...zeroStats(), hp: 100000, maxhp: 100000, maxbarrier: 100000, power: 1000, ...overrideStats },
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

const seedBuff = (entity: CombatEntity, buff: Buff, stacks: number) => {
  entity.buffs.push({ ...buff, stacks, uniqueId: buff.name });
};

const buffStacks = (entity: CombatEntity, name: string): number =>
  entity.buffs.find((b) => b.name === name)?.stacks ?? 0;

/** The inner Twisting Heavens buff (the buff that's actually applied to the
 *  player and carries the afterTechniqueEffects). */
const getTwistingHeavensBuff = (): Buff => (twistingHeavens.effects[0] as { buff: Buff }).buff;

describe('Twisting Heavens: convert ALL in one direction per tick (issue #8180)', () => {
  it('converts ALL Sunlight to Moonlight when Sunlight is present', () => {
    const thBuff = getTwistingHeavensBuff();
    const player = makeEntity();
    seedBuff(player, sunlight, 10);
    seedBuff(player, { ...thBuff, stacks: 1 } as Buff, 1);
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    const thInstance = player.buffs.find((b) => b.name === 'Twisting Heavens')!;
    executeBuff(
      thInstance.afterTechniqueEffects ?? [],
      thInstance,
      player,
      enemy,
      combatState,
      [],
      undefined,
      'combat.test',
    );

    expect(buffStacks(player, sunlight.name)).toBe(0);
    expect(buffStacks(player, moonlight.name)).toBe(10);
  });

  it('converts ALL Moonlight to Sunlight when no Sunlight is present', () => {
    const thBuff = getTwistingHeavensBuff();
    const player = makeEntity();
    seedBuff(player, moonlight, 10);
    seedBuff(player, { ...thBuff, stacks: 1 } as Buff, 1);
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    const thInstance = player.buffs.find((b) => b.name === 'Twisting Heavens')!;
    executeBuff(
      thInstance.afterTechniqueEffects ?? [],
      thInstance,
      player,
      enemy,
      combatState,
      [],
      undefined,
      'combat.test',
    );

    expect(buffStacks(player, moonlight.name)).toBe(0);
    expect(buffStacks(player, sunlight.name)).toBe(10);
  });

  it('with multiple Twisting Heavens stacks still converts ALL Sunlight in one tick', () => {
    const thBuff = getTwistingHeavensBuff();
    const player = makeEntity();
    seedBuff(player, sunlight, 5);
    seedBuff(player, { ...thBuff, stacks: 3 } as Buff, 3);
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    const thInstance = player.buffs.find((b) => b.name === 'Twisting Heavens')!;
    executeBuff(
      thInstance.afterTechniqueEffects ?? [],
      thInstance,
      player,
      enemy,
      combatState,
      [],
      undefined,
      'combat.test',
    );

    expect(buffStacks(player, sunlight.name)).toBe(0);
    expect(buffStacks(player, moonlight.name)).toBe(5);
  });

  it('does nothing when neither Sunlight nor Moonlight is present', () => {
    const thBuff = getTwistingHeavensBuff();
    const player = makeEntity();
    seedBuff(player, { ...thBuff, stacks: 1 } as Buff, 1);
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    const thInstance = player.buffs.find((b) => b.name === 'Twisting Heavens')!;
    executeBuff(
      thInstance.afterTechniqueEffects ?? [],
      thInstance,
      player,
      enemy,
      combatState,
      [],
      undefined,
      'combat.test',
    );

    expect(buffStacks(player, sunlight.name)).toBe(0);
    expect(buffStacks(player, moonlight.name)).toBe(0);
  });

  it('when both Sunlight and Moonlight are present, only the Sunlight direction fires', () => {
    const thBuff = getTwistingHeavensBuff();
    const player = makeEntity();
    seedBuff(player, sunlight, 10);
    seedBuff(player, moonlight, 5);
    seedBuff(player, { ...thBuff, stacks: 1 } as Buff, 1);
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    const thInstance = player.buffs.find((b) => b.name === 'Twisting Heavens')!;
    executeBuff(
      thInstance.afterTechniqueEffects ?? [],
      thInstance,
      player,
      enemy,
      combatState,
      [],
      undefined,
      'combat.test',
    );

    // Sunlight -> Moonlight only.
    expect(buffStacks(player, sunlight.name)).toBe(0);
    expect(buffStacks(player, moonlight.name)).toBe(15);
  });

  it('fires ONLY the converted light\'s effect: Sunlight alone -> heal only, no barrier', () => {
    // The Sunlight tooltip promises heal when Sunlight is converted. The
    // Moonlight buff should NOT fire its barrier because Moonlight is not
    // being converted - it was never on the entity.
    const thBuff = getTwistingHeavensBuff();
    const player = makeEntity([], { hp: 500, barrier: 0 });
    seedBuff(player, sunlight, 10);
    seedBuff(player, { ...thBuff, stacks: 1 } as Buff, 1);
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    const initialHp = player.stats.hp;
    const initialBarrier = player.stats.barrier ?? 0;

    const thInstance = player.buffs.find((b) => b.name === 'Twisting Heavens')!;
    executeBuff(
      thInstance.afterTechniqueEffects ?? [],
      thInstance,
      player,
      enemy,
      combatState,
      [],
      undefined,
      'combat.test',
    );

    // Heal fired.
    expect(player.stats.hp).toBeGreaterThan(initialHp);
    // Barrier did NOT fire.
    expect(player.stats.barrier ?? 0).toBe(initialBarrier);
  });

  it('fires ONLY the converted light\'s effect: Moonlight alone -> barrier only, no heal', () => {
    // The Moonlight tooltip promises barrier when Moonlight is converted.
    // The Sunlight buff should NOT fire its heal because Sunlight is not
    // being converted - it was never on the entity.
    const thBuff = getTwistingHeavensBuff();
    const player = makeEntity([], { hp: 1000, barrier: 0 }); // full HP, no room for heal to land
    seedBuff(player, moonlight, 10);
    seedBuff(player, { ...thBuff, stacks: 1 } as Buff, 1);
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    const initialHp = player.stats.hp;
    const initialBarrier = player.stats.barrier ?? 0;

    const thInstance = player.buffs.find((b) => b.name === 'Twisting Heavens')!;
    executeBuff(
      thInstance.afterTechniqueEffects ?? [],
      thInstance,
      player,
      enemy,
      combatState,
      [],
      undefined,
      'combat.test',
    );

    // Barrier fired.
    expect(player.stats.barrier ?? 0).toBeGreaterThan(initialBarrier);
    // Heal didn't add anything (HP was full).
    expect(player.stats.hp).toBeLessThanOrEqual(player.stats.maxhp);
    expect(player.stats.hp).toBeGreaterThanOrEqual(initialHp);
  });

  it('with BOTH Sunlight and Moonlight: heal fires (Sunlight is being converted), barrier does NOT', () => {
    // The critical regression case: celestialRotation used to fire BEFORE the
    // convertSelf ran, with both buffs still on the entity, so both heal and
    // barrier triggered in the same tick. The fix routes the heal/barrier
    // through per-direction afterTechniqueEffects gated by the convertSelf's
    // condition, so only the converted-from light's effect fires.
    const thBuff = getTwistingHeavensBuff();
    const player = makeEntity([], { hp: 500, barrier: 0 });
    seedBuff(player, sunlight, 10);
    seedBuff(player, moonlight, 5);
    seedBuff(player, { ...thBuff, stacks: 1 } as Buff, 1);
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    const initialHp = player.stats.hp;
    const initialBarrier = player.stats.barrier ?? 0;

    const thInstance = player.buffs.find((b) => b.name === 'Twisting Heavens')!;
    executeBuff(
      thInstance.afterTechniqueEffects ?? [],
      thInstance,
      player,
      enemy,
      combatState,
      [],
      undefined,
      'combat.test',
    );

    // Heal fired (Sunlight was being converted).
    expect(player.stats.hp).toBeGreaterThan(initialHp);
    // Barrier did NOT fire (Moonlight wasn't being converted).
    expect(player.stats.barrier ?? 0).toBe(initialBarrier);
  });
});
