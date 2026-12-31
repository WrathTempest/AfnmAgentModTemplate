import { genericMan4 } from '../../../characters/generic/genericMan4';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { bladeOfFirstMountainPlus } from '../../../items/artefacts/bladeOfFirstMountain';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { exsanguinate } from '../../../techniques/blood/2/exsanguinate';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';

export const liuKuangming: EnemyEntity = {
  ...genericMan4,
  name: 'Liu Kuangming',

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
      techniques: [arterialEjection, exsanguinate, arterialEjection, consumeCorruption],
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
  artefacts: [bladeOfFirstMountainPlus],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.meridianOpening,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillMap.meridianOpening,
    },
  ],
};
