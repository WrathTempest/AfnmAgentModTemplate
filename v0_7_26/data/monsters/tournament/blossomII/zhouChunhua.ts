import { plantThornspitter } from '../../../techniques/blossom/manual/1/plantThornspitter';
import { genericMan8 } from '../../../characters/generic/genericMan8';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { bladeOfFirstMountainPlus } from '../../../items/artefacts/bladeOfFirstMountain';
import { petalCascade } from '../../../techniques/blossom/1/petalCascade';
import { scatterBlossoms } from '../../../techniques/blossom/1/scatterBlossoms';
import { seedRazorRose } from '../../../techniques/blossom/2/seedRazorRose';
import { seedFragrantRose } from '../../../techniques/blossom/2/seedFragrantRose';

export const zhouChunhua: EnemyEntity = {
  ...genericMan8,
  name: 'Zhou Chunhua',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [seedRazorRose, plantThornspitter, seedRazorRose, seedFragrantRose],
    },
    {
      name: 'unleash',
      techniques: [scatterBlossoms, scatterBlossoms, scatterBlossoms, petalCascade],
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
