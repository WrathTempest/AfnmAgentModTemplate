import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import { awakenedHeartFiber } from '../../items/treasure/awakenedHeartFiber';

import image from '../../../assets/monster/patchworkSentinel.png';
import defensiveImage from '../../../assets/monster/patchworkSentinel-defensive.png';
import offensiveImage from '../../../assets/monster/patchworkSentinel-offensive.png';
import hitImage from '../../../assets/monster/patchworkSentinel-hit.png';

import patchIcon from '../../../assets/monster/techniques/buff2.png';
import armorIcon from '../../../assets/monster/techniques/block1.png';
import lashIcon from '../../../assets/monster/techniques/attack4.png';
import slamIcon from '../../../assets/monster/techniques/attack3.png';
import cascadeIcon from '../../../assets/monster/techniques/attackBig3.png';

const wovenArmor: Buff = {
  name: 'Woven Armor',
  icon: armorIcon,
  canStack: true,
  stats: {
    protection: {
      value: 4,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const ironStitch: Technique = {
  name: 'Iron Stitch',
  icon: armorIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: wovenArmor,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const rendingTear: Technique = {
  name: 'Rending Tear',
  icon: slamIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
        scaling: wovenArmor.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: wovenArmor,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const quiltedSlam: Technique = {
  name: 'Quilted Slam',
  icon: lashIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
  ],
};

const patchOver: Technique = {
  name: 'Patch Over',
  icon: patchIcon,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.3,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: wovenArmor,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const frenziedTear: Technique = {
  name: 'Frenzied Tear',
  icon: cascadeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: wovenArmor.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: wovenArmor,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

export const patchworkSentinel: EnemyEntity = {
  name: 'Patchwork Sentinel',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.2,
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  stances: [
    {
      name: 'fortify',
      techniques: [
        ironStitch,
        quiltedSlam,
        ironStitch,
        rendingTear,
        patchOver,
        quiltedSlam,
        ironStitch,
        quiltedSlam,
      ],
    },
    {
      name: 'assault',
      techniques: [
        quiltedSlam,
        rendingTear,
        quiltedSlam,
        rendingTear,
        ironStitch,
        quiltedSlam,
        ironStitch,
        quiltedSlam,
      ],
    },
    {
      name: 'frenzy',
      techniques: [
        frenziedTear,
        frenziedTear,
        quiltedSlam,
        frenziedTear,
        patchOver,
        frenziedTear,
        patchOver,
        frenziedTear,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'fortify' },
    { kind: 'single', stance: 'assault' },
    { kind: 'single', stance: 'fortify' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.3',
      stance: 'frenzy',
      repeatable: true,
    },
  ],
  drops: [
    { item: awakenedHeartFiber, chance: 1, amount: 1 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
