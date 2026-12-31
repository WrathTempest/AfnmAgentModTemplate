import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { heartFiber } from '../../items/treasure/heartFiber';

import image from '../../../assets/monster/animatedStitch.png';
import defensiveImage from '../../../assets/monster/animatedStitch-defensive.png';
import offensiveImage from '../../../assets/monster/animatedStitch-offensive.png';
import hitImage from '../../../assets/monster/animatedStitch-hit.png';
import unravelIcon from '../../../assets/monster/techniques/buff9.png';
import sprayIcon from '../../../assets/monster/techniques/buff8.png';
import needleAbilityIcon from '../../../assets/monster/techniques/attack7.png';
import patchIcon from '../../../assets/monster/techniques/buff2.png';

const looseThreads: Buff = {
  name: 'Loose Threads',
  icon: unravelIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.05,
      stat: 'power',
      scaling: 'stacks',
    },
    vulnerability: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const needleBarrage: Technique = {
  name: 'Needle Barrage',
  icon: needleAbilityIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: looseThreads.name,
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.1,
        stat: 'power',
      },
    },
  ],
};

const unravelingStrike: Technique = {
  name: 'Unraveling Strike',
  icon: unravelIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: looseThreads,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.2,
        stat: 'power',
      },
    },
  ],
};

const threadPatch: Technique = {
  name: 'Thread Patch',
  icon: patchIcon,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.2,
        stat: 'power',
        scaling: looseThreads.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: looseThreads,
      amount: {
        value: 1,
        stat: undefined,
        scaling: looseThreads.name,
      },
    },
  ],
};

const fabricTornado: Technique = {
  name: 'Fabric Tornado',
  icon: sprayIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: looseThreads.name,
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.3,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: looseThreads,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const animatedStitchII: EnemyEntity = {
  name: 'Animated Stitch',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'long',
  shardMult: 0,
  stances: [
    {
      name: 'unravel',
      techniques: [unravelingStrike, needleBarrage, unravelingStrike, fabricTornado],
    },
    {
      name: 'mend',
      techniques: [unravelingStrike, needleBarrage, fabricTornado, threadPatch],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'unravel',
    },
    {
      kind: 'single',
      stance: 'unravel',
    },
    {
      kind: 'single',
      stance: 'mend',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: heartFiber,
      chance: 1,
      amount: 1,
    },
  ],
};

export const animatedStitchIII: EnemyEntity = {
  name: 'Animated Stitch',
  image: image,
  imageScale: 1,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  stances: [
    {
      name: 'unravel',
      techniques: [unravelingStrike, needleBarrage, unravelingStrike, fabricTornado, needleBarrage],
    },
    {
      name: 'mend',
      techniques: [unravelingStrike, needleBarrage, fabricTornado, threadPatch, needleBarrage],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'unravel',
    },
    {
      kind: 'single',
      stance: 'unravel',
    },
    {
      kind: 'single',
      stance: 'mend',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: heartFiber,
      chance: 1,
      amount: 1,
    },
  ],
};

export const animatedStitchIV: EnemyEntity = {
  name: 'Animated Stitch',
  image: image,
  imageScale: 1,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  stances: [
    {
      name: 'unravel',
      techniques: [
        unravelingStrike,
        needleBarrage,
        unravelingStrike,
        fabricTornado,
        needleBarrage,
        unravelingStrike,
      ],
    },
    {
      name: 'mend',
      techniques: [
        unravelingStrike,
        needleBarrage,
        fabricTornado,
        threadPatch,
        needleBarrage,
        fabricTornado,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'unravel',
    },
    {
      kind: 'single',
      stance: 'unravel',
    },
    {
      kind: 'single',
      stance: 'mend',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: heartFiber,
      chance: 1,
      amount: 1,
    },
  ],
};

export const feralStitchV: EnemyEntity = {
  name: 'Feral Stitch',
  image: image,
  imageScale: 1,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  stances: [
    {
      name: 'unravel',
      techniques: [
        unravelingStrike,
        needleBarrage,
        unravelingStrike,
        fabricTornado,
        needleBarrage,
        needleBarrage,
        unravelingStrike,
      ],
    },
    {
      name: 'mend',
      techniques: [
        unravelingStrike,
        needleBarrage,
        threadPatch,
        fabricTornado,
        threadPatch,
        needleBarrage,
        fabricTornado,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'unravel',
    },
    {
      kind: 'single',
      stance: 'unravel',
    },
    {
      kind: 'single',
      stance: 'mend',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: heartFiber,
      chance: 1,
      amount: 1,
    },
  ],
};

export const animatedStitches = [
  animatedStitchII,
  animatedStitchIII,
  animatedStitchIV,
  feralStitchV,
];
