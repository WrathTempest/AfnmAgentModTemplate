import { genericWoman5 } from '../../../characters/generic/genericWoman5';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { bloodBolt } from '../../../techniques/blood/1/bloodBolt';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';
import { clottedBarrier } from '../../../techniques/blood/1/clottedBarrier';
import { cleanseBlood } from '../../../techniques/blood/1/cleanseBlood';

export const liXueyan: EnemyEntity = {
  ...genericWoman5,
  name: 'Li Xueyan',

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
      techniques: [cleanseBlood, clottedBarrier, arterialEjection],
    },
    {
      name: 'attack2',
      techniques: [arterialEjection, bloodBolt, bloodBolt],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
    {
      kind: 'single',
      stance: 'attack2',
    },
  ],
  rotationOverrides: [],
  drops: [],
  artefacts: [bladeOfFirstMountain],
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillPlusMap.bodyForging,
    },
  ],
};
