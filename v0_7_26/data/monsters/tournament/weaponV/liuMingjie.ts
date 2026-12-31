import { genericMan } from '../../../characters/generic/genericMan';
import { EnemyEntity } from '../../../../types/entity';

import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { forgeDancingDagger } from '../../../techniques/weapon/2/forgeDancingDagger';
import { forgeFleetingShield } from '../../../techniques/weapon/1/forgeFleetingShield';
import { fracturingHammer } from '../../../techniques/weapon/3/fracturingHammer';
import { unleashArsenal } from '../../../techniques/weapon/3/unleashArsenal';
import { endlessShattering } from '../../../techniques/weapon/3/endlessShattering';
import { shatterstrikePlus } from '../../../items/artefacts/shatterstrike';
import { metalShardTalismanV } from '../../../items/talisman/metalShardTalisman';
import { replicateMaterials } from '../../../techniques/weapon/3/replicateMaterials';
import { forgeDancingChainWhip } from '../../../techniques/weapon/5/forgeDancingChainWhip';
import { spinGrinder } from '../../../techniques/weapon/2/spinGrinder';
import { createWeakpoint } from '../../../techniques/weapon/1/createWeakpoint';
import { hammerFoe } from '../../../techniques/weapon/1/hammerFoe';
import { forgeDancingSpear } from '../../../techniques/weapon/3/forgeDancingSpear';

export const liuMingjie: EnemyEntity = {
  ...genericMan,
  name: 'Liu Mingjie',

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
        createWeakpoint,
        forgeFleetingShield,
        hammerFoe,
        unleashArsenal,
      ],
    },
    {
      name: 'setup',
      techniques: [
        spinGrinder,
        replicateMaterials,
        forgeDancingSword,
        forgeDancingDagger,
        forgeDancingSpear,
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
  artefacts: [shatterstrikePlus],
  talismans: [metalShardTalismanV],
  pills: [
    {
      condition: '1',
      pill: innerFuryPillPlusMap.pillarCreation,
    },
    {
      condition: '1',
      pill: ironskinPillPlusMap.pillarCreation,
    },
  ],
};
