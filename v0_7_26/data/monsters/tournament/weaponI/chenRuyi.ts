import { genericMan2 } from '../../../characters/generic/genericMan2';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';
import { armourUp } from '../../../techniques/weapon/2/armourUp';
import { createWeakpoint } from '../../../techniques/weapon/1/createWeakpoint';

export const chenRuyi: EnemyEntity = {
  ...genericMan2,
  name: 'Chen Ruyi',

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
      techniques: [armourUp, hammerAnvil, createWeakpoint],
    },
    {
      name: 'setup',
      techniques: [hammerAnvil, hammerAnvil, forgeDancingSword],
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
      condition: 'hp < 0.6 * maxhp',
      pill: regenPillMap.bodyForging,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.bodyForging,
    },
  ],
};
