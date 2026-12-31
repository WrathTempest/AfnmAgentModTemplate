import { EnemyEntity, Technique } from '../../../types';
import { marbledBone } from '../../items/material/bone';
import { marbledClaw } from '../../items/material/claw';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import image from '../../../assets/monster/Longwen.png';
import offensiveImage from '../../../assets/monster/Longwen-offensive.png';
import hitImage from '../../../assets/monster/Longwen-hit.png';
import burrowIcon from '../../../assets/monster/techniques/buff1.png';
import burrowedIcon from '../../../assets/monster/techniques/block1.png';
import earthsResonanceIcon from '../../../assets/monster/techniques/buff2.png';
import earthsResonanceBuffIcon from '../../../assets/monster/techniques/buff3.png';
import clawSwipeIcon from '../../../assets/monster/techniques/attack1.png';
import earthSprayIcon from '../../../assets/monster/techniques/block2.png';
import { spiritCoreMap } from '../../items/material/spiritCore';

const burrow: Technique = {
  name: 'Burrow',
  icon: burrowIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Burrowed',
        icon: burrowedIcon,
        canStack: true,
        stats: {
          dr: {
            value: 90,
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
      },
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

const earthsResonance: Technique = {
  name: "Earth's Resonance",
  icon: earthsResonanceIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: "Earth's Resonance",
        icon: earthsResonanceBuffIcon,
        canStack: true,
        stats: {
          power: {
            value: 0.05,
            stat: 'power',
            scaling: 'stacks',
          },
          protection: {
            value: 5,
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

const clawSwipe: Technique = {
  name: 'Claw Swipe',
  icon: clawSwipeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 3,
        stat: 'power',
      },
    },
  ],
};

const earthSpray: Technique = {
  name: 'Earth Spray',
  icon: earthSprayIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.7,
        stat: 'power',
      },
    },
  ],
};

export const longwen: EnemyEntity = {
  name: 'Longwen',
  image,
  offensiveImage: { image: offensiveImage }, // this guy a ZOKOR
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'underground',
      techniques: [
        earthSpray,
        clawSwipe,
        burrow,
        earthsResonance,
        earthsResonance,
        earthsResonance,
        clawSwipe,
      ],
    },
    {
      name: 'damage',
      techniques: [clawSwipe, clawSwipe, clawSwipe, earthSpray, earthSpray, clawSwipe, clawSwipe],
    },
    {
      name: 'barrier',
      techniques: [earthSpray, earthSpray, earthSpray, clawSwipe, clawSwipe, clawSwipe, earthSpray],
    },
  ], //7 moves
  stanceRotation: [
    {
      kind: 'random',
      stances: ['damage', 'barrier'],
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'underground',
      condition: 'hp/maxhp < 0.4',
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
      item: spiritCoreMap.pillarCreation,
      amount: 1,
      chance: 0.5,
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
