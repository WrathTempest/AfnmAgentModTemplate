import { genericWoman4 } from '../../../characters/generic/genericWoman4';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { forgeFleetingShield } from '../../../techniques/weapon/1/forgeFleetingShield';
import { endlessShattering } from '../../../techniques/weapon/3/endlessShattering';
import { fracturingHammer } from '../../../techniques/weapon/3/fracturingHammer';
import { forgeUnstableAutomaton } from '../../../techniques/weapon/2/forgeUnstableAutomaton';
import { metalShardTalismanV } from '../../../items/talisman/metalShardTalisman';
import { shatterstrikePlus } from '../../../items/artefacts/shatterstrike';
import { igniteFurnace } from '../../../techniques/weapon/2/igniteFurnace';
import { forgeUnstableGuardian } from '../../../techniques/weapon/4/forgeUnstableGuardian';
import { forgeUnstableRipper } from '../../../techniques/weapon/5/forgeUnstableRipper';
import { replicateMaterials } from '../../../techniques/weapon/3/replicateMaterials';
import { createWeakpoint } from '../../../techniques/weapon/1/createWeakpoint';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';

export const sunXiaojie: EnemyEntity = {
  ...genericWoman4,
  name: 'Sun Xiaojie',

  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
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
        createWeakpoint,
        hammerAnvil,
        forgeFleetingShield,
        fracturingHammer,
      ],
    },
    {
      name: 'setup',
      techniques: [
        endlessShattering,
        igniteFurnace,
        replicateMaterials,
        forgeUnstableAutomaton,
        forgeUnstableGuardian,
        forgeUnstableRipper,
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
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.pillarCreation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.pillarCreation,
    },
  ],
};
