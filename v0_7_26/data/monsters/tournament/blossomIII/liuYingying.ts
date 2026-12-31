import { genericMan5 } from '../../../characters/generic/genericMan5';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { thornShot } from '../../../techniques/blossom/1/thornShot';
import { seedRazorRose } from '../../../techniques/blossom/2/seedRazorRose';
import { yichanCenser } from '../../../items/artefacts/yichanCenser';
import { floweringSurge } from '../../../techniques/blossom/3/floweringSurge';

export const liuYinying: EnemyEntity = {
  ...genericMan5,
  name: 'Liu Yinying',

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
      techniques: [floweringSurge, seedRazorRose, thornShot, thornShot, thornShot],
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
      condition: '1',
      pill: ironskinPillPlusMap.qiCondensation,
    },
  ],
};
