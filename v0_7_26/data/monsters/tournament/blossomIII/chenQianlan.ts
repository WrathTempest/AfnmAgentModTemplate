import { genericMan3 } from '../../../characters/generic/genericMan3';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { razorRose } from '../../../techniques/blossom/1/razorRose';
import { skyfallBow } from '../../../items/artefacts/skyfallBow';
import { floweringSurge } from '../../../techniques/blossom/3/floweringSurge';
import { fragrantMultiplication } from '../../../techniques/blossom/2/fragrantMultiplication';
import { seedRazorRose } from '../../../techniques/blossom/2/seedRazorRose';

export const chenQianlan: EnemyEntity = {
  ...genericMan3,
  name: 'Chen Qianlan',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [floweringSurge, razorRose, fragrantMultiplication, razorRose, seedRazorRose],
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
  artefacts: [skyfallBow],
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillPlusMap.qiCondensation,
    },
    {
      condition: '1',
      pill: ironskinPillPlusMap.qiCondensation,
    },
  ],
};
