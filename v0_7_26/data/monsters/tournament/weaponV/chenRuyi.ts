import { genericMan2 } from '../../../characters/generic/genericMan2';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { forgeFleetingShield } from '../../../techniques/weapon/1/forgeFleetingShield';
import { forgeUnstableAutomaton } from '../../../techniques/weapon/2/forgeUnstableAutomaton';
import { spinGrinder } from '../../../techniques/weapon/2/spinGrinder';
import { endlessShattering } from '../../../techniques/weapon/3/endlessShattering';
import { forgeDancingDagger } from '../../../techniques/weapon/2/forgeDancingDagger';
import { metalShardTalismanV } from '../../../items/talisman/metalShardTalisman';
import { shatterstrikePlus } from '../../../items/artefacts/shatterstrike';
import { replicateMaterials } from '../../../techniques/weapon/3/replicateMaterials';
import { unleashArsenal } from '../../../techniques/weapon/3/unleashArsenal';
import { forgeDancingSpear } from '../../../techniques/weapon/3/forgeDancingSpear';
import { createWeakpoint } from '../../../techniques/weapon/1/createWeakpoint';

export const chenRuyi: EnemyEntity = {
  ...genericMan2,
  name: 'Chen Ruyi',

  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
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
        forgeDancingSpear,
        createWeakpoint,
        forgeFleetingShield,
        unleashArsenal,
      ],
    },
    {
      name: 'setup',
      techniques: [
        endlessShattering,
        forgeUnstableAutomaton,
        spinGrinder,
        replicateMaterials,
        forgeDancingDagger,
        forgeDancingSword,
        unleashArsenal,
      ],
    },
  ],
  talismans: [metalShardTalismanV],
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
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: regenPillMap.pillarCreation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.pillarCreation,
    },
    {
      condition: 'hp < 0.4 * maxhp',
      pill: regenPillMap.pillarCreation,
    },
  ],
};
