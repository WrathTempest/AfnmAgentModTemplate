import { genericMan3 } from '../../../characters/generic/genericMan3';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { floweringSurge } from '../../../techniques/blossom/3/floweringSurge';
import { fragrantMultiplication } from '../../../techniques/blossom/2/fragrantMultiplication';
import { scatterBlossoms } from '../../../techniques/blossom/1/scatterBlossoms';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { bloomSeed } from '../../../techniques/blossom/4/bloomSeed';
import { razorRose } from '../../../techniques/blossom/1/razorRose';

export const chenQianlan: EnemyEntity = {
  ...genericMan3,
  name: 'Chen Qianlan',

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
        fragrantMultiplication,
        razorRose,
        razorRose,
        bloomSeed,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [],
  artefacts: [nineMountainHammerPlus],
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillPlusMap.coreFormation,
    },
    {
      condition: '1',
      pill: ironskinPillPlusMap.coreFormation,
    },
  ],
};
