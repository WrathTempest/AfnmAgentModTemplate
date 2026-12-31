import { genericWoman2 } from '../../../characters/generic/genericWoman2';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { bloodBolt } from '../../../techniques/blood/1/bloodBolt';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';

export const linXuewei: EnemyEntity = {
  ...genericWoman2,
  name: 'Lin Xuewei',

  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [arterialEjection, bloodBolt, bloodBolt],
    },
    {
      name: 'cleanse',
      techniques: [arterialEjection, consumeCorruption, consumeCorruption],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
    {
      kind: 'single',
      stance: 'attack',
    },
    {
      kind: 'single',
      stance: 'attack',
    },
    {
      kind: 'single',
      stance: 'cleanse',
    },
  ],
  rotationOverrides: [],
  drops: [],
  artefacts: [bladeOfFirstMountain],
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: healingPillPlusMap.bodyForging,
    },
  ],
};
