/**
 * repair: restoring guardianHp on matching guardian buffs.
 *
 * Case numbers match `self_test` in
 * `rust/combat-sim/src/combat/effects/repair_guardian.rs`.
 *
 * Two things here are easy to read past. The lowest/highest rules select by
 * RATIO, not by absolute HP, so the guardian with the most HP left can be the one
 * repaired. And the cap floors the amount and the deficit INDEPENDENTLY, which is
 * not the same as flooring their difference.
 */
import { describe, expect, it } from 'vitest';
import { repair } from './repairGuardian';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff } from '../../types/buff';
import type { CurrentCombatState } from '../../types/combat';
import type { RepairRule } from '../../types';

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (buffs: Buff[] = [], entityType = 'Player'): CombatEntity =>
  ({
    entityType,
    image: '',
    realm: 'bodyForging',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 1000, maxhp: 1000 },
    stance: { name: '', techniques: [] },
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

const state = (player: CombatEntity, enemy: CombatEntity) =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
  }) as unknown as CurrentCombatState;

const guardian = (
  name: string,
  guardianHp: number | undefined,
  guardianMaxHp: number | undefined,
  extra: Record<string, unknown> = {},
): Buff =>
  ({
    name,
    icon: '',
    canStack: true,
    stats: undefined,
    stacks: 1,
    guardianHp,
    guardianMaxHp,
    ...extra,
  }) as unknown as Buff;

const run = (
  buffs: Buff[],
  amount: number,
  group: string,
  rule: RepairRule = 'all',
  entityType = 'Player',
): { hps: (number | undefined)[]; logs: number; source: CombatEntity } => {
  const source = makeEntity(buffs, entityType);
  const opponent = makeEntity();
  const combatState = state(source, opponent);
  repair(amount, source, group, rule, combatState, 'p');
  return {
    hps: source.buffs.map((b) => b.guardianHp),
    logs: combatState.combatLog.length,
    source,
  };
};

