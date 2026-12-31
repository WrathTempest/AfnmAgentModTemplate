import { genericMan4 } from '../../../characters/generic/genericMan4';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { exsanguinate } from '../../../techniques/blood/2/exsanguinate';
import { versatileBlood } from '../../../techniques/blood/2/versatileBlood';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';

export const liuKuangming: EnemyEntity = {
  ...genericMan4,
  name: 'Liu Kuangming',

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
        arterialEjection,
        exsanguinate,
        versatileBlood,
        arterialEjection,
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
  artefacts: [nineMountainHammerPlus],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.coreFormation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillMap.coreFormation,
    },
  ],
};
