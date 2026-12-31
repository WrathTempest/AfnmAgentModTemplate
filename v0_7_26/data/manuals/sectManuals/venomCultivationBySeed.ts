import { ManualItem } from '../../../types';
import { venomousGermination } from '../../techniques/blossom/manual/5/venomousGermination';
import { floweringSurge } from '../../techniques/blossom/3/floweringSurge';
import { fungalMycelium } from '../../techniques/blossom/1/fungalMycelium';
import { seedIronRose } from '../../techniques/blossom/2/seedIronRose';
import { seedRazorRose } from '../../techniques/blossom/2/seedRazorRose';
import { seedToxicRose } from '../../techniques/blossom/5/seedToxicRose';
import { bloomSeed } from '../../techniques/blossom/4/bloomSeed';
import { sustainedPlantation } from '../../techniques/blossom/3/sustainedPlantation';
import { seedFragrantRose } from '../../techniques/blossom/2/seedFragrantRose';
import { fungalParasite } from '../../techniques/blossom/3/fungalParasite';

export const venomCultivationBySeedManual: ManualItem = {
  name: 'Venom Cultivation by Seed',
  icon: venomousGermination.icon,
  realm: 'pillarCreation',
  kind: 'manual',
  highlightTechnique: venomousGermination.name,
  style: {
    name: 'Venom Cultivation by Seed',
    stances: [
      {
        name: 'Sow Under Glass',
        stance: [
          floweringSurge.name,
          venomousGermination.name,
          fungalMycelium.name,
          seedIronRose.name,
          seedRazorRose.name,
          seedToxicRose.name,
          bloomSeed.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Open the Frames',
        stance: [
          floweringSurge.name,
          sustainedPlantation.name,
          seedFragrantRose.name,
          seedIronRose.name,
          seedRazorRose.name,
          seedToxicRose.name,
          bloomSeed.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Shake the Seedpods',
        stance: [
          floweringSurge.name,
          fungalParasite.name,
          seedFragrantRose.name,
          seedIronRose.name,
          seedRazorRose.name,
          seedToxicRose.name,
          bloomSeed.name,
        ],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    'Blossom affinity techniques continue to evolve as cultivators discover flora capable of channeling their qi in unexpected ways, among them plants of highly toxic properties. A skilled practitioner can nurture these poisonous petals and inflict lethal toxins upon their enemies, felling them before they even realize death approaches. When this methodology first spread among the sects it provoked fierce condemnation, with critics arguing it violated the peaceful nature of blossom cultivation itself. Yet the practice was swiftly adopted regardless, as proponents claimed that such deadly arts were merely another tool for maintaining the strength required to preserve peace.',
  stacks: 1,
  rarity: 'qitouched',
};
