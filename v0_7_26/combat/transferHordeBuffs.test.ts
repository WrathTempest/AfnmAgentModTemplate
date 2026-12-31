/**
 * Issue #8941: buffs applied to the current target should opt into carrying
 * over to the next enemy in a horde via `transferOnTargetDeath`. The helper
 * preserves `stacks`, `internalState`, `storedValues`, `guardianHp`, and any
 * other accumulated state.
 *
 * These tests pin that contract by calling the helper directly with minimal
 * CombatEntity shapes, avoiding any regex-on-source assertions.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { mutateCombatEntity } from '../util/mutateCombatEntity';
import { selectTransferableHordeBuffs, transferHordeBuffs } from './transferHordeBuffs';
import type { Buff } from '../types/buff';
import type { CombatEntity } from '../types/entity';
import { combatStatistics } from '../types/stat';
import type { CombatStatsMap } from '../types/stat';

beforeAll(() => {
  // mutateCombatEntity reads import.meta.env.DEV; in unit tests this is the
  // dev build, so entity.buffs gets re-frozen after the recipe. Nothing extra
  // is required here, but the hook is the right place to centralise setup if
  // future scenarios need it.
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEnemy = (buffs: Buff[]): CombatEntity =>
  ({
    entityType: 'Enemy',
    image: '',
    realm: 'coreFormation',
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

const stackBuff = (stacks: number, transfer = false): Buff =>
  ({
    name: transfer ? 'Marked: Burn' : 'Unmarked: Burn',
    icon: '',
    canStack: true,
    stats: undefined,
    stacks,
    transferOnTargetDeath: transfer,
  }) as unknown as Buff;

const internalStateBuff = (transfer = false): Buff =>
  ({
    name: 'Marked: Tracker' as string,
    icon: '',
    canStack: false,
    stats: undefined,
    stacks: 1,
    transferOnTargetDeath: transfer,
    internalState: { hits: 5, threshold: 7 },
  }) as unknown as Buff;

const guardianBuff = (transfer = false): Buff =>
  ({
    name: 'Marked: Guardian' as string,
    icon: '',
    canStack: false,
    stats: undefined,
    stacks: 1,
    transferOnTargetDeath: transfer,
    guardianHp: 42,
    guardianMaxHp: 100,
  }) as unknown as Buff;

describe('transferHordeBuffs (#8941)', () => {
  it('moves only buffs with transferOnTargetDeath onto the next enemy', () => {
    const dying = makeEnemy([stackBuff(3, true), stackBuff(2, false), stackBuff(1, true)]);
    const next = makeEnemy([]);

    const moved = transferHordeBuffs(dying, next);

    expect(moved).toHaveLength(2);
    expect(next.buffs).toHaveLength(2);
    expect(next.buffs.every((b) => b.transferOnTargetDeath)).toBe(true);
    expect(next.buffs.map((b) => b.stacks).sort()).toEqual([1, 3]);
  });

  it('preserves stacks, internalState, and guardianHp across the transition', () => {
    const dying = makeEnemy([stackBuff(7, true), internalStateBuff(true), guardianBuff(true)]);
    const next = makeEnemy([]);

    transferHordeBuffs(dying, next);

    const stacks = next.buffs.find((b) => b.name === 'Marked: Burn');
    const tracker = next.buffs.find((b) => b.name === 'Marked: Tracker');
    const guardian = next.buffs.find((b) => b.name === 'Marked: Guardian');

    expect(stacks?.stacks).toBe(7);
    expect(tracker?.internalState).toEqual({ hits: 5, threshold: 7 });
    expect(guardian?.guardianHp).toBe(42);
    expect(guardian?.guardianMaxHp).toBe(100);
  });

  it('is a no-op when the dying enemy held no marked buffs', () => {
    const dying = makeEnemy([stackBuff(4, false), internalStateBuff(false)]);
    const next = makeEnemy([]);

    const moved = transferHordeBuffs(dying, next);

    expect(moved).toEqual([]);
    expect(next.buffs).toEqual([]);
  });

  it('is a no-op when no dying enemy is supplied', () => {
    const next = makeEnemy([]);
    const moved = transferHordeBuffs(undefined, next);
    expect(moved).toEqual([]);
    expect(next.buffs).toEqual([]);
  });

  it('clones deep so the source enemy is not mutated via the next enemy', () => {
    const dying = makeEnemy([stackBuff(2, true)]);
    const next = makeEnemy([]);

    const clones = transferHordeBuffs(dying, next);

    // mutate the cloned buff via the helper's return value; the original
    // must be untouched so dev-mode frozen entities don't desync.
    mutateCombatEntity(next, (e) => {
      const cloned = e.buffs.find((b) => b.name === 'Marked: Burn');
      cloned!.stacks = 99;
    });
    const source = dying.buffs.find((b) => b.name === 'Marked: Burn');
    expect(source?.stacks).toBe(2);
    expect(clones[0].stacks).toBe(2);
  });

  it('selectTransferableHordeBuffs returns only marked buffs without mutating', () => {
    const dying = makeEnemy([stackBuff(3, true), stackBuff(4, false)]);
    const selected = selectTransferableHordeBuffs(dying);
    expect(selected).toHaveLength(1);
    expect(selected[0].stacks).toBe(3);
    expect(dying.buffs).toHaveLength(2); // source untouched
  });
});
