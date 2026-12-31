/** Regression test for issue #9973. */
import { describe, expect, it } from 'vitest';
import { passesTechniqueFilter } from './techniqueFilter';
import type { Technique } from '../types/technique';

const makeTechnique = (overrides: Partial<Technique>): Technique =>
  ({
    name: 'fixture',
    icon: '',
    effects: [],
    ...overrides,
  }) as Technique;

const originTechnique = makeTechnique({ type: 'origin' });
const weaponTechnique = makeTechnique({ type: 'weapon' });
const bloodTechnique = makeTechnique({ type: 'blood' });
const hybridTechnique = makeTechnique({ type: ['weapon', 'blood'] });
const schoolAndCategoryTechnique = makeTechnique({
  type: ['celestial', 'none'],
  noneType: 'Formation',
});

describe('passesTechniqueFilter (issue #9973)', () => {
  it('shows origin techniques only under the origin filter', () => {
    expect(passesTechniqueFilter(originTechnique, 'origin')).toBe(true);
  });

  it('hides origin techniques from the all filter', () => {
    expect(passesTechniqueFilter(originTechnique, 'all')).toBe(false);
  });

  it('hides origin techniques from every school filter', () => {
    expect(passesTechniqueFilter(originTechnique, 'weapon')).toBe(false);
    expect(passesTechniqueFilter(originTechnique, 'blood')).toBe(false);
    expect(passesTechniqueFilter(originTechnique, 'blossom')).toBe(false);
    expect(passesTechniqueFilter(originTechnique, 'fist')).toBe(false);
    expect(passesTechniqueFilter(originTechnique, 'cloud')).toBe(false);
    expect(passesTechniqueFilter(originTechnique, 'celestial')).toBe(false);
  });

  it('still shows non-origin techniques under their own school filter', () => {
    expect(passesTechniqueFilter(weaponTechnique, 'weapon')).toBe(true);
    expect(passesTechniqueFilter(bloodTechnique, 'blood')).toBe(true);
  });

  it('still shows non-origin techniques under the all filter', () => {
    expect(passesTechniqueFilter(weaponTechnique, 'all')).toBe(true);
  });

  it('hides non-origin techniques from the origin filter', () => {
    expect(passesTechniqueFilter(weaponTechnique, 'origin')).toBe(false);
  });

  it('still lets a hybrid technique match any of its declared schools', () => {
    expect(passesTechniqueFilter(hybridTechnique, 'weapon')).toBe(true);
    expect(passesTechniqueFilter(hybridTechnique, 'blood')).toBe(true);
    expect(passesTechniqueFilter(hybridTechnique, 'fist')).toBe(false);
  });

  it('matches both school tags and its secondary category', () => {
    expect(passesTechniqueFilter(schoolAndCategoryTechnique, 'celestial')).toBe(true);
    expect(passesTechniqueFilter(schoolAndCategoryTechnique, 'none')).toBe(true);
    expect(passesTechniqueFilter(schoolAndCategoryTechnique, 'Formation')).toBe(true);
  });
});
