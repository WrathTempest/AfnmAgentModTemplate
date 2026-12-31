import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/blossomShadowInfested.png';
import defensiveImage from '../../../assets/monster/blossomShadowInfested-defensive.png';
import offensiveImage from '../../../assets/monster/blossomShadowInfested-offensive.png';
import hitImage from '../../../assets/monster/blossomShadowInfested-hit.png';
import { discipleSeal } from '../../items/treasure/discipleSeal';
import { crystalsIIMap, crystalsIMap } from '../../items/technique/crystal';
import { razorRose } from '../../techniques/blossom/1/razorRose';
import { seedRazorRose } from '../../techniques/blossom/2/seedRazorRose';

export const blossomShadowInfestedII: EnemyEntity = {
  name: 'Shadow Infested (Blossom)',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'long',
  spawnRoar: 'GrowlGrind',
  stances: [
    {
      name: 'attack',
      techniques: [razorRose, razorRose, razorRose, seedRazorRose],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: discipleSeal,
      amount: 1,
      chance: 1,
    },
    {
      item: crystalsIIMap.blossom,
      amount: 1,
      chance: 0.8,
    },
    {
      item: crystalsIMap.blossom,
      amount: 1,
      chance: 0.8,
    },
  ],
};