describe('repair', () => {
  it('restores guardianHp up to guardianMaxHp (case 1)', () => {
    expect(run([guardian('G', 50, 100)], 30, 'G').hps).toEqual([80]);
    expect(run([guardian('G', 50, 100)], 500, 'G').hps).toEqual([100]);
  });

  it('does nothing for an amount of 0, without even logging (case 2)', () => {
    // The empty-target path DOES log, so this early return is distinguishable.
    const result = run([guardian('G', 50, 100)], 0, 'G');
    expect(result.hps).toEqual([50]);
    expect(result.logs).toBe(0);
  });

  it('logs when nothing matches (case 3)', () => {
    const result = run([guardian('G', 50, 100)], 30, 'Missing');
    expect(result.hps).toEqual([50]);
    expect(result.logs).toBe(1);
  });

  it('matches on name, buffType or flag (case 4)', () => {
    expect(run([guardian('G', 50, 100, { buffType: 'Wall' })], 30, 'Wall').hps).toEqual([80]);
    expect(run([guardian('G', 50, 100, { flag: 'stone' })], 30, 'stone').hps).toEqual([80]);
  });

  it('ignores a guardian that is dead or not a guardian at all (case 5)', () => {
    // guardianHp must be defined, guardianMaxHp must be defined, and BOTH must be
    // above zero. A destroyed guardian cannot be repaired back into existence.
    expect(run([guardian('G', 0, 100)], 30, 'G').hps).toEqual([0]);
    expect(run([guardian('G', undefined, 100)], 30, 'G').hps).toEqual([undefined]);
    expect(run([guardian('G', 50, undefined)], 30, 'G').hps).toEqual([50]);
    expect(run([guardian('G', 50, 0)], 30, 'G').hps).toEqual([50]);
  });

  it('repairs every match under `all` (case 6)', () => {
    // Distinct names sharing a buffType. Same-named guardians are a different
    // case entirely, pinned as case 13.
    const buffs = [
      guardian('A', 50, 100, { buffType: 'W' }),
      guardian('B', 20, 100, { buffType: 'W' }),
    ];
    expect(run(buffs, 30, 'W').hps).toEqual([80, 50]);
  });

  it('selects by RATIO, not absolute HP (case 7)', () => {
    // 50/1000 is 0.05 and 10/100 is 0.1, so the first is the lower one despite
    // having five times the HP. Comparing raw HP would pick the other.
    const buffs = () => [
      guardian('A', 50, 1000, { buffType: 'W' }),
      guardian('B', 10, 100, { buffType: 'W' }),
    ];
    expect(run(buffs(), 30, 'W', 'lowestHealth').hps).toEqual([80, 10]);
    expect(run(buffs(), 30, 'W', 'highestHealth').hps).toEqual([50, 40]);
  });

  it('breaks a ratio tie in favour of the FIRST match (case 8)', () => {
    // Both comparisons are strict, so a later equal ratio never displaces.
    const buffs = () => [guardian('First', 50, 100), guardian('Second', 50, 100)];
    expect(run(buffs(), 30, 'G', 'lowestHealth').hps).toEqual([50, 50]);
    const byType = () => [
      guardian('First', 50, 100, { buffType: 'W' }),
      guardian('Second', 50, 100, { buffType: 'W' }),
    ];
    expect(run(byType(), 30, 'W', 'lowestHealth').hps).toEqual([80, 50]);
    expect(run(byType(), 30, 'W', 'highestHealth').hps).toEqual([80, 50]);
  });

  it('floors the amount and the deficit INDEPENDENTLY (case 9)', () => {
    // min(floor(30.9), floor(100 - 50)) = min(30, 50) = 30, so the fraction is
    // lost before the comparison rather than after.
    expect(run([guardian('G', 50, 100)], 30.9, 'G').hps).toEqual([80]);
    // And on the deficit side: min(floor(30), floor(100 - 99.5)) = min(30, 0) = 0,
    // which is not positive, so nothing happens at all. Flooring the difference
    // of the two floors would give 1 here.
    expect(run([guardian('G', 99.5, 100)], 30, 'G').hps).toEqual([99.5]);
  });

  it('skips a full guardian but keeps going (case 10)', () => {
    // `continue`, not `break`: the second one is still repaired.
    const buffs = [
      guardian('A', 100, 100, { buffType: 'W' }),
      guardian('B', 20, 100, { buffType: 'W' }),
    ];
    expect(run(buffs, 30, 'W').hps).toEqual([100, 50]);
  });

  it('uses the resolved repair amount equally for players and enemies', () => {
    expect(run([guardian('G', 50, 1000)], 30, 'G', 'all', 'Enemy').hps).toEqual([80]);
    expect(run([guardian('G', 50, 1000)], 30, 'G', 'all', 'Player').hps).toEqual([80]);
    const buffs = [
      guardian('A', 50, 1000, { buffType: 'W' }),
      guardian('B', 60, 1000, { buffType: 'W' }),
    ];
    expect(run(buffs, 30, 'W', 'all', 'Enemy').hps).toEqual([80, 90]);
  });

  it('writes through findBuffInstance, so same-named guardians COLLIDE (case 13)', () => {
    // The write is `findBuffInstance(e.buffs, buff)`, which for a uniqueId-less
    // reference matches by name and requires the candidate to also lack a
    // uniqueId. Two guardians called 'G' therefore both resolve to the FIRST, and
    // every repair in the loop lands on it: the second target's healAmount is
    // computed from the second buff's HP and then written onto the first.
    //
    // Pinned because the port cannot use its own instance identity here. Every
    // other ported module addresses a buff by instance_id, which would not
    // collide, and using it here would silently "fix" this.
    const buffs = [guardian('G', 50, 100), guardian('G', 20, 100)];
    expect(run(buffs, 30, 'G').hps).toEqual([50, 20]);

    // Distinct uniqueIds address the intended instance and both are repaired.
    const distinct = [
      guardian('G', 50, 100, { uniqueId: 'g1' }),
      guardian('G', 20, 100, { uniqueId: 'g2' }),
    ];
    expect(run(distinct, 30, 'G').hps).toEqual([80, 50]);
  });
});
