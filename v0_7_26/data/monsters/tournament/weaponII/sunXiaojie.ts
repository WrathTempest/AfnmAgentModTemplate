import { genericWoman4 } from '../../../characters/generic/genericWoman4';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { hundredYearBlade } from '../../../items/artefacts/thousandYearBlade';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { forgeFleetingShield } from '../../../techniques/weapon/1/forgeFleetingShield';
import { forgeDancingDagger } from '../../../techniques/weapon/2/forgeDancingDagger';
import { spinGrinder } from '../../../techniques/weapon/2/spinGrinder';
import { metalShardTalismanII } from '../../../items/talisman/metalShardTalisman';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';

export const sunXiaojie: EnemyEntity = {
  ...genericWoman4,
  name: 'Sun Xiaojie',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [hammerAnvil, forgeFleetingShield, hammerAnvil, hammerAnvil],
    },
    {
      name: 'setup',
      techniques: [spinGrinder, forgeDancingSword, forgeDancingDagger, hammerAnvil],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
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
  artefacts: [hundredYearBlade],
  talismans: [metalShardTalismanII],
  pills: [
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.meridianOpening,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.meridianOpening,
    },
  ],
};
