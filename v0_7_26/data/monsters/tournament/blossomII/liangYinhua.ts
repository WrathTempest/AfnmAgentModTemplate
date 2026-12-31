import { genericMan2 } from '../../../characters/generic/genericMan2';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { bladeOfFirstMountainPlus } from '../../../items/artefacts/bladeOfFirstMountain';
import { ironRose } from '../../../techniques/blossom/1/ironRose';
import { razorRose } from '../../../techniques/blossom/1/razorRose';
import { petalCascade } from '../../../techniques/blossom/1/petalCascade';
import { flag } from '../../../../util/flag';
import { fragrantBlossom } from '../../../techniques/blossom/blossom';
import { seedIronRose } from '../../../techniques/blossom/2/seedIronRose';
import { seedRazorRose } from '../../../techniques/blossom/2/seedRazorRose';

export const liangYinhua: EnemyEntity = {
  ...genericMan2,
  name: 'Liang Yinhua',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'block',
      techniques: [seedIronRose, ironRose, razorRose, ironRose],
    },
    {
      name: 'attack',
      techniques: [seedRazorRose, razorRose, ironRose, razorRose],
    },
    {
      name: 'unleash',
      techniques: [razorRose, razorRose, razorRose, petalCascade],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'block',
    },
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(fragrantBlossom.name)} > 20`,
      stance: 'unleash',
      repeatable: true,
    },
  ],
  drops: [],
  artefacts: [bladeOfFirstMountainPlus],
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillPlusMap.meridianOpening,
    },
    {
      condition: 'hp < 0.4 * maxhp',
      pill: healingPillMap.meridianOpening,
    },
  ],
};
