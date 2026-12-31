import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/celestialShadowInfested.png';
import defensiveImage from '../../../assets/monster/celestialShadowInfested-defensive.png';
import offensiveImage from '../../../assets/monster/celestialShadowInfested-offensive.png';
import hitImage from '../../../assets/monster/celestialShadowInfested-hit.png';
import { discipleSeal } from '../../items/treasure/discipleSeal';
import { crystalsIIMap, crystalsIMap } from '../../items/technique/crystal';
import { chillingRadiance } from '../../techniques/celestial/2/chillingRadiance';
import { searingLance } from '../../techniques/celestial/1/searingLance';
import { sunStrike } from '../../techniques/celestial/1/sunStrike';
import { sunrise } from '../../techniques/celestial/1/sunrise';

export const celestialShadowInfestedII: EnemyEntity = {
  name: 'Shadow Infested (Celestial)',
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
      techniques: [sunrise, sunStrike, chillingRadiance, searingLance],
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
      item: crystalsIIMap.celestial,
      amount: 1,
      chance: 0.8,
    },
    {
      item: crystalsIMap.celestial,
      amount: 1,
      chance: 0.8,
    },
  ],
};
