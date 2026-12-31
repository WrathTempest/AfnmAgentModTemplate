import { genericWoman4 } from '../../../characters/generic/genericWoman4';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { cleanseBlood } from '../../../techniques/blood/1/cleanseBlood';
import { nineMountainHammer } from '../../../items/artefacts/nineMountainHammer';
import { exsanguinate } from '../../../techniques/blood/2/exsanguinate';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';

export const zhouXueyun: EnemyEntity = {
  ...genericWoman4,
  name: 'Zhou Xueyun',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack2',
      techniques: [cleanseBlood, exsanguinate, exsanguinate, arterialEjection, consumeCorruption],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack2',
    },
  ],
  rotationOverrides: [],
  drops: [],
  artefacts: [nineMountainHammer],
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillPlusMap.qiCondensation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
  ],
};
