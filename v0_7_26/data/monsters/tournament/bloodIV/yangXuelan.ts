import { genericWoman3 } from '../../../characters/generic/genericWoman3';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { bloodBolt } from '../../../techniques/blood/1/bloodBolt';
import { exsanguinate } from '../../../techniques/blood/2/exsanguinate';
import { yichanChakrams } from '../../../items/artefacts/yichanChakrams';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';

export const yangXuelan: EnemyEntity = {
  ...genericWoman3,
  name: 'Yang Xuelan',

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
        exsanguinate,
        exsanguinate,
        arterialEjection,
        arterialEjection,
        bloodBolt,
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
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.coreFormation,
    },
  ],
};
