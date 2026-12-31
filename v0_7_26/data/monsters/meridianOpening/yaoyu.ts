import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/yaoyu.png';
import aggressiveImage from '../../../assets/monster/yaoyu-aggressive.png';
import hitImage from '../../../assets/monster/yaoyu-hit.png';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import woundedIcon from '../../../assets/monster/techniques/attack5.png';
import biteIcon from '../../../assets/monster/techniques/attack1.png';
import { yaoyuSteak } from '../../items/treasure/yaoyuSteak';
import { smallScale } from '../../items/material/scale';
import { smallBone } from '../../items/material/bone';

const wounded: Buff = {
  name: 'Wounded',
  icon: woundedIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 20,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const savage: Technique = {
  name: 'Savage',
  icon: woundedIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: wounded,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const bite: Technique = {
  name: 'Bite',
  icon: biteIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.05,
        stat: 'power',
      },
    },
  ],
};

export const yaoyu: EnemyEntity = {
  name: 'Yaoyu',
  image: image,
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'medium',
  battleLength: 'medium',
  spawnRoar: 'GrowlSlow',
  stances: [
    {
      name: 'attack',
      techniques: [savage, bite, bite, bite],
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
      item: yaoyuSteak,
      amount: 1,
      chance: 1,
    },
    {
      item: smallScale,
      chance: 0.5,
      amount: 3,
    },
    {
      item: smallBone,
      chance: 0.5,
      amount: 3,
    },
  ],
};
