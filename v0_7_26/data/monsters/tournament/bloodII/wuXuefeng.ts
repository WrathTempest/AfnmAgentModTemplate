import { genericMan6 } from '../../../characters/generic/genericMan6';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillMap, healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { cleanseBlood } from '../../../techniques/blood/1/cleanseBlood';
import { hundredYearBlade } from '../../../items/artefacts/thousandYearBlade';
import { exsanguinate } from '../../../techniques/blood/2/exsanguinate';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';

export const wuXuefeng: EnemyEntity = {
  ...genericMan6,
  name: 'Wu Xuefeng',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [cleanseBlood, exsanguinate, exsanguinate, consumeCorruption],
    },
  ],
  stanceRotation: [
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
