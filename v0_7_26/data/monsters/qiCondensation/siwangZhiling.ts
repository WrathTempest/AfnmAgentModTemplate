import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/siwangZhiling.png';
import offensiveImage from '../../../assets/monster/siwangZhiling-offensive.png';
import hitImage from '../../../assets/monster/siwangZhiling-hit.png';
import { Buff } from '../../../types/buff';

import wailIcon from '../../../assets/monster/techniques/buff10.png';
import attackIcon from '../../../assets/monster/techniques/attack7.png';
import { Technique } from '../../../types/technique';
import { congealedSoulQi } from '../../items/treasure/congealedSoulQi';
import { mysticalEcho } from '../../items/material/mysticalEcho';

const wailOfAgonyBuff: Buff = {
  name: 'Wail of Agony',
  icon: wailIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

const wailOfAgony: Technique = {
  name: 'Wail of Agony',
  icon: wailIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: wailOfAgonyBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const tear: Technique = {
  name: 'Tear at Flesh',
  icon: attackIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2.5,
        stat: 'power',
      },
    },
  ],
};

export const siwangZhiling: EnemyEntity = {
  name: 'Siwang Zhiling',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'wail',
      techniques: [wailOfAgony, wailOfAgony, wailOfAgony, wailOfAgony, wailOfAgony],
    },
    {
      name: 'attack',
      techniques: [tear, tear, tear, tear, tear],
    },
  ],
  puppetStances: {
    coreFormation: [
      {
        name: 'wail',
        techniques: [wailOfAgony, wailOfAgony, wailOfAgony, wailOfAgony, wailOfAgony, wailOfAgony],
      },
      { name: 'attack', techniques: [tear, tear, tear, tear, tear, tear] },
    ],
    pillarCreation: [
      {
        name: 'wail',
        techniques: [
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
        ],
      },
      { name: 'attack', techniques: [tear, tear, tear, tear, tear, tear, tear] },
    ],
    lifeFlourishing: [
      {
        name: 'wail',
        techniques: [
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
        ],
      },
      { name: 'attack', techniques: [tear, tear, tear, tear, tear, tear, tear, tear] },
    ],
    worldShaping: [
      {
        name: 'wail',
        techniques: [
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
        ],
      },
      { name: 'attack', techniques: [tear, tear, tear, tear, tear, tear, tear, tear, tear] },
    ],
    innerGenesis: [
      {
        name: 'wail',
        techniques: [
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
        ],
      },
      { name: 'attack', techniques: [tear, tear, tear, tear, tear, tear, tear, tear, tear, tear] },
    ],
    soulAscension: [
      {
        name: 'wail',
        techniques: [
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
          wailOfAgony,
        ],
      },
      {
        name: 'attack',
        techniques: [tear, tear, tear, tear, tear, tear, tear, tear, tear, tear, tear],
      },
    ],
  },
  stanceRotation: [
    {
      kind: 'single',
      stance: 'wail',
    },
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: congealedSoulQi,
      chance: 1,
      amount: 3,
    },
    {
      item: mysticalEcho,
      chance: 1,
      amount: 3,
    },
  ],
};
