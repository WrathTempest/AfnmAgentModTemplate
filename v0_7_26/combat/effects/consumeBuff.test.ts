/**
 */
import { describe, expect, it } from 'vitest';
import { consumeBuff } from './consumeBuff';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff } from '../../types/buff';
import type { CurrentCombatState } from '../../types/combat';

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (buffs: Buff[]): CombatEntity => ({
  entityType: 'Player',
  image: 'img',
  realm: 'mundane',
  realmProgress: 'Early',
  stats: zeroStats(),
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
});

const buff = (name: string, stacks: number, uniqueId?: string): Buff => ({
  name,
  icon: 'icon',
  canStack: true,
  stats: undefined,
  stacks,
  ...(uniqueId ? { uniqueId } : {}),
});

const state = () => ({ combatLog: [] }) as unknown as CurrentCombatState;

const consume = (e: CombatEntity, name: string, amount: number, uniqueId?: string): void => {
  consumeBuff(name, amount, e, makeEntity([]), true, state(), undefined, [], 'p', uniqueId);
};

const stacksOf = (e: CombatEntity, name: string): number | undefined =>
  e.buffs.find((b) => b.name === name)?.stacks;

describe('consumeBuff', () => {
  it('subtracts the amount (case 1)', () => {
    const e = makeEntity([buff('Rot', 5)]);
    consume(e, 'Rot', 2);
    expect(stacksOf(e, 'Rot')).toBe(3);
  });

  it('REMOVES the buff when it reaches zero (case 2)', () => {
    const e = makeEntity([buff('Rot', 2)]);
    consume(e, 'Rot', 2);
    expect(e.buffs.length).toBe(0);
  });

  it('clamps to the stacks present, never going negative (case 3)', () => {
    const e = makeEntity([buff('Rot', 2)]);
    consume(e, 'Rot', 99);
    expect(e.buffs.length).toBe(0);
  });

  it('FLOORS a fractional amount (case 4)', () => {
    const e = makeEntity([buff('Rot', 5)]);
    consume(e, 'Rot', 2.9);
    expect(stacksOf(e, 'Rot')).toBe(3);
  });

  it('does nothing at or below zero (cases 5, 6)', () => {
    const zero = makeEntity([buff('Rot', 5)]);
    consume(zero, 'Rot', 0);
    expect(stacksOf(zero, 'Rot')).toBe(5);
    const negative = makeEntity([buff('Rot', 5)]);
    consume(negative, 'Rot', -3);
    expect(stacksOf(negative, 'Rot')).toBe(5);
  });

  it('does nothing when the buff is absent (case 7)', () => {
    const e = makeEntity([buff('Other', 5)]);
    consume(e, 'Rot', 2);
    expect(stacksOf(e, 'Other')).toBe(5);
  });

  it('targets ONE instance by uniqueId, leaving its siblings (cases 8, 9)', () => {
    const e = makeEntity([buff('Mist', 3, 'a'), buff('Mist', 4, 'b')]);
    consume(e, 'Mist', 3, 'a');
    // The 'a' instance emptied and was removed; 'b' is untouched.
    expect(e.buffs.length).toBe(1);
    expect(e.buffs[0].uniqueId).toBe('b');
    expect(e.buffs[0].stacks).toBe(4);
  });

  it('without a uniqueId, consumes the FIRST match by name (case 10)', () => {
    const e = makeEntity([buff('Mist', 3, 'a'), buff('Mist', 4, 'b')]);
    consume(e, 'Mist', 1);
    expect(e.buffs[0].stacks).toBe(2);
    expect(e.buffs[1].stacks).toBe(4);
  });

  it('removes EVERY same-named instance when one empties without a uniqueId (case 11)', () => {
    // The filter is by NAME, so emptying the first takes the sibling with it.
    const e = makeEntity([buff('Mist', 3, 'a'), buff('Mist', 4, 'b')]);
    consume(e, 'Mist', 3);
    expect(e.buffs.length).toBe(0);
  });
});
