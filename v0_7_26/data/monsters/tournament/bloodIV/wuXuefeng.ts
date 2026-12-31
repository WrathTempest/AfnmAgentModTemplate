import { genericMan6 } from '../../../characters/generic/genericMan6';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillMap, healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';
import { exsanguinate } from '../../../techniques/blood/2/exsanguinate';
import { yichanChakrams } from '../../../items/artefacts/yichanChakrams';
import { surgingCorruption } from '../../../techniques/blood/3/surgingCorruption';

export const wuXuefeng: EnemyEntity = {
  ...genericMan6,
  name: 'Wu Xuefeng',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        surgingCorruption,
        exsanguinate,
        exsanguinate,
        exsanguinate,
        consumeCorruption,
        consumeCorruption,
      ],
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
  artefacts: [yichanChakrams],
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: healingPillPlusMap.coreFormation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillMap.coreFormation,
    },
  ],
};
