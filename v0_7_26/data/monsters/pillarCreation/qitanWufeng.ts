import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';
import { Buff } from '../../../types/buff';
import { flag } from '../../../util/flag';

import image from '../../../assets/monster/qitanWufeng.png';
import aggressiveImage from '../../../assets/monster/qitanWufeng-aggressive.png';
import hitImage from '../../../assets/monster/qitanWufeng-hit.png';

// Icons
import qiSaturationIcon from '../../../assets/monster/techniques/buff9.png';
import swipeIcon from '../../../assets/monster/techniques/attack1.png';
import roarIcon from '../../../assets/monster/techniques/buff5.png';
import eruptionIcon from '../../../assets/monster/techniques/attack4.png';
import overloadIcon from '../../../assets/monster/techniques/attack8.png';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import { marbledClaw } from '../../items/material/claw';
import { marbledFur } from '../../items/material/fur';
import { marbledBone } from '../../items/material/bone';

const qiSaturation: Buff = {
  name: 'Qi Saturation',
  icon: qiSaturationIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.04,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 0.4,
        stat: 'power',
      },
    },
  },
  stacks: 1,
};

const qiOverload: Buff = {
  name: 'Qi Overload',
  icon: overloadIcon,
  canStack: false,
  stats: {
    power: {
      value: 0.6,
      stat: 'power',
    },
    vulnerability: {
      value: 4,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.06,
        stat: 'maxhp',
      },
    },
  ],
  stacks: 1,
};

const gorgeOnQi: Technique = {
  name: 'Gorge on Qi',
  icon: qiSaturationIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: qiSaturation,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const qiInfusedSwipe: Technique = {
  name: 'Qi-Infused Swipe',
  icon: swipeIcon,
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

const overchargedRoar: Technique = {
  name: 'Overcharged Roar',
  icon: roarIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Stunned',
        icon: roarIcon,
        canStack: false,
        stats: {
          weakness: {
            value: 35,
            stat: undefined,
          },
        },
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const qiEruption: Technique = {
  name: 'Qi Eruption',
  icon: eruptionIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.7,
        stat: 'power',
        scaling: qiSaturation.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: qiSaturation,
      amount: {
        value: 4,
        stat: undefined,
      },
    },
  ],
};

const qiOverloadTechnique: Technique = {
  name: 'Qi Overload',
  icon: overloadIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: qiOverload,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'consumeSelf',
      buff: qiSaturation,
      amount: {
        value: 1,
        stat: undefined,
        scaling: qiSaturation.name,
      },
    },
  ],
};

export const qitanWufeng: EnemyEntity = {
  name: 'Qitan Wufeng',
  image,
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.8,
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'long',
  spawnRoar: 'GrowlMinotaur',
  stances: [
    {
      name: 'Qi Accumulation',
      techniques: [
        gorgeOnQi,
        qiInfusedSwipe,
        gorgeOnQi,
        qiInfusedSwipe,
        gorgeOnQi,
        qiInfusedSwipe,
        overchargedRoar,
      ],
    },
    {
      name: 'Apex Predator',
      techniques: [
        qiEruption,
        qiInfusedSwipe,
        qiEruption,
        overchargedRoar,
        qiInfusedSwipe,
        qiEruption,
        qiInfusedSwipe,
      ],
    },
    {
      name: 'Qi Overload',
      techniques: [
        qiOverloadTechnique,
        qiInfusedSwipe,
        qiInfusedSwipe,
        qiInfusedSwipe,
        overchargedRoar,
        qiInfusedSwipe,
        qiInfusedSwipe,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'Qi Accumulation',
    },
    {
      kind: 'single',
      stance: 'Apex Predator',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(qiSaturation.name)} >= 8`,
      stance: 'Apex Predator',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.3',
      stance: 'Qi Overload',
      repeatable: true,
    },
  ],
  drops: [
    {
      item: pillarFragment,
      amount: 1,
      chance: 1,
    },
    {
      item: marbledClaw,
      amount: 1,
      chance: 0.2,
    },
    {
      item: marbledFur,
      amount: 1,
      chance: 0.2,
    },
    {
      item: marbledBone,
      amount: 1,
      chance: 0.2,
    },
  ],
};
