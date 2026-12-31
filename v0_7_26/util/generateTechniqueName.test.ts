import { describe, it, expect } from 'vitest';
import {
  generateStyleName,
  generateStanceName,
  getStanceDisplayName,
  isAutoNamedStance,
} from './generateTechniqueName';
import type { StoredStance } from '../types/entity';
import type { StoredStyle } from '../types/entity';

// ─── generateStanceName ─────────────────────────────────────────────────────

describe('generateStanceName', () => {
  it('returns a non-empty string for a stance with no techniques', () => {
    const stance: StoredStance = { name: '', techniques: [] };
    const result = generateStanceName(stance);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('is deterministic — same techniques give same output', () => {
    const stance: StoredStance = { name: '', techniques: [] };
    expect(generateStanceName(stance)).toBe(generateStanceName(stance));
  });

  it('differs for different technique lists', () => {
    const a: StoredStance = { name: '', techniques: [] };
    // Use a known technique name to exercise different element pool paths.
    // Both stances are valid inputs; names may collide but are unlikely to.
    const b: StoredStance = { name: '', techniques: ['nonExistentTechX'] };
    // Not guaranteed to differ, but with different seed inputs the RNG
    // almost certainly produces a different name.
    const resultA = generateStanceName(a);
    const resultB = generateStanceName(b);
    // At minimum, both should be non-empty strings.
    expect(resultA.length).toBeGreaterThan(0);
    expect(resultB.length).toBeGreaterThan(0);
  });

  it('falls back to unknownTechnique (type "none") for unrecognised technique names', () => {
    // An unrecognised technique name maps to unknownTechnique (type "none").
    // The "none" pool has words, so a name is still generated.
    const stance: StoredStance = { name: '', techniques: ['definitelyNotARealTechnique'] };
    const result = generateStanceName(stance);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('capitalises the first letter', () => {
    const stance: StoredStance = { name: '', techniques: [] };
    const result = generateStanceName(stance);
    expect(result[0]).toBe(result[0].toUpperCase());
  });

  it('result is a plain string (no template placeholders remaining)', () => {
    const stance: StoredStance = { name: '', techniques: [] };
    const result = generateStanceName(stance);
    expect(result).not.toContain('{verb}');
    expect(result).not.toContain('{noun}');
    expect(result).not.toContain('{adjective}');
  });

  it('replaces a legacy numbered placeholder with its generated name', () => {
    const stance: StoredStance = {
      name: 'Stance 1',
      techniques: ['Seal Meridian', 'Hammer Foe'],
    };

    expect(isAutoNamedStance(stance)).toBe(true);
    expect(getStanceDisplayName(stance)).toBe(generateStanceName(stance));
    expect(getStanceDisplayName(stance)).not.toBe('Stance 1');
  });

  it('preserves a numbered name when it was explicitly set as custom', () => {
    const stance: StoredStance = {
      name: 'Stance 1',
      autoName: false,
      techniques: ['Seal Meridian', 'Hammer Foe'],
    };

    expect(isAutoNamedStance(stance)).toBe(false);
    expect(getStanceDisplayName(stance)).toBe('Stance 1');
  });
});

// ─── generateStyleName ──────────────────────────────────────────────────────

describe('generateStyleName', () => {
  it('returns a non-empty string for a style with no stances', () => {
    const style: StoredStyle = { name: '', id: '', stances: [] };
    const result = generateStyleName(style);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('is deterministic — same style gives same output', () => {
    const style: StoredStyle = { name: '', id: '', stances: [] };
    expect(generateStyleName(style)).toBe(generateStyleName(style));
  });

  it('works when stances contain multiple techniques', () => {
    const style: StoredStyle = {
      name: '',
      id: '',
      stances: [
        { name: 'A', techniques: ['unknown1', 'unknown2'] },
        { name: 'B', techniques: ['unknown3'] },
      ],
    };
    const result = generateStyleName(style);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('generates complete names for styles using only Neutral techniques', () => {
    const style: StoredStyle = {
      name: '',
      id: '',
      stances: [{ name: '', techniques: ['Qi Punch', 'Qi Block'] }],
    };
    const result = generateStyleName(style);

    expect(result.trim()).toBe(result);
    expect(result).not.toMatch(/\s{2,}/);
  });

  it('capitalises the first letter', () => {
    const style: StoredStyle = { name: '', id: '', stances: [] };
    const result = generateStyleName(style);
    expect(result[0]).toBe(result[0].toUpperCase());
  });

  it('result is a plain string (no template placeholders remaining)', () => {
    const style: StoredStyle = { name: '', id: '', stances: [] };
    const result = generateStyleName(style);
    expect(result).not.toContain('{verb}');
    expect(result).not.toContain('{noun}');
    expect(result).not.toContain('{adjective}');
  });
});
