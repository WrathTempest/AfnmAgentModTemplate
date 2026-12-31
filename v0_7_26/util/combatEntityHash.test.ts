import { describe, it, expect } from 'vitest';
import type { CombatEntity, CombatArtefact } from '../types/entity';
import type { Buff } from '../types/buff';
import type { CombatStatsMap } from '../types/stat';
import { combatStatistics } from '../types/stat';
import {
  calculateCombatEntityHash,
  calculateStructuralHash,
  invalidateEntityHash,
} from './combatEntityHash';

/**
 * Tests for calculateCombatEntityHash — the FNV-1a hash used as LRU cache
 * key in getVariablesFromEntity. Ensures the hash is deterministic and
 * sensitive to all combat-relevant entity properties.
 */

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (overrides: Partial<CombatEntity> = {}): CombatEntity => ({
  entityType: 'Player',
  image: 'base.png',
  realm: 'mundane',
  realmProgress: 'Early',
  stats: zeroStats(),
  stance: { name: '', techniques: [] },
  stanceRotationIndex: 0,
  stanceRotation: [],
  usedOverrides: [],
  usedPills: [],
  buffs: [],
  artefacts: [],
  messages: [],
  animations: [],
  renderScale: 1,
  effectTracking: {},
  ...overrides,
});

const makeBuff = (name: string, stacks: number, overrides: Partial<Buff> = {}): Buff => ({
  name,
  icon: 'icon.png',
  canStack: true,
  stats: undefined,
  stacks,
  ...overrides,
});

const makeArtefact = (name: string): CombatArtefact => ({
  kind: 'artefact' as const,
  name,
  description: '',
  icon: '',
  stacks: 1,
  rarity: 'mundane',
  realm: 'mundane',
  techniques: [{ icon: 'tech-icon.png', effects: [] }],
  animations: [],
});

// ---------------------------------------------------------------------------
// Determinism
// ---------------------------------------------------------------------------

describe('calculateCombatEntityHash — determinism', () => {
  it('returns the same hash for identical entities', () => {
    const entity = makeEntity({ stats: { ...zeroStats(), power: 500 } });
    expect(calculateCombatEntityHash(entity)).toBe(calculateCombatEntityHash(entity));
  });

  it('returns a hex string', () => {
    const hash = calculateCombatEntityHash(makeEntity());
    expect(hash).toMatch(/^[0-9a-f]+$/);
  });

  it('produces different hashes for structurally different entities', () => {
    const a = makeEntity({ image: 'a.png' });
    const b = makeEntity({ image: 'b.png' });
    expect(calculateCombatEntityHash(a)).not.toBe(calculateCombatEntityHash(b));
  });
});

// ---------------------------------------------------------------------------
// Entity scalar properties
// ---------------------------------------------------------------------------

describe('calculateCombatEntityHash — entity properties', () => {
  it('changes hash when image changes', () => {
    const a = makeEntity({ image: 'hero.png' });
    const b = makeEntity({ image: 'villain.png' });
    expect(calculateCombatEntityHash(a)).not.toBe(calculateCombatEntityHash(b));
  });

  it('changes hash when realm changes', () => {
    const a = makeEntity({ realm: 'mundane' });
    const b = makeEntity({ realm: 'bodyForging' });
    expect(calculateCombatEntityHash(a)).not.toBe(calculateCombatEntityHash(b));
  });

  it('changes hash when entityType changes', () => {
    const a = makeEntity({ entityType: 'Player' });
    const b = makeEntity({ entityType: 'Enemy' });
    expect(calculateCombatEntityHash(a)).not.toBe(calculateCombatEntityHash(b));
  });

  it('changes hash when the defensive power multiplier changes', () => {
    const a = makeEntity({ defensivePowerMultiplier: 1 });
    const b = makeEntity({ defensivePowerMultiplier: 0.5 });
    expect(calculateCombatEntityHash(a)).not.toBe(calculateCombatEntityHash(b));
  });

  it('treats an empty image string as a distinct value from a named image', () => {
    const a = makeEntity({ image: '' });
    const b = makeEntity({ image: 'hero.png' });
    expect(calculateCombatEntityHash(a)).not.toBe(calculateCombatEntityHash(b));
  });
});

