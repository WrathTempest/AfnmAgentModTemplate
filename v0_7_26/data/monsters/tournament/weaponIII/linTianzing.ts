import { genericMan8 } from '../../../characters/generic/genericMan8';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { forgeDancingDagger } from '../../../techniques/weapon/2/forgeDancingDagger';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { forgeFleetingShield } from '../../../techniques/weapon/1/forgeFleetingShield';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';
import { yichanCenser } from '../../../items/artefacts/yichanCenser';
import { spinGrinder } from '../../../techniques/weapon/2/spinGrinder';
import { fracturingHammer } from '../../../techniques/weapon/3/fracturingHammer';
import { endlessShattering } from '../../../techniques/weapon/3/endlessShattering';

export const linTianzing: EnemyEntity = {
  ...genericMan8,
  name: 'Lin Jinshu',

  imageScale: 1,
  realm: 'qiCondensation',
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
  artefacts: [yichanCenser],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
  ],
};
