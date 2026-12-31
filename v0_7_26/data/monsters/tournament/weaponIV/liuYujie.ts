import { genericWoman } from '../../../characters/generic/genericWoman';
import { EnemyEntity } from '../../../../types/entity';

import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { forgeDancingAxe } from '../../../techniques/weapon/2/forgeDancingAxe';
import { igniteFurnace } from '../../../techniques/weapon/2/igniteFurnace';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';
import { chenmaiBellPlus } from '../../../items/artefacts/chenmaiBell';
import { forgeDancingSpear } from '../../../techniques/weapon/3/forgeDancingSpear';
import { fracturingHammer } from '../../../techniques/weapon/3/fracturingHammer';
import { createWeakpoint } from '../../../techniques/weapon/1/createWeakpoint';
import { lingeringShardTalismanPlusIV } from '../../../items/talisman/metalShardTalisman';

export const luiYujie: EnemyEntity = {
  ...genericWoman,
  name: 'Liu Yujie',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'easy',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        createWeakpoint,
        createWeakpoint,
        hammerAnvil,
        hammerAnvil,
        hammerAnvil,
        fracturingHammer,
      ],
    },
    {
      name: 'setup',
      techniques: [
        igniteFurnace,
        forgeDancingSpear,
        hammerAnvil,
        hammerAnvil,
        forgeDancingAxe,
        fracturingHammer,
      ],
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
  artefacts: [chenmaiBellPlus],
  talismans: [lingeringShardTalismanPlusIV],
  pills: [
    {
      condition: '1',
      pill: innerFuryPillPlusMap.coreFormation,
    },
    {
      condition: '1',
      pill: regenPillPlusMap.coreFormation,
    },
  ],
};
