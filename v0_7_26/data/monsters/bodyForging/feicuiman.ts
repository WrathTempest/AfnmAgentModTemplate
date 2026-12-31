import image from '../../../assets/monster/feicuiman.png';
import offensiveImage from '../../../assets/monster/feicuiman-offensive.png';
import hitImage from '../../../assets/monster/feicuiman-hit.png';
import { EnemyEntity } from '../../../types/entity';

import rendImage from '../../../assets/monster/techniques/attack3.png';
import mesmerizeImg from '../../../assets/monster/techniques/buff5.png';

import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import { smallScale } from '../../items/material/scale';
import { feicuimanChitin } from '../../items/treasure/feicuimanChitin';

const mesmerizeBuff: Buff = {
  name: 'Mesmerize',
  icon: mesmerizeImg,
  canStack: true,
  stats: {
    weakness: {
      value: 15,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  beforeTechniqueEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const mesmerize: Technique = {
  name: 'Mesmerize',
  icon: mesmerizeImg,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: mesmerizeBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

const rend: Technique = {
  name: 'Rend',
  icon: rendImage,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.15,
        stat: 'power',
      },
    },
  ],
};

export const feicuiman: EnemyEntity = {
  name: 'Feicuiman',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 0.9,
  realm: 'bodyForging',
  realmProgress: 'Middle',
  difficulty: 'medium',
  battleLength: 'short',
  spawnRoar: 'GrowlScreech',
  stances: [
    {
      name: 'attack',
      techniques: [mesmerize, rend, rend],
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
      item: feicuimanChitin,
      chance: 1,
      amount: 1,
    },
    {
      item: smallScale,
      chance: 0.6,
      amount: 1,
    },
  ],
};
