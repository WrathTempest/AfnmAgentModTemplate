import { describe, expect, it } from 'vitest';
import { tier1 } from '../data/life/forms/tier1/tier1';
import { tier2 } from '../data/life/forms/tier2/tier2';
import { tier3 } from '../data/life/forms/tier3/tier3';
import { lifeformMap } from '../data/life/forms/forms';
import { createLifeformCombatEntity } from './createLifeformCombatEntity';
import { createLifeformBaseStats } from './createLifeformBaseStats';
import { getEvolutionChain } from './getLifeformEvolutionChain';
import { getTechniqueTooltipString } from './getTechniqueTooltipString';
import {
  getLifeformRealmForSpecies,
  getLifeformRealmProgressForSpecies,
} from './lifeformRealm';

const speciesInTier = (species: string | undefined): string => {
  if (!species) throw new Error('Expected each evolution tier to contain at least one species.');
  return species;
};

describe('lifeform species combat preview realm (issue #16312)', () => {
  const tier1Species = speciesInTier(tier1[0]?.species);
  const tier2Species = speciesInTier(tier2[0]?.species);
  const tier3Species = speciesInTier(tier3[0]?.species);

  it.each([
    [tier1Species, 'Early'],
    [tier2Species, 'Middle'],
    [tier3Species, 'Late'],
  ] as const)('uses the Life Flourishing combat realm and %s progress', (species, progress) => {
    expect(getLifeformRealmForSpecies(species)).toEqual({
      realm: 'lifeFlourishing',
      step: progress === 'Early' ? 0 : progress === 'Middle' ? 1 : 2,
    });
    expect(getLifeformRealmProgressForSpecies(species)).toBe(progress);
  });

  it('uses the higher tier when a species is previewed with its figment partner', () => {
    expect(getLifeformRealmProgressForSpecies(tier2Species, tier3Species)).toBe('Late');
    expect(getLifeformRealmProgressForSpecies(tier3Species, tier1Species)).toBe('Late');
  });

  it('produces technique tooltip values from the inner-world combat entity', () => {
    const species = lifeformMap['Zhaobode'];
    if (!species) throw new Error('Expected the tier two Zhaobode species to exist.');
    const technique = species.techniques.find((candidate) =>
      candidate.effects.some(
        (effect) => effect.kind === 'damage' && effect.amount.stat === 'power',
      ),
    );
    if (!technique) throw new Error('Expected Zhaobode to have a power-scaled damage technique.');

    const combatEntity = createLifeformCombatEntity(
      species,
      createLifeformBaseStats('lifeFlourishing'),
      'lifeFlourishing',
      'Middle',
      getEvolutionChain(species.species),
    );
    const oldPreviewEntity = createLifeformCombatEntity(
      species,
      createLifeformBaseStats(species.realm),
      species.realm,
      'Late',
      getEvolutionChain(species.species),
    );

    expect(getTechniqueTooltipString(technique, { entity: combatEntity })).not.toBe(
      getTechniqueTooltipString(technique, { entity: oldPreviewEntity }),
    );
  });
});
