import { genericWoman6 } from '../../../characters/generic/genericWoman6';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { createWeakpoint } from '../../../techniques/weapon/1/createWeakpoint';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';
import { hammerFoe } from '../../../techniques/weapon/1/hammerFoe';

export const linXiaolan: EnemyEntity = {
  ...genericWoman6,
  name: 'Lin Xiaolan',

  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'blast',
      techniques: [createWeakpoint, createWeakpoint, createWeakpoint],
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
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.bodyForging,
    },
  ],
};
