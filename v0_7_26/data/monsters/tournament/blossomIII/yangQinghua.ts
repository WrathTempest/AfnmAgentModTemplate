import { plantThornspitter } from '../../../techniques/blossom/manual/1/plantThornspitter';
import { genericWoman7 } from '../../../characters/generic/genericWoman7';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { razorRose } from '../../../techniques/blossom/1/razorRose';
import { petalCascade } from '../../../techniques/blossom/1/petalCascade';
import { flag } from '../../../../util/flag';
import { fragrantBlossom } from '../../../techniques/blossom/blossom';
import { scatterBlossoms } from '../../../techniques/blossom/1/scatterBlossoms';
import { fragrantMultiplication } from '../../../techniques/blossom/2/fragrantMultiplication';
import { symbioticGrowth } from '../../../techniques/blossom/3/symbioticGrowth';
import { skyfallBowPlus } from '../../../items/artefacts/skyfallBow';
import { ironRose } from '../../../techniques/blossom/1/ironRose';
import { radiantRose } from '../../../techniques/blossom/2/radiantRose';
import { toxicRose } from '../../../techniques/blossom/3/toxicRose';

export const yangQinghua: EnemyEntity = {
  ...genericWoman7,
  name: 'Yang Qinghua',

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
      techniques: [
        symbioticGrowth,
        plantThornspitter,
        razorRose,
        razorRose,
        fragrantMultiplication,
      ],
    },
    {
      name: 'unleash',
      techniques: [
        symbioticGrowth,
        scatterBlossoms,
        scatterBlossoms,
        fragrantMultiplication,
        petalCascade,
      ],
    },
    {
      name: 'opener',
      techniques: [ironRose, razorRose, radiantRose, toxicRose, fragrantMultiplication],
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
      condition: `1`,
      stance: 'opener',
    },
    {
      kind: 'single',
      condition: `${flag(fragrantBlossom.name)} > 20`,
      stance: 'unleash',
      repeatable: true,
    },
  ],
  drops: [],
  artefacts: [skyfallBowPlus],
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillPlusMap.qiCondensation,
    },
    {
      condition: '1',
      pill: ironskinPillPlusMap.qiCondensation,
    },
  ],
};
