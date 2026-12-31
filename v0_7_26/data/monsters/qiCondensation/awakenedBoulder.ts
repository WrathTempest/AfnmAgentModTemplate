import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/awakenedBoulder.png';
import defensiveImage from '../../../assets/monster/awakenedBoulder-defensive.png';
import offensiveImage from '../../../assets/monster/awakenedBoulder-offensive.png';
import hitImage from '../../../assets/monster/awakenedBoulder-hit.png';
import crushImg from '../../../assets/monster/techniques/attack3.png';
import { Technique } from '../../../types/technique';
import { hardBone } from '../../items/material/bone';
import { qiInfusedRock } from '../../items/treasure/qiInfusedRock';

const crush: Technique = {
  name: 'Crush',
  icon: crushImg,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
  ],
};

export const awakenedBoulder: EnemyEntity = {
  name: 'Awakened Boulder',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 0.6,
  realm: 'qiCondensation',
  realmProgress: 'Early',
  difficulty: 'mediumEasy',
  battleLength: 'medium',
  spawnRoar: 'GrowlRumble',
  stances: [
    {
      name: 'attack',
      techniques: [crush, crush, crush, crush, crush],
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
      item: qiInfusedRock,
      chance: 1,
      amount: 1,
    },
    {
      item: hardBone,
      chance: 0.3,
      amount: 1,
    },
  ],
};
