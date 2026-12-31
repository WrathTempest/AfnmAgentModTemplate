import { genericMan8 } from '../../../characters/generic/genericMan8';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { seedRazorRose } from '../../../techniques/blossom/2/seedRazorRose';
import { yichanChakrams } from '../../../items/artefacts/yichanChakrams';
import { floweringSurge } from '../../../techniques/blossom/3/floweringSurge';
import { seedIronRose } from '../../../techniques/blossom/2/seedIronRose';
import { seedToxicRose } from '../../../techniques/blossom/5/seedToxicRose';
import { bloomSeed } from '../../../techniques/blossom/4/bloomSeed';

export const zhouChunhua: EnemyEntity = {
  ...genericMan8,
  name: 'Zhou Chunhua',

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
        floweringSurge,
        seedRazorRose,
        seedRazorRose,
        seedIronRose,
        seedToxicRose,
        bloomSeed,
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
  artefacts: [yichanChakrams],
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
