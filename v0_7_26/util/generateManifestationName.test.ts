import { describe, it, expect } from 'vitest';
import { generateManifestationName } from './generateManifestationName';

const baseArgs = {
  playerName: 'Test Player',
  primarySpecies: 'Splitgui',
  secondarySpecies: 'Fateling',
  birthYear: 1,
  birthMonth: 1,
};

function gen(overrides: Partial<typeof baseArgs>): string {
  return generateManifestationName({ ...baseArgs, ...overrides });
}

describe('generateManifestationName - exact outputs per template', () => {
  // Each seed below was chosen to land on a specific template branch in the
  // generator. These golden assertions lock in both the template selection
  // and the syllable / fragment splicing logic.
  it.each([
    // [label,                              year, month, expected]
    ['plain given + surname',                   1, 10, 'Yan Sai'],
    ['compound given + surname',                3,  5, 'Rouwen Cui'],
    ['given + compound surname',                2, 10, 'Du Tangpo'],
    ['plain mononym',                           1,  5, 'Zhiru'],
    ['hyphenated mononym',                      1,  1, 'Ye-Xue'],
    ['given + surname-with-species-tail',       1,  2, 'Hua Chenling'],
    ['given + surname-with-species-tail (2)',   1,  3, 'An Zangling'],
    ['primary-fragment leads given',            4,  9, 'Splitfang Gao'],
    ['given fused with species tail (mononym)', 22, 5, 'Yiling'],
    ['hyphenated species-fragment mix',         7, 10, 'Split-Ling'],
    ['epithet',                                 7, 12, 'Liu the Unbound'],
  ])('%s @ year=%i month=%i -> %s', (_label, year, month, expected) => {
    expect(gen({ birthYear: year, birthMonth: month })).toBe(expected);
  });
});

describe('generateManifestationName - seed plumbing', () => {
  it('is deterministic: identical inputs produce identical output', () => {
    expect(gen({})).toBe(gen({}));
  });

  it('changes when the player name changes', () => {
    expect(gen({ playerName: 'Player Two' })).toBe('Zhi Jin');
    expect(gen({ playerName: 'Player Two' })).not.toBe(gen({}));
  });

  it('changes when the primary or secondary species change', () => {
    expect(
      gen({ primarySpecies: 'Inkubi', secondarySpecies: 'Dreamhuan' }),
    ).toBe('Fanghuan');
  });

  it('changes when the birth date changes', () => {
    expect(gen({ birthYear: 1, birthMonth: 1 })).toBe('Ye-Xue');
    expect(gen({ birthYear: 1, birthMonth: 4 })).toBe('Wen-Lin');
    expect(gen({ birthYear: 3, birthMonth: 5 })).toBe('Rouwen Cui');
  });
});

describe('generateManifestationName - species fragment contract', () => {
  it('never emits the wholesale Splitling / Inkhuan combined word', () => {
    // Sweep many birth dates against two known species pairs and confirm the
    // wholesale generateLifeformName output (e.g. "Splitling") is never a
    // substring of any generated name.
    const wholesalePairs: Array<[string, string, string]> = [
      ['Splitgui', 'Fateling', 'Splitling'],
      ['Inkubi', 'Dreamhuan', 'Inkhuan'],
    ];
    for (const [primary, secondary, wholesale] of wholesalePairs) {
      for (let y = 1; y <= 60; y++) {
        for (let m = 1; m <= 12; m++) {
          const name = gen({
            primarySpecies: primary,
            secondarySpecies: secondary,
            birthYear: y,
            birthMonth: m,
          });
          expect(name, `seed y=${y} m=${m} should not contain ${wholesale}`).not.toContain(
            wholesale,
          );
        }
      }
    }
  });

  it('uses the primary head fragment as a leading syllable in some outputs', () => {
    // "Splitfang Gao" at year 4 month 9 proves the primary-head template runs.
    expect(gen({ birthYear: 4, birthMonth: 9 })).toBe('Splitfang Gao');
  });

  it('uses the secondary tail fragment as a trailing syllable in some outputs', () => {
    // "Hua Chenling" splices "ling" onto a surname syllable rather than using
    // the combined Splitling.
    expect(gen({ birthYear: 1, birthMonth: 2 })).toBe('Hua Chenling');
    // "Yiling" splices "ling" onto a given syllable as a mononym.
    expect(gen({ birthYear: 22, birthMonth: 5 })).toBe('Yiling');
  });

  it('falls back to plain syllable names when species fragments are unavailable', () => {
    // With both species empty, fragment templates must be skipped. Output
    // should still be deterministic and well-formed.
    expect(gen({ primarySpecies: '', secondarySpecies: '', birthYear: 1, birthMonth: 1 })).toBe(
      'An Han',
    );
    expect(gen({ primarySpecies: '', secondarySpecies: '', birthYear: 5, birthMonth: 9 })).toBe(
      'Taoxue Mu',
    );
  });
});
