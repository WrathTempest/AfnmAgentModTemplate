import { genericWoman } from '../../../characters/generic/genericWoman';
import { EnemyEntity } from '../../../../types/entity';

import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { soothingMist } from '../../../techniques/cloud/1/soothingMist';
import { lightningStrike } from '../../../techniques/cloud/1/lightningStrike';

export const luiYujie: EnemyEntity = {
  ...genericWoman,
  name: 'Liu Yujie',

  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'blast',
      techniques: [gatherClouds, soothingMist, lightningStrike],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'blast',
    },
  ],
  rotationOverrides: [],
  drops: [],
  artefacts: [bladeOfFirstMountain],
  pills: [
    {
      condition: '1',
      pill: innerFuryPillPlusMap.bodyForging,
    },
  ],
};
