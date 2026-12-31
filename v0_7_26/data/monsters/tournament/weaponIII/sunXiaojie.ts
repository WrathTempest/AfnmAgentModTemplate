import { genericWoman4 } from '../../../characters/generic/genericWoman4';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { forgeFleetingShield } from '../../../techniques/weapon/1/forgeFleetingShield';
import { forgeDancingDagger } from '../../../techniques/weapon/2/forgeDancingDagger';
import { spinGrinder } from '../../../techniques/weapon/2/spinGrinder';
import { skyfallBow } from '../../../items/artefacts/skyfallBow';
import { endlessShattering } from '../../../techniques/weapon/3/endlessShattering';
import { fracturingHammer } from '../../../techniques/weapon/3/fracturingHammer';
import { metalShardTalismanIII } from '../../../items/talisman/metalShardTalisman';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';

export const sunXiaojie: EnemyEntity = {
  ...genericWoman4,
  name: 'Sun Xiaojie',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [hammerAnvil, forgeFleetingShield, hammerAnvil, hammerAnvil, fracturingHammer],
    },
    {
      name: 'setup',
      techniques: [
        endlessShattering,
        spinGrinder,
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
  artefacts: [skyfallBow],
  talismans: [metalShardTalismanIII],
  pills: [
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.qiCondensation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.qiCondensation,
    },
  ],
};
