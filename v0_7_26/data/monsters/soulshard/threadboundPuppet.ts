import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import { awakenedHeartFiber } from '../../items/treasure/awakenedHeartFiber';

import image from '../../../assets/monster/threadboundPuppet.png';
import defensiveImage from '../../../assets/monster/threadboundPuppet-defensive.png';
import offensiveImage from '../../../assets/monster/threadboundPuppet-offensive.png';
import hitImage from '../../../assets/monster/threadboundPuppet-hit.png';

import threadIcon from '../../../assets/monster/techniques/lightThread.png';
import patchIcon from '../../../assets/monster/techniques/buff2.png';
import lashIcon from '../../../assets/monster/techniques/attack4.png';

const puppetStrings: Buff = {
  name: 'Puppet Strings',
  icon: threadIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
    },
    vulnerability: {
      value: 4,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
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

const tangled: Buff = {
  name: 'Tangled',
  icon: lashIcon,
  canStack: true,
  maxStacks: 6,
  stats: {
    weakness: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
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

const threadLash: Technique = {
  name: 'Thread Lash',
  icon: lashIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.7,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: puppetStrings,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const tangledBind: Technique = {
  name: 'Tangled Bind',
  icon: threadIcon,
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
      buff: tangled,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const jerkStrings: Technique = {
  name: 'Jerk Strings',
  icon: lashIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: puppetStrings.name,
      },
    },
    {
      kind: 'buffTarget',
      buff: tangled,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const crudeMend: Technique = {
  name: 'Crude Mend',
  icon: patchIcon,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.15,
        stat: 'power',
        scaling: puppetStrings.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: puppetStrings,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

export const threadboundPuppet: EnemyEntity = {
  name: 'Threadbound Puppet',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'long',
  shardMult: 0,
  stances: [
    {
      name: 'lash',
      techniques: [
        threadLash,
        threadLash,
        tangledBind,
        jerkStrings,
        threadLash,
        jerkStrings,
        threadLash,
        jerkStrings,
      ],
    },
    {
      name: 'control',
      techniques: [
        threadLash,
        tangledBind,
        crudeMend,
        jerkStrings,
        threadLash,
        tangledBind,
        threadLash,
        tangledBind,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'lash' },
    { kind: 'single', stance: 'lash' },
    { kind: 'single', stance: 'control' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.35',
      stance: 'lash',
      repeatable: true,
    },
  ],
  drops: [
    { item: awakenedHeartFiber, chance: 1, amount: 1 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
