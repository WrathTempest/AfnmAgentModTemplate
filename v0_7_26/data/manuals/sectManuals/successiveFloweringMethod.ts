import { ManualItem } from '../../../types';
import { seedRadiantRose } from '../../techniques/blossom/manual/3/seedRadiantRose';
import { floweringSurge } from '../../techniques/blossom/3/floweringSurge';
import { sustainedPlantation } from '../../techniques/blossom/3/sustainedPlantation';
import { ironRose } from '../../techniques/blossom/1/ironRose';
import { fungalMycelium } from '../../techniques/blossom/1/fungalMycelium';
import { seedIronRose } from '../../techniques/blossom/2/seedIronRose';
import { seedFragrantRose } from '../../techniques/blossom/2/seedFragrantRose';
import { toxicRose } from '../../techniques/blossom/3/toxicRose';
import { seedRazorRose } from '../../techniques/blossom/2/seedRazorRose';

export const successiveFloweringMethodManual: ManualItem = {
  name: 'Successive Flowering Method',
  icon: seedRadiantRose.icon,
  realm: 'qiCondensation',
  kind: 'manual',
  highlightTechnique: seedRadiantRose.name,
  style: {
    name: 'Successive Flowering Method',
    stances: [
      {
        name: 'Prepare the Rows',
        stance: [
          floweringSurge.name,
          sustainedPlantation.name,
          ironRose.name,
          fungalMycelium.name,
          seedIronRose.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Plant for Fragrance',
        stance: [
          floweringSurge.name,
          sustainedPlantation.name,
          seedIronRose.name,
          seedRadiantRose.name,
          seedFragrantRose.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Plant for Light',
        stance: [
          floweringSurge.name,
          toxicRose.name,
          seedRazorRose.name,
          seedIronRose.name,
          seedRadiantRose.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Sustain the Bed',
        stance: [
          floweringSurge.name,
          seedRadiantRose.name,
          seedRazorRose.name,
          seedIronRose.name,
          seedFragrantRose.name,
        ],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    'Through diligent seeding blossoms rise forth, and with amplification of qi, they flourish wildly. Then comes the assault, an overwhelming cascade of petals. Progenitor Dong Tiang spoke extensively on the gentle nature of blossoms, believing that true mastery begins soft, yet through proper cultivation these countless petals become both your greatest defence and your fiercest offence.',
  stacks: 1,
  rarity: 'qitouched',
};
