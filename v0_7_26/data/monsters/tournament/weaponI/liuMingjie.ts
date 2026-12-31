import { genericMan } from '../../../characters/generic/genericMan';
import { EnemyEntity } from '../../../../types/entity';

import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { createWeakpoint } from '../../../techniques/weapon/1/createWeakpoint';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';
import { hammerFoe } from '../../../techniques/weapon/1/hammerFoe';

export const liuMingjie: EnemyEntity = {
  ...genericMan,
  name: 'Liu Mingjie',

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
      techniques: [createWeakpoint, hammerFoe, hammerFoe],
    },
    {
      name: 'setup',
      techniques: [hammerAnvil, hammerFoe, forgeDancingSword],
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
