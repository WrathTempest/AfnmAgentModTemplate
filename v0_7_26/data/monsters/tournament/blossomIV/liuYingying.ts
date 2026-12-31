import { genericMan5 } from '../../../characters/generic/genericMan5';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { yichanChakrams } from '../../../items/artefacts/yichanChakrams';
import { toxicPetaledge } from '../../../techniques/blossom/3/toxicPetaledge';
import { floweringSurge } from '../../../techniques/blossom/3/floweringSurge';
import { razorRose } from '../../../techniques/blossom/1/razorRose';
import { toxicRose } from '../../../techniques/blossom/3/toxicRose';

export const liuYinying: EnemyEntity = {
  ...genericMan5,
  name: 'Liu Yinying',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [floweringSurge, toxicRose, toxicRose, razorRose, razorRose, toxicPetaledge],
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
  artefacts: [yichanChakrams],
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
