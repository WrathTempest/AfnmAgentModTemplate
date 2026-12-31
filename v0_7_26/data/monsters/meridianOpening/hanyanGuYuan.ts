import { Buff, EnemyEntity, Technique } from '../../../types';

import image from '../../../assets/monster/hanyanGuYuan.png';
import hitImage from '../../../assets/monster/hanyanGuYuan-hit.png';
import offensiveImage from '../../../assets/monster/hanyanGuYuan-aggressive.png';

import tech1Img from '../../../assets/monster/techniques/attack1.png';
import tech2Img from '../../../assets/monster/techniques/buff5.png';
import tech3Img from '../../../assets/monster/techniques/buff4.png';
import tech4Img from '../../../assets/monster/techniques/buff2.png';

export const chillingRage: Buff = {
  name: 'Chilling Rage',
  icon: tech1Img,
  canStack: true,
  stats: {
    damageBoost: {
      value: 5,
      stat: undefined,
      scaling: `stacks`,
    },
  },
  stacks: 1,
};

const frigidFlames: Technique = {
  name: 'Frigid Flames',
  icon: tech1Img,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.1,
        stat: 'power',
      },
    },
  ],
};

const flameLash: Technique = {
  name: 'Flame Lash',
  icon: tech2Img,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.6,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: 'Frost Invasion',
        icon: tech3Img,
        canStack: true,
        stats: {
          damageBoost: {
            value: -2,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const chillingRestoration: Technique = {
  name: 'Chilling Restoration',
  icon: tech4Img,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.65,
        stat: 'power',
      },
    },
  ],
};

export const hanyanGuYuan: EnemyEntity = {
  name: 'Hanyan Gu Yuan',
  image,
  offensiveImage: { image: offensiveImage }, // this guy a icey salamander
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  stances: [
    {
      name: `attack`,
      techniques: [frigidFlames, frigidFlames, chillingRestoration, frigidFlames],
    },
    {
      name: 'debuffHeal',
      techniques: [frigidFlames, chillingRestoration, chillingRestoration, flameLash],
    },
  ],
  puppetStances: {
    qiCondensation: [
      {
        name: `attack`,
        techniques: [frigidFlames, frigidFlames, chillingRestoration, frigidFlames, frigidFlames],
      },
      {
        name: 'debuffHeal',
        techniques: [
          frigidFlames,
          chillingRestoration,
          chillingRestoration,
          chillingRestoration,
          flameLash,
        ],
      },
    ],
    coreFormation: [
      {
        name: `attack`,
        techniques: [
          frigidFlames,
          frigidFlames,
          chillingRestoration,
          frigidFlames,
          flameLash,
          frigidFlames,
        ],
      },
      {
        name: 'debuffHeal',
        techniques: [
          frigidFlames,
          chillingRestoration,
          chillingRestoration,
          chillingRestoration,
          frigidFlames,
          flameLash,
        ],
      },
    ],
    pillarCreation: [
      {
        name: `attack`,
        techniques: [
          frigidFlames,
          frigidFlames,
          chillingRestoration,
          frigidFlames,
          flameLash,
          chillingRestoration,
          frigidFlames,
        ],
      },
      {
        name: 'debuffHeal',
        techniques: [
          frigidFlames,
          chillingRestoration,
          chillingRestoration,
          chillingRestoration,
          frigidFlames,
          flameLash,
          flameLash,
        ],
      },
    ],
    lifeFlourishing: [
      {
        name: `attack`,
        techniques: [
          frigidFlames,
          frigidFlames,
          chillingRestoration,
          frigidFlames,
          flameLash,
          chillingRestoration,
          frigidFlames,
          frigidFlames,
        ],
      },
      {
        name: 'debuffHeal',
        techniques: [
          frigidFlames,
          chillingRestoration,
          chillingRestoration,
          chillingRestoration,
          frigidFlames,
          flameLash,
          chillingRestoration,
          flameLash,
        ],
      },
    ],
    worldShaping: [
      {
        name: `attack`,
        techniques: [
          frigidFlames,
          frigidFlames,
          chillingRestoration,
          frigidFlames,
          flameLash,
          chillingRestoration,
          frigidFlames,
          flameLash,
          frigidFlames,
        ],
      },
      {
        name: 'debuffHeal',
        techniques: [
          frigidFlames,
          chillingRestoration,
          chillingRestoration,
          chillingRestoration,
          frigidFlames,
          flameLash,
          chillingRestoration,
          frigidFlames,
          flameLash,
        ],
      },
    ],
    innerGenesis: [
      {
        name: `attack`,
        techniques: [
          frigidFlames,
          frigidFlames,
          chillingRestoration,
          frigidFlames,
          flameLash,
          chillingRestoration,
          frigidFlames,
          flameLash,
          chillingRestoration,
          frigidFlames,
        ],
      },
      {
        name: 'debuffHeal',
        techniques: [
          frigidFlames,
          chillingRestoration,
          chillingRestoration,
          chillingRestoration,
          frigidFlames,
          flameLash,
          chillingRestoration,
          frigidFlames,
          flameLash,
          flameLash,
        ],
      },
    ],
    soulAscension: [
      {
        name: `attack`,
        techniques: [
          frigidFlames,
          frigidFlames,
          chillingRestoration,
          frigidFlames,
          flameLash,
          chillingRestoration,
          frigidFlames,
          flameLash,
          chillingRestoration,
          frigidFlames,
          frigidFlames,
        ],
      },
      {
        name: 'debuffHeal',
        techniques: [
          frigidFlames,
          chillingRestoration,
          chillingRestoration,
          chillingRestoration,
          frigidFlames,
          flameLash,
          chillingRestoration,
          frigidFlames,
          flameLash,
          chillingRestoration,
          flameLash,
        ],
      },
    ],
  },
  stanceRotation: [
    {
      kind: 'single',
      stance: `attack`,
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: `debuffHeal`,
      condition: `hp < (maxhp * 0.25)`,
    },
  ],
  spawnCondition: {
    hpMult: 1,
    buffs: [chillingRage],
  },
  drops: [],
};
