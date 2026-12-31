import { genericWoman6 } from '../../../characters/generic/genericWoman6';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { forgeFleetingShield } from '../../../techniques/weapon/1/forgeFleetingShield';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';
import { forgeDancingDagger } from '../../../techniques/weapon/2/forgeDancingDagger';
import { spinGrinder } from '../../../techniques/weapon/2/spinGrinder';
import { endlessShattering } from '../../../techniques/weapon/3/endlessShattering';
import { fracturingHammer } from '../../../techniques/weapon/3/fracturingHammer';
import { forgeUnstableGuardian } from '../../../techniques/weapon/4/forgeUnstableGuardian';
import { metalShardTalismanV } from '../../../items/talisman/metalShardTalisman';
import { replicateMaterials } from '../../../techniques/weapon/3/replicateMaterials';
import { createWeakpoint } from '../../../techniques/weapon/1/createWeakpoint';
import { efficientRepurposing } from '../../../techniques/weapon/4/efficientRepurposing';
import { shatterstrikePlus } from '../../../items/artefacts/shatterstrike';

export const linXiaolan: EnemyEntity = {
  ...genericWoman6,
  name: 'Lin Xiaolan',

  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        endlessShattering,
        forgeFleetingShield,
        replicateMaterials,
        hammerAnvil,
        hammerAnvil,
        createWeakpoint,
        fracturingHammer,
      ],
    },
    {
      name: 'setup',
      techniques: [
        spinGrinder,
        replicateMaterials,
        createWeakpoint,
        forgeDancingSword,
        forgeDancingDagger,
        forgeUnstableGuardian,
        efficientRepurposing,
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
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.pillarCreation,
    },
    {
      condition: '1',
      pill: ironskinPillPlusMap.pillarCreation,
    },
  ],
};
