import { genericMan } from '../../../characters/generic/genericMan';
import { EnemyEntity } from '../../../../types/entity';

import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { deepenShadows } from '../../../techniques/celestial/1/deepenShadows';
import { eclipticBlast } from '../../../techniques/celestial/2/eclipticBlast';
import { twilightFlare } from '../../../techniques/celestial/3/twilightFlare';
import { dawnFlash } from '../../../techniques/celestial/3/dawnFlash';
import { guardianStar } from '../../../techniques/celestial/3/guardianStar';
import { moonlight, sunlight } from '../../../techniques/celestial/celestial';
import { heavenlyEnhancement } from '../../../techniques/celestial/4/heavenlyEnhancement';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';

export const liuMingjie: EnemyEntity = {
  ...genericMan,
  name: 'Liu Mingjie',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        guardianStar,
        heavenlyEnhancement,
        twilightFlare,
        deepenShadows,
        eclipticBlast,
        dawnFlash,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [],
  artefacts: [nineMountainHammerPlus],
  spawnCondition: {
    hpMult: 1,
    buffs: [
      {
        ...moonlight,
        stacks: 1,
      },
      {
        ...sunlight,
        stacks: 1,
      },
    ],
  },
  pills: [
    {
      condition: '1',
      pill: innerFuryPillPlusMap.coreFormation,
    },
    {
      condition: '1',
      pill: innerFuryPillPlusMap.coreFormation,
    },
    {
      condition: '1',
      pill: ironskinPillPlusMap.coreFormation,
    },
  ],
};
