import { ManualItem } from '../../../types';
import { debilitatingSpores } from '../../techniques/blossom/manual/4/debilitatingSpores';
import { floweringSurge } from '../../techniques/blossom/3/floweringSurge';
import { fungalParasite } from '../../techniques/blossom/3/fungalParasite';
import { fungalMycelium } from '../../techniques/blossom/1/fungalMycelium';
import { radiantRose } from '../../techniques/blossom/2/radiantRose';
import { toxicRose } from '../../techniques/blossom/3/toxicRose';
import { seedIronRose } from '../../techniques/blossom/2/seedIronRose';
import { fungalBlight } from '../../techniques/blossom/2/fungalBlight';
import { fungalDeathbloom } from '../../techniques/blossom/4/fungalDeathbloom';
import { sustainedPlantation } from '../../techniques/blossom/3/sustainedPlantation';
import { seedFragrantRose } from '../../techniques/blossom/2/seedFragrantRose';
import { symbioticInfestation } from '../../techniques/blossom/4/symbioticInfestation';
import { bloomSeed } from '../../techniques/blossom/4/bloomSeed';
import { ironRose } from '../../techniques/blossom/1/ironRose';

export const blightSowingMethodManual: ManualItem = {
  name: 'Blight Sowing Method',
  icon: debilitatingSpores.icon,
  realm: 'coreFormation',
  kind: 'manual',
  highlightTechnique: debilitatingSpores.name,
  style: {
    name: 'Blight Sowing Method',
    stances: [
      {
        name: 'Inoculate the Bed',
        stance: [
          floweringSurge.name,
          fungalParasite.name,
          fungalMycelium.name,
          radiantRose.name,
          toxicRose.name,
          seedIronRose.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Work Down the Row',
        stance: [
          floweringSurge.name,
          fungalBlight.name,
          fungalDeathbloom.name,
          sustainedPlantation.name,
          seedFragrantRose.name,
          seedIronRose.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Thin the Seedlings',
        stance: [
          symbioticInfestation.name,
          debilitatingSpores.name,
          sustainedPlantation.name,
          seedFragrantRose.name,
          seedIronRose.name,
          bloomSeed.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Divide the Roots',
        stance: [
          symbioticInfestation.name,
          ironRose.name,
          debilitatingSpores.name,
          seedFragrantRose.name,
          seedIronRose.name,
          bloomSeed.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Scatter the Spores',
        stance: [
          symbioticInfestation.name,
          radiantRose.name,
          debilitatingSpores.name,
          seedFragrantRose.name,
          seedIronRose.name,
          bloomSeed.name,
        ],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    "All life must end, and Progenitor Dong Tiang embraced this ironclad law by adapting his techniques to work with death itself. Through observing humble farmers across the land, he understood a profound truth: what ends for one becomes the source for another. This manual preserves his personal notes on cultivating parasitic fungi on rotting buds. He describes the fine dust that comes away on a farmer's sleeve when the caps are ripe. A cultivator who can bring a whole bed to that point together can send a man to his knees under the weight of his own sword.",
  stacks: 1,
  rarity: 'qitouched',
};
