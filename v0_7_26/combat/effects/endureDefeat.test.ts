/**
 * endureDefeat: the last-stand check that runs when an entity would die.
 *
 *
 * Two things decide behaviour and neither is spelled out in the source: the gate
 * is a TRUTHINESS test, so an endurePercent of 0 is skipped rather than restoring
 * nothing, and the function returns `true` or `undefined` rather than a boolean.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { endureDefeat } from './endureDefeat';
import { rescueVfx } from '../../data/vfx/signatures/gapProfiles';
import { executeBuff } from './executeBuff';
import { registerExecuteBuffFunc } from './executeBuffRef';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff } from '../../types/buff';
import type { CurrentCombatState } from '../../types/combat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
  registerExecuteBuffFunc(executeBuff);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (buffs: Buff[] = [], hp = 0, maxhp = 1000): CombatEntity =>
  ({
    entityType: 'Player',
    image: 'portrait.webp',
    realm: 'bodyForging',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp, maxhp },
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

const endurer = (name: string, endurePercent: number | undefined, stacks = 1): Buff =>
  ({
    name,
    icon: '',
    canStack: true,
    stats: undefined,
    stacks,
    endurePercent,
  }) as unknown as Buff;

const run = (
  buffs: Buff[],
  hp = 0,
  maxhp = 1000,
): { returned: boolean | undefined; hp: number; names: string[]; source: CombatEntity } => {
  const source = makeEntity(buffs, hp, maxhp);
  const target = makeEntity();
  const returned = endureDefeat(source, target, state(source, target), 'p');
  return {
    returned,
    hp: source.stats.hp,
    names: source.buffs.map((b) => b.name),
    source,
  };
};

describe('endureDefeat', () => {
  it('observes a real configured rescue without changing the restored health', () => {
    const buff = { ...endurer('Failsafe', 0.25), vfxRescue: [rescueVfx] };
    const result = run([buff], -1, 100);
    expect(result.hp).toBe(25);
    expect(result.source.vfxCues).toHaveLength(1);
    expect(result.source.vfxCues?.[0].outcome).toBe('rescue');
    expect(result.source.vfxCues?.[0].attack).toBe(false);
    const ordinary = run([endurer('Ordinary', 0.25)], -1, 100);
    expect(ordinary.hp).toBe(result.hp);
    expect(ordinary.source.vfxCues).toBeUndefined();
  });
  it('restores HP to a share of maxhp and reports that it endured (case 1)', () => {
    const result = run([endurer('Endure', 0.3)]);
    expect(result.hp).toBe(300);
    expect(result.returned).toBe(true);
  });

  it('SETS the HP rather than adding to it (case 2)', () => {
    // The entity is at 0 when this runs in production, so a port that added
    // would look correct there and be wrong everywhere else.
    expect(run([endurer('Endure', 0.3)], 500).hp).toBe(300);
  });

  it('floors the restored amount (case 3)', () => {
    // 101 * 0.5 = 50.5.
    expect(run([endurer('Endure', 0.5)], 0, 101).hp).toBe(50);
  });

  it('uses the FIRST enduring buff in list order (case 4)', () => {
    expect(run([endurer('A', 0.3), endurer('B', 0.9)]).hp).toBe(300);
  });

  it('skips an endurePercent of 0, because the gate is truthiness (case 5)', () => {
    // Not "restore 0 HP": the buff is passed over entirely and a later one is
    // used instead. Testing `!== undefined` instead would restore nothing here.
    expect(run([endurer('Zero', 0), endurer('Real', 0.4)]).hp).toBe(400);
  });

  it('returns undefined, not false, when nothing endures (case 6)', () => {
    const result = run([endurer('None', undefined)]);
    expect(result.returned).toBeUndefined();
    expect(result.hp).toBe(0);
  });

  it('consumes a stack of the enduring buff (case 7)', () => {
    // One stack, so the buff is spent entirely and leaves the list.
    expect(run([endurer('Endure', 0.3)]).names).not.toContain('Endure');
    // Two stacks, so it survives with one.
    const twoStacks = run([endurer('Endure', 0.3, 2)]);
    expect(twoStacks.names).toContain('Endure');
    expect(twoStacks.source.buffs.find((b) => b.name === 'Endure')?.stacks).toBe(1);
  });

  it('grants Second Wind, wearing the enduring entity`s own image (case 8)', () => {
    const result = run([endurer('Endure', 0.3)]);
    const secondWind = result.source.buffs.find((b) => b.name === 'Second Wind');
    expect(secondWind).toBeDefined();
    expect(secondWind?.icon).toBe('portrait.webp');
  });

  it('does nothing at all when there are no buffs (case 9)', () => {
    const result = run([]);
    expect(result.returned).toBeUndefined();
    expect(result.hp).toBe(0);
    expect(result.names).toEqual([]);
  });
});
