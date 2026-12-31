import { genericWoman8 } from '../../../characters/generic/genericWoman8';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { forgeDancingAxe } from '../../../techniques/weapon/2/forgeDancingAxe';
import { igniteFurnace } from '../../../techniques/weapon/2/igniteFurnace';
import { armourUp } from '../../../techniques/weapon/2/armourUp';
import { forgeFleetingShield } from '../../../techniques/weapon/1/forgeFleetingShield';
import { forgeDancingSpear } from '../../../techniques/weapon/3/forgeDancingSpear';
import { fracturingHammer } from '../../../techniques/weapon/3/fracturingHammer';
import { forgeBerserkDrone } from '../../../techniques/weapon/3/forgeBerserkDrone';
import { metalShardTalismanV } from '../../../items/talisman/metalShardTalisman';
import { shatterstrikePlus } from '../../../items/artefacts/shatterstrike';
import { replicateMaterials } from '../../../techniques/weapon/3/replicateMaterials';
import { forgeUnstableGuardian } from '../../../techniques/weapon/4/forgeUnstableGuardian';
import { createWeakpoint } from '../../../techniques/weapon/1/createWeakpoint';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';

export const liYanhua: EnemyEntity = {
  ...genericWoman8,
  name: 'Li Yanhua',

  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        forgeBerserkDrone,
        replicateMaterials,
        forgeFleetingShield,
        hammerAnvil,
        createWeakpoint,
        armourUp,
        fracturingHammer,
      ],
    },
    {
      name: 'setup',
      techniques: [
        igniteFurnace,
        replicateMaterials,
        forgeDancingSword,
        forgeDancingSpear,
        forgeDancingAxe,
        forgeUnstableGuardian,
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
  artefacts: [shatterstrikePlus],
  talismans: [metalShardTalismanV],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.pillarCreation,
    },
    {
      condition: '1',
      pill: regenPillPlusMap.pillarCreation,
    },
  ],
};