// ---------------------------------------------------------------------------
// Stats
// ---------------------------------------------------------------------------

describe('calculateCombatEntityHash — stats', () => {
  it('changes hash when a stat value changes', () => {
    const a = makeEntity({ stats: { ...zeroStats(), power: 100 } });
    const b = makeEntity({ stats: { ...zeroStats(), power: 200 } });
    expect(calculateCombatEntityHash(a)).not.toBe(calculateCombatEntityHash(b));
  });

  it('changes hash when different stats differ', () => {
    const a = makeEntity({ stats: { ...zeroStats(), maxhp: 1000 } });
    const b = makeEntity({ stats: { ...zeroStats(), protection: 1000 } });
    expect(calculateCombatEntityHash(a)).not.toBe(calculateCombatEntityHash(b));
  });

  it('returns same hash when stats are identical', () => {
    const stats: CombatStatsMap = { ...zeroStats(), power: 300, maxhp: 5000 };
    const a = makeEntity({ stats: { ...stats } });
    const b = makeEntity({ stats: { ...stats } });
    expect(calculateCombatEntityHash(a)).toBe(calculateCombatEntityHash(b));
  });
});

// ---------------------------------------------------------------------------
// Buffs
// ---------------------------------------------------------------------------

describe('calculateCombatEntityHash — buffs', () => {
  it('changes hash when a buff is added', () => {
    const a = makeEntity({ buffs: [] });
    const b = makeEntity({ buffs: [makeBuff('Iron Body', 1)] });
    expect(calculateCombatEntityHash(a)).not.toBe(calculateCombatEntityHash(b));
  });

  it('changes hash when buff stacks change', () => {
    const a = makeEntity({ buffs: [makeBuff('Iron Body', 1)] });
    const b = makeEntity({ buffs: [makeBuff('Iron Body', 5)] });
    expect(calculateCombatEntityHash(a)).not.toBe(calculateCombatEntityHash(b));
  });

  it('changes hash when buff flag changes', () => {
    const a = makeEntity({ buffs: [makeBuff('Shield', 1, { flag: 'shield_flag' })] });
    const b = makeEntity({ buffs: [makeBuff('Shield', 1, { flag: 'other_flag' })] });
    expect(calculateCombatEntityHash(a)).not.toBe(calculateCombatEntityHash(b));
  });

  it('changes hash when buff guardianHp changes', () => {
    const a = makeEntity({ buffs: [makeBuff('Puppet', 1, { guardianHp: 100 })] });
    const b = makeEntity({ buffs: [makeBuff('Puppet', 1, { guardianHp: 200 })] });
    expect(calculateCombatEntityHash(a)).not.toBe(calculateCombatEntityHash(b));
  });

  it('changes hash when buff guardianMaxHp changes', () => {
    const a = makeEntity({ buffs: [makeBuff('Puppet', 1, { guardianMaxHp: 500 })] });
    const b = makeEntity({ buffs: [makeBuff('Puppet', 1, { guardianMaxHp: 1000 })] });
    expect(calculateCombatEntityHash(a)).not.toBe(calculateCombatEntityHash(b));
  });

  it('changes hash when buff stat key changes', () => {
    // Different stat keys (string-hashed) → different hash
    const buffA = makeBuff('Power Up', 1, {
      stats: { power: { value: 100, stat: 'power' } },
    });
    const buffB = makeBuff('Power Up', 1, {
      stats: { protection: { value: 100, stat: 'protection' } },
    });
    const a = makeEntity({ buffs: [buffA] });
    const b = makeEntity({ buffs: [buffB] });
    expect(calculateCombatEntityHash(a)).not.toBe(calculateCombatEntityHash(b));
  });

  it('changes hash when buff stat integer value changes', () => {
    // hashNumber uses XOR so integer values must differ for the hash to change
    const buffA = makeBuff('Power Up', 1, {
      stats: { power: { value: 100, stat: 'power' } },
    });
    const buffB = makeBuff('Power Up', 1, {
      stats: { power: { value: 200, stat: 'power' } },
    });
    const a = makeEntity({ buffs: [buffA] });
    const b = makeEntity({ buffs: [buffB] });
    expect(calculateCombatEntityHash(a)).not.toBe(calculateCombatEntityHash(b));
  });

  // Hashing is order-sensitive: createBuff appends and consumeBuff splices,
  // so two entities with semantically equal buff content always have equal
  // arrays in equal order. The previous per-call sort was dropped for perf.
  it('returns the same hash when buffs are in the same insertion order', () => {
    const buff1 = makeBuff('Alpha', 1);
    const buff2 = makeBuff('Beta', 2);
    const a = makeEntity({ buffs: [buff1, buff2] });
    const b = makeEntity({ buffs: [buff1, buff2] });
    expect(calculateCombatEntityHash(a)).toBe(calculateCombatEntityHash(b));
  });

  it('produces a different hash when buff order differs', () => {
    const buff1 = makeBuff('Alpha', 1);
    const buff2 = makeBuff('Beta', 2);
    const a = makeEntity({ buffs: [buff1, buff2] });
    const b = makeEntity({ buffs: [buff2, buff1] });
    expect(calculateCombatEntityHash(a)).not.toBe(calculateCombatEntityHash(b));
  });

  it('skips buffs with empty name', () => {
    const validBuff = makeBuff('Iron Body', 1);
    const emptyNameBuff = makeBuff('', 1);
    const a = makeEntity({ buffs: [validBuff] });
    const b = makeEntity({ buffs: [validBuff, emptyNameBuff] });
    // Empty-name buffs are skipped, so hash should be the same
    expect(calculateCombatEntityHash(a)).toBe(calculateCombatEntityHash(b));
  });
});

