import { describe, expect, it, vi } from 'vitest';
import { positionStanceTechniques } from './positionStanceTechniques';

vi.mock('../../../data/techniques/techniques', () => ({
  techniqueMap: {
    opener: { stanceRestriction: 'opener' },
    finisher: { stanceRestriction: 'finisher' },
  },
}));

describe('stance technique insertion positions', () => {
  it('keeps a finisher last when another technique fills the next empty slot', () => {
    expect(positionStanceTechniques(['attack', 'finisher', 'block', '', ''])).toEqual([
      'attack',
      'block',
      'finisher',
      '',
      '',
    ]);
  });

  it('keeps a finisher last when the player selects a later empty slot', () => {
    expect(positionStanceTechniques(['opener', 'finisher', '', '', 'attack'])).toEqual([
      'opener',
      '',
      '',
      'attack',
      'finisher',
    ]);
  });

  it('moves an opener to the first slot while preserving the other techniques', () => {
    expect(positionStanceTechniques(['attack', '', 'opener', 'block', 'finisher'])).toEqual([
      'opener',
      'attack',
      '',
      'block',
      'finisher',
    ]);
  });

  it('preserves trailing empty slots after a correctly positioned finisher', () => {
    const techniques = ['opener', 'attack', 'finisher', '', ''];
    expect(positionStanceTechniques(techniques)).toEqual(techniques);
  });

  it('preserves ordinary technique order and does not mutate the stored stance', () => {
    const techniques = ['finisher', 'attack', 'block', 'opener', 'attack'];
    expect(positionStanceTechniques(techniques)).toEqual([
      'opener',
      'attack',
      'block',
      'attack',
      'finisher',
    ]);
    expect(techniques).toEqual(['finisher', 'attack', 'block', 'opener', 'attack']);
  });

  it('preserves empty slots when no restricted techniques are present', () => {
    expect(positionStanceTechniques(['', 'attack', '', 'block', ''])).toEqual([
      '',
      'attack',
      '',
      'block',
      '',
    ]);
  });
});
