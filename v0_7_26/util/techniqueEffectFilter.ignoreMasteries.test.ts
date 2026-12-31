import { describe, expect, it } from 'vitest';
import type { Technique } from '../types/technique';
import { getTechniqueEffectFilters } from './techniqueEffectFilter';

const techniqueWithMasteryEffect: Technique = {
  name: 'Mastered Technique',
  icon: '',
  type: 'cloud',
  effects: [{ kind: 'heal', amount: { value: 1, stat: undefined } }],
  mastery: [
    {
      kind: 'effect',
      effects: [{ kind: 'barrier', amount: { value: 1, stat: undefined } }],
    },
  ],
};

describe('technique effect filters when ignoring masteries', () => {
  it('hides effects that only come from masteries', () => {
    const effectsWithMasteries = getTechniqueEffectFilters([techniqueWithMasteryEffect]);
    const effects = getTechniqueEffectFilters([techniqueWithMasteryEffect], true);

    expect(effectsWithMasteries.map(({ key }) => key)).toContain('effect:barrier');
    expect(effects.map(({ key }) => key)).not.toContain('effect:barrier');
    expect(effects.map(({ key }) => key)).toContain('effect:heal');
  });
});
