import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';

import { awakenedHeartFiber } from '../../items/treasure/awakenedHeartFiber';

import image from '../../../assets/monster/heartFiberConstruct.png';
import defensiveImage from '../../../assets/monster/heartFiberConstruct-defensive.png';
import offensiveImage from '../../../assets/monster/heartFiberConstruct-offensive.png';
import hitImage from '../../../assets/monster/heartFiberConstruct-hit.png';

import threadIcon from '../../../assets/monster/techniques/lightThread.png';
import patchIcon from '../../../assets/monster/techniques/buff2.png';
import armorIcon from '../../../assets/monster/techniques/block1.png';
import fiberIcon from '../../../assets/monster/techniques/buff6.png';
import stormIcon from '../../../assets/monster/techniques/attack7.png';
import pulseIcon from '../../../assets/monster/techniques/attack5.png';

const heartFiberBuff: Buff = {
  name: 'Heart Fiber Resonance',
  icon: fiberIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.02,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'heal',
      amount: {
        value: 0.02,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
};

const fiberShock: Buff = {
  name: 'Fiber Shock',
  icon: pulseIcon,
  canStack: false,
  stats: {
    vulnerability: {
      value: 15,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

const fiberExtraction: Technique = {
  name: 'Fiber Extraction',
  icon: fiberIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: heartFiberBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const pulseStrike: Technique = {
  name: 'Pulse Strike',
  icon: pulseIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.2,
        stat: 'power',
        scaling: heartFiberBuff.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: heartFiberBuff,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'buffTarget',
      buff: fiberShock,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const fiberWeave: Technique = {
  name: 'Fiber Weave',
  icon: threadIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: heartFiberBuff,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
  ],
};

const fiberMend: Technique = {
  name: 'Fiber Mend',
  icon: patchIcon,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: heartFiberBuff.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: heartFiberBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const threadStorm: Technique = {
  name: 'Thread Storm',
  icon: stormIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
      },
      hits: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: heartFiberBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const vitalStitch: Technique = {
  name: 'Vital Stitch',
  icon: armorIcon,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 1.0,
        stat: 'power',
      },
    },
    {
      kind: 'consumeSelf',
      buff: heartFiberBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const heartFiberConstruct: EnemyEntity = {
  name: 'Heart Fiber Construct',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  shardMult: 0,
  stances: [
    {
      name: 'weave',
      techniques: [
        fiberExtraction,
        fiberWeave,
        fiberExtraction,
        threadStorm,
        fiberExtraction,
        threadStorm,
        fiberWeave,
        fiberExtraction,
      ],
    },
    {
      name: 'pulse',
      techniques: [
        pulseStrike,
        threadStorm,
        fiberExtraction,
        pulseStrike,
        threadStorm,
        fiberWeave,
        fiberExtraction,
        fiberExtraction,
      ],
    },
    {
      name: 'sustain',
      techniques: [
        fiberMend,
        threadStorm,
        fiberExtraction,
        vitalStitch,
        fiberWeave,
        threadStorm,
        fiberExtraction,
        fiberExtraction,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'weave' },
    { kind: 'single', stance: 'pulse' },
    { kind: 'single', stance: 'weave' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(heartFiberBuff.name)} >= 6`,
      stance: 'pulse',
    },
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.4',
      stance: 'sustain',
      repeatable: true,
    },
  ],
  drops: [
    { item: awakenedHeartFiber, chance: 1, amount: 2 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
