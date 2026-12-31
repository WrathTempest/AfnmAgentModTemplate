import { genericMan6 } from '../../../characters/generic/genericMan6';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';
import { cleanseBlood } from '../../../techniques/blood/1/cleanseBlood';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';
import { bloodBolt } from '../../../techniques/blood/1/bloodBolt';

export const wuXuefeng: EnemyEntity = {
  ...genericMan6,
  name: 'Wu Xuefeng',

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
      techniques: [arterialEjection, arterialEjection, cleanseBlood],
    },
    {
      name: 'attack2',
      techniques: [arterialEjection, arterialEjection, bloodBolt],
    },
    {
      name: 'cleanse',
      techniques: [arterialEjection, bloodBolt, consumeCorruption],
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
    {
      kind: 'single',
      stance: 'attack2',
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
