import { genericMan6 } from '../../../characters/generic/genericMan6';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillMap, healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';
import { skyfallBowPlus } from '../../../items/artefacts/skyfallBow';
import { exsanguinate } from '../../../techniques/blood/2/exsanguinate';
import { crimsonPerfection } from '../../../techniques/blood/3/crimsonPerfection';

export const wuXuefeng: EnemyEntity = {
  ...genericMan6,
  name: 'Wu Xuefeng',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [exsanguinate, exsanguinate, exsanguinate, consumeCorruption, crimsonPerfection],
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
  artefacts: [skyfallBowPlus],
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: healingPillPlusMap.qiCondensation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
  ],
};
