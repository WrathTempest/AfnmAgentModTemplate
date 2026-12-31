/**
 * createPreTriggerSnapshot: buff counts as they stood before triggers fired,
 * exposed to triggered effects as the `original.*` namespace.
 *
 * Case numbers match `self_test` in
 * `rust/combat-sim/src/combat/effects/pre_trigger_snapshot.rs`.
 *
 * The whole function is four accumulations per buff guarded by two
 * de-duplication rules. Both rules exist to stop one buff being counted twice
 * under keys that happen to coincide, and dropping either doubles a count in a
 * way that only shows up on buffs whose name, flag and buffType overlap.
 */
import { describe, expect, it } from 'vitest';
import { createPreTriggerSnapshot } from './preTriggerSnapshot';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff } from '../../types/buff';

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (buffs: Buff[] = []): CombatEntity =>
  ({
    entityType: 'Player',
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

const buff = (name: string, stacks: number, extra: Record<string, unknown> = {}): Buff =>
  ({
    name,
    icon: '',
    canStack: true,
    stats: undefined,
    stacks,
    ...extra,
  }) as unknown as Buff;

/** The count under `key`, or undefined when the key was never written. */
const count = (buffs: Buff[], key: string): number | undefined =>
  createPreTriggerSnapshot(makeEntity(buffs)).get(key);

describe('createPreTriggerSnapshot', () => {
  it('counts a buff`s stacks under its name (case 1)', () => {
    expect(count([buff('Poison', 3)], 'Poison')).toBe(3);
  });

  it('reads a key no buff wrote as undefined, not 0 (case 2)', () => {
    // The distinction matters upstream: readVar's `?? 0` is what turns an absent
    // key into a zero, and a scope returning 0 directly breaks `value ?? fallback`.
    expect(count([buff('Poison', 3)], 'Nothing')).toBeUndefined();
  });

  it('accumulates across buffs sharing a key (case 3)', () => {
    expect(count([buff('Poison', 3), buff('Poison', 2)], 'Poison')).toBe(5);
  });

  it('skips a buff at zero or negative stacks entirely (case 4)', () => {
    // `continue`, so the key is never written and reads as absent rather than 0.
    expect(count([buff('Poison', 0)], 'Poison')).toBeUndefined();
    expect(count([buff('Poison', -2)], 'Poison')).toBeUndefined();
    // And it contributes nothing to a key another buff did write.
    expect(count([buff('Poison', 3), buff('Poison', 0)], 'Poison')).toBe(3);
  });

  it('also counts under the FLAGGED name when that differs (case 5)', () => {
    // flag() replaces every non-word character with an underscore, so a name with
    // a space lands under both spellings.
    const buffs = [buff('Deep Poison', 3)];
    expect(count(buffs, 'Deep Poison')).toBe(3);
    expect(count(buffs, 'Deep_Poison')).toBe(3);
  });

  it('does NOT double-count when the flagged name equals the name (case 6)', () => {
    // 'Poison' has no characters to replace, so both spellings are the same key.
    // Without the `flagName !== name` guard this would be 6.
    expect(count([buff('Poison', 3)], 'Poison')).toBe(3);
  });

  it('counts under flag and buffType too (case 7)', () => {
    const buffs = [buff('Poison', 3, { flag: 'dot', buffType: 'Debuff' })];
    expect(count(buffs, 'Poison')).toBe(3);
    expect(count(buffs, 'dot')).toBe(3);
    expect(count(buffs, 'Debuff')).toBe(3);
  });

  it('does NOT double-count a buffType equal to the flag (case 8)', () => {
    // The buffType is nulled before interning when it matches the flag, so the
    // shared key is written once. Without that it would be 6.
    expect(count([buff('Poison', 3, { flag: 'dot', buffType: 'dot' })], 'dot')).toBe(3);
  });

  it('caches on the entity, so a later buff change is not seen (case 9)', () => {
    // The cache is cleared by invalidateEntityHash, which every sanctioned
    // mutation goes through. A direct push bypasses it, which is what this shows.
    const entity = makeEntity([buff('Poison', 3)]);
    expect(createPreTriggerSnapshot(entity).get('Poison')).toBe(3);
    entity.buffs.push(buff('Poison', 5));
    expect(createPreTriggerSnapshot(entity).get('Poison')).toBe(3);
  });
});
