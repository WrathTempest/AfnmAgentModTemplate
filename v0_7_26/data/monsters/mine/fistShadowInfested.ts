import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/fistShadowInfested.png';
import defensiveImage from '../../../assets/monster/fistShadowInfested-defensive.png';
import offensiveImage from '../../../assets/monster/fistShadowInfested-offensive.png';
import hitImage from '../../../assets/monster/fistShadowInfested-hit.png';
import { craneStance } from '../../techniques/fist/1/craneStance';
import { palmBlast } from '../../techniques/fist/1/palmBlast';
import { sealMeridian } from '../../techniques/fist/1/sealMeridian';
import { rippleFist } from '../../techniques/fist/1/rippleFist';
import { discipleSeal } from '../../items/treasure/discipleSeal';
import { crystalsIIMap, crystalsIMap } from '../../items/technique/crystal';

export const fistShadowInfestedII: EnemyEntity = {
  name: 'Shadow Infested (Fist)',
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
      techniques: [craneStance, palmBlast, craneStance, palmBlast],
    },
    {
      name: 'debuff',
      techniques: [sealMeridian, sealMeridian, rippleFist, rippleFist],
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
      condition: '1',
      stance: 'debuff',
    },
  ],
  drops: [
    {
      item: discipleSeal,
      amount: 1,
      chance: 1,
    },
    {
      item: crystalsIIMap.fist,
      amount: 1,
      chance: 0.8,
    },
    {
      item: crystalsIMap.fist,
      amount: 1,
      chance: 0.8,
    },
  ],
};
