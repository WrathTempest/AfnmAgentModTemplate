import { genericWoman4 } from '../../../characters/generic/genericWoman4';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { ironRose } from '../../../techniques/blossom/1/ironRose';
import { razorRose } from '../../../techniques/blossom/1/razorRose';
import { petalCascade } from '../../../techniques/blossom/1/petalCascade';
import { flag } from '../../../../util/flag';
import { fragrantBlossom } from '../../../techniques/blossom/blossom';
import { scatterBlossoms } from '../../../techniques/blossom/1/scatterBlossoms';
import { fragrantMultiplication } from '../../../techniques/blossom/2/fragrantMultiplication';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { floweringSurge } from '../../../techniques/blossom/3/floweringSurge';

export const wiYuhua: EnemyEntity = {
  ...genericWoman4,
  name: 'Wi Yuhua',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        floweringSurge,
        scatterBlossoms,
        ironRose,
        razorRose,
        razorRose,
        fragrantMultiplication,
      ],
    },
    {
      name: 'unleash',
      techniques: [
        floweringSurge,
        razorRose,
        scatterBlossoms,
        scatterBlossoms,
        fragrantMultiplication,
        petalCascade,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(fragrantBlossom.name)} > 60`,
      stance: 'unleash',
      repeatable: true,
    },
  ],
  drops: [],
  artefacts: [nineMountainHammerPlus],
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillPlusMap.coreFormation,
    },
    {
      condition: 'hp < 0.4 * maxhp',
      pill: healingPillMap.coreFormation,
    },
  ],
};
