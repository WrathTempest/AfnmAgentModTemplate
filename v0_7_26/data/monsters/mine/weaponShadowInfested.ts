import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/weaponShadowInfested.png';
import defensiveImage from '../../../assets/monster/weaponShadowInfested-defensive.png';
import offensiveImage from '../../../assets/monster/weaponShadowInfested-offensive.png';
import hitImage from '../../../assets/monster/weaponShadowInfested-hit.png';
import { discipleSeal } from '../../items/treasure/discipleSeal';
import { crystalsIIMap, crystalsIMap } from '../../items/technique/crystal';
import { forgeDancingSword } from '../../techniques/weapon/1/forgeDancingSword';
import { hammerFoe } from '../../techniques/weapon/1/hammerFoe';
import { createWeakpoint } from '../../techniques/weapon/1/createWeakpoint';
import { metalShard } from '../../techniques/weapon/weapon';

export const weaponShadowInfestedII: EnemyEntity = {
  name: 'Shadow Infested (Weapon)',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  spawnRoar: 'GrowlGrind',
  stances: [
    {
      name: 'attack',
      techniques: [createWeakpoint, hammerFoe, hammerFoe, hammerFoe],
    },
    {
      name: 'build',
      techniques: [forgeDancingSword, hammerFoe, hammerFoe, hammerFoe],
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
      stance: 'build',
    },
  ],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...metalShard, stacks: 9 }],
  },
  drops: [
    {
      item: discipleSeal,
      amount: 1,
      chance: 1,
    },
    {
      item: crystalsIIMap.weapon,
      amount: 1,
      chance: 0.8,
    },
    {
      item: crystalsIMap.weapon,
      amount: 1,
      chance: 0.8,
    },
  ],
};
