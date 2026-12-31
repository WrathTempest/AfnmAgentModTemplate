import type { TechniqueVfx } from '../../../types/vfx';
import { blossomAudio } from '../../audio/combat/blossom';
import { seedBearingThornVfx } from '../actions/seed-bearing-thorn';
import { petalsSprite } from '../sprites/petals';

export const seedVfx: TechniqueVfx = {
  name: 'seed',
  audio: blossomAudio,
  mappings: [{ type: 'blossom', resources: ['Seed'] }],
  attack: [
    {
      ...seedBearingThornVfx,
      name: 'Seed thorn release',
      count: 3,
      size: 32,
      impactSize: 24,
    },
  ],
  support: [
    {
      name: 'Seed opening',
      delivery: 'support',
      impact: petalsSprite,
      charge: 0,
      travel: 0,
      hold: 0.15,
      duration: 0.25,
      width: 0,
      count: 1,
      size: 18,
    },
  ],
};