// ---------------------------------------------------------------------------
// Artefacts
// ---------------------------------------------------------------------------

describe('calculateCombatEntityHash — artefacts', () => {
  it('changes hash when an artefact is added', () => {
    const a = makeEntity({ artefacts: [] });
    const b = makeEntity({ artefacts: [makeArtefact('Fire Bead')] });
    expect(calculateCombatEntityHash(a)).not.toBe(calculateCombatEntityHash(b));
  });

  it('changes hash when artefact name changes', () => {
    const a = makeEntity({ artefacts: [makeArtefact('Fire Bead')] });
    const b = makeEntity({ artefacts: [makeArtefact('Ice Bead')] });
    expect(calculateCombatEntityHash(a)).not.toBe(calculateCombatEntityHash(b));
  });

  it('changes hash when artefact technique icon changes', () => {
    const artA = makeArtefact('Bead');
    artA.techniques = [{ icon: 'fire.png', effects: [] }];
    const artB = makeArtefact('Bead');
    artB.techniques = [{ icon: 'ice.png', effects: [] }];
    const a = makeEntity({ artefacts: [artA] });
    const b = makeEntity({ artefacts: [artB] });
    expect(calculateCombatEntityHash(a)).not.toBe(calculateCombatEntityHash(b));
  });

  // Artefacts are added once at init and never reordered. The previous per-call
  // sort was dropped for perf; this asserts the new same-order contract.
  it('returns the same hash when artefacts are in the same order', () => {
    const art1 = makeArtefact('Alpha Bead');
    const art2 = makeArtefact('Beta Bead');
    const a = makeEntity({ artefacts: [art1, art2] });
    const b = makeEntity({ artefacts: [art1, art2] });
    expect(calculateCombatEntityHash(a)).toBe(calculateCombatEntityHash(b));
  });

  it('skips non-artefact items in the artefact slot', () => {
    const validArt = makeArtefact('Valid Bead');
    const nonArtefact = { ...makeArtefact('Fake'), kind: 'pill' } as unknown as CombatArtefact;
    const a = makeEntity({ artefacts: [validArt] });
    const b = makeEntity({ artefacts: [validArt, nonArtefact] });
    // Non-artefact entries are skipped, so hash should be the same
    expect(calculateCombatEntityHash(a)).toBe(calculateCombatEntityHash(b));
  });
});

