import { genericMan } from '../../../characters/generic/genericMan';
import { EnemyEntity } from '../../../../types/entity';

import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { thunderClap } from '../../../techniques/cloud/1/thunderClap';
import { lightningStrike } from '../../../techniques/cloud/1/lightningStrike';

export const liuMingjie: EnemyEntity = {
  ...genericMan,
  name: 'Liu Gian',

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
      techniques: [gatherClouds, thunderClap, lightningStrike],
    },
    {
      name: 'setup',
      techniques: [gatherClouds, thunderClap, thunderClap],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'blast',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'setup',
      condition: '1',
    },
  ],
  drops: [],
  artefacts: [bladeOfFirstMountain],
  pills: [
    {
      condition: '1',
      pill: innerFuryPillPlusMap.bodyForging,
    },
  ],
};
