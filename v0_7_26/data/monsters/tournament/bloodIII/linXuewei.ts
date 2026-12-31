import { genericWoman2 } from '../../../characters/generic/genericWoman2';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillMap, healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';
import { skyfallBow } from '../../../items/artefacts/skyfallBow';
import { surgingCorruption } from '../../../techniques/blood/3/surgingCorruption';
import { exsanguinate } from '../../../techniques/blood/2/exsanguinate';
import { cleanseBlood } from '../../../techniques/blood/1/cleanseBlood';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';
import { bloodBolt } from '../../../techniques/blood/1/bloodBolt';

export const linXuewei: EnemyEntity = {
  ...genericWoman2,
  name: 'Lin Xuewei',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'heal',
      techniques: [
        surgingCorruption,
        cleanseBlood,
        arterialEjection,
        arterialEjection,
        consumeCorruption,
      ],
    },
    {
      name: 'attack',
      techniques: [exsanguinate, exsanguinate, arterialEjection, bloodBolt, bloodBolt],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'heal',
    },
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
      pill: healingPillPlusMap.qiCondensation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
  ],
};
