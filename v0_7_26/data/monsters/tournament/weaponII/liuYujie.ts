import { genericWoman } from '../../../characters/generic/genericWoman';
import { EnemyEntity } from '../../../../types/entity';

import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { celestialTalon } from '../../../items/artefacts/celestialTalon';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { forgeDancingAxe } from '../../../techniques/weapon/2/forgeDancingAxe';
import { igniteFurnace } from '../../../techniques/weapon/2/igniteFurnace';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';
import { metalShardTalismanII } from '../../../items/talisman/metalShardTalisman';
import { createWeakpoint } from '../../../techniques/weapon/1/createWeakpoint';

export const luiYujie: EnemyEntity = {
  ...genericWoman,
  name: 'Liu Yujie',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'medium',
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
      techniques: [igniteFurnace, hammerAnvil, forgeDancingSword, forgeDancingAxe],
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
      pill: innerFuryPillPlusMap.meridianOpening,
    },
    {
      condition: '1',
      pill: regenPillPlusMap.meridianOpening,
    },
  ],
};
