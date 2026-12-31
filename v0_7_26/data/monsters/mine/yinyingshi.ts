import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import attackImg from '../../../assets/monster/techniques/attack1.png';
import roarIcon from '../../../assets/monster/techniques/buff5.png';
import vanishIcon from '../../../assets/monster/techniques/buff10.png';
import { shadowMote } from '../../items/material/shadowMote';

import image from '../../../assets/monster/yinyingshi.png';
import offensiveImage from '../../../assets/monster/yinyingshi-offensive.png';
import hitImage from '../../../assets/monster/yinyingshi-hit.png';

const shadowSwipe: Technique = {
  name: 'Shadow Swipe',
  icon: attackImg,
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

const darkRoar: Technique = {
  name: 'Dark Roar',
  icon: roarIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Empowered Shadows',
        canStack: true,
        stats: {
          power: { value: 0.5, stat: 'power' },
        },
        icon: roarIcon,
        beforeTechniqueEffects: [
          {
            kind: 'add',
            amount: { value: -1, stat: undefined },
          },
        ],
        stacks: 0,
      },
      amount: { value: 2, stat: undefined },
    },
  ],
};

const vanish: Technique = {
  name: 'Vanish',
  icon: vanishIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Invisibility',
        canStack: false,
        stats: {
          protection: { value: 50, stat: undefined },
        },
        icon: vanishIcon,
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
        stacks: 0,
      },
      amount: { value: 1, stat: undefined },
    },
  ],
};

export const yinyingshiII: EnemyEntity = {
  name: 'Yinyingshi',
  image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Early',
  difficulty: 'mediumhard',
  battleLength: 'medium',
  spawnRoar: 'GrowlMinotaur',
  stances: [
    {
      name: 'attack',
      techniques: [darkRoar, shadowSwipe, shadowSwipe, vanish],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [],
};

export const yinyingshiIII: EnemyEntity = {
  name: 'Yinyingshi',
  image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'qiCondensation',
  realmProgress: 'Early',
  difficulty: 'mediumhard',
  battleLength: 'medium',
  spawnRoar: 'GrowlMinotaur',
  stances: [
    {
      name: 'attack',
      techniques: [darkRoar, shadowSwipe, shadowSwipe, shadowSwipe, vanish],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [],
};

export const yinyingshiIV: EnemyEntity = {
  name: 'Yinyingshi',
  image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'coreFormation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'medium',
  spawnRoar: 'GrowlMinotaur',
  stances: [
    {
      name: 'attack',
      techniques: [darkRoar, shadowSwipe, shadowSwipe, darkRoar, shadowSwipe, vanish],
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
      item: shadowMote,
      chance: 1,
      amount: 1,
    },
  ],
};

export const yinyingshiV: EnemyEntity = {
  name: 'Yinyingshi',
  image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'veryhard',
  battleLength: 'medium',
  spawnRoar: 'GrowlMinotaur',
  stances: [
    {
      name: 'attack',
      techniques: [darkRoar, shadowSwipe, shadowSwipe, darkRoar, shadowSwipe, darkRoar, vanish],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [],
};

export const yinyingshiVI: EnemyEntity = {
  name: 'Yinyingshi',
  image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'veryhard+',
  battleLength: 'medium',
  spawnRoar: 'GrowlMinotaur',
  stances: [
    {
      name: 'attack',
      techniques: [
        darkRoar,
        shadowSwipe,
        shadowSwipe,
        darkRoar,
        shadowSwipe,
        darkRoar,
        shadowSwipe,
        vanish,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
