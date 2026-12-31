import { genericMan6 } from '../../../characters/generic/genericMan6';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { forgeFleetingShield } from '../../../techniques/weapon/1/forgeFleetingShield';
import { forgeDancingDagger } from '../../../techniques/weapon/2/forgeDancingDagger';
import { spinGrinder } from '../../../techniques/weapon/2/spinGrinder';
import { endlessShattering } from '../../../techniques/weapon/3/endlessShattering';
import { fracturingHammer } from '../../../techniques/weapon/3/fracturingHammer';
import { forgeUnstableAutomaton } from '../../../techniques/weapon/2/forgeUnstableAutomaton';
import { metalShardTalismanV } from '../../../items/talisman/metalShardTalisman';
import { yichanVoulgePlus } from '../../../items/artefacts/yichanVoulge';
import { forgeDancingChainWhip } from '../../../techniques/weapon/5/forgeDancingChainWhip';
import { replicateMaterials } from '../../../techniques/weapon/3/replicateMaterials';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';

export const wangFeiyun: EnemyEntity = {
  ...genericMan6,
  name: 'Wang Feiyun',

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
        replicateMaterials,
        forgeFleetingShield,
        hammerAnvil,
        forgeFleetingShield,
        hammerAnvil,
        fracturingHammer,
      ],
    },
    {
      name: 'setup',
      techniques: [
        endlessShattering,
        spinGrinder,
        forgeUnstableAutomaton,
        forgeDancingSword,
        forgeDancingDagger,
        forgeDancingChainWhip,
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
      condition: '1',
      pill: ironskinPillPlusMap.pillarCreation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.pillarCreation,
    },
  ],
};
