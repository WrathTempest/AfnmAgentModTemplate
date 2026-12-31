import { genericMan6 } from '../../../characters/generic/genericMan6';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { celestialTalon } from '../../../items/artefacts/celestialTalon';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { forgeDancingDagger } from '../../../techniques/weapon/2/forgeDancingDagger';
import { spinGrinder } from '../../../techniques/weapon/2/spinGrinder';
import { armourUp } from '../../../techniques/weapon/2/armourUp';
import { metalShardTalismanII } from '../../../items/talisman/metalShardTalisman';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';

export const wangFeiyun: EnemyEntity = {
  ...genericMan6,
  name: 'Wang Feiyun',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [hammerAnvil, armourUp, hammerAnvil, hammerAnvil],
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
  artefacts: [celestialTalon],
  talismans: [metalShardTalismanII],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.meridianOpening,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.meridianOpening,
    },
  ],
};
