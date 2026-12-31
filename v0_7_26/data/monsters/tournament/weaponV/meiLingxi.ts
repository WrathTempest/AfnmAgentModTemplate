import { genericWoman2 } from '../../../characters/generic/genericWoman2';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { armourUp } from '../../../techniques/weapon/2/armourUp';
import { forgeFleetingShield } from '../../../techniques/weapon/1/forgeFleetingShield';
import { forgeDancingDagger } from '../../../techniques/weapon/2/forgeDancingDagger';
import { igniteFurnace } from '../../../techniques/weapon/2/igniteFurnace';
import { forgeDancingSpear } from '../../../techniques/weapon/3/forgeDancingSpear';
import { spinGrinder } from '../../../techniques/weapon/2/spinGrinder';
import { endlessShattering } from '../../../techniques/weapon/3/endlessShattering';
import { fracturingHammer } from '../../../techniques/weapon/3/fracturingHammer';
import { shatterstrikePlus } from '../../../items/artefacts/shatterstrike';
import { forgeDancingChainWhip } from '../../../techniques/weapon/5/forgeDancingChainWhip';
import { unleashArsenal } from '../../../techniques/weapon/3/unleashArsenal';
import { replicateMaterials } from '../../../techniques/weapon/3/replicateMaterials';
import { metalShardTalismanV } from '../../../items/talisman/metalShardTalisman';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';

export const meiLingxi: EnemyEntity = {
  ...genericWoman2,
  name: 'Mei Jinshu',

  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'verylong',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        endlessShattering,
        hammerAnvil,
        replicateMaterials,
        forgeFleetingShield,
        hammerAnvil,
        armourUp,
        fracturingHammer,
      ],
    },
    {
      name: 'setup',
      techniques: [
        endlessShattering,
        igniteFurnace,
        spinGrinder,
        forgeDancingSpear,
        forgeDancingDagger,
        forgeDancingChainWhip,
        unleashArsenal,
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
      pill: innerFuryPillPlusMap.pillarCreation,
    },
  ],
};
