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
import { forgeUnstableAutomaton } from '../../../techniques/weapon/2/forgeUnstableAutomaton';
import { forgeBerserkDrone } from '../../../techniques/weapon/3/forgeBerserkDrone';
import { metalShardTalismanIV } from '../../../items/talisman/metalShardTalisman';
import { attunedPuppetWeapon } from '../../../items/artefacts/attunedPuppet';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';

export const liYanhua: EnemyEntity = {
  ...genericWoman8,
  name: 'Li Yanhua',

  imageScale: 1,
  realm: 'coreFormation',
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
        hammerAnvil,
        forgeFleetingShield,
        hammerAnvil,
        armourUp,
        fracturingHammer,
      ],
    },
    {
      name: 'setup',
      techniques: [
        igniteFurnace,
        forgeUnstableAutomaton,
        forgeDancingSword,
        forgeDancingSpear,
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
  artefacts: [attunedPuppetWeapon],
  talismans: [metalShardTalismanIV],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.coreFormation,
    },
    {
      condition: '1',
      pill: regenPillPlusMap.coreFormation,
    },
  ],
};
