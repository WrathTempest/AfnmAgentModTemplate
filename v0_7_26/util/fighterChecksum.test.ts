import { describe, it, expect } from 'vitest';
import {
  generateFighterChecksum,
  verifyFighterChecksum,
  addChecksumToPlayer,
  validateImportedFighter,
  ExportedFighter,
} from './fighterChecksum';
import type { PlayerEntity } from '../types/entity';

// ---------------------------------------------------------------------------
// Helper: minimal player object with only the fields used by generateFighterChecksum
// ---------------------------------------------------------------------------

const makePlayer = (overrides: Partial<PlayerEntity> = {}): PlayerEntity =>
  ({
    forename: 'Wei',
    surname: 'Long',
    realm: 'mundane',
    realmProgress: 'Early',
    knownTechniques: [],
    stances: [],
    physicalStats: { eyes: 10, meridians: 10, dantian: 10, muscles: 10, digestion: 10, flesh: 10 },
    socialStats: { lifespan: 100 },
    affinities: {},
    clothing: undefined,
    talismans: [],
    artefacts: [],
    sex: 'male',
    imageIndex: 0,
    ...overrides,
  }) as unknown as PlayerEntity;

// ---------------------------------------------------------------------------
// generateFighterChecksum
// ---------------------------------------------------------------------------

describe('generateFighterChecksum', () => {
  it('returns a non-empty string', () => {
    const checksum = generateFighterChecksum(makePlayer());
    expect(typeof checksum).toBe('string');
    expect(checksum.length).toBeGreaterThan(0);
  });

  it('is deterministic — same input produces same checksum', () => {
    const player = makePlayer();
    expect(generateFighterChecksum(player)).toBe(generateFighterChecksum(player));
  });

  it('produces different checksums for different names', () => {
    const a = generateFighterChecksum(makePlayer({ forename: 'Wei' }));
    const b = generateFighterChecksum(makePlayer({ forename: 'Xiao' }));
    expect(a).not.toBe(b);
  });

  it('produces different checksums for different realms', () => {
    const a = generateFighterChecksum(makePlayer({ realm: 'mundane' }));
    const b = generateFighterChecksum(makePlayer({ realm: 'bodyForging' }));
    expect(a).not.toBe(b);
  });

  it('produces different checksums for different physicalStats', () => {
    const base = { eyes: 10, meridians: 10, dantian: 10, muscles: 10, digestion: 10, flesh: 10 };
    const a = generateFighterChecksum(makePlayer({ physicalStats: { ...base, dantian: 10 } }));
    const b = generateFighterChecksum(makePlayer({ physicalStats: { ...base, dantian: 20 } }));
    expect(a).not.toBe(b);
  });
});

// ---------------------------------------------------------------------------
// verifyFighterChecksum
// ---------------------------------------------------------------------------

describe('verifyFighterChecksum', () => {
  it('returns true when checksum matches the player', () => {
    const player = makePlayer();
    const checksum = generateFighterChecksum(player);
    expect(verifyFighterChecksum(player, checksum)).toBe(true);
  });

  it('returns false for a tampered checksum', () => {
    const player = makePlayer();
    expect(verifyFighterChecksum(player, 'deadbeef')).toBe(false);
  });

  it('returns false when player data changes after checksum was generated', () => {
    const player = makePlayer();
    const checksum = generateFighterChecksum(player);
    const modified = makePlayer({ forename: 'Impersonator' });
    expect(verifyFighterChecksum(modified, checksum)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// addChecksumToPlayer
// ---------------------------------------------------------------------------

describe('addChecksumToPlayer', () => {
  it('returns an object with a _checksum field', () => {
    const result = addChecksumToPlayer(makePlayer());
    expect(result).toHaveProperty('_checksum');
  });

  it('_checksum matches generateFighterChecksum output', () => {
    const player = makePlayer();
    const { _checksum } = addChecksumToPlayer(player);
    expect(_checksum).toBe(generateFighterChecksum(player));
  });

  it('preserves the original player fields', () => {
    const player = makePlayer({ forename: 'Preserved' });
    const result = addChecksumToPlayer(player);
    expect(result.forename).toBe('Preserved');
  });
});

// ---------------------------------------------------------------------------
// validateImportedFighter
// ---------------------------------------------------------------------------

describe('validateImportedFighter', () => {
  it('returns false for null input', () => {
    expect(validateImportedFighter(null as unknown as ExportedFighter)).toBe(false);
  });

  it('returns false for undefined input', () => {
    expect(validateImportedFighter(undefined as unknown as ExportedFighter)).toBe(false);
  });

  it('returns false when player is missing', () => {
    const bad = { checksum: 'abc', exportDate: '' } as unknown as ExportedFighter;
    expect(validateImportedFighter(bad)).toBe(false);
  });

  it('returns false when checksum is missing', () => {
    const player = makePlayer();
    const bad = { player, exportDate: '' } as unknown as ExportedFighter;
    expect(validateImportedFighter(bad)).toBe(false);
  });

  it('returns false when checksum does not match player', () => {
    const player = makePlayer();
    const bad: ExportedFighter = { player, checksum: 'wrong', exportDate: '' };
    expect(validateImportedFighter(bad)).toBe(false);
  });

  it('returns true for a correctly signed ExportedFighter', () => {
    const player = makePlayer();
    const checksum = generateFighterChecksum(player);
    const valid: ExportedFighter = { player, checksum, exportDate: '' };
    expect(validateImportedFighter(valid)).toBe(true);
  });
});
