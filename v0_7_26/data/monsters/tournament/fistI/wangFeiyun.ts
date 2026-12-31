import { genericMan6 } from '../../../characters/generic/genericMan6';
import { EnemyEntity } from '../../../../types/entity';

import { craneStance } from '../../../techniques/fist/1/craneStance';
import { visualiseSuccess } from '../../../techniques/fist/1/visualiseSuccess';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { palmBlast } from '../../../techniques/fist/1/palmBlast';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';

export const wangFeiyun: EnemyEntity = {
  ...genericMan6,
  name: 'Wang Feiyun',

  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'focus',
      techniques: [craneStance, visualiseSuccess, visualiseSuccess],
    },
    {
      name: 'kick',
      techniques: [sealMeridian, craneStance, palmBlast],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'focus',
    },
    {
      kind: 'single',
      stance: 'kick',
    },
    {
      kind: 'single',
      stance: 'kick',
    },
    {
      kind: 'single',
      stance: 'kick',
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
