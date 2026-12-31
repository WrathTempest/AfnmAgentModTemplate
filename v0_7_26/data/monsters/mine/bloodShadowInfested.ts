import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/bloodShadowInfested.png';
import defensiveImage from '../../../assets/monster/bloodShadowInfested-defensive.png';
import offensiveImage from '../../../assets/monster/bloodShadowInfested-offensive.png';
import hitImage from '../../../assets/monster/bloodShadowInfested-hit.png';
import { discipleSeal } from '../../items/treasure/discipleSeal';
import { crystalsIIMap, crystalsIMap } from '../../items/technique/crystal';
import { arterialEjection } from '../../techniques/blood/1/arterialEjection';
import { consumeCorruption } from '../../techniques/blood/1/consumeCorruption';

export const bloodShadowInfestedII: EnemyEntity = {
  name: 'Shadow Infested (Blood)',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  spawnRoar: 'GrowlGrind',
  stances: [
    {
      name: 'attack',
      techniques: [arterialEjection, arterialEjection, arterialEjection, consumeCorruption],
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
      item: crystalsIIMap.blood,
      amount: 1,
      chance: 0.8,
    },
    {
      item: crystalsIMap.blood,
      amount: 1,
      chance: 0.8,
    },
  ],
};
