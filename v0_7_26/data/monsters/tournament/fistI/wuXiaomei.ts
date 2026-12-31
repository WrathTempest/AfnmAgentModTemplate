import { genericWoman5 } from '../../../characters/generic/genericWoman5';
import { EnemyEntity } from '../../../../types/entity';

import { craneStance } from '../../../techniques/fist/1/craneStance';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { palmBlast } from '../../../techniques/fist/1/palmBlast';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';

export const wuXiaomei: EnemyEntity = {
  ...genericWoman5,
  name: 'Wu Xiaomei',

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
      techniques: [craneStance, palmBlast, palmBlast],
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
      condition: 'hp < 0.5 * maxhp',
      pill: regenPillPlusMap.bodyForging,
    },
  ],
};
