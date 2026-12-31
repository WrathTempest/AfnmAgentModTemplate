import { genericMan8 } from '../../../characters/generic/genericMan8';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { forgeDancingDagger } from '../../../techniques/weapon/2/forgeDancingDagger';
import { forgeFleetingShield } from '../../../techniques/weapon/1/forgeFleetingShield';
import { hammerFoe } from '../../../techniques/weapon/1/hammerFoe';
import { spinGrinder } from '../../../techniques/weapon/2/spinGrinder';
import { fracturingHammer } from '../../../techniques/weapon/3/fracturingHammer';
import { endlessShattering } from '../../../techniques/weapon/3/endlessShattering';
import { yichanVoulgePlus } from '../../../items/artefacts/yichanVoulge';
import { replicateMaterials } from '../../../techniques/weapon/3/replicateMaterials';
import { createWeakpoint } from '../../../techniques/weapon/1/createWeakpoint';
import { forgeDancingChainWhip } from '../../../techniques/weapon/5/forgeDancingChainWhip';
import { efficientRepurposing } from '../../../techniques/weapon/4/efficientRepurposing';
import { metalShardTalismanV } from '../../../items/talisman/metalShardTalisman';

export const linTianzing: EnemyEntity = {
  ...genericMan8,
  name: 'Lin Jinshu',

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
        hammerFoe,
        forgeFleetingShield,
        replicateMaterials,
        efficientRepurposing,
        forgeFleetingShield,
        fracturingHammer,
      ],
    },
    {
      name: 'setup',
      techniques: [
        spinGrinder,
        replicateMaterials,
        forgeDancingChainWhip,
        forgeDancingDagger,
        createWeakpoint,
        createWeakpoint,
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
  artefacts: [yichanVoulgePlus],
  talismans: [metalShardTalismanV],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: healingPillMap.pillarCreation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.pillarCreation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.pillarCreation,
    },
  ],
};
