import { genericMan } from '../../../characters/generic/genericMan';
import { EnemyEntity } from '../../../../types/entity';

import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { hundredYearBlade } from '../../../items/artefacts/thousandYearBlade';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { forgeDancingDagger } from '../../../techniques/weapon/2/forgeDancingDagger';
import { forgeDancingAxe } from '../../../techniques/weapon/2/forgeDancingAxe';
import { metalShardTalismanII } from '../../../items/talisman/metalShardTalisman';
import { igniteFurnace } from '../../../techniques/weapon/2/igniteFurnace';
import { createWeakpoint } from '../../../techniques/weapon/1/createWeakpoint';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';

export const liuMingjie: EnemyEntity = {
  ...genericMan,
  name: 'Liu Mingjie',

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
      techniques: [hammerAnvil, hammerAnvil, hammerAnvil, createWeakpoint],
    },
    {
      name: 'setup',
      techniques: [igniteFurnace, forgeDancingDagger, forgeDancingSword, forgeDancingAxe],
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
  talismans: [metalShardTalismanII, metalShardTalismanII],
  pills: [
    {
      condition: '1',
      pill: innerFuryPillPlusMap.meridianOpening,
    },
    {
      condition: '1',
      pill: ironskinPillPlusMap.meridianOpening,
    },
  ],
};
