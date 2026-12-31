import { Buff, EnemyEntity, Technique } from '../../../types';
import { marbledClaw } from '../../items/material/claw';
import { marbledFur } from '../../items/material/fur';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import image from '../../../assets/monster/JaderendStalker.png';
import offensiveImage from '../../../assets/monster/JaderendStalker-offensive.png';
import hitImage from '../../../assets/monster/JaderendStalker-hit.png';
import icon from '../../../assets/monster/techniques/attack1.png';
import paddingStepsIcon from '../../../assets/monster/techniques/attack1.png';
import throatSnapIcon from '../../../assets/monster/techniques/attack2.png';
import killingPounceIcon from '../../../assets/monster/techniques/attackBig.png';
import { jadeSporeling } from '../../items/material/jadeSpore';

const huntersMark: Buff = {
  name: "Hunter's Mark",
  icon: icon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const paddingSteps: Technique = {
  name: 'Padding Steps',
  icon: paddingStepsIcon,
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
      kind: 'buffTarget',
      buff: huntersMark,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const throatSnap: Technique = {
  name: 'Throat Snap',
  icon: throatSnapIcon,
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

const killingPounce: Technique = {
  name: 'Killing Pounce',
  icon: killingPounceIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.7,
        stat: 'power',
        scaling: `target.${huntersMark.name}`,
      },
    },
    {
      kind: 'consumeTarget',
      buff: huntersMark,
      amount: {
        value: 1,
        stat: undefined,
        scaling: `target.${huntersMark.name}`,
      },
    },
  ],
};

// Visuals: Jaderend Stalker, a lean wolf-like predator, grey-green fur, thin polished jade plates along the spine and shoulders, pale glassy-green eyes, jade wolf, jade-plated wolf, bloom wolf
export const jaderendStalker: EnemyEntity = {
  name: 'Jaderend Stalker',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'mediumhard',
  battleLength: 'medium',
  stances: [
    {
      name: 'stalk',
      techniques: [
        paddingSteps,
        paddingSteps,
        throatSnap,
        paddingSteps,
        paddingSteps,
        throatSnap,
        paddingSteps,
      ],
    },
    {
      name: 'kill',
      techniques: [
        throatSnap,
        throatSnap,
        paddingSteps,
        killingPounce,
        throatSnap,
        paddingSteps,
        killingPounce,
      ],
    },
  ], // 7 moves
  stanceRotation: [
    {
      kind: 'single',
      stance: 'stalk',
    },
    {
      kind: 'single',
      stance: 'stalk',
    },
    {
      kind: 'single',
      stance: 'kill',
    },
  ],
  rotationOverrides: [],
  spawnRoar: 'GrowlBark',
  drops: [
    {
      item: pillarFragment,
      amount: 1,
      chance: 0.7,
    },
    {
      item: marbledClaw,
      amount: 1,
      chance: 0.5,
    },
    {
      item: marbledFur,
      amount: 1,
      chance: 0.5,
    },
    {
      item: jadeSporeling,
      amount: 1,
      chance: 1,
    },
  ],
};
