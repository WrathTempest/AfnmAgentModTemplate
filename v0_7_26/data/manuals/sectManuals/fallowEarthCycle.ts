import { ManualItem } from '../../../types';
import { decayingSeeds } from '../../techniques/blossom/manual/6/decayingSeeds';
import { floweringSurge } from '../../techniques/blossom/3/floweringSurge';
import { fungalVinelash } from '../../techniques/blossom/6/fungalVinelash';
import { fungalMycelium } from '../../techniques/blossom/1/fungalMycelium';
import { fungalParasite } from '../../techniques/blossom/3/fungalParasite';
import { bloomSeed } from '../../techniques/blossom/4/bloomSeed';
import { seedToxicRose } from '../../techniques/blossom/5/seedToxicRose';
import { enduringFertilisation } from '../../techniques/blossom/4/enduringFertilisation';
import { verdantSurge } from '../../techniques/blossom/6/verdantSurge';
import { sustainedPlantation } from '../../techniques/blossom/3/sustainedPlantation';
import { seedFragrantRose } from '../../techniques/blossom/2/seedFragrantRose';
import { seedIronRose } from '../../techniques/blossom/2/seedIronRose';
import { seedRazorRose } from '../../techniques/blossom/2/seedRazorRose';
import { seedRampantRose } from '../../techniques/blossom/6/seedRampantRose';

export const fallowEarthCycleManual: ManualItem = {
  name: 'Fallow Earth Cycle',
  icon: decayingSeeds.icon,
  realm: 'lifeFlourishing',
  kind: 'manual',
  highlightTechnique: decayingSeeds.name,
  style: {
    name: 'Fallow Earth Cycle',
    stances: [
      {
        name: 'Turn the Soil',
        stance: [
          floweringSurge.name,
          fungalVinelash.name,
          fungalMycelium.name,
          fungalParasite.name,
          bloomSeed.name,
          seedToxicRose.name,
          enduringFertilisation.name,
          verdantSurge.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Sow the Stubble',
        stance: [
          floweringSurge.name,
          sustainedPlantation.name,
          decayingSeeds.name,
          seedFragrantRose.name,
          seedIronRose.name,
          seedRazorRose.name,
          seedRampantRose.name,
          verdantSurge.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Plough Under',
        stance: [
          floweringSurge.name,
          bloomSeed.name,
          seedToxicRose.name,
          seedFragrantRose.name,
          seedIronRose.name,
          seedRazorRose.name,
          seedRampantRose.name,
          verdantSurge.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
  },
  description:
    'The growth inherent in the blossom arts is complex and difficult to master. The order of planting is just as important as what is planted, as the seeds interact with each other in intricate ways. However, with careful planning any combination of blossoms can be made to thrive, growing to a height that no cultivator can ever hope to stand against.',
  stacks: 1,
  rarity: 'qitouched',
};
