import { genericWoman5 } from '../../../characters/generic/genericWoman5';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { bladeOfFirstMountainPlus } from '../../../items/artefacts/bladeOfFirstMountain';
import { bloodBolt } from '../../../techniques/blood/1/bloodBolt';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';
import { clottedBarrier } from '../../../techniques/blood/1/clottedBarrier';
import { cleanseBlood } from '../../../techniques/blood/1/cleanseBlood';
import { exsanguinate } from '../../../techniques/blood/2/exsanguinate';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';

export const liXueyan: EnemyEntity = {
  ...genericWoman5,
  name: 'Li Xueyan',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [clottedBarrier, exsanguinate, cleanseBlood, arterialEjection],
    },
    {
      name: 'attack2',
      techniques: [exsanguinate, exsanguinate, bloodBolt, consumeCorruption],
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
  artefacts: [bladeOfFirstMountainPlus],
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillPlusMap.meridianOpening,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillMap.meridianOpening,
    },
  ],
};
