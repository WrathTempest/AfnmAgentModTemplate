import image from '../../../assets/monster/wenziao.png';
import defensiveImage from '../../../assets/monster/wenziao-defensive.png';
import offensiveImage from '../../../assets/monster/wenziao-offensive.png';
import hitImage from '../../../assets/monster/wenziao-hit.png';
import { EnemyEntity } from '../../../types/entity';

import pierceImage from '../../../assets/monster/techniques/attack10.png';
import drainImage from '../../../assets/monster/techniques/block3.png';
import { Technique } from '../../../types/technique';

import { smallScale } from '../../items/material/scale';
import { wenziaoProboscis } from '../../items/treasure/wenziaoProboscis';

const pierce: Technique = {
  name: 'Pierce',
  icon: pierceImage,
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

const drain: Technique = {
  name: 'Drain',
  icon: drainImage,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
      },
    },
    {
      kind: 'heal',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
  ],
};

export const wenziao: EnemyEntity = {
  name: 'Wenziao',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 0.8,
  realm: 'bodyForging',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'medium',
  spawnRoar: 'GrowlScreech',
  stances: [
    {
      name: 'drain',
      techniques: [pierce, drain, drain],
    },
    {
      name: 'pierce',
      techniques: [pierce, pierce, drain],
    },
  ],
  stanceRotation: [
    {
      kind: 'random',
      stances: ['drain', 'pierce'],
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: wenziaoProboscis,
      chance: 1,
      amount: 1,
    },
    {
      item: smallScale,
      chance: 0.3,
      amount: 1,
    },
    {
      item: smallScale,
      chance: 0.2,
      amount: 1,
    },
  ],
};
