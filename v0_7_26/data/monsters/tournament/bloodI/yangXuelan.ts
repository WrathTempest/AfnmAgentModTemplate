import { genericWoman3 } from '../../../characters/generic/genericWoman3';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';
import { congeal } from '../../../techniques/blood/1/congeal';

export const yangXuelan: EnemyEntity = {
  ...genericWoman3,
  name: 'Yang Xuelan',

  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'medium',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'heal',
      techniques: [arterialEjection, congeal, consumeCorruption],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'heal',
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
