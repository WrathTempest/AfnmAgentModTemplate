import { describe, expect, it } from 'vitest';
import { fungalBlight } from '../../../data/techniques/blossom/2/fungalBlight';
import { fungalMycelium } from '../../../data/techniques/blossom/1/fungalMycelium';
import { arterialEjection } from '../../../data/techniques/blood/1/arterialEjection';
import { bloodBolt } from '../../../data/techniques/blood/1/bloodBolt';
import type { Technique } from '../../../types/technique';
import {
  getTechniqueEffectFilterKeys,
  getTechniqueEffectFilters,
} from '../../../util/techniqueEffectFilter';

describe('technique effect filters', () => {
  it('includes Qi Droplets consumed by a technique', () => {
    const technique: Technique = {
      name: 'Droplet Technique',
      icon: '',
      type: 'blood',
      effects: [],
      dropletCost: 1,
    };

    expect(getTechniqueEffectFilterKeys(technique)).toContain('consumes:Qi Droplets');
    expect(getTechniqueEffectFilters([technique])).toContainEqual({
      key: 'consumes:Qi Droplets',
      label: 'Consumes Qi Droplets',
      group: 'consumes',
    });
  });

  it('includes Rot consumed by a buff granted from the technique', () => {
    const filters = getTechniqueEffectFilters([fungalMycelium, fungalBlight]);
    expect(filters).toContainEqual({
      key: 'consumes:Rot',
      label: 'Consumes Rot',
      group: 'consumes',
    });
  });

  it('does not treat triggered buff listeners as effects gained from a technique', () => {
    const corruptionKeys = getTechniqueEffectFilterKeys(arterialEjection);
    const reservoirKeys = getTechniqueEffectFilterKeys(bloodBolt);

    expect(corruptionKeys).toContain('gains:Blood Corruption');
    expect(corruptionKeys).not.toContain('gains:Blood Reservoir');
    expect(reservoirKeys).toContain('gains:Blood Reservoir');
  });
});
