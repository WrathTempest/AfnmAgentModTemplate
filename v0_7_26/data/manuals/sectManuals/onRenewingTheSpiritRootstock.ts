import { ManualItem } from '../../../types';
import { secondSpring } from '../../techniques/blossom/manual/4/secondSpring';
import { floweringSurge } from '../../techniques/blossom/3/floweringSurge';
import { seedRazorRose } from '../../techniques/blossom/2/seedRazorRose';
import { seedFragrantRose } from '../../techniques/blossom/2/seedFragrantRose';
import { infuseFlora } from '../../techniques/blossom/4/infuseFlora';
import { toxicPetaledge } from '../../techniques/blossom/3/toxicPetaledge';
import { bloomSeed } from '../../techniques/blossom/4/bloomSeed';
import { lifeFromDecay } from '../../techniques/blossom/1/lifeFromDecay';
import { plantCorpsebloom } from '../../techniques/blossom/4/plantCorpsebloom';

export const onRenewingTheSpiritRootstockManual: ManualItem = {
  name: 'On Renewing the Spirit Rootstock',
  icon: secondSpring.icon,
  realm: 'coreFormation',
  kind: 'manual',
  highlightTechnique: secondSpring.name,
  style: {
    name: 'On Renewing the Spirit Rootstock',
    stances: [
      {
        name: 'Prepare the Rootstock',
        stance: [
          floweringSurge.name,
          seedRazorRose.name,
          seedRazorRose.name,
          seedFragrantRose.name,
          infuseFlora.name,
          toxicPetaledge.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Tend the Crown',
        stance: [
          floweringSurge.name,
          seedRazorRose.name,
          seedRazorRose.name,
          bloomSeed.name,
          infuseFlora.name,
          toxicPetaledge.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Graft the Scion',
        stance: [
          floweringSurge.name,
          lifeFromDecay.name,
          seedRazorRose.name,
          plantCorpsebloom.name,
          infuseFlora.name,
          toxicPetaledge.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Cut Back the Buds',
        stance: [
          floweringSurge.name,
          seedFragrantRose.name,
          seedRazorRose.name,
          secondSpring.name,
          infuseFlora.name,
          toxicPetaledge.name,
        ],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    'Blossom affinity techniques possess an innate vitality. They flourish, divide, and propagate with minimal intervention when given proper guidance. This manual details the fundamental methods for establishing ideal conditions that enable such accelerated growth of spiritual vegetation. Such rampant flourishing was said to be the basis of the ancient empire of Dong Tiang, a foundation upon which it grew to choke the entire world.',
  stacks: 1,
  rarity: 'qitouched',
};
