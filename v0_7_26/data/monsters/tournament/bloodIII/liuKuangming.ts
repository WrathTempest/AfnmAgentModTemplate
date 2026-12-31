import { genericMan4 } from '../../../characters/generic/genericMan4';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { exsanguinate } from '../../../techniques/blood/2/exsanguinate';
import { skyfallBow } from '../../../items/artefacts/skyfallBow';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';

export const liuKuangming: EnemyEntity = {
  ...genericMan4,
  name: 'Liu Kuangming',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [exsanguinate, exsanguinate, exsanguinate, consumeCorruption, consumeCorruption],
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
  artefacts: [skyfallBow],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.qiCondensation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
  ],
};
