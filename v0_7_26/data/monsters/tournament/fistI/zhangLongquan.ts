import { genericMan4 } from '../../../characters/generic/genericMan4';
import { EnemyEntity } from '../../../../types/entity';

import { craneStance } from '../../../techniques/fist/1/craneStance';
import { visualiseSuccess } from '../../../techniques/fist/1/visualiseSuccess';
import { meteorKick } from '../../../techniques/fist/1/meteorKick';
import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';

export const zhangLongquan: EnemyEntity = {
  ...genericMan4,
  name: 'Zhang Longquan',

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
      techniques: [craneStance, craneStance, meteorKick],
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
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.bodyForging,
    },
  ],
};
