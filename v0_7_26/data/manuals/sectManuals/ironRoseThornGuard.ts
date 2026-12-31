import { ManualItem } from '../../../types';
import { undyingThorns } from '../../techniques/blossom/manual/5/undyingThorns';
import { floweringSurge } from '../../techniques/blossom/3/floweringSurge';
import { sustainedPlantation } from '../../techniques/blossom/3/sustainedPlantation';
import { fungalParasite } from '../../techniques/blossom/3/fungalParasite';
import { razorRose } from '../../techniques/blossom/1/razorRose';
import { serratedTransmutation } from '../../techniques/blossom/4/serratedTransmutation';
import { hardyResurgence } from '../../techniques/blossom/3/hardyResurgence';
import { ironRose } from '../../techniques/blossom/1/ironRose';
import { witheringRose } from '../../techniques/blossom/5/witheringRose';
import { thornShot } from '../../techniques/blossom/1/thornShot';
import { seedFragrantRose } from '../../techniques/blossom/2/seedFragrantRose';

export const ironRoseThornGuardManual: ManualItem = {
  name: 'Iron Rose Thorn Guard',
  icon: undyingThorns.icon,
  realm: 'pillarCreation',
  kind: 'manual',
  highlightTechnique: undyingThorns.name,
  style: {
    name: 'Iron Rose Thorn Guard',
    stances: [
      {
        name: 'Lay the Hedge',
        stance: [
          floweringSurge.name,
          sustainedPlantation.name,
          fungalParasite.name,
          razorRose.name,
          serratedTransmutation.name,
          undyingThorns.name,
          hardyResurgence.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Weave the Canes',
        stance: [
          floweringSurge.name,
          ironRose.name,
          witheringRose.name,
          thornShot.name,
          seedFragrantRose.name,
          undyingThorns.name,
          hardyResurgence.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Close the Hedge',
        stance: [
          floweringSurge.name,
          witheringRose.name,
          thornShot.name,
          thornShot.name,
          seedFragrantRose.name,
          undyingThorns.name,
          hardyResurgence.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
  },
  description:
    'This manual details the profound methods of floral infusion, techniques refined through bitter experience and countless failed attempts. The original approach attempted to infuse every blossom simultaneously, but such delicacy and precision proved impractical when time pressed and enemies drew near. After prolonged study, practitioners discovered they could target specific blossoms instead, a breakthrough that drastically improved infusion speed and allowed chosen blooms to maintain their vitality by force rather than natural cycling. The method remains controversial among traditional cultivators who question whether it strays from the natural dao of the cycle of rot and rebirth, yet its potency in battle speaks for itself.',
  stacks: 1,
  rarity: 'qitouched',
};
