import { EnemyEntity, Technique } from '../../../types';
import { marbledBone } from '../../items/material/bone';
import { marbledScale } from '../../items/material/scale';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import image from '../../../assets/monster/ZhiQiang.png';
import offensiveImage from '../../../assets/monster/ZhiQiang-offensive.png';
import hitImage from '../../../assets/monster/ZhiQiang-hit.png';
import tailSwipeIcon from '../../../assets/monster/techniques/attack1.png';
import constrictIcon from '../../../assets/monster/techniques/attack2.png';
import constrictionIcon from '../../../assets/monster/techniques/buff1.png';
import venomousBiteIcon from '../../../assets/monster/techniques/attack3.png';
import venomIcon from '../../../assets/monster/techniques/buff2.png';
import acidHazeIcon from '../../../assets/monster/techniques/attackBig.png';
import acidHazeBuffIcon from '../../../assets/monster/techniques/buff3.png';

const tailSwipe: Technique = {
  name: 'Tail Swipe',
  icon: tailSwipeIcon,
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

const constrict: Technique = {
  name: 'Constrict',
  icon: constrictIcon,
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
      kind: 'buffTarget',
      buff: {
        name: 'Constriction',
        icon: constrictionIcon,
        canStack: true,
        maxStacks: 30,
        stats: {
          vulnerability: {
            value: 2,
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

const venomouseBite: Technique = {
  name: 'Venomous Bite',
  icon: venomousBiteIcon,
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
      kind: 'buffTarget',
      buff: {
        name: 'Venom',
        icon: venomIcon,
        canStack: true,
        stats: undefined,
        onRoundEffects: [
          {
            kind: 'damageSelf',
            amount: {
              value: 0.15,
              stat: 'power',
              scaling: 'stacks',
            },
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

const acidHaze: Technique = {
  name: 'Acid Haze',
  icon: acidHazeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2.1,
        stat: 'power',
      },
      damageType: 'disruption',
    },
    {
      kind: 'buffTarget',
      buff: {
        name: 'Acid Haze',
        icon: acidHazeBuffIcon,
        canStack: false,
        stats: undefined,
        beforeTechniqueEffects: [
          {
            kind: 'damageSelf',
            amount: {
              value: 0.4,
              stat: 'power',
            },
            damageType: 'disruption',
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

export const zhiQiang: EnemyEntity = {
  name: 'Zhi Qiang',
  image,
  offensiveImage: { image: offensiveImage }, // this guy a SNAKE
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'hard',
  battleLength: 'medium',
  stances: [
    {
      name: 'constrict',
      techniques: [tailSwipe, tailSwipe, constrict, tailSwipe, constrict, tailSwipe, constrict],
    },
    {
      name: 'venom',
      techniques: [
        tailSwipe,
        tailSwipe,
        tailSwipe,
        venomouseBite,
        tailSwipe,
        tailSwipe,
        venomouseBite,
      ],
    },
    {
      name: 'fieldSet',
      techniques: [acidHaze, tailSwipe, tailSwipe, tailSwipe, venomouseBite, constrict, tailSwipe],
    },
  ], //7 moves
  stanceRotation: [
    {
      kind: 'random',
      stances: ['constrict', 'venom'],
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `1`,
      stance: 'fieldSet',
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
      item: marbledScale,
      amount: 1,
      chance: 0.4,
    },
    {
      item: marbledScale,
      amount: 1,
      chance: 0.2,
    },
  ],
};
