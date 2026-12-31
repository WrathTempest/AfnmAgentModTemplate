import { Buff, EnemyEntity, Technique } from '../../../types';
import { flag } from '../../../util/flag';
import { marbledBone } from '../../items/material/bone';
import { marbledClaw } from '../../items/material/claw';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import image from '../../../assets/monster/BaiXiong.png';
import offensiveImage from '../../../assets/monster/BaiXiong-offensive.png';
import hitImage from '../../../assets/monster/BaiXiong-hit.png';
import updraftIcon from '../../../assets/monster/techniques/buff1.png';
import windBlastIcon from '../../../assets/monster/techniques/attack1.png';
import directFlowIcon from '../../../assets/monster/techniques/buffBig.png';
import swiftStrikeIcon from '../../../assets/monster/techniques/attack2.png';
import redirectionIcon from '../../../assets/monster/techniques/block1.png';

const updraft: Buff = {
  name: 'Updraft',
  icon: updraftIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.01,
      stat: 'power',
      max: {
        value: 2,
        stat: 'power',
      },
    },
  },
  stacks: 1,
};

const windBlast: Technique = {
  name: 'Wind Blast',
  icon: windBlastIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: updraft,
      amount: {
        value: 1.2,
        stat: undefined,
      },
    },
  ],
};

const directFlow: Technique = {
  name: 'Direct Flow',
  icon: directFlowIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: updraft,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const swiftStrike: Technique = {
  name: 'Swift Strike',
  icon: swiftStrikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: updraft.name,
      },
    },
  ],
};

const redirection: Technique = {
  name: 'Redirection',
  icon: redirectionIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.9,
        stat: 'power',
        scaling: updraft.name,
        max: {
          value: 12,
          stat: 'power',
        },
      },
    },
  ],
};

export const baiXiong: EnemyEntity = {
  name: 'Bai Xiong',
  image,
  offensiveImage: { image: offensiveImage }, // this guy an EAGLE
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'hard',
  battleLength: 'medium',
  stances: [
    {
      name: 'stacks',
      techniques: [
        windBlast,
        redirection,
        directFlow,
        redirection,
        windBlast,
        windBlast,
        swiftStrike,
      ],
    },
    {
      name: 'damage',
      techniques: [windBlast, windBlast, windBlast, swiftStrike, redirection, windBlast, windBlast],
    },
    {
      name: 'multihits',
      techniques: [
        redirection,
        redirection,
        swiftStrike,
        swiftStrike,
        redirection,
        swiftStrike,
        redirection,
      ],
    },
  ], //7 moves
  stanceRotation: [
    {
      kind: 'single',
      stance: 'stacks',
    },
    {
      kind: 'single',
      stance: 'damage',
    },
    {
      kind: 'single',
      stance: 'multihits',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'multihits',
      condition: `${flag(updraft.name)} > 20`,
    },
  ],
  spawnRoar: 'GrowlBark', //come back and change these per creature
  drops: [
    {
      item: pillarFragment,
      amount: 1,
      chance: 0.7,
    },
    {
      item: marbledBone,
      amount: 1,
      chance: 0.4,
    },
    {
      item: marbledBone,
      amount: 1,
      chance: 0.2,
    },
    {
      item: marbledClaw,
      amount: 1,
      chance: 0.4,
    },
    {
      item: marbledClaw,
      amount: 1,
      chance: 0.2,
    },
  ],
};
