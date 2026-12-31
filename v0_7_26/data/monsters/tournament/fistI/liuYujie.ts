import { genericWoman } from '../../../characters/generic/genericWoman';
import { EnemyEntity } from '../../../../types/entity';

import { craneStance } from '../../../techniques/fist/1/craneStance';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { advancingFist } from '../../../techniques/fist/1/advancingFist';
import { meteorKick } from '../../../techniques/fist/1/meteorKick';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';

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
      name: 'seal',
      techniques: [sealMeridian, sealMeridian, craneStance],
    },
    {
      name: 'blast',
      techniques: [advancingFist, advancingFist, meteorKick],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'seal',
    },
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
