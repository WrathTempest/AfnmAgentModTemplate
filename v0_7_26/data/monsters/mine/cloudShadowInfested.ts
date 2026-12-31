import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/cloudShadowInfested.png';
import defensiveImage from '../../../assets/monster/cloudShadowInfested-defensive.png';
import offensiveImage from '../../../assets/monster/cloudShadowInfested-offensive.png';
import hitImage from '../../../assets/monster/cloudShadowInfested-hit.png';
import { discipleSeal } from '../../items/treasure/discipleSeal';
import { crystalsIIMap, crystalsIMap } from '../../items/technique/crystal';
import { gatherClouds } from '../../techniques/cloud/1/gatherClouds';
import { ballLightning } from '../../techniques/cloud/2/ballLightning';
import { lightningStrike } from '../../techniques/cloud/1/lightningStrike';
import { cracklingShield } from '../../techniques/cloud/2/cracklingShield';

export const cloudShadowInfestedII: EnemyEntity = {
  name: 'Shadow Infested (Cloud)',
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
      name: 'attack1',
      techniques: [gatherClouds, ballLightning, gatherClouds, lightningStrike],
    },
    {
      name: 'attack2',
      techniques: [gatherClouds, cracklingShield, gatherClouds, lightningStrike],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack1',
    },
    {
      kind: 'single',
      stance: 'attack2',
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
      item: crystalsIIMap.cloud,
      amount: 1,
      chance: 0.8,
    },
    {
      item: crystalsIMap.cloud,
      amount: 1,
      chance: 0.8,
    },
  ],
};
