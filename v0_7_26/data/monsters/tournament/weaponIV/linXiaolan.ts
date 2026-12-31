import { genericWoman6 } from '../../../characters/generic/genericWoman6';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { forgeFleetingShield } from '../../../techniques/weapon/1/forgeFleetingShield';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';
import { forgeDancingDagger } from '../../../techniques/weapon/2/forgeDancingDagger';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { spinGrinder } from '../../../techniques/weapon/2/spinGrinder';
import { endlessShattering } from '../../../techniques/weapon/3/endlessShattering';
import { fracturingHammer } from '../../../techniques/weapon/3/fracturingHammer';
import { forgeUnstableGuardian } from '../../../techniques/weapon/4/forgeUnstableGuardian';
import { metalShardTalismanIII } from '../../../items/talisman/metalShardTalisman';

export const linXiaolan: EnemyEntity = {
  ...genericWoman6,
  name: 'Lin Xiaolan',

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
        forgeFleetingShield,
        hammerAnvil,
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
        hammerAnvil,
        forgeDancingSword,
        forgeDancingDagger,
        forgeUnstableGuardian,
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
  artefacts: [nineMountainHammerPlus],
  talismans: [metalShardTalismanIII],
  pills: [
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.coreFormation,
    },
    {
      condition: '1',
      pill: ironskinPillPlusMap.coreFormation,
    },
  ],
};
