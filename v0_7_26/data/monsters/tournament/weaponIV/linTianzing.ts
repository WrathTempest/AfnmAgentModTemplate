import { genericMan8 } from '../../../characters/generic/genericMan8';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { forgeDancingDagger } from '../../../techniques/weapon/2/forgeDancingDagger';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { forgeFleetingShield } from '../../../techniques/weapon/1/forgeFleetingShield';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';
import { hammerFoe } from '../../../techniques/weapon/1/hammerFoe';
import { spinGrinder } from '../../../techniques/weapon/2/spinGrinder';
import { fracturingHammer } from '../../../techniques/weapon/3/fracturingHammer';
import { endlessShattering } from '../../../techniques/weapon/3/endlessShattering';
import { yichanChakrams } from '../../../items/artefacts/yichanChakrams';

export const linTianzing: EnemyEntity = {
  ...genericMan8,
  name: 'Lin Jinshu',

  imageScale: 1,
  realm: 'coreFormation',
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
        hammerAnvil,
        hammerAnvil,
        fracturingHammer,
      ],
    },
    {
      name: 'setup',
      techniques: [
        spinGrinder,
        hammerAnvil,
        forgeDancingSword,
        forgeDancingDagger,
        hammerFoe,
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
  artefacts: [yichanChakrams],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: healingPillMap.coreFormation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.coreFormation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.coreFormation,
    },
  ],
};
