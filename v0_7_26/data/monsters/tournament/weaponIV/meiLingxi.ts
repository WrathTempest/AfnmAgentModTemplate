import { genericWoman2 } from '../../../characters/generic/genericWoman2';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { armourUp } from '../../../techniques/weapon/2/armourUp';
import { forgeFleetingShield } from '../../../techniques/weapon/1/forgeFleetingShield';
import { forgeDancingAxe } from '../../../techniques/weapon/2/forgeDancingAxe';
import { forgeDancingDagger } from '../../../techniques/weapon/2/forgeDancingDagger';
import { igniteFurnace } from '../../../techniques/weapon/2/igniteFurnace';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { forgeDancingSpear } from '../../../techniques/weapon/3/forgeDancingSpear';
import { spinGrinder } from '../../../techniques/weapon/2/spinGrinder';
import { endlessShattering } from '../../../techniques/weapon/3/endlessShattering';
import { fracturingHammer } from '../../../techniques/weapon/3/fracturingHammer';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';

export const meiLingxi: EnemyEntity = {
  ...genericWoman2,
  name: 'Mei Jinshu',

  imageScale: 1,
  realm: 'coreFormation',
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
        forgeDancingAxe,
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
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.coreFormation,
    },
    {
      condition: '1',
      pill: innerFuryPillPlusMap.coreFormation,
    },
  ],
};