/**
 * The two hashes the lazy stat memo is keyed against.
 *
 * These assert PROPERTIES, not hash values. The sim holds interned ids where the
 * engine holds strings, so its numbers differ by construction; what has to match is
 * what the hashes DISCRIMINATE, which is all any caller depends on. Case numbers
 * match `self_test` in `rust/combat-sim/src/util/combat_entity_hash.rs`.
 */

const portZeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const portMakeEntity = (
  statOverrides: Partial<CombatStatsMap> = {},
  buffs: Buff[] = [],
): CombatEntity => ({
  entityType: 'Player',
  image: 'img',
  realm: 'mundane',
  realmProgress: 'Early',
  stats: { ...portZeroStats(), power: 100, ...statOverrides },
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

const portMakeBuff = (name: string, stacks: number, overrides: Partial<Buff> = {}): Buff => ({
  name,
  icon: 'icon',
  canStack: true,
  stats: undefined,
  stacks,
  ...overrides,
});

/** Recomputes both hashes after a direct mutation. */
const hashes = (e: CombatEntity): { structural: string; full: string } => {
  invalidateEntityHash(e);
  return { structural: calculateStructuralHash(e), full: calculateCombatEntityHash(e) };
};

describe('combatEntityHash', () => {
  it('gives equal hashes for equal content (case 1)', () => {
    const a = hashes(portMakeEntity({ power: 50 }, [portMakeBuff('Rot', 3)]));
    const b = hashes(portMakeEntity({ power: 50 }, [portMakeBuff('Rot', 3)]));
    expect(a.structural).toBe(b.structural);
    expect(a.full).toBe(b.full);
  });

  it('a RESOURCE change moves the full hash but NOT the structural one (cases 2, 3)', () => {
    const e = portMakeEntity({ hp: 100 });
    const before = hashes(e);
    e.stats.hp = 40;
    const after = hashes(e);
    // This is the whole point of the split: a stat slot survives per-hit drain.
    expect(after.structural).toBe(before.structural);
    expect(after.full).not.toBe(before.full);
  });

  it('a STRUCTURAL stat change moves both (cases 4, 5)', () => {
    const e = portMakeEntity({ power: 100 });
    const before = hashes(e);
    e.stats.power = 101;
    const after = hashes(e);
    expect(after.structural).not.toBe(before.structural);
    expect(after.full).not.toBe(before.full);
  });

  it('a buff stack change moves both (cases 6, 7)', () => {
    const buff = portMakeBuff('Rot', 3);
    const e = portMakeEntity({}, [buff]);
    const before = hashes(e);
    buff.stacks = 4;
    const after = hashes(e);
    expect(after.structural).not.toBe(before.structural);
    expect(after.full).not.toBe(before.full);
  });

  it('an internalState change moves the structural hash (case 8)', () => {
    // internalState feeds stat scaling, so it must bust the cache.
    const buff = portMakeBuff('Counter', 1, { internalState: { ticks: 1 } });
    const e = portMakeEntity({}, [buff]);
    const before = hashes(e);
    buff.internalState = { ticks: 2 };
    const after = hashes(e);
    expect(after.structural).not.toBe(before.structural);
  });

  it('a guardian pool change moves the structural hash (case 9)', () => {
    const buff = portMakeBuff('Guardian', 1, { guardianHp: 100, guardianMaxHp: 100 });
    const e = portMakeEntity({}, [buff]);
    const before = hashes(e);
    buff.guardianHp = 60;
    const after = hashes(e);
    expect(after.structural).not.toBe(before.structural);
  });

  it('buff ORDER is significant, since insertion order is stable (case 10)', () => {
    const a = hashes(portMakeEntity({}, [portMakeBuff('A', 1), portMakeBuff('B', 1)]));
    const b = hashes(portMakeEntity({}, [portMakeBuff('B', 1), portMakeBuff('A', 1)]));
    expect(a.structural).not.toBe(b.structural);
  });
});
