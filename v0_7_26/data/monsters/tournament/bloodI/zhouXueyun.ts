import { genericWoman4 } from '../../../characters/generic/genericWoman4';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';
import { bloodBolt } from '../../../techniques/blood/1/bloodBolt';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';

export const zhouXueyun: EnemyEntity = {
  ...genericWoman4,
  name: 'Zhou Xueyun',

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
      techniques: [arterialEjection, arterialEjection, bloodBolt],
    },
    {
      name: 'attack2',
      techniques: [arterialEjection, arterialEjection, consumeCorruption],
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
