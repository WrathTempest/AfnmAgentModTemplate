import { genericWoman4 } from '../../../characters/generic/genericWoman4';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { bladeOfFirstMountainPlus } from '../../../items/artefacts/bladeOfFirstMountain';
import { ironRose } from '../../../techniques/blossom/1/ironRose';
import { razorRose } from '../../../techniques/blossom/1/razorRose';
import { petalCascade } from '../../../techniques/blossom/1/petalCascade';
import { flag } from '../../../../util/flag';
import { fragrantBlossom } from '../../../techniques/blossom/blossom';
import { scatterBlossoms } from '../../../techniques/blossom/1/scatterBlossoms';
import { fragrantMultiplication } from '../../../techniques/blossom/2/fragrantMultiplication';

export const wiYuhua: EnemyEntity = {
  ...genericWoman4,
  name: 'Wi Yuhua',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [scatterBlossoms, ironRose, razorRose, fragrantMultiplication],
    },
    {
      name: 'unleash',
      techniques: [scatterBlossoms, scatterBlossoms, fragrantMultiplication, petalCascade],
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
