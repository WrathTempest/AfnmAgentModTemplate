import { fungalBlight } from '../../../techniques/blossom/2/fungalBlight';
import { genericWoman7 } from '../../../characters/generic/genericWoman7';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { razorRose } from '../../../techniques/blossom/1/razorRose';
import { petalCascade } from '../../../techniques/blossom/1/petalCascade';
import { scatterBlossoms } from '../../../techniques/blossom/1/scatterBlossoms';
import { fragrantMultiplication } from '../../../techniques/blossom/2/fragrantMultiplication';
import { floweringSurge } from '../../../techniques/blossom/3/floweringSurge';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { seedFragrantRose } from '../../../techniques/blossom/2/seedFragrantRose';

export const yangQinghua: EnemyEntity = {
  ...genericWoman7,
  name: 'Yang Qinghua',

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
        seedFragrantRose,
        fungalBlight,
        razorRose,
        razorRose,
        fragrantMultiplication,
      ],
    },
    {
      name: 'unleash',
      techniques: [
        floweringSurge,
        scatterBlossoms,
        scatterBlossoms,
        scatterBlossoms,
        fragrantMultiplication,
        petalCascade,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
    {
      kind: 'single',
      stance: 'unleash',
    },
  ],
  rotationOverrides: [],
  drops: [],
  artefacts: [nineMountainHammerPlus],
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
