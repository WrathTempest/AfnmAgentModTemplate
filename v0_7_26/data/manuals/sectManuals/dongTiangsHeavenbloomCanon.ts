import { ManualItem } from '../../../types';
import { plantHeavenbloom } from '../../techniques/blossom/manual/6/plantHeavenbloom';
import { floweringSurge } from '../../techniques/blossom/3/floweringSurge';
import { ironRose } from '../../techniques/blossom/1/ironRose';
import { radiantRose } from '../../techniques/blossom/2/radiantRose';
import { sustainedPlantation } from '../../techniques/blossom/3/sustainedPlantation';
import { infuseFlora } from '../../techniques/blossom/4/infuseFlora';
import { fragrantMultiplication } from '../../techniques/blossom/2/fragrantMultiplication';
import { seedRampantRose } from '../../techniques/blossom/6/seedRampantRose';
import { hardyResurgence } from '../../techniques/blossom/3/hardyResurgence';
import { seedIronRose } from '../../techniques/blossom/2/seedIronRose';
import { verdantSurge } from '../../techniques/blossom/6/verdantSurge';
import { seedRazorRose } from '../../techniques/blossom/2/seedRazorRose';
import { symbioticGrowth } from '../../techniques/blossom/3/symbioticGrowth';
import { seedFragrantRose } from '../../techniques/blossom/2/seedFragrantRose';
import { crosspollination } from '../../techniques/blossom/5/crosspollination';
import { viciousBloom } from '../../techniques/blossom/5/viciousBloom';

export const dongTiangsHeavenbloomCanonManual: ManualItem = {
  name: "Dong Tiang's Heavenbloom Canon",
  icon: plantHeavenbloom.icon,
  realm: 'lifeFlourishing',
  kind: 'manual',
  highlightTechnique: plantHeavenbloom.name,
  style: {
    name: "Dong Tiang's Heavenbloom Canon",
    stances: [
      {
        name: 'Mark the Beds',
        stance: [
          floweringSurge.name,
          ironRose.name,
          radiantRose.name,
          ironRose.name,
          sustainedPlantation.name,
          infuseFlora.name,
          ironRose.name,
          fragrantMultiplication.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Train the First Canes',
        stance: [
          floweringSurge.name,
          ironRose.name,
          infuseFlora.name,
          ironRose.name,
          radiantRose.name,
          fragrantMultiplication.name,
          seedRampantRose.name,
          hardyResurgence.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Sow the Iron Rose',
        stance: [
          fragrantMultiplication.name,
          seedRampantRose.name,
          seedRampantRose.name,
          seedRampantRose.name,
          seedIronRose.name,
          verdantSurge.name,
          infuseFlora.name,
          ironRose.name,
        ],
        stanceRule: { kind: 'opener', position: 2 },
      },
      {
        name: 'Edge the Bed with Thorns',
        stance: [
          fragrantMultiplication.name,
          sustainedPlantation.name,
          seedRampantRose.name,
          seedRampantRose.name,
          seedRazorRose.name,
          verdantSurge.name,
          radiantRose.name,
          hardyResurgence.name,
        ],
        stanceRule: { kind: 'opener', position: 3 },
      },
      {
        name: 'Join the Roots',
        stance: [
          symbioticGrowth.name,
          fragrantMultiplication.name,
          seedRampantRose.name,
          seedRampantRose.name,
          seedRampantRose.name,
          seedFragrantRose.name,
          verdantSurge.name,
          hardyResurgence.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Cross the Blossoms',
        stance: [
          symbioticGrowth.name,
          fragrantMultiplication.name,
          seedRampantRose.name,
          seedRampantRose.name,
          seedRampantRose.name,
          crosspollination.name,
          viciousBloom.name,
          hardyResurgence.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Fill the Gaps',
        stance: [
          symbioticGrowth.name,
          sustainedPlantation.name,
          fragrantMultiplication.name,
          seedRampantRose.name,
          seedRampantRose.name,
          seedFragrantRose.name,
          viciousBloom.name,
          hardyResurgence.name,
        ],
        stanceRule: { kind: 'rotation', position: 2 },
      },
      {
        name: 'Bring the Garden to Flower',
        stance: [
          symbioticGrowth.name,
          sustainedPlantation.name,
          fragrantMultiplication.name,
          seedRampantRose.name,
          seedRampantRose.name,
          seedRampantRose.name,
          plantHeavenbloom.name,
          hardyResurgence.name,
        ],
        stanceRule: {
          kind: 'conditional',
          blocks: [
            {
              conditions: [
                { condition: 'Growing Heavenbloom', check: '<', value: 1 },
                { condition: 'Razor Blossom', check: '>=', value: 45 },
                { condition: 'Heavenbloom', check: '<', value: 1 },
              ],
            },
          ],
          rootOperator: 'OR',
          maxCount: 3,
        },
      },
    ],
  },
  description:
    "Progenitor Dong Tiang is said to have called the garden described here his proudest work, the moment where he truly realised the qi techniques he'd uncovered were more than just a fleeting fancy. It was the development of the Heavenbloom that finally brought him to the point of standing against the demonic sects, and started his campaign that eventually left the continent soaked in blood.",
  stacks: 1,
  rarity: 'qitouched',
};
