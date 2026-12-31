import { seedRazorRose } from '../../../techniques/blossom/2/seedRazorRose';
import { genericMan4 } from '../../../characters/generic/genericMan4';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { razorRose } from '../../../techniques/blossom/1/razorRose';
import { petalCascade } from '../../../techniques/blossom/1/petalCascade';
import { flag } from '../../../../util/flag';
import { fragrantBlossom } from '../../../techniques/blossom/blossom';
import { chenmaiBellPlus } from '../../../items/artefacts/chenmaiBell';
import { sustainedPlantation } from '../../../techniques/blossom/3/sustainedPlantation';
import { floweringSurge } from '../../../techniques/blossom/3/floweringSurge';
import { fragrantMultiplication } from '../../../techniques/blossom/2/fragrantMultiplication';

export const wangXiaohua: EnemyEntity = {
  ...genericMan4,
  name: 'Wang Xiaohua',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        floweringSurge,
        sustainedPlantation,
        seedRazorRose,
        razorRose,
        razorRose,
        razorRose,
      ],
    },
    {
      name: 'unleash',
      techniques: [
        floweringSurge,
        fragrantMultiplication,
        razorRose,
        razorRose,
        razorRose,
        petalCascade,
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
      condition: `${flag(fragrantBlossom.name)} > 60`,
      stance: 'unleash',
      repeatable: true,
    },
  ],
  drops: [],
  artefacts: [chenmaiBellPlus],
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillPlusMap.coreFormation,
    },
    {
      condition: '1',
      pill: ironskinPillPlusMap.coreFormation,
    },
  ],
};
