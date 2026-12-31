import { genericMan3 } from '../../../characters/generic/genericMan3';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';
import { clottedBarrier } from '../../../techniques/blood/1/clottedBarrier';
import { cleanseBlood } from '../../../techniques/blood/1/cleanseBlood';

export const chenXuejian: EnemyEntity = {
  ...genericMan3,
  name: 'Chen Xuejian',

  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'medium',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'block',
      techniques: [clottedBarrier, arterialEjection, consumeCorruption],
    },
    {
      name: 'attack',
      techniques: [cleanseBlood, arterialEjection, arterialEjection],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'block',
    },
    {
      kind: 'single',
      stance: 'attack',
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
