/**
 * The stat slot: what a snapshot boundary actually invalidates, and when each stat
 * resolves.
 *
 * These are the three rules the Rust port got wrong three separate ways, so they
 * are pinned directly rather than inferred from a whole-round comparison. Case
 */
import { afterEach, describe, expect, it } from 'vitest';
import { getVariablesFromEntity } from './getVariablesFromEntity';
import { mutateCombatEntity } from './mutateCombatEntity';
import {
  beginStatSnapshotScope,
  endStatSnapshotScope,
  getSnapshotScopeDepth,
  markStatSnapshotBoundary,
} from './statSnapshotScope';
import { combatStatistics } from '../types/stat';
import type { CombatStatsMap } from '../types/stat';
import type { CombatEntity } from '../types/entity';
import type { Buff } from '../types/buff';
import { TOTAL_WEAPON_TEMPER_VARIABLE } from './weaponTemper';

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (statOverrides: Partial<CombatStatsMap>, buffs: Buff[] = []): CombatEntity => ({
  entityType: 'Player',
  image: 'img',
  realm: 'mundane',
  realmProgress: 'Early',
  stats: { ...zeroStats(), ...statOverrides },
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

const powerBuff = (name: string, value: number): Buff => ({
  name,
  icon: 'icon',
  canStack: true,
  stacks: 1,
  stats: { power: { value, stat: undefined } },
});

const read = (e: CombatEntity, name: string): number => getVariablesFromEntity(e).get(name) ?? 0;

afterEach(() => {
  while (getSnapshotScopeDepth() > 0) endStatSnapshotScope();
});

describe('the stat slot', () => {
  it.each([
    [49.28, 0],
    [55, 5],
    [160, 110],
  ])('applies the crit chance floor after penalties to a base of %s', (base, expected) => {
    const entity = makeEntity({ critchance: base }, [
      {
        name: 'Pinpoint Brutality',
        icon: 'icon',
        stacks: 1,
        canStack: false,
        stats: { critchance: { value: -50, stat: undefined } },
      },
    ]);
    const variables = getVariablesFromEntity(entity);
    expect(variables.get('critchance')).toBe(expected);
    expect(variables.asRecord().critchance).toBe(expected);
  });

  it('freezes a computed stat WITHIN a generation (case 1)', () => {
    const e = makeEntity({ power: 100 });
    beginStatSnapshotScope();
    expect(read(e, 'power')).toBe(100);
    mutateCombatEntity(e, (x) => {
      x.stats.power = 500;
    });
    // No boundary crossed, so the slot still answers with what it captured.
    expect(read(e, 'power')).toBe(100);
    endStatSnapshotScope();
  });

  it('ADOPTS the slot across a boundary when the entity has not mutated (case 2)', () => {
    const e = makeEntity({ power: 100 });
    beginStatSnapshotScope();
    expect(read(e, 'power')).toBe(100);
    // Written DIRECTLY, so the mutation stamp does not advance. A boundary alone
    // must not throw the slot away: it re-checks the stamp, finds it unchanged,
    // and keeps every value already computed.
    e.stats.power = 500;
    markStatSnapshotBoundary();
    expect(read(e, 'power')).toBe(100);
    endStatSnapshotScope();
  });

  it('REBUILDS the slot across a boundary when the entity HAS mutated (case 3)', () => {
    const e = makeEntity({ power: 100 });
    beginStatSnapshotScope();
    expect(read(e, 'power')).toBe(100);
    mutateCombatEntity(e, (x) => {
      x.stats.power = 500;
    });
    markStatSnapshotBoundary();
    expect(read(e, 'power')).toBe(500);
    endStatSnapshotScope();
  });

  it('resolves each stat at ITS first read, against the LIVE buff list (case 4)', () => {
    // The slot opens when `power` is read. `critchance` is untouched, so it
    // resolves later, and by then a new buff has been added. It contributes,
    // WITHOUT a boundary, because getActualStat walks the live buff index.
    const e = makeEntity({ power: 100, critchance: 10 });
    beginStatSnapshotScope();
    expect(read(e, 'power')).toBe(100);
    mutateCombatEntity(e, (x) => {
      x.buffs.push({
        name: 'Sharp',
        icon: 'icon',
        canStack: true,
        stacks: 1,
        stats: { critchance: { value: 25, stat: undefined } },
      });
    });
    expect(read(e, 'critchance')).toBe(35);
    endStatSnapshotScope();
  });

  it('keeps a stat already resolved when a later buff would change it (case 5)', () => {
    // The mirror of case 4: `power` was resolved before the buff arrived, so it
    // keeps its captured value even though the buff now contributes to it.
    const e = makeEntity({ power: 100 });
    beginStatSnapshotScope();
    expect(read(e, 'power')).toBe(100);
    mutateCombatEntity(e, (x) => {
      x.buffs.push(powerBuff('Surge', 50));
    });
    expect(read(e, 'power')).toBe(100);
    endStatSnapshotScope();
  });

  it('reads resources LIVE, never from the slot (case 6)', () => {
    const e = makeEntity({ hp: 100, maxhp: 100 });
    beginStatSnapshotScope();
    expect(read(e, 'hp')).toBe(100);
    mutateCombatEntity(e, (x) => {
      x.stats.hp = 40;
    });
    // No boundary, yet hp moves: current resources are never memoised.
    expect(read(e, 'hp')).toBe(40);
    endStatSnapshotScope();
  });

  it('counts buffs LIVE across scopes (case 7)', () => {
    const e = makeEntity({ power: 100 }, [powerBuff('Surge', 50)]);
    beginStatSnapshotScope();
    expect(read(e, 'Surge')).toBe(1);
    mutateCombatEntity(e, (x) => {
      x.buffs[0].stacks = 3;
    });
    endStatSnapshotScope();
    beginStatSnapshotScope();
    expect(read(e, 'Surge')).toBe(3);
    endStatSnapshotScope();
  });

  it('sums temper across active Dancing Weapons and exposes it in full variables', () => {
    const e = makeEntity({ power: 100 }, [
      {
        name: 'Dancing Sword',
        flag: 'Dancing Weapon',
        icon: 'icon',
        canStack: true,
        stacks: 1,
        internalState: { temper: 3 },
        stats: undefined,
      },
      {
        name: 'Dancing Dagger',
        flag: 'Dancing Weapon',
        icon: 'icon',
        canStack: true,
        stacks: 2,
        internalState: { temper: 4 },
        stats: undefined,
      },
      {
        name: 'Broken Dancing Weapon',
        flag: 'Dancing Weapon',
        icon: 'icon',
        canStack: true,
        stacks: 0,
        internalState: { temper: 20 },
        stats: undefined,
      },
      {
        name: 'Unrelated buff',
        icon: 'icon',
        canStack: true,
        stacks: 1,
        internalState: { temper: 100 },
        stats: undefined,
      },
    ]);

    const variables = getVariablesFromEntity(e);
    expect(variables.get(TOTAL_WEAPON_TEMPER_VARIABLE)).toBe(11);
    expect(variables.asRecord()[TOTAL_WEAPON_TEMPER_VARIABLE]).toBe(11);
  });
});
