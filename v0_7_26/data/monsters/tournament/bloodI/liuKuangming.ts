import { genericMan4 } from '../../../characters/generic/genericMan4';
import { EnemyEntity } from '../../../../types/entity';

import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';

export const liuKuangming: EnemyEntity = {
  ...genericMan4,
  name: 'Liu Kuangming',

  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [arterialEjection, arterialEjection, consumeCorruption],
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
  artefacts: [bladeOfFirstMountain],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.bodyForging,
    },
  ],
};
