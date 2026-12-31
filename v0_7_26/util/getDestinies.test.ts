import { describe, it, expect, vi } from 'vitest';
import type { Destiny } from '../types/destiny';
import type { PlayerEntity } from '../types/entity';

// ---------------------------------------------------------------------------
// Mock game data
// ---------------------------------------------------------------------------

const destA: Destiny = { name: 'destA', description: 'destA' };
const destB: Destiny = { name: 'destB', description: 'destB' };
const destUpgRank1: Destiny = {
  name: 'destUpgRank1',
  description: 'destUpg1',
  upgradable: { key: 'mainKey', rank: 1 },
};
const destUpgRank2: Destiny = {
  name: 'destUpgRank2',
  description: 'destUpg2',
  upgradable: { key: 'mainKey', rank: 2 },
};
const destUpgOtherKey: Destiny = {
  name: 'destUpgOther',
  description: 'destUpgOther',
  upgradable: { key: 'otherKey', rank: 1 },
};

vi.mock('../data/destinies/destinies', () => ({
  destiniesMap: {
    destA,
    destB,
    destUpgRank1,
    destUpgRank2,
    destUpgOtherKey,
  },
}));

// Import after mock is established
const { getDestinies } = await import('./getDestinies');

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const makePlayer = (destiny: string[]): PlayerEntity => ({ destiny }) as unknown as PlayerEntity;

// ---------------------------------------------------------------------------
// getDestinies
// ---------------------------------------------------------------------------

describe('getDestinies', () => {
  it('returns empty array for a player with no destinies', () => {
    expect(getDestinies(makePlayer([]))).toEqual([]);
  });

  it('returns a single non-upgradable destiny', () => {
    const result = getDestinies(makePlayer(['destA']));
    expect(result).toEqual([destA]);
  });

  it('returns multiple non-upgradable destinies in order', () => {
    const result = getDestinies(makePlayer(['destA', 'destB']));
    expect(result).toEqual([destA, destB]);
  });

  it('skips unknown destiny keys', () => {
    const result = getDestinies(makePlayer(['unknownKey', 'destA']));
    expect(result).toEqual([destA]);
  });

  it('skips all entries when none are known', () => {
    const result = getDestinies(makePlayer(['x', 'y', 'z']));
    expect(result).toEqual([]);
  });

  it('returns a single upgradable destiny', () => {
    const result = getDestinies(makePlayer(['destUpgRank1']));
    expect(result).toHaveLength(1);
    expect(result[0]).toBe(destUpgRank1);
  });

  it('keeps higher-rank upgradable when lower comes first', () => {
    // rank1 added first, then rank2 should replace it
    const result = getDestinies(makePlayer(['destUpgRank1', 'destUpgRank2']));
    expect(result).toHaveLength(1);
    expect(result[0]).toBe(destUpgRank2);
  });

  it('keeps higher-rank upgradable when higher comes first', () => {
    // rank2 added first; rank1 should NOT replace it
    const result = getDestinies(makePlayer(['destUpgRank2', 'destUpgRank1']));
    expect(result).toHaveLength(1);
    expect(result[0]).toBe(destUpgRank2);
  });

  it('returns separate entries for upgradable destinies with different keys', () => {
    const result = getDestinies(makePlayer(['destUpgRank1', 'destUpgOtherKey']));
    expect(result).toHaveLength(2);
    expect(result.some((d) => d === destUpgRank1)).toBe(true);
    expect(result.some((d) => d === destUpgOtherKey)).toBe(true);
  });

  it('mixes non-upgradable and upgradable destinies correctly', () => {
    const result = getDestinies(makePlayer(['destA', 'destUpgRank1', 'destB', 'destUpgRank2']));
    // destA and destB are non-upgradable, destUpgRank2 wins for 'mainKey'
    expect(result).toHaveLength(3);
    expect(result.some((d) => d === destA)).toBe(true);
    expect(result.some((d) => d === destB)).toBe(true);
    expect(result.some((d) => d === destUpgRank2)).toBe(true);
    expect(result.some((d) => d === destUpgRank1)).toBe(false);
  });

  it('duplicate non-upgradable destiny keys are added separately (no dedup)', () => {
    // The function does not deduplicate non-upgradable entries
    const result = getDestinies(makePlayer(['destA', 'destA']));
    expect(result).toHaveLength(2);
  });

  it('returns destinies sorted alphabetically by name, regardless of acquisition order', () => {
    // Pass the keys in reverse to confirm sorting is applied, not insertion order.
    const result = getDestinies(makePlayer(['destUpgRank1', 'destA', 'destUpgOtherKey', 'destB']));
    expect(result.map((d) => d.name)).toEqual(['destA', 'destB', 'destUpgOther', 'destUpgRank1']);
  });
});
