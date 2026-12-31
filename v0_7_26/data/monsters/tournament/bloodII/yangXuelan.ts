import { genericWoman3 } from '../../../characters/generic/genericWoman3';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillMap, healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { cleanseBlood } from '../../../techniques/blood/1/cleanseBlood';
import { hundredYearBlade } from '../../../items/artefacts/thousandYearBlade';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';
import { exsanguinate } from '../../../techniques/blood/2/exsanguinate';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';
import { bloodBolt } from '../../../techniques/blood/1/bloodBolt';

export const yangXuelan: EnemyEntity = {
  ...genericWoman3,
  name: 'Yang Xuelan',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'purge',
      techniques: [exsanguinate, cleanseBlood, consumeCorruption, consumeCorruption],
    },
    {
      name: 'attack',
      techniques: [exsanguinate, exsanguinate, arterialEjection, bloodBolt],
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
  artefacts: [hundredYearBlade],
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: healingPillPlusMap.meridianOpening,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillMap.meridianOpening,
    },
  ],
};
