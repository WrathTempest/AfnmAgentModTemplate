import { genericMan8 } from '../../../characters/generic/genericMan8';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { createWeakpoint } from '../../../techniques/weapon/1/createWeakpoint';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';
import { hammerFoe } from '../../../techniques/weapon/1/hammerFoe';
import { metalShardTalismanI } from '../../../items/talisman/metalShardTalisman';

export const linTianzing: EnemyEntity = {
  ...genericMan8,
  name: 'Lin Jinshu',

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
      techniques: [hammerFoe, hammerAnvil, createWeakpoint],
    },
    {
      name: 'setup',
      techniques: [forgeDancingSword, hammerAnvil, hammerAnvil],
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
  talismans: [metalShardTalismanI],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: healingPillMap.bodyForging,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.bodyForging,
    },
  ],
};
