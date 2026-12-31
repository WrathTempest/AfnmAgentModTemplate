import { genericWoman } from '../../../characters/generic/genericWoman';
import { EnemyEntity } from '../../../../types/entity';

import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { deepenShadows } from '../../../techniques/celestial/1/deepenShadows';
import { eclipticBlast } from '../../../techniques/celestial/2/eclipticBlast';
import { intensifyLight } from '../../../techniques/celestial/2/intensifyLight';
import { chenmaiBellPlus } from '../../../items/artefacts/chenmaiBell';
import { guardianStar } from '../../../techniques/celestial/3/guardianStar';
import { moonlight, sunlight } from '../../../techniques/celestial/celestial';
import { heavenlyEnhancement } from '../../../techniques/celestial/4/heavenlyEnhancement';

export const luiYujie: EnemyEntity = {
  ...genericWoman,
  name: 'Liu Yujie',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        guardianStar,
        deepenShadows,
        intensifyLight,
        heavenlyEnhancement,
        eclipticBlast,
        eclipticBlast,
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
  artefacts: [chenmaiBellPlus],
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
      pill: regenPillPlusMap.coreFormation,
    },
  ],
};
