import { genericMan8 } from '../../../characters/generic/genericMan8';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { seedRazorRose } from '../../../techniques/blossom/2/seedRazorRose';
import { yichanCenser } from '../../../items/artefacts/yichanCenser';
import { floweringSurge } from '../../../techniques/blossom/3/floweringSurge';
import { seedIronRose } from '../../../techniques/blossom/2/seedIronRose';

export const zhouChunhua: EnemyEntity = {
  ...genericMan8,
  name: 'Zhou Chunhua',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        floweringSurge,
        seedRazorRose,
        seedRazorRose,
        seedIronRose,
        seedIronRose,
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
  artefacts: [yichanCenser],
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillPlusMap.qiCondensation,
    },
    {
      condition: 'hp < 0.4 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
  ],
};
