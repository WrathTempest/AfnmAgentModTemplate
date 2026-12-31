import { genericWoman2 } from '../../../characters/generic/genericWoman2';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { razorRose } from '../../../techniques/blossom/1/razorRose';
import { fragrantMultiplication } from '../../../techniques/blossom/2/fragrantMultiplication';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { floweringSurge } from '../../../techniques/blossom/3/floweringSurge';
import { scatterBlossoms } from '../../../techniques/blossom/1/scatterBlossoms';
import { infuseFlora } from '../../../techniques/blossom/4/infuseFlora';
import { seedRazorRose } from '../../../techniques/blossom/2/seedRazorRose';
import { bloomSeed } from '../../../techniques/blossom/4/bloomSeed';

export const meiLingua: EnemyEntity = {
  ...genericWoman2,
  name: 'Mei Linhua',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack1',
      techniques: [
        floweringSurge,
        scatterBlossoms,
        fragrantMultiplication,
        infuseFlora,
        razorRose,
        seedRazorRose,
      ],
    },
    {
      name: 'attack3',
      techniques: [floweringSurge, scatterBlossoms, razorRose, infuseFlora, razorRose, bloomSeed],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack1',
    },
    {
      kind: 'single',
      stance: 'attack3',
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
      condition: 'hp < 0.4 * maxhp',
      pill: healingPillMap.coreFormation,
    },
  ],
};
