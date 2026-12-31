/**
 * Integration test for the Reinforcement Orb's break mechanic after moving the
 * "breaks when out of Magnetized Metal" logic out of the buff condition and into
 * a negate onRoundEffect. The weaponBoost must no longer be gated by the
 * condition (bug fix), while the orb must still break at end of round when it
 * cannot consume Magnetized Metal.
 */

import { describe, expect, test, beforeAll } from 'vitest';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { executeBuff } from './executeBuff';
import { executeTechnique } from '../executeTechnique';
import { magnetizedMetal, dancingWeaponFlag } from '../../data/techniques/weapon/weapon';
import { forgeReinforcementOrb } from '../../data/techniques/weapon/5/forgeReinforcementOrb';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { invalidateEntityHash } from '../../util/combatEntityHash';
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

const makeEntity = (buffs: Buff[] = []): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'pillarCreation',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 1000, maxhp: 1000, power: 100 },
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

const makeRoundState = () => ({ techniques: [], used: [], doneUltimate: false });

/** Forge the orb onto a player holding `magnetized` Magnetized Metal stacks. */
const forgeOrb = (magnetized: number): { player: CombatEntity; state: CurrentCombatState } => {
  const player = makeEntity([{ ...magnetizedMetal, stacks: magnetized }]);
  const enemy = makeEntity();
  const state = makeCombatState(player, enemy);
  executeTechnique(
    forgeReinforcementOrb,
    player,
    enemy,
    makeRoundState(),
    state,
    'combat.round.1.player',
  );
  return { player, state };
};

const orbOf = (player: CombatEntity): Buff | undefined =>
  player.buffs.find((b) => b.name === 'Reinforcement Orb');

const metalCount = (player: CombatEntity): number =>
  player.buffs.find((b) => b.name === 'Magnetized Metal')?.stacks ?? 0;

const dancingWeapon = (i: number): Buff => ({
  name: `Dancing Kukri ${i}`,
  icon: '',
  canStack: false,
  allowMultipleInstances: true,
  stats: undefined,
  flag: dancingWeaponFlag,
  buffType: dancingWeaponFlag,
  stacks: 1,
});

describe('Reinforcement Orb weaponBoost', () => {
  test('FIX: boost reflects Dancing Weapon count even with 0 Magnetized Metal', () => {
    // The bug: weaponBoost was gated by the orb condition (Magnetized Metal),
    // so it dropped to base at end of round when the metal hit 0. The boost must
    // now apply purely off the Dancing Weapon count while the orb exists.
    const { player } = forgeOrb(1);
    expect(orbOf(player)).toBeDefined();

    // Deplete the Magnetized Metal to 0 (as the end-of-round consume would).
    const metal = player.buffs.find((b) => b.name === 'Magnetized Metal');
    if (metal) metal.stacks = 0;
    for (let i = 0; i < 19; i++) player.buffs.push(dancingWeapon(i));
    invalidateEntityHash(player);

    // Orb weaponBoost is value 10 per Dancing Weapon -> 10 * 19 = 190.
    expect(getVariablesFromEntity(player).get('weaponBoost')).toBe(190);
  });
});

describe('Reinforcement Orb break mechanic', () => {
  test('orb survives end of round and consumes 1 Magnetized Metal when it has enough', () => {
    const { player, state } = forgeOrb(3);
    const orb = orbOf(player);
    expect(orb).toBeDefined();

    executeBuff(orb!.onRoundEffects!, orb!, player, state.enemyState!, state, []);

    expect(orbOf(player)).toBeDefined();
    expect(metalCount(player)).toBe(2);
  });

  test('orb consumes the last Magnetized Metal and survives that round (breaks next round)', () => {
    const { player, state } = forgeOrb(1);
    const orb = orbOf(player);
    expect(orb).toBeDefined();

    // End of round 1: magnetized metal goes 1 -> 0, orb survives (it could consume).
    executeBuff(orb!.onRoundEffects!, orb!, player, state.enemyState!, state, []);
    expect(orbOf(player)).toBeDefined();
    expect(metalCount(player)).toBe(0);

    // End of round 2: nothing left to consume -> negate fires -> orb breaks.
    executeBuff(orb!.onRoundEffects!, orb!, player, state.enemyState!, state, []);
    expect(orbOf(player)).toBeUndefined();
  });
});
