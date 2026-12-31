import { Buff } from '../../../types/buff';
import { EnemyEntity } from '../../../types/entity';

import screechIcon from '../../../assets/monster/techniques/block3.png';
import clawIcon from '../../../assets/monster/techniques/attack7.png';

import image from '../../../assets/monster/xuanBian.png';
import offensiveImage from '../../../assets/monster/xuanBian-offensive.png';
import hitImage from '../../../assets/monster/xuanBian-hit.png';

import { Technique } from '../../../types/technique';
import { smallClaw } from '../../items/material/claw';
import { thinHide } from '../../items/material/hide';
import { xuanBianWing } from '../../items/treasure/xuanBianWing';

const screechBuff: Buff = {
  name: 'Screech',
  icon: screechIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 20,
      stat: undefined,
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

const screech: Technique = {
  name: 'Screech',
  icon: screechIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: screechBuff,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const claw: Technique = {
  name: 'Claw',
  icon: clawIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.2,
        stat: 'power',
      },
    },
  ],
};

export const xuanBian: EnemyEntity = {
  name: 'Xuan Bian',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'medium',
  battleLength: 'medium',
  spawnRoar: 'GrowlScreech',
  stances: [
    {
      name: 'attack1',
      techniques: [screech, claw, claw, claw],
    },
    {
      name: 'attack2',
      techniques: [claw, screech, claw, claw],
    },
    {
      name: 'attack3',
      techniques: [claw, claw, screech, claw],
    },
    {
      name: 'attack4',
      techniques: [claw, claw, claw, screech],
    },
  ],
  stanceRotation: [
    {
      kind: 'random',
      stances: ['attack1', 'attack2', 'attack3', 'attack4'],
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: xuanBianWing,
      chance: 1,
      amount: 1,
    },
    {
      item: thinHide,
      chance: 0.4,
      amount: 3,
    },
    {
      item: smallClaw,
      chance: 0.4,
      amount: 3,
    },
  ],
};
