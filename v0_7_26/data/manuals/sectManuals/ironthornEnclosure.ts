import { ManualItem } from '../../../types';
import { plantIronthorn } from '../../techniques/blossom/manual/3/plantIronthorn';
import { floweringSurge } from '../../techniques/blossom/3/floweringSurge';
import { ironRose } from '../../techniques/blossom/1/ironRose';
import { seedIronRose } from '../../techniques/blossom/2/seedIronRose';
import { radiantRose } from '../../techniques/blossom/2/radiantRose';
import { seedRazorRose } from '../../techniques/blossom/2/seedRazorRose';
import { lifeFromDecay } from '../../techniques/blossom/1/lifeFromDecay';

export const ironthornEnclosureManual: ManualItem = {
  name: 'Ironthorn Enclosure',
  icon: plantIronthorn.icon,
  realm: 'qiCondensation',
  kind: 'manual',
  highlightTechnique: plantIronthorn.name,
  style: {
    name: 'Ironthorn Enclosure',
    stances: [
      {
        name: 'Sow the Orchard',
        stance: [
          floweringSurge.name,
          ironRose.name,
          ironRose.name,
          seedIronRose.name,
          seedIronRose.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Raise the Hedge',
        stance: [
          floweringSurge.name,
          radiantRose.name,
          seedIronRose.name,
          seedRazorRose.name,
          plantIronthorn.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Thicken the Thorns',
        stance: [
          floweringSurge.name,
          seedIronRose.name,
          seedIronRose.name,
          seedRazorRose.name,
          seedRazorRose.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Close the Gate',
        stance: [
          floweringSurge.name,
          lifeFromDecay.name,
          plantIronthorn.name,
          seedRazorRose.name,
          seedIronRose.name,
        ],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    "The ideology of Blossom affinity techniques centres on a simple truth: life is precious and must be protected, whether it be human, animal, or plant. All deserve safeguarding. The 'Iron Rose' was one of the earliest cultivated plants created by Progenitor Dong Tiang, yet for generations practitioners dismissed it as the soft approach to Blossom cultivation. Yet, even the softest roses have thorns. This manual was penned by a disgruntled elder determined to vindicate Progenitor Dong Tiang's wisdom and foresight.",
  stacks: 1,
  rarity: 'qitouched',
};
