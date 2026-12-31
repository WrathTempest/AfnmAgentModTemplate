import { genericWoman3 } from '../../../characters/generic/genericWoman3';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillMap, healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';
import { cleanseBlood } from '../../../techniques/blood/1/cleanseBlood';
import { yichanCenser } from '../../../items/artefacts/yichanCenser';
import { exsanguinate } from '../../../techniques/blood/2/exsanguinate';
import { bloodBolt } from '../../../techniques/blood/1/bloodBolt';

export const yangXuelan: EnemyEntity = {
  ...genericWoman3,
  name: 'Yang Xuelan',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'purge',
      techniques: [exsanguinate, exsanguinate, consumeCorruption, consumeCorruption, bloodBolt],
    },
    {
      name: 'attack',
      techniques: [exsanguinate, exsanguinate, bloodBolt, bloodBolt, cleanseBlood],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'purge',
    },
    {
      kind: 'single',
      stance: 'attack',
    },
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
      pill: healingPillPlusMap.qiCondensation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
  ],
};
