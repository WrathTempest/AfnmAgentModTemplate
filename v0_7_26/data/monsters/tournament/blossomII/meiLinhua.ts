import { genericWoman2 } from '../../../characters/generic/genericWoman2';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { bladeOfFirstMountainPlus } from '../../../items/artefacts/bladeOfFirstMountain';
import { ironRose } from '../../../techniques/blossom/1/ironRose';
import { razorRose } from '../../../techniques/blossom/1/razorRose';
import { petalCascade } from '../../../techniques/blossom/1/petalCascade';
import { seedRazorRose } from '../../../techniques/blossom/2/seedRazorRose';
import { seedFragrantRose } from '../../../techniques/blossom/2/seedFragrantRose';
import { seedIronRose } from '../../../techniques/blossom/2/seedIronRose';
import { fragrantMultiplication } from '../../../techniques/blossom/2/fragrantMultiplication';

export const meiLingua: EnemyEntity = {
  ...genericWoman2,
  name: 'Mei Linhua',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'block',
      techniques: [ironRose, seedIronRose, seedFragrantRose, seedRazorRose],
    },
    {
      name: 'attack',
      techniques: [razorRose, razorRose, razorRose, seedFragrantRose],
    },
    {
      name: 'unleash',
      techniques: [razorRose, razorRose, fragrantMultiplication, petalCascade],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'block',
    },
    {
      kind: 'single',
      stance: 'attack',
    },
    {
      kind: 'single',
      stance: 'unleash',
    },
  ],
  rotationOverrides: [],
  drops: [],
  artefacts: [bladeOfFirstMountainPlus],
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillPlusMap.meridianOpening,
    },
    {
      condition: 'hp < 0.4 * maxhp',
      pill: healingPillMap.meridianOpening,
    },
  ],
};
