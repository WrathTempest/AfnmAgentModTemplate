import { genericMan2 } from '../../../characters/generic/genericMan2';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { hundredYearBlade } from '../../../items/artefacts/thousandYearBlade';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { createWeakpoint } from '../../../techniques/weapon/1/createWeakpoint';
import { forgeFleetingShield } from '../../../techniques/weapon/1/forgeFleetingShield';
import { hammerFoe } from '../../../techniques/weapon/1/hammerFoe';
import { metalShardTalismanII } from '../../../items/talisman/metalShardTalisman';

export const chenRuyi: EnemyEntity = {
  ...genericMan2,
  name: 'Chen Ruyi',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [forgeFleetingShield, hammerFoe, hammerAnvil, hammerAnvil],
    },
    {
      name: 'setup',
      techniques: [createWeakpoint, createWeakpoint, forgeDancingSword, hammerAnvil],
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
      condition: 'hp < 0.6 * maxhp',
      pill: regenPillMap.meridianOpening,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.meridianOpening,
    },
    {
      condition: 'hp < 0.4 * maxhp',
      pill: regenPillMap.meridianOpening,
    },
  ],
};
