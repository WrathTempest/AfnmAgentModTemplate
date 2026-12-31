import { genericMan8 } from '../../../characters/generic/genericMan8';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { celestialTalon } from '../../../items/artefacts/celestialTalon';
import { forgeDancingDagger } from '../../../techniques/weapon/2/forgeDancingDagger';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { forgeFleetingShield } from '../../../techniques/weapon/1/forgeFleetingShield';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';
import { metalShardTalismanII } from '../../../items/talisman/metalShardTalisman';

export const linTianzing: EnemyEntity = {
  ...genericMan8,
  name: 'Lin Jinshu',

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
      techniques: [forgeFleetingShield, hammerAnvil, hammerAnvil, hammerAnvil],
    },
    {
      name: 'setup',
      techniques: [hammerAnvil, forgeDancingSword, forgeDancingDagger, hammerAnvil],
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
      condition: 'hp < 0.6 * maxhp',
      pill: healingPillMap.meridianOpening,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.meridianOpening,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.meridianOpening,
    },
  ],
};
